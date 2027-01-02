import { angkaRupiah } from "./pricing";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { fetchApify } from "./apify";
import { wilayahCari } from "./wilayahCari";
import { idKesepakatan, type Rute } from "./jadwal";
import { jarakTerdekat, tahapPembeli } from "./matching";
import { cekStok, muatPanen, stokBebas } from "./panen";
import { getSupabase } from "./supabase";
import { titikDariKoordinat } from "./wilayah";

const Lat = z.number().min(-90).max(90);
const Lng = z.number().min(-180).max(180);
const Titik = z.object({ lat: Lat, lng: Lng });

const Prospek = z.object({
  name: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(60),
  location: z.string().trim().min(1).max(120),
  commodity: z.string().trim().min(1).max(80),
  volume_kg: z.coerce.number().positive().nullable().catch(null),
  source: z.string().trim().min(1).max(80),
  lat: Lat.nullable().catch(null),
  lng: Lng.nullable().catch(null),
});

export const hariIni = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

export async function daftarProspek(farmerId: string | number) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select("id,name,type,location,commodity,volume_kg,source,status,need_date,price_per_kg,phone,email,lat,lng,created_at,qualified_at,qualified_note,verified_at,verify_method,verify_note,demand_kg,demand_until,demand_note,prospect_offers(id,commodity,volume_kg,price_per_kg,need_date,message,status,approved_at,sent_at,is_current,counter_price,created_at)")
    .eq("farmer_id", farmerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  // Baris prospek hanya menampilkan penawaran yang masih berlaku; sisanya riwayat.
  return (data ?? []).map((baris) => {
    // Tahap negosiasi sudah dihapus; data lama berstatus itu tampil sebagai menunggu balasan.
    const p = { ...baris, prospect_offers: baris.prospect_offers.map((x) => (x.status === "negosiasi" ? { ...x, status: "terkirim" } : x)) };
    const berlaku = p.prospect_offers.filter((x) => x.is_current && x.status !== "ditolak" && x.status !== "kesepakatan");
    const o = berlaku.find((x) => x.commodity === p.commodity) ?? berlaku[0];
    // Status lama tidak punya bukti konfirmasi buyer, jadi jangan tampilkan sebagai aktif.
    const kedaluwarsa = p.status === "aktif" && !!p.need_date && p.need_date < hariIni();
    return { ...p, tahap: tahapPembeli(p, hariIni()), status: p.status === "aktif" ? "berminat" : p.status, kedaluwarsa, offer_id: o?.id ?? null, offer_message: o?.message ?? null, offer_approved_at: o?.approved_at ?? null, offer_sent_at: o?.sent_at ?? null, offer_status: o?.status ?? null,
      offer_volume_kg: o?.volume_kg ?? null, offer_price_per_kg: o?.price_per_kg ?? null };
  });
}

// Pilihan komoditas prospek: sama dengan profil, supaya cocok dengan nama di Data Panen.
export async function komoditasPetani(farmerId: string | number) {
  const { data, error } = await getSupabase().from("farmer_crops").select("commodity,active").eq("farmer_id", farmerId);
  if (error) throw new Error(error.message);
  return (data ?? []).filter((c) => c.active !== false).map((c) => String(c.commodity));
}

export async function tambahProspek(farmerId: string | number, raw: unknown) {
  const p = Prospek.safeParse(raw);
  if (!p.success) return { ok: false as const, galat: "Isian belum lengkap." };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .upsert({ ...p.data, farmer_id: farmerId }, { onConflict: "farmer_id,name,location,commodity", ignoreDuplicates: true })
    .select("id");
  // baru=false: nama, lokasi, dan komoditas sudah ada, tidak ada yang ditulis.
  if (error) console.error("tambah prospek:", error.message);
  return error ? { ok: false as const, galat: "Gagal menyimpan." } : { ok: true as const, baru: !!data?.length };
}

const Status = z.enum(["perlu_ditinjau", "berminat", "tidak_berminat"]);

