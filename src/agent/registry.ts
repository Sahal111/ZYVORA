import { z } from "zod";
import { cariHarga, getPriceTrend } from "./tools/prices";
import { getFarmerProfile, getSettings } from "./tools/context";
import { assertKnownOptions } from "./tools/options";
import { estimateNetReturn } from "./tools/ranking";
import { getWeatherForecast } from "./tools/weather";
import { getOrderStatus } from "./tools/orders";
import { getHarvestData, getOfferHistory } from "./tools/dashboard";
import {
  createOfferDraft,
  listOfferableBuyers,
  offerApprovalParams,
  requireRun,
  searchBuyers,
  sendOffer,
} from "./tools/offers";
import {
  findApproval,
  hashParams,
  requestApproval,
  type Params,
} from "./approvals";

// Komoditas dan wilayah tidak lagi dikunci di kode (DEC-039): nilainya diperiksa terhadap isi database
// di assertKnownOptions (tools/options.ts), karena model terbukti mengarang nama (DEC-021).
const commodity = z
  .string()
  .min(1)
  .max(80)
  .describe("Nama komoditas persis seperti hasil tool profil petani");
const regions = z
  .array(z.string().min(1).max(80))
  .min(1)
  .max(20)
  .describe("Kota/kabupaten persis seperti hasil tool profil petani");

// "risk" dibaca oleh callTool() dan gerbang persetujuan, bukan dari keluaran model.
export type Risk = "low" | "medium" | "high";

// Identitas datang dari sesi (runner), bukan dari model, sehingga model tidak bisa memilih petani lain.
export type ToolContext = { farmerId: string; runId?: string };

function defineTool<S extends z.ZodType>(t: {
  name: string;
  description: string;
  risk: Risk;
  schema: S;
  run: (args: z.output<S>, ctx: ToolContext) => Promise<unknown>;
  // Wajib untuk risk "high": isi yang disetujui petani, dibaca dari database (bukan dari model).
  approvalParams?: (args: z.output<S>, ctx: ToolContext) => Promise<Params>;
}) {
  return t;
}

