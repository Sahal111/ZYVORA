import { cocokkan, tahapPembeli, urutCocok } from "../../lib/matching";
import { getSupabase } from "../../lib/supabase";
import { cekStok } from "../../lib/panen";
import { bahanCocok, cariProspek, hariIni, pesanPenawaran, tanggalButuh } from "../../lib/prospek";
import { findApproval, hashParams } from "../approvals";
import { getFarmer, getFarmerMinPrice } from "./context";
import { assertKnownOptions } from "./options";

export function requireRun(runId?: string) {
  if (!runId)
    throw new Error("Tool ini hanya bisa dijalankan di dalam sebuah run");
  return runId;
}

const KOLOM = "id,name,type,location,commodity,volume_kg,price_per_kg,need_date,status,phone,email,qualified_at,verified_at,demand_kg,demand_until,lat,lng";

async function pembeliMilik(farmerId: string, prospectId: number) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select(KOLOM)
    .eq("id", prospectId)
    .eq("farmer_id", farmerId)
    .neq("status", "tidak_berminat")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data)
    throw new Error(`Pembeli ${prospectId} tidak ditemukan atau tidak berminat. Panggil list_buyers, lalu pakai prospectId dari hasilnya.`);
  if (!(data.phone || data.email))
    throw new Error(`Pembeli ${prospectId} tidak bisa ditawari (belum ada kontak)`);
  return {
    id: data.id as number,
    name: data.name as string,
    commodity: String(data.commodity),
    need_date: tanggalButuh(data),
    price_per_kg: kebutuhan(data).pricePerKg,
  };
}

// Kebutuhan yang dicatat petani dipakai untuk mencocokkan, tetapi belum dikonfirmasi buyer. Tanggal lewat = usang.
function kebutuhan(p: { volume_kg: unknown; price_per_kg: unknown; need_date: string | null }) {
  const usang = !!p.need_date && p.need_date < hariIni();
  const angka = (v: unknown) => (usang || v == null ? null : Number(v));
  return { volumeKg: angka(p.volume_kg), pricePerKg: angka(p.price_per_kg), needDate: usang ? null : p.need_date ?? null };
}

// ---------- TOOL: list_buyers ----------
export async function listOfferableBuyers(farmerId: string) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select(KOLOM)
    .eq("farmer_id", farmerId);
  if (error) throw new Error(error.message);
  const bisa = (p: { status: string; phone: string | null; email: string | null }) =>
    p.status !== "tidak_berminat" && Boolean(p.phone || p.email);
  const semua = (data ?? []).filter(bisa).map((p) => ({ ...p, tahap: tahapPembeli(p, hariIni()) }));
  const bahan = semua.some((p) => p.tahap === "active") ? await bahanCocok(farmerId) : null;
  const urut = semua.map((p) => ({ ...p, cocok: bahan && cocokkan(p, bahan.stok, bahan.lahan) })).sort(urutCocok);
  return {
    // Ikut dikirim supaya model tahu pembeli yang disebut petani ada, dan tidak menggantinya dengan yang lain.
    tidakBisaDitawari: (data ?? []).filter((p) => !bisa(p)).map((p) => ({
      name: p.name as string,
      alasan: p.status === "tidak_berminat" ? "tidak berminat" : "belum ada kontak",
    })),
    buyers: urut.map((p) => ({
      prospectId: p.id,
      name: p.name,
      type: p.type,
      location: p.location,
      commodity: p.commodity,
      // null = belum diketahui; jangan ditebak sebagai kebutuhan pembeli.
      ...kebutuhan(p),
      tahap: p.tahap,
      kebutuhanTerkonfirmasi: !!p.cocok,
      // Permintaan terkonfirmasi menggantikan catatan lama.
      ...(p.cocok && { volumeKg: Number(p.demand_kg), needDate: null, berlakuSampai: p.demand_until, ...p.cocok }),
    })),
  };
}