export async function ubahStatusProspek(farmerId: string | number, id: number, raw: string) {
  const status = Status.safeParse(raw);
  if (!status.success) return { ok: false as const };
  // Filter farmer_id wajib: server memakai service role, jadi RLS tidak melindungi.
  const { data, error } = await getSupabase().from("buyer_prospects").update({ status: status.data }).eq("id", id).eq("farmer_id", farmerId).select("id");
  // Nol baris = prospek sudah tidak ada atau bukan milik petani ini.
  return { ok: !error && !!data?.length };
}

export async function hapusProspek(farmerId: string | number, id: number) {
  const db = getSupabase();
  const { data } = await db.from("buyer_prospects").select("prospect_offers(id)").eq("id", id).eq("farmer_id", farmerId).maybeSingle();
  if (!data) return { ok: false as const, galat: "Pembeli tidak ditemukan." };
  // Penghapusan ikut menghapus penawaran (on delete cascade), jadi riwayat jual harus dijaga di sini.
  if (data.prospect_offers.length) return { ok: false as const, galat: "Sudah punya penawaran, tidak bisa dihapus." };
  const { error } = await db.from("buyer_prospects").delete().eq("id", id).eq("farmer_id", farmerId);
  return error ? { ok: false as const, galat: "Gagal menghapus." } : { ok: true as const };
}

// Belum ada jalur konfirmasi buyer, jadi tanggal kebutuhan tidak ditulis ke penawaran atau pesan ke buyer.
export const tanggalButuh = (_p: { status: string; need_date: string | null }) => null;

export function pesanPenawaran(o: { buyerName: string; farmerName: string; commodity: string; volumeKg: number; pricePerKg: number; needDate: string | null }) {
  const angka = (n: number) => n.toLocaleString("id-ID");
  return [
    `Yth. ${o.buyerName},`,
    "",
    `Perkenalkan, saya ${o.farmerName}, petani ${o.commodity}. Dengan ini saya mengajukan penawaran pasokan:`,
    "",
    `Komoditas: ${o.commodity}`,
    `Volume: ${angka(o.volumeKg)} kg`,
    `Harga: Rp ${angka(o.pricePerKg)}/kg`,
    `Total: Rp ${angka(o.volumeKg * o.pricePerKg)}`,
    ...(o.needDate ? [`Kebutuhan tanggal: ${new Date(o.needDate).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" })}`] : []),
    "",
    "Waktu dan cara pengiriman dapat kita sepakati bersama. Apabila berminat, mohon konfirmasinya.",
    "",
    "Terima kasih.",
    "",
    "Hormat saya,",
    o.farmerName,
  ].join("\n");
}

// Angka gaya Indonesia: titik sebelum tiga digit = ribuan, koma = desimal.
const bacaAngka = (s: string) => Number((/\.\d{3}(?!\d)/.test(s) ? s.replace(/\./g, "") : s).replace(",", "."));
const PENGALI: Record<string, number> = { ribu: 1e3, rb: 1e3, k: 1e3, juta: 1e6, jt: 1e6 };

// Ongkir bukan bagian dari angka penawaran, jadi nominalnya tidak ikut dicek.
const ONGKIR = /\b(?:ongkir|ongkos kirim)\s*(?::|sebesar)?\s*Rp\.?\s*\d+(?:[.,]\d+)*(?:\s*(?:ribu|rb|juta|jt|k)\b)?/gi;

// Pesan ke pembeli wajib menyebut harga dan volume yang tercatat, tanpa angka Rp atau kg lain (total boleh).
export function pesanCocok(teks: string, volumeKg: number, pricePerKg: number) {
  const pesan = teks.replace(ONGKIR, "");
  const rupiah = [...pesan.matchAll(/\bRp\.?\s*(\d+(?:[.,]\d+)*)(?:\s*(ribu|rb|juta|jt|k)\b)?/gi)]
    .map((m) => bacaAngka(m[1]) * (PENGALI[m[2]?.toLowerCase()] ?? 1));
  const berat = [...pesan.matchAll(/(\d+(?:[.,]\d+)*)\s*(?:kg|kilogram|kilo)\b/gi)].map((m) => bacaAngka(m[1]));
  return rupiah.includes(pricePerKg) && rupiah.every((r) => r === pricePerKg || r === pricePerKg * volumeKg) &&
    berat.length > 0 && berat.every((b) => b === volumeKg);
}

