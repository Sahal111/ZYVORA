import { cocokkan, tahapPembeli, urutCocok } from "../../lib/matching";
import { getSupabase } from "../../lib/supabase";
import { cekStok } from "../../lib/panen";
import { bahanCocok, cariProspek, hariIni, pesanPenawaran, tanggalButuh } from "../../lib/prospek";
import { kirimLewat } from "../../lib/kontak";
import { findApproval, hashParams, rantaiObrolan } from "../approvals";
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
    kirimLewat: kirimLewat(data.phone, data.email),
  };
}

// Kebutuhan yang dicatat petani dipakai untuk mencocokkan, tetapi belum dikonfirmasi buyer. Tanggal lewat = usang.
function kebutuhan(p: { volume_kg: unknown; price_per_kg: unknown; need_date: string | null }) {
  const usang = !!p.need_date && p.need_date < hariIni();
  const angka = (v: unknown) => (usang || v == null ? null : Number(v));
  return { volumeKg: angka(p.volume_kg), pricePerKg: angka(p.price_per_kg), needDate: usang ? null : p.need_date ?? null };
}

// Run sebelumnya di obrolan yang sama (bukan run ini). Kosong untuk obrolan baru.
async function runSebelumnya(runId: string) {
  const { data, error } = await getSupabase().from("agent_runs").select("user_id,parsed").eq("id", runId).maybeSingle();
  if (error) throw new Error(error.message);
  const induk = data?.parsed?.lanjutanDari;
  if (!data?.user_id || !induk) return [];
  return (await rantaiObrolan(data.user_id, induk)).map((r) => r.id);
}

// Draf dari obrolan lain atau halaman Penawaran dipindahkan ke run ini, supaya kartu persetujuannya muncul di obrolan ini.
// Kartu lama yang masih menunggu ditutup; persetujuan tetap harus ditekan petani di kartu baru.
async function ambilDraf(offerId: number, runId: string, farmerId: string) {
  const db = getSupabase();
  const pemilik = async (id: string) => {
    const { data, error } = await db.from("agent_runs").select("user_id,input_text").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  };
  const ini = await pemilik(runId);
  // Run jadwal hanya boleh mengajukan drafnya sendiri.
  if (!ini?.user_id || String(ini.input_text ?? "").startsWith(AWALAN_OTOMATIS)) return;
  const { data: o, error } = await db
    .from("prospect_offers")
    .select("run_id,prospect_id,commodity,volume_kg,need_date")
    .eq("id", offerId)
    .eq("farmer_id", farmerId)
    .eq("status", "persetujuan")
    .eq("is_current", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!o || o.run_id === runId) return;
  // Dicek sebelum kartu lama ditutup: bila gagal, kartu itu tetap ada.
  await periksaDraf(o, farmerId);
  if (o.run_id) {
    if ((await pemilik(o.run_id))?.user_id !== ini.user_id) return;
    const tunggu = await db.from("approvals").select("id,params").eq("run_id", o.run_id).eq("action", "send_offer").eq("status", "pending");
    if (tunggu.error) throw new Error(tunggu.error.message);
    const semua = tunggu.data ?? [];
    const lama = semua.filter((a) => Number(a.params?.offerId) === offerId);
    for (const a of lama) {
      const tutup = await db.from("approvals").update({ status: "rejected", decided_at: new Date().toISOString() }).eq("id", a.id).eq("status", "pending");
      if (tutup.error) throw new Error(tutup.error.message);
    }
    if (lama.length && lama.length === semua.length) {
      const selesai = await db.from("agent_runs").update({ status: "rejected" }).eq("id", o.run_id).eq("status", "awaiting_approval");
      if (selesai.error) throw new Error(selesai.error.message);
    }
  }
  const q = db.from("prospect_offers").update({ run_id: runId }).eq("id", offerId).eq("farmer_id", farmerId).eq("status", "persetujuan");
  const pindah = await (o.run_id ? q.eq("run_id", o.run_id) : q.is("run_id", null));
  if (pindah.error) throw new Error(pindah.error.message);
}