// ---------- TOOL: search_buyers (risiko SEDANG: panggil Apify berkuota + tulis prospek perlu_ditinjau) ----------
export async function searchBuyers(
  input: { commodity: string; admin2?: string },
  farmerId: string,
) {
  if (input.admin2) await assertKnownOptions({ admin2List: [input.admin2] });
  const wilayah = input.admin2 || (await getFarmer(farmerId)).admin2;
  if (!wilayah) throw new Error("Lokasi petani belum diisi di profil");
  const r = await cariProspek(farmerId, wilayah, input.commodity);
  if (!r.ok) {
    // Tidak ada hasil baru ≠ galat Apify; kembalikan daftar yang ada agar agen bisa lanjut.
    if (!r.galat.startsWith("Tidak ada calon pembeli")) throw new Error(r.galat);
    return {
      wilayah,
      commodity: input.commodity,
      foundNew: false,
      note: r.galat,
      ...(await listOfferableBuyers(farmerId)),
    };
  }
  return {
    wilayah,
    commodity: input.commodity,
    foundNew: true,
    note: "Calon pembeli baru dari Google Maps (Apify) disimpan dengan status perlu_ditinjau (belum terverifikasi, belum tentu membeli jumlah besar).",
    ...(await listOfferableBuyers(farmerId)),
  };
}