export const GALAT_ANGKA = (volumeKg: number, pricePerKg: number) =>
  `Pesan harus menyebut ${volumeKg.toLocaleString("id-ID")} kg dan Rp ${pricePerKg.toLocaleString("id-ID")}/kg sesuai angka penawaran, tanpa angka kg atau Rp lain (kecuali ongkir, tulis: ongkir Rp ...).`;

const Nilai = z.object({ volume_kg: z.coerce.number().positive(), price_per_kg: z.preprocess(angkaRupiah, z.number().positive()) });

// Prospek mana pun boleh ditawari, kecuali yang ditandai "tidak_berminat".
async function prospekDitawari(farmerId: string | number, id: number) {
  const { data } = await getSupabase()
    .from("buyer_prospects")
    .select("name,commodity,volume_kg,need_date,price_per_kg,status")
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .neq("status", "tidak_berminat")
    .maybeSingle();
  return data;
}

// Melindungi kuota Gemini dari satu akun; panggilan yang gagal tetap dihitung.
const BATAS_SUSUN_HARIAN = 20;

// Draf saja, tidak disimpan. Petani membaca dan mengubahnya sebelum menyetujui.
export async function drafPenawaranProspek(farmerId: string | number, id: number, petani: string, nilai: unknown) {
  const n = Nilai.safeParse(nilai);
  if (!n.success) return { ok: false as const, galat: "Isi volume dan harga (lebih dari 0)." };
  const p = await prospekDitawari(farmerId, id);
  if (!p) return { ok: false as const, galat: "Pembeli tidak ditemukan atau tidak berminat." };
  const cadangan = pesanPenawaran({
    buyerName: p.name, farmerName: petani, commodity: p.commodity,
    volumeKg: n.data.volume_kg, pricePerKg: n.data.price_per_kg, needDate: tanggalButuh(p),
  });
  const { GEMINI_API_KEY: apiKey, GEMINI_MODEL: model } = process.env;
  if (!apiKey || !model) return { ok: true as const, draf: cadangan };
  try {
    // Gagal cek jatah = jangan panggil Gemini.
    const jatah = await getSupabase().rpc("claim_offer_draft", { p_farmer_id: farmerId, p_limit: BATAS_SUSUN_HARIAN });
    if (jatah.error) throw new Error(jatah.error.message);
    if (!jatah.data)
      return { ok: true as const, draf: cadangan, catatan: `Batas ${BATAS_SUSUN_HARIAN} susunan AI per hari sudah tercapai. Pesan ini dari templat.` };
    const res = await new GoogleGenAI({ apiKey }).models.generateContent({
      model,
      contents:
        `Perhalus pesan penawaran bisnis berikut dalam bahasa Indonesia yang profesional dan sopan. ` +
        `Pertahankan salam, rincian per baris, dan penutup. Jangan memakai emoji. ` +
        `Jangan menambah fakta, janji, atau angka. Jawab hanya isi pesannya.\n\n${cadangan}`,
    });
    const rapi = res.text?.trim();
    // Templat tidak memuat ongkir, jadi ongkir dari AI adalah karangan.
    return { ok: true as const, draf: rapi && !/ongkir|ongkos/i.test(rapi) && pesanCocok(rapi, n.data.volume_kg, n.data.price_per_kg) ? rapi : cadangan };
  } catch (e) {
    console.error("draf penawaran:", e);
    return { ok: true as const, draf: cadangan };
  }
}