// ---------- TOOL: list_buyers ----------
export async function listOfferableBuyers(farmerId: string, runId?: string, komoditas?: string) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select(KOLOM)
    .eq("farmer_id", farmerId);
  if (error) throw new Error(error.message);
  const bisa = (p: { status: string; phone: string | null; email: string | null }) =>
    p.status !== "tidak_berminat" && Boolean(p.phone || p.email);
  // "Cabai Merah" dan "Cabai Merah Keriting" dianggap sekomoditas.
  const kecil = (s: unknown) => String(s ?? "").trim().toLowerCase();
  const k = kecil(komoditas);
  const sesuai = (p: { commodity: unknown }) => !k || kecil(p.commodity) === k || kecil(p.commodity).startsWith(`${k} `) || k.startsWith(`${kecil(p.commodity)} `);
  const semua = (data ?? []).filter((p) => bisa(p) && sesuai(p)).map((p) => ({ ...p, tahap: tahapPembeli(p, hariIni()) }));
  const bahan = semua.some((p) => p.tahap === "active") ? await bahanCocok(farmerId) : null;
  const urut = semua.map((p) => ({ ...p, cocok: bahan && cocokkan(p, bahan.stok, bahan.lahan) })).sort(urutCocok);
  // Riwayat obrolan hanya berupa teks, jadi offerId draf yang belum disetujui diambil lewat sini.
  const runIds = runId ? [runId, ...(await runSebelumnya(runId))] : [];
  const draf = await getSupabase()
    .from("prospect_offers")
    .select("id,prospect_id,commodity,volume_kg,price_per_kg,status,run_id")
    .eq("farmer_id", farmerId)
    // "disetujui" ikut: tanpa itu model mengira drafnya hilang saat petani bilang "kirim".
    .in("status", ["persetujuan", "disetujui"])
    .eq("is_current", true);
  if (draf.error) throw new Error(draf.error.message);
  return {
    // Semua draf, dari obrolan mana pun atau halaman Penawaran.
    semuaDrafBelumTerkirim: (draf.data ?? []).map((d) => ({
      offerId: Number(d.id),
      pembeli: (data ?? []).find((p) => p.id === d.prospect_id)?.name ?? null,
      commodity: d.commodity, volumeKg: Number(d.volume_kg), pricePerKg: Number(d.price_per_kg),
      status: d.status === "persetujuan" ? "menunggu persetujuan" : "disetujui, belum dikirim",
    })),
    // Ikut dikirim supaya model tahu pembeli yang disebut petani ada, dan tidak menggantinya dengan yang lain.
    tidakBisaDitawari: (data ?? []).filter((p) => !bisa(p) && sesuai(p)).map((p) => ({
      name: p.name as string,
      commodity: p.commodity as string,
      alasan: p.status === "tidak_berminat" ? "tidak berminat" : "belum ada kontak",
    })),
    buyers: urut.map((p) => ({
      prospectId: p.id,
      name: p.name,
      type: p.type,
      location: p.location,
      commodity: p.commodity,
      phone: p.phone,
      email: p.email,
      kirimLewat: kirimLewat(p.phone, p.email),
      // null = belum diketahui; jangan ditebak sebagai kebutuhan pembeli.
      ...kebutuhan(p),
      tahap: p.tahap,
      drafObrolanIni: (draf.data ?? [])
        .filter((d) => d.prospect_id === p.id && runIds.includes(d.run_id))
        .map((d) => ({ offerId: Number(d.id), status: d.status, commodity: d.commodity, volumeKg: Number(d.volume_kg), pricePerKg: Number(d.price_per_kg) })),
      kebutuhanTerkonfirmasi: !!p.cocok,
      // Permintaan terkonfirmasi menggantikan catatan lama.
      ...(p.cocok && { volumeKg: Number(p.demand_kg), needDate: null, berlakuSampai: p.demand_until, ...p.cocok }),
    })),
  };
}

export const AWALAN_OTOMATIS = "[Otomatis]";