export const TOOLS = [
  defineTool({
    name: "get_farmer_profile",
    description:
      "Profil petani sesi: nama, lokasi, komoditas yang ditanam beserta volume dan harga minimalnya, daftar petak lahan (luas, komoditas, pengelolaan, catatan), dan daftar wilayah tujuan yang sah. " +
      "stokSiapJualKg = satu-satunya stok yang bisa dijual (lot siap dan bebas di Data Panen; 0 = belum ada). perkiraanProfilKg = perkiraan di profil, BUKAN stok. " +
      "penanaman = tanggal tanam per lahan. jadwalPanen = panen yang belum dikonfirmasi dipetik, dari Data Panen. riwayatPanen = panen yang sudah dipetik musim ini, hariSetelahTanam = lama dari tanam. belumDipanenKg = perkiraan dikurangi sudahDipanenKg. " +
      "Panggil ini lebih dulu bila perlu tahu komoditas atau wilayah yang benar, atau kapan tanam dan panen.",
    risk: "low",
    schema: z.object({}),
    run: (_a, ctx) => getFarmerProfile(ctx.farmerId),
  }),
  defineTool({
    name: "get_price_snapshot",
    description:
      "Harga eceran terbaru (Rp/kg) per kota, rata-rata semua pasar di kota itu. Kota tanpa data masuk 'missing'. Kabupaten dan kota bernama sama diperiksa sekaligus. " +
      "varianLain = harga jenis lain dari komoditas itu (mis. Beras Kualitas Medium); sebutkan bila tanggalnya lebih baru atau komoditas utama kosong.",
    risk: "low",
    schema: z.object({ commodity, admin2List: regions }),
    run: (a) => cariHarga(a),
  }),
  defineTool({
    name: "get_price_trend",
    description:
      "Rata-rata harga eceran per bulan dan tanda lonjakan harga. Tanpa admin2List = semua pasar nasional " +
      "(patokan lonjakan; pakai ini kecuali pengguna menanyakan kota tertentu).",
    risk: "low",
    schema: z.object({
      commodity,
      admin2List: regions.optional(),
      months: z
        .number()
        .int()
        .min(3)
        .max(12)
        .optional()
        .describe("Jumlah bulan terakhir, bawaan 6"),
    }),
    run: async (a) =>
      getPriceTrend({ ...a, threshold: (await getSettings()).spikeThreshold }),
  }),
  defineTool({
    name: "list_buyers",
    description:
      "Calon pembeli milik petani yang punya kontak (dari halaman Jaringan Pembeli). phone = nomor telepon, belum tentu terdaftar di WhatsApp; sebutkan saat petani ingin menjual atau memintanya. volumeKg, pricePerKg, needDate = catatan petani yang BELUM dikonfirmasi pembeli; null = belum diketahui. Bila kebutuhanTerkonfirmasi=true, volumeKg adalah permintaan yang dicatat petani sebagai dikonfirmasi pembeli (berlaku sampai berlakuSampai), cocokKg = bagian yang tertutup stok, jarakKm = garis lurus dari lahan; daftar sudah diurutkan dari yang paling cocok. " +
      "semuaDrafBelumTerkirim = seluruh draf petani dari mana pun (obrolan ini, obrolan lain, halaman Penawaran); pakai ini bila petani menanyakan draf mana yang belum disetujui atau dikirim, dan pakai offerId-nya untuk send_offer. drafObrolanIni = draf dari obrolan ini yang belum dikirim; status persetujuan = belum disetujui, disetujui = sudah disetujui. buyers kosong = belum ada calon pembeli berkontak. tidakBisaDitawari = pembeli milik petani yang tidak bisa dibuatkan draf, beserta alasannya.",
    risk: "low",
    // Bukan "commodity": nama di sini tidak harus ada di data harga.
    schema: z.object({ komoditas: z.string().max(80).optional().describe("Saring pembeli untuk komoditas ini") }),
    run: (a, ctx) => listOfferableBuyers(ctx.farmerId, ctx.runId, a.komoditas),
  }),
  defineTool({
    name: "search_buyers",
    description:
      "Cari calon pembeli baru di Google Maps (Apify) untuk satu komoditas dan simpan ke Jaringan Pembeli dengan status perlu_ditinjau (belum terverifikasi). " +
      "Berkuota 5 pencarian/hari. Panggil hanya bila petani meminta mencari pembeli baru atau list_buyers kosong saat diminta mencarikan. " +
      "admin2 opsional; kosongkan untuk memakai lokasi petani dari profil. Hasil langsung memuat buyers dan tidakBisaDitawari terbaru.",
    risk: "medium",
    schema: z.object({
      commodity,
      admin2: z
        .string()
        .min(1)
        .max(80)
        .optional()
        .describe(
          "Kota/kabupaten dari profil atau hasil tool; kosongkan untuk lokasi petani",
        ),
    }),
    run: (a, ctx) => searchBuyers(a, ctx.farmerId, ctx.runId),
  }),
  defineTool({
    name: "estimate_net_return",
    description:
      "Peringkat kota tujuan menurut estimasi pendapatan bersih petani per kg, total rupiah (netTotal), dan harga usulan. INDIKATIF: memakai asumsi " +
      "susut, faktor grosir, dan ongkos angkut perkiraan. Harga dan ongkos diambil server; jangan dikarang. ",
    risk: "low",
    schema: z.object({
      commodity,
      admin2List: regions,
      volumeKg: z
        .number()
        .positive()
        .max(100000)
        .describe("Volume panen dalam kg"),
    }),
    run: (a, ctx) => estimateNetReturn(a, ctx.farmerId),
  }),
  defineTool({
    name: "get_weather_forecast",
    description:
      "Prakiraan cuaca BMKG 1 sampai 3 hari untuk lokasi petani (diambil server dari profil petani, tidak perlu diisi). " +
      "Hari pertama = hari ini; pakai days 3 untuk mencakup besok dan lusa. Tiap hari punya label (hari ini/besok/lusa). Untuk menilai risiko hujan sekitar panen dan pengiriman. rainSlots = jumlah slot 3 jam yang hujan atau petir. " +
      "Bila source 'cache' atau stale true, sebutkan itu data cache. Selalu sebut sumbernya BMKG.",
    risk: "low",
    schema: z.object({
      days: z
        .number()
        .int()
        .min(1)
        .max(3)
        .optional()
        .describe("Jumlah hari, bawaan 3"),
    }),
    run: (a, ctx) => getWeatherForecast(a, ctx.farmerId),
  }),
  defineTool({
    name: "get_order_status",
    description:
      "Posisi pesanan yang sudah Sepakat milik petani: disiapkan, sedang diantar, tiba, atau diterima, beserta batas kirim dan penanda lewat batas, serta pengiriman selesai terbaru. Hanya membaca; tidak bisa mengubah status.",
    risk: "low",
    schema: z.object({}),
    run: (_a, ctx) => getOrderStatus(ctx.farmerId),
  }),
  defineTool({
    name: "get_offer_history",
    description:
      "Semua penawaran milik petani dengan status apa pun (persetujuan, disetujui, terkirim = menunggu balasan, kesepakatan = sepakat, ditolak), balasan pembeli, jumlah per status, dan total sepakat. " +
      "Status ditolak mencakup yang ditolak petani di kartu persetujuan atau ditutup sistem; jangan menyimpulkan siapa penolaknya bila tidak ada balasan pembeli.",
    risk: "low",
    schema: z.object({}),
    run: (_a, ctx) => getOfferHistory(ctx.farmerId),
  }),
  defineTool({
    name: "get_harvest_data",
    description:
      "Data halaman Data Panen: ringkasan dan tiap lot (status, mutu, volume, sudah terjual berapa dan ke siapa, jadwal dan tanggal petik).",
    risk: "low",
    schema: z.object({}),
    run: (_a, ctx) => getHarvestData(ctx.farmerId),
  }),
  defineTool({
    name: "create_offer_draft",
    description:
      "Buat DRAFT penawaran ke satu calon pembeli (belum dikirim, tampil di halaman Penawaran). prospectId dari list_buyers. " +
      "pricePerKg wajib berasal dari angka di pesan petani, suggestedPrice estimate_net_return terbaru (dari kota dengan usang=false), pricePerKg pembeli dari list_buyers, atau minPriceIdr petani; server menolak selain itu. " +
      "Hasil berisi offerId, priceSource, dan belowFarmerMin (true bila harga di bawah harga minimal petani).",
    risk: "medium",
    schema: z.object({
      prospectId: z
        .number()
        // Model pernah mengarang id raksasa; pesan ini menyuruhnya mengambil id asli lalu mengulang.
        .int(
          "prospectId bukan dari list_buyers. Panggil list_buyers, lalu ulangi dengan prospectId yang benar.",
        )
        .positive()
        .describe("prospectId dari list_buyers"),
      commodity,
      volumeKg: z.number().positive().max(100000).describe("Volume dalam kg"),
      pricePerKg: z
        .number()
        .positive()
        .max(1000000)
        .describe("Harga usulan Rp/kg"),
    }),
    run: (a, ctx) => createOfferDraft(a, requireRun(ctx.runId), ctx.farmerId),
  }),
  defineTool({
    name: "send_offer",
    description:
      "Setujui penawaran untuk dikirim. Berisiko TINGGI: tidak berjalan sebelum petani menyetujui. Pesan TIDAK terkirim otomatis; petani mengirimnya sendiri dari halaman Penawaran. " +
      "Bila hasilnya 'menunggu persetujuan', berhenti dan sampaikan itu ke petani; jangan ulangi panggilan.",
    risk: "high",
    schema: z.object({
      offerId: z
        .number()
        .int()
        .positive()
        .describe("offerId dari create_offer_draft atau semuaDrafBelumTerkirim"),
    }),
    approvalParams: (a, ctx) =>
      offerApprovalParams(a.offerId, requireRun(ctx.runId), ctx.farmerId),
    run: (a, ctx) => sendOffer(a.offerId, requireRun(ctx.runId), ctx.farmerId),
  }),
];