// Mengisi draf yang masih berlaku, atau membuat penawaran baru. Tanpa `nilai`, angka draf lama dipakai.
async function tulisPenawaran(farmerId: string | number, id: number, raw: string, status: "persetujuan" | "disetujui", nilai?: unknown, offerId?: number) {
  const pesan = z.string().trim().min(1).max(1000).safeParse(raw);
  if (!pesan.success) return { ok: false as const, galat: "Pesan kosong atau terlalu panjang." };
  const angka = nilai === undefined ? null : Nilai.safeParse(nilai);
  if (angka && !angka.success) return { ok: false as const, galat: "Isi volume dan harga (lebih dari 0)." };
  const gagal = { ok: false as const, galat: "Gagal menyimpan." };
  const db = getSupabase();
  const p = await prospekDitawari(farmerId, id);
  if (!p) return { ok: false as const, galat: "Pembeli tidak ditemukan atau tidak berminat." };
  // Persetujuan belum berarti terkirim: sent_at baru diisi lewat tandaiTerkirimProspek.
  const isi = { message: pesan.data, status, approved_at: status === "disetujui" ? new Date().toISOString() : null, sent_at: null };
  // Satu pembeli bisa punya penawaran untuk beberapa komoditas: sentuh satu saja.
  const [kolom, isiKolom] = offerId ? ["id", offerId] as const : ["commodity", p.commodity] as const;
  const menyetujui = status === "disetujui";
  let draf: { commodity: string; volume_kg: number; price_per_kg: number; need_date: string | null } | null = null;
  if (!angka || (menyetujui && offerId)) {
    const { data: d } = await db.from("prospect_offers").select("commodity,volume_kg,price_per_kg,need_date")
      .eq("prospect_id", id).eq(kolom, isiKolom).eq("farmer_id", farmerId).eq("is_current", true).eq("status", "persetujuan").maybeSingle();
    draf = d;
    if (!angka && d?.need_date && d.need_date < hariIni())
      return { ok: false as const, galat: "Tanggal penawaran sudah lewat. Susun ulang di Jaringan Pembeli." };
  }
  const volume = angka?.data.volume_kg ?? draf?.volume_kg;
  const harga = angka?.data.price_per_kg ?? draf?.price_per_kg;
  if (volume && harga && !pesanCocok(pesan.data, Number(volume), Number(harga)))
    return { ok: false as const, galat: GALAT_ANGKA(Number(volume), Number(harga)) };
  if (volume) {
    const kurang = await cekStok(farmerId, draf?.commodity ?? p.commodity, Number(volume));
    if (kurang) return { ok: false as const, galat: kurang };
  }
  const { data, error } = await db
    .from("prospect_offers")
    // Angka baru berarti pesan disusun ulang, jadi tanggalnya ikut disegarkan.
    .update(angka ? { ...isi, ...angka.data, need_date: tanggalButuh(p) } : isi)
    .eq("prospect_id", id)
    .eq(kolom, isiKolom)
    .eq("farmer_id", farmerId)
    .eq("is_current", true)
    .eq("status", "persetujuan")
    .select("id");
  if (error) return gagal;
  if (data?.length) return { ok: true as const };
  if (offerId) return { ok: false as const, galat: "Penawaran sudah berubah. Muat ulang halaman." };
  const n = angka ?? Nilai.safeParse(tanggalButuh(p) ? p : {});
  if (!n.success) return { ok: false as const, galat: "Buka Buat Penawaran di Jaringan Pembeli, lalu isi volume dan harga." };
  if (!pesanCocok(pesan.data, n.data.volume_kg, n.data.price_per_kg))
    return { ok: false as const, galat: GALAT_ANGKA(n.data.volume_kg, n.data.price_per_kg) };
  // Sudah disetujui atau sepakat: indeks unik menolak baris kedua.
  const baru = await db.from("prospect_offers").insert({
    ...isi, ...n.data, commodity: p.commodity, need_date: tanggalButuh(p), farmer_id: farmerId, prospect_id: id,
  });
  return baru.error ? gagal : { ok: true as const };
}