// ---------- TOOL: search_buyers (risiko SEDANG: panggil Apify berkuota + tulis prospek perlu_ditinjau) ----------
export async function searchBuyers(
  input: { commodity: string; admin2?: string },
  farmerId: string,
  runId?: string,
) {
  // Apify berbayar: run yang dipicu jadwal tidak boleh memakainya.
  if (runId) {
    const { data, error } = await getSupabase()
      .from("agent_runs")
      .select("input_text")
      .eq("id", runId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (String(data?.input_text ?? "").startsWith(AWALAN_OTOMATIS))
      throw new Error(
        "Run otomatis tidak boleh mencari pembeli baru. Pakai list_buyers.",
      );
  }
  if (input.admin2) await assertKnownOptions({ admin2List: [input.admin2] });
  const wilayah = input.admin2 || (await getFarmer(farmerId)).admin2;
  if (!wilayah) throw new Error("Lokasi petani belum diisi di profil");
  const r = await cariProspek(farmerId, wilayah, input.commodity, !input.admin2);
  if (!r.ok) {
    // Tidak ada hasil baru ≠ galat Apify; kembalikan daftar yang ada agar agen bisa lanjut.
    if (!r.galat.startsWith("Tidak ada calon pembeli"))
      throw new Error(r.galat);
    return {
      wilayah,
      commodity: input.commodity,
      foundNew: false,
      note: r.galat,
      ...(await listOfferableBuyers(farmerId, runId, input.commodity)),
    };
  }
  return {
    wilayah: r.wilayah,
    commodity: input.commodity,
    foundNew: true,
    note: "Calon pembeli baru dari Google Maps (Apify) disimpan dengan status perlu_ditinjau (belum terverifikasi, belum tentu membeli jumlah besar).",
    ...(await listOfferableBuyers(farmerId, runId, input.commodity)),
  };
}

// Ambil harga dari pesan petani (mis. "70000", "70.000", "70rb", "14,5 ribu", "1,5 juta").
// Bukan harga: volume (kg, ton, ...), harga per satuan selain kg, tahun 4 digit polos (1900–2100), dan angka di bawah 1.000.
export function angkaDariTeks(teks: string): Set<number> {
  const out = new Set<number>();
  const re = /(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(ribu|rb|k|juta|jt)?\b/gi;
  for (const m of teks.matchAll(re)) {
    const awal = m.index ?? 0;
    const sisa = teks.slice(awal + m[0].length);
    const sebelum = teks.slice(Math.max(0, awal - 4), awal);
    // "/kg" berarti harga per kg; selain itu satuan berat menandai volume atau harga per satuan lain.
    if (/^\s*(?:(?:kilogram|kilo|kg|ton|kuintal|kwintal)\b|(?:\/|per\s)\s*(?:ton|kuintal|kwintal)\b)/i.test(sisa))
      continue;
    const mentah = m[1];
    const satuan = m[2]?.toLowerCase();
    const pengali = !satuan ? 1 : satuan.startsWith("j") ? 1_000_000 : 1000;
    const n = /\.\d{3}(?!\d)/.test(mentah) && !mentah.includes(",")
      ? Number(mentah.replace(/\./g, ""))
      : Number(mentah.replace(",", "."));
    const harga = Math.round(n * pengali);
    const sepertiTahun =
      !satuan &&
      /^\d{4}$/.test(mentah) &&
      harga >= 1900 &&
      harga <= 2100 &&
      !/rp\.?\s*$/i.test(sebelum) &&
      !/^\s*(?:\/|per\s)\s*(?:kg|kilo|kilogram)\b/i.test(sisa);
    if (sepertiTahun || (!satuan && /^-\d/.test(sisa))) continue;
    if (harga >= 1000) out.add(harga);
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
  // Harga sering disebut petani di giliran sebelumnya ("ke Hafidz aja" tidak mengulang angkanya).
  const lama = await runSebelumnya(runId);
  const lamaRes = lama.length ? await db.from("agent_runs").select("input_text").in("id", lama) : { data: [], error: null };
  if (lamaRes.error) throw new Error(lamaRes.error.message);
  const teks = [runRes.data, ...(lamaRes.data ?? [])];
  if (teks.some((r) => angkaDariTeks(String(r?.input_text ?? "")).has(input.pricePerKg))) return "petani";
  const komoditas = input.commodity.trim().toLowerCase();
  const cocokEstimasi = (stepRes.data ?? []).some((s) => {
    const o = (s.result as { response?: { output?: { commodity?: string; usang?: boolean; ranking?: { suggestedPrice?: number; usang?: boolean }[] } } })?.response?.output;
    const dari = String(o?.commodity ?? "").trim().toLowerCase();
    // Estimasi jenis/mutu (mis. "Beras Kualitas Medium") sah untuk komoditas induknya ("Beras").
    return (dari === komoditas || dari.startsWith(`${komoditas} `)) &&
      // Usang dinilai per kota; hasil lama tanpa tanda per kota memakai tanda keseluruhan.
      (o?.ranking ?? []).some((r) => !(r.usang ?? o?.usang) && Number(r.suggestedPrice) === input.pricePerKg);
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

// Syarat draf bisa disetujui; mengembalikan pembelinya.
async function periksaDraf(o: { prospect_id: unknown; commodity: string; volume_kg: unknown; need_date: string | null }, farmerId: string) {
  if (o.need_date && o.need_date < hariIni())
    throw new Error("Tanggal kebutuhan penawaran sudah lewat; buat penawaran baru");
  const kurang = await cekStok(farmerId, o.commodity, Number(o.volume_kg));
  if (kurang) throw new Error(kurang);
  return pembeliMilik(farmerId, Number(o.prospect_id));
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
  const buyer = await periksaDraf(o, farmerId);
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
export async function offerApprovalParams(offerId: number, runId: string, farmerId: string) {
  await ambilDraf(offerId, runId, farmerId);
  return loadOffer(offerId, runId, farmerId);
}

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
  const baris = await getSupabase().from("prospect_offers").select("prospect_id").eq("id", offerId).single();
  if (baris.error) throw new Error(baris.error.message);
  const { kirimLewat: saluran } = await pembeliMilik(farmerId, Number(baris.data.prospect_id));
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
    kirimLewat: saluran,
    note: "Pesan belum terkirim; petani menghubungi pembeli sendiri sesuai kirimLewat.",
    ...offer,
  };
}