// awaitingApprovalId terisi bila aksi berisiko tinggi sedang menunggu petani: runner HARUS berhenti (run = awaiting_approval).
export type ToolResult =
  | { ok: true; result: unknown }
  | { ok: false; error: string; awaitingApprovalId?: string };

// Satu-satunya pintu menjalankan tool (DEC-005). Validasi argumen dengan zod, lalu untuk risiko tinggi
// lewati gerbang persetujuan. Galat dikembalikan sebagai teks supaya runner bisa meneruskannya ke model.
export async function callTool(
  name: string,
  rawArgs: unknown,
  ctx: ToolContext,
): Promise<ToolResult> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { ok: false, error: `Tool tidak dikenal: ${name}` };
  const parsed = tool.schema.safeParse(rawArgs);
  if (!parsed.success)
    return {
      ok: false,
      error: `Argumen tidak valid:\n${z.prettifyError(parsed.error)}`,
    };
  try {
    // Pemetaan nama ke tipe argumen tidak bisa dibuktikan TypeScript; zod di atas yang menjaminnya.
    const run = tool.run as (a: unknown, c: ToolContext) => Promise<unknown>;
    await assertKnownOptions(parsed.data);
    if (tool.risk === "high") {
      const snapshot = tool.approvalParams as
        | ((a: unknown, c: ToolContext) => Promise<Params>)
        | undefined;
      if (!ctx.runId || !snapshot)
        return {
          ok: false,
          error:
            "Aksi berisiko tinggi hanya bisa dijalankan di dalam run dengan parameter persetujuan",
        };
      const params = await snapshot(parsed.data, ctx);
      const found = await findApproval(
        ctx.runId,
        tool.name,
        hashParams(params),
      );
      if (!found || found.status === "pending") {
        const id =
          found?.id ??
          (await requestApproval(ctx.runId, tool.name, tool.risk, params));
        return {
          ok: false,
          error:
            "Menunggu persetujuan petani. Berhenti dan beri tahu petani; jangan ulangi.",
          awaitingApprovalId: id,
        };
      }
      if (found.status === "rejected")
        return { ok: false, error: "Petani menolak aksi ini. Jangan ulangi." };
      // approved / edited dengan hash yang cocok: lanjut jalan.
    }
    return { ok: true, result: await run(parsed.data, ctx) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// Deklarasi fungsi untuk Gemini, dibuat dari skema zod yang sama (satu sumber kebenaran).
export function geminiDeclarations() {
  return TOOLS.map((t) => {
    const parametersJsonSchema = z.toJSONSchema(t.schema) as Record<
      string,
      unknown
    >;
    delete parametersJsonSchema.$schema;
    return { name: t.name, description: t.description, parametersJsonSchema };
  });
}