export async function setujuiPenawaranProspek(farmerId: string | number, id: number, raw: string, nilai?: unknown, offerId?: number) {
  return tulisPenawaran(farmerId, id, raw, "disetujui", nilai, offerId);
}

export async function simpanDrafProspek(farmerId: string | number, id: number, raw: string, nilai?: unknown, offerId?: number) {
  return tulisPenawaran(farmerId, id, raw, "persetujuan", nilai, offerId);
}

// Petani sendiri yang mengirim lewat WhatsApp/email lalu menandainya di sini.
export async function tandaiTerkirimProspek(farmerId: string | number, id: number) {
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .update({ status: "terkirim", sent_at: new Date().toISOString() })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .eq("is_current", true)
    .eq("status", "disetujui")
    .select("id");
  return !error && data?.length
    ? { ok: true as const }
    : { ok: false as const, galat: "Hanya penawaran yang sudah disetujui yang bisa dicatat sebagai dikirim." };
}

// Tahap tujuan -> tahap asal yang sah. "disetujui" lewat setujuiPenawaranProspek, "terkirim" lewat tandaiTerkirimProspek.
const ASAL: Record<string, string[]> = {
  kesepakatan: ["terkirim", "negosiasi"],
  ditolak: ["persetujuan", "disetujui", "terkirim", "negosiasi", "kesepakatan"], // dari kesepakatan = batal
};

const Sepakat = z.object({
  need_date: z.iso.date().refine((t) => t >= hariIni()),
  // shortcut: memakai kolom counter_price agar tanpa migrasi; pisahkan ke agreed_price bila perlu menyimpan dua angka sekaligus.
  counter_price: z.preprocess((v) => (v === "" || v === undefined ? undefined : angkaRupiah(v)), z.number().positive().optional()),
});

export async function ubahPenawaranProspek(farmerId: string | number, id: number, ke: string, balasan?: unknown) {
  if (!Object.hasOwn(ASAL, ke)) return { ok: false as const };
  const s = ke === "kesepakatan" ? Sepakat.safeParse(balasan) : null;
  if (s && !s.success) return { ok: false as const, galat: "Isi tanggal kirim (hari ini atau sesudahnya) dan harga akhir lebih dari 0." };
  if (ke === "ditolak") {
    // Barang yang sedang dikirim atau sudah diterima tidak bisa dibatalkan: jadwal, riwayat, dan stok harus tetap cocok.
    const j = await getSupabase().from("farmer_schedules").select("data").eq("farmer_id", farmerId).maybeSingle();
    if (j.error) return { ok: false as const, galat: "Gagal memeriksa jadwal. Coba lagi." };
    const jadwal = j.data?.data as { activeShipments?: { dealId?: string }[]; historyShipments?: { dealId?: string }[] } | undefined;
    const ada = (d?: { dealId?: string }[]) => d?.some((r) => r.dealId === idKesepakatan(id));
    if (ada(jadwal?.activeShipments))
      return { ok: false as const, galat: "Barang sedang dikirim, kesepakatan tidak bisa dibatalkan." };
    if (ada(jadwal?.historyShipments))
      return { ok: false as const, galat: "Pengiriman sudah selesai, kesepakatan tidak bisa dibatalkan." };
  }
  if (ke === "kesepakatan") {
    const o = await getSupabase().from("prospect_offers").select("commodity,volume_kg").eq("id", id).eq("farmer_id", farmerId).maybeSingle();
    if (o.error || !o.data) return { ok: false as const, galat: "Penawaran tidak ditemukan." };
    const kurang = await cekStok(farmerId, o.data.commodity, Number(o.data.volume_kg));
    if (kurang) return { ok: false as const, galat: kurang };
  }
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .update({
      status: ke,
      ...(s ? { need_date: s.data.need_date, ...(s.data.counter_price !== undefined && { counter_price: s.data.counter_price }) } : {}),
    })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .in("status", ASAL[ke])
    .select("id");
  // Penjaga atomik di database (migrasi 0041): kesepakatan lain lebih dulu memakai stoknya.
  if (error?.message.includes("stok_tidak_cukup"))
    return { ok: false as const, galat: "Stok sudah terpakai kesepakatan lain. Periksa Data Panen." };
  return { ok: !error && !!data?.length };
}