// Ambil angka harga dari pesan petani (mis. "70000", "70.000", "70rb", "14,5 ribu", "70k"); abaikan volume "kg".
function angkaDariTeks(teks: string): Set<number> {
  const out = new Set<number>();
  const re = /(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(ribu|rb|k)?\b/gi;
  for (const m of teks.matchAll(re)) {
    if (/^\s*kg\b/i.test(teks.slice((m.index ?? 0) + m[0].length))) continue;
    const mentah = m[1];
    const pengali = m[2] ? 1000 : 1;
    const n = /\.\d{3}(?!\d)/.test(mentah) && !mentah.includes(",")
      ? Number(mentah.replace(/\./g, ""))
      : Number(mentah.replace(",", "."));
    if (Number.isFinite(n) && n > 0) out.add(Math.round(n * pengali));
  }
  return out;
}

// Tolak harga draf yang tidak punya sumber sah: cegah angka karangan atau data usang dari model.
async function sumberHarga(
  input: { commodity: string; pricePerKg: number },
  runId: string,
  buyer: { price_per_kg: number | null },
  minPrice: number | null,
): Promise<"petani" | "estimasi" | "pembeli" | "minimal" | null> {
  const db = getSupabase();
  const [runRes, stepRes] = await Promise.all([
    db.from("agent_runs").select("input_text").eq("id", runId).maybeSingle(),
    db.from("agent_steps").select("result").eq("run_id", runId).eq("kind", "tool_result").eq("tool_name", "estimate_net_return"),
  ]);
  if (runRes.error) throw new Error(runRes.error.message);
  if (stepRes.error) throw new Error(stepRes.error.message);
  if (angkaDariTeks(String(runRes.data?.input_text ?? "")).has(input.pricePerKg)) return "petani";
  const komoditas = input.commodity.trim().toLowerCase();
  const cocokEstimasi = (stepRes.data ?? []).some((s) => {
    const o = (s.result as { response?: { output?: { commodity?: string; usang?: boolean; ranking?: { suggestedPrice?: number }[] } } })?.response?.output;
    return !o?.usang && String(o?.commodity ?? "").trim().toLowerCase() === komoditas &&
      (o?.ranking ?? []).some((r) => Number(r.suggestedPrice) === input.pricePerKg);
  });
  if (cocokEstimasi) return "estimasi";
  if (buyer.price_per_kg != null && buyer.price_per_kg === input.pricePerKg) return "pembeli";
  if (minPrice != null && minPrice === input.pricePerKg) return "minimal";
  return null;
}

// ---------- TOOL: create_offer_draft (risiko SEDANG: tulis DB, belum keluar) ----------
export async function createOfferDraft(
  input: {
    prospectId: number;
    commodity: string;
    volumeKg: number;
    pricePerKg: number;
  },
  runId: string,
  farmerId: string,
) {
  const buyer = await pembeliMilik(farmerId, input.prospectId);
  if (buyer.commodity.trim().toLowerCase() !== input.commodity.trim().toLowerCase())
    throw new Error(`Pembeli ${buyer.name} membutuhkan ${buyer.commodity}, bukan ${input.commodity}`);
  const minPrice = await getFarmerMinPrice(farmerId, input.commodity);
  const priceSource = await sumberHarga(input, runId, buyer, minPrice);
  if (!priceSource)
    throw new Error(
      `Harga Rp ${input.pricePerKg.toLocaleString("id-ID")}/kg tidak berasal dari pesan petani, estimasi harga terbaru, harga pembeli, atau harga minimal petani. Panggil estimate_net_return atau minta petani menuliskan harga angkanya.`,
    );
  // Aturan stok yang sama dengan saat disetujui, supaya tidak ada draf yang mustahil disetujui.
  const kurang = await cekStok(farmerId, input.commodity, input.volumeKg);
  if (kurang) throw new Error(kurang);
  const farmer = await getFarmer(farmerId);
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .insert({
      farmer_id: farmerId,
      prospect_id: buyer.id,
      run_id: runId,
      commodity: input.commodity,
      volume_kg: input.volumeKg,
      price_per_kg: input.pricePerKg,
      need_date: buyer.need_date,
      message: pesanPenawaran({
        ...input,
        buyerName: buyer.name,
        farmerName: String(farmer.name).replace(/\s*\(.*\)$/, ""),
        needDate: buyer.need_date,
      }),
      status: "persetujuan",
      is_current: true,
    })
    .select("id")
    .single();
  if (error)
    throw new Error(
      `Draf tidak tersimpan (mungkin pembeli ini sudah punya penawaran di halaman Penawaran): ${error.message}`,
    );
  return {
    offerId: Number(data.id),
    buyer: buyer.name,
    ...input,
    priceSource,
    status: "persetujuan",
    belowFarmerMin: input.pricePerKg < minPrice,
  };
}

// Penawaran harus milik run ini: model tidak bisa mengirim penawaran run lain.
async function loadOffer(offerId: number, runId: string, farmerId: string) {
  const { data: o, error } = await getSupabase()
    .from("prospect_offers")
    .select("prospect_id,status,commodity,volume_kg,price_per_kg,need_date,message")
    .eq("id", offerId)
    .eq("run_id", runId)
    .eq("farmer_id", farmerId)
    .maybeSingle();
  if (error || !o) throw new Error("Penawaran tidak ditemukan di run ini");
  if (o.status !== "persetujuan")
    throw new Error(
      `Penawaran berstatus ${o.status}; hanya yang menunggu persetujuan bisa disetujui`,
    );
  if (o.need_date && o.need_date < hariIni())
    throw new Error("Tanggal kebutuhan penawaran sudah lewat; buat penawaran baru");
  const kurang = await cekStok(farmerId, o.commodity, Number(o.volume_kg));
  if (kurang) throw new Error(kurang);
  const buyer = await pembeliMilik(farmerId, Number(o.prospect_id));
  const farmer = await getFarmer(farmerId);
  const offer = {
    offerId,
    buyerName: buyer.name,
    farmerName: String(farmer.name).replace(/\s*\(.*\)$/, ""),
    commodity: o.commodity as string,
    volumeKg: Number(o.volume_kg),
    pricePerKg: Number(o.price_per_kg),
    needDate: o.need_date as string | null,
    message: o.message as string,
  };
  const farmerMinPrice = await getFarmerMinPrice(farmerId, offer.commodity);
  return { ...offer, farmerMinPrice };
}

// Isi yang dilihat dan disetujui petani. Diambil dari database, bukan dari model; hash-nya dikunci di gerbang.
export const offerApprovalParams = loadOffer;

// ---------- TOOL: send_offer (risiko TINGGI: hanya dipanggil setelah gerbang meloloskan) ----------
// Hanya mencatat persetujuan; pesan belum terkirim dan petani sendiri yang mengirim lewat WhatsApp atau email.
export async function sendOffer(
  offerId: number,
  runId: string,
  farmerId: string,
) {
  const offer = await loadOffer(offerId, runId, farmerId);
  const approval = await findApproval(runId, "send_offer", hashParams(offer));
  if (approval?.status !== "approved" && approval?.status !== "edited")
    throw new Error("Persetujuan tidak cocok dengan isi penawaran saat ini");
  // Satu update bersyarat: isi berubah atau sudah diproses di tempat lain = tidak ada baris yang berubah.
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .update({ status: "disetujui", approved_at: new Date().toISOString(), sent_at: null })
    .eq("id", offerId)
    .eq("run_id", runId)
    .eq("farmer_id", farmerId)
    .eq("status", "persetujuan")
    .eq("is_current", true)
    .eq("price_per_kg", offer.pricePerKg)
    .eq("volume_kg", offer.volumeKg)
    .eq("message", offer.message)
    .select("id");
  if (error || !data?.length)
    throw new Error("Gagal menyetujui (penawaran berubah atau sudah diproses)");
  return {
    approved: true,
    delivered: false,
    note: "Petani mengirim pesannya sendiri lewat WhatsApp atau email di halaman Penawaran.",
    ...offer,
  };
}