const Kontak = z.object({
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/),
  email: z.union([z.literal(""), z.email().max(120)]),
});

export async function simpanKontakProspek(farmerId: string | number, id: number, raw: unknown) {
  const k = Kontak.safeParse(raw);
  if (!k.success) return { ok: false as const, galat: "Nomor atau email tidak sah." };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .update({ phone: k.data.phone || null, email: k.data.email || null })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .select("id");
  // Nol baris = prospek sudah tidak ada atau bukan milik petani ini.
  return error || !data?.length ? { ok: false as const, galat: "Gagal menyimpan." } : { ok: true as const };
}

// Stok bebas dan titik lahan petani, bahan pencocokan.
export async function bahanCocok(farmerId: string | number) {
  const [lots, lahan] = await Promise.all([
    muatPanen(String(farmerId)),
    getSupabase().from("farmer_lands").select("commodity,coords").eq("farmer_id", farmerId),
  ]);
  if (lahan.error) throw new Error(lahan.error.message);
  return {
    stok: stokBebas(lots),
    lahan: (lahan.data ?? []).flatMap((l) => {
      const t = titikDariKoordinat(String(l.coords ?? ""));
      return t ? [{ commodity: String(l.commodity), ...t }] : [];
    }),
  };
}

// Asal, tujuan, dan jarak tiap kesepakatan, dari alamat lahan dan pembeli yang tercatat.
export async function rutePengiriman(farmerId: string | number) {
  const [prospek, lahan] = await Promise.all([
    daftarProspek(farmerId),
    getSupabase().from("farmer_lands").select("name,location,commodity,coords").eq("farmer_id", farmerId),
  ]);
  if (lahan.error) throw new Error(lahan.error.message);
  const semua = (lahan.data ?? []).map((l) => ({
    alamat: `${l.name}, ${l.location}`, commodity: String(l.commodity), titik: titikDariKoordinat(String(l.coords ?? "")),
  }));
  const rute: Record<string, Rute> = {};
  for (const p of prospek) {
    const sejenis = semua.filter((l) => l.commodity.trim().toLowerCase() === p.commodity.trim().toLowerCase());
    // Lahan asal = yang terdekat ke pembeli; tanpa koordinat, lahan pertama.
    const calon = (sejenis.length ? sejenis : semua)
      .map((l) => ({ ...l, km: l.titik ? jarakTerdekat(p, [{ commodity: l.commodity, ...l.titik }]) : null }))
      .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity) || 0);
    for (const o of p.prospect_offers)
      if (o.status === "kesepakatan")
        rute[idKesepakatan(o.id)] = { asal: calon[0]?.alamat ?? "", tujuan: `${p.name}, ${p.location}`.slice(0, 500), jarakKm: calon[0]?.km ?? null };
  }
  return rute;
}

const Bukti = z.string().trim().min(5).max(500);
// Petani sendiri yang memeriksa dan mencatat; belum ada operator atau portal pembeli.
const AKSI = {
  kualifikasi: z.object({ catatan: Bukti }),
  verifikasi: z.object({ catatan: Bukti, metode: z.enum(["telepon", "kunjungan", "website", "dokumen"]) }),
  permintaan: z.object({
    catatan: Bukti,
    demand_kg: z.coerce.number().positive().max(1_000_000),
    demand_until: z.iso.date().refine((t) => t >= hariIni()),
  }),
};

export async function majukanPembeli(farmerId: string | number, id: number, aksi: string, raw: unknown) {
  if (!Object.hasOwn(AKSI, aksi)) return { ok: false as const, galat: "Aksi tidak dikenal." };
  const v = AKSI[aksi as keyof typeof AKSI].safeParse(raw);
  if (!v.success) return { ok: false as const, galat: "Isian belum lengkap: catatan minimal 5 huruf, volume lebih dari 0, tanggal tidak boleh lewat." };
  const { catatan, ...d } = v.data as { catatan: string; metode?: string; demand_kg?: number; demand_until?: string };
  const sekarang = new Date().toISOString();
  const isi = aksi === "kualifikasi" ? { qualified_at: sekarang, qualified_note: catatan }
    : aksi === "verifikasi" ? { verified_at: sekarang, verify_method: d.metode, verify_note: catatan }
    : { demand_kg: d.demand_kg, demand_until: d.demand_until, demand_note: catatan, status: "berminat" }; // meminta barang = berminat
  // Syarat tahap ikut di update yang sama, jadi tidak bisa dilompati.
  let q = getSupabase().from("buyer_prospects").update(isi).eq("id", id).eq("farmer_id", farmerId).neq("status", "tidak_berminat");
  if (aksi !== "permintaan") q = q.or("phone.not.is.null,email.not.is.null");
  if (aksi !== "kualifikasi") q = q.not(aksi === "verifikasi" ? "qualified_at" : "verified_at", "is", null);
  const { data, error } = await q.select("id");
  return !error && data?.length
    ? { ok: true as const }
    : { ok: false as const, galat: aksi === "kualifikasi" ? "Isi kontak usaha dulu." : aksi === "verifikasi" ? "Isi kontak dan selesaikan kualifikasi dulu." : "Selesaikan verifikasi dulu." };
}

// Melindungi kredit Apify dari satu akun; pencarian gagal tetap dihitung karena bisa sudah ditagih.
const BATAS_CARI_HARIAN = 5;
// Digilir tiap pencarian agar Google Maps tidak mengembalikan tempat yang sama terus.
const KATA_CARI = ["grosir", "pasar induk", "agen", "distributor"];
const MAKS_BYTE_APIFY = 1_000_000;

// Berhenti membaca begitu melewati batas; keluar dari loop membatalkan stream.
async function bacaTerbatas(res: Response, maks: number) {
  const potongan: Uint8Array[] = [];
  let n = 0;
  for await (const c of res.body ?? []) {
    potongan.push(c);
    n += c.length;
    if (n > maks) break;
  }
  return { teks: Buffer.concat(potongan).subarray(0, maks).toString(), lewat: n > maks };
}

// shortcut: saringan kata kunci pada kategori dan nama tempat; sesuaikan daftarnya bila toko relevan terbuang atau yang asing lolos.
const PANGAN = /grosir|wholesale|pasar|market|sembako|sayur|buah|beras|bumbu|cabai|cabe|bawang|telur|daging|ayam|bahan (makanan|pangan|pokok)|hasil (bumi|tani|pertanian)|swalayan|kelontong|grocer|produce|food|restoran|restaurant|rumah makan|warung makan|kat[ea]ring|catering/i;
const BUKAN_PANGAN = /pakaian|busana|fashion|kosmetik|bangunan|material|elektronik|ponsel|pulsa|bengkel|otomotif|motor\b|mobil\b|mebel|furnitur|plastik|mainan|sepatu|\btas\b|apotek|obat|pupuk|pestisida|benih|bibit|alat (pertanian|tulis)/i;
export const relevan = (teks: string) => PANGAN.test(teks) && !BUKAN_PANGAN.test(teks);

// Cari calon pembeli di Google Maps lewat Apify. Hasil selalu "perlu ditinjau": belum tentu membeli dalam jumlah besar.
export async function cariProspek(farmerId: string | number, wilayah: string, komoditas: string, dariLahan = true) {
  const token = process.env.APIFY_TOKEN;
  if (!token) return { ok: false as const, galat: "APIFY_TOKEN belum diisi." };
  try {
    const jatah = await getSupabase().rpc("claim_prospect_search", { p_farmer_id: farmerId, p_limit: BATAS_CARI_HARIAN });
    if (jatah.error) throw new Error(jatah.error.message);
    if (!jatah.data) return { ok: false as const, galat: `Batas ${BATAS_CARI_HARIAN} pencarian per hari sudah tercapai. Coba lagi besok.` };
    // Sudah termasuk pencarian ini; bila gagal dihitung, pakai kata pertama.
    const { count } = await getSupabase().from("prospect_searches").select("id", { count: "exact", head: true }).eq("farmer_id", farmerId);
    const kata = KATA_CARI[Math.max((count ?? 1) - 1, 0) % KATA_CARI.length];
    // Nama di toko lebih pendek daripada nama di data harga.
    const dicari = /^cabai/i.test(komoditas) ? "cabai" : komoditas.replace(/\s+(ukuran|kualitas)\s.*$/i, "");
    const mulai = Date.now();
    let ada = false;
    // Pindah ke wilayah berikutnya hanya bila belum ada yang baru.
    for (const daerah of await wilayahCari(farmerId, wilayah, komoditas, dariLahan)) {
      // shortcut: berhenti setelah 150 detik agar tidak melewati batas fungsi 300 detik.
      if (Date.now() - mulai > 150_000) break;
      // fields: hanya kolom yang dipakai, supaya respons tetap kecil.
      const res = await fetchApify(token, "https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?fields=title,address,city,categoryName,phone,location", {
        method: "POST",
        // maxCrawledPlacesPerSearch membatasi biaya: Apify menagih per tempat.
        body: JSON.stringify({
          searchStringsArray: [`${kata} ${dicari}`],
          locationQuery: `${daerah}, Indonesia`,
          maxCrawledPlacesPerSearch: 15,
          language: "id",
          skipClosedPlaces: true,
        }),
        signal: AbortSignal.timeout(120_000),
      });
      if (!res.ok) throw new Error(`Apify ${res.status}: ${(await bacaTerbatas(res, 500)).teks}`);
      const badan = await bacaTerbatas(res, MAKS_BYTE_APIFY);
      if (badan.lewat) throw new Error("Respons Apify melewati batas ukuran.");
      const hasil: unknown = JSON.parse(badan.teks);
      let n = 0;
      for (const x of Array.isArray(hasil) ? hasil.slice(0, 15) : []) {
        const lokasi = String(x.address || x.city || daerah).slice(0, 120).trim();
        if (!relevan(`${x.categoryName ?? ""} ${x.title ?? ""}`)) continue;
        const titik = Titik.safeParse(x.location);
        const r = await tambahProspek(farmerId, {
          name: x.title,
          type: x.categoryName || "Usaha",
          location: lokasi,
          commodity: komoditas,
          volume_kg: null,
          source: "Google Maps (Apify)",
          ...titik.data,
        });
        if (r.ok) ada = true;
        if (r.ok && r.baru) n++;
        // Hanya mengisi baris komoditas ini agar tidak memicu reset verifikasi komoditas lain.
        if (r.ok && x.phone)
          await getSupabase().from("buyer_prospects").update({ phone: String(x.phone).slice(0, 30) })
            .eq("farmer_id", farmerId).eq("name", String(x.title).trim()).eq("location", lokasi).eq("commodity", komoditas).is("phone", null);
        if (r.ok && titik.success)
          await getSupabase().from("buyer_prospects").update(titik.data)
            .eq("farmer_id", farmerId).eq("name", String(x.title).trim()).eq("location", lokasi).eq("commodity", komoditas).is("lat", null);
      }
      if (n) return { ok: true as const, wilayah: daerah };
    }
    return { ok: false as const, galat: ada ? "Tidak ada calon pembeli baru: semua hasil sudah ada di daftar Anda." : "Tidak ada calon pembeli ditemukan, termasuk di wilayah sekitar." };
  } catch (e) {
    console.error("cari prospek:", e);
    return { ok: false as const, galat: "Pencarian gagal (cek token atau kredit Apify)." };
  }
}
