import { z } from "zod";
import { hariIni } from "./prospek";
import { getSupabase } from "./supabase";

export const STATUS_LOT = [
  "perencanaan",
  "menunggu",
  "siap",
  "selesai",
] as const;
export const MUTU = [
  "Grade A",
  "Grade A/B",
  "Grade B",
  "Estimasi Mutu",
] as const;
export type StatusLot = (typeof STATUS_LOT)[number];

export type Lot = {
  id: number;
  commodity: string;
  location: string;
  status: StatusLot;
  grade: string;
  volume_kg: number;
  harvest_date: string;
  actual_date: string | null;
};
export type Kesepakatan = { commodity: string; volume: number; buyer: string };
export type LotTampil = Lot & { dialokasikan: number; pembeli: string[] };

const dipetik = (s: StatusLot) => s === "siap" || s === "selesai";

// Alokasi diturunkan dari kesepakatan per komoditas: lot selesai menyerapnya lebih dulu
// (sudah dikirim), lalu lot siap, masing-masing dari yang paling lama dipetik.
export function alokasikan(lots: Lot[], sepakat: Kesepakatan[]): LotTampil[] {
  const sisa = sepakat.map((k) => ({ ...k }));
  const hasil: LotTampil[] = lots.map((l) => ({
    ...l,
    dialokasikan: 0,
    pembeli: [],
  }));
  const urut = hasil
    .filter((l) => dipetik(l.status))
    .sort(
      (a, b) =>
        Number(b.status === "selesai") - Number(a.status === "selesai") ||
        (a.actual_date ?? "").localeCompare(b.actual_date ?? "") ||
        a.id - b.id,
    );
  const sama = (a: string, b: string) =>
    a.trim().toLowerCase() === b.trim().toLowerCase();
  for (const lot of urut)
    for (const k of sisa) {
      const ambil = Math.min(k.volume, lot.volume_kg - lot.dialokasikan);
      if (ambil <= 0 || !sama(k.commodity, lot.commodity)) continue;
      k.volume -= ambil;
      lot.dialokasikan += ambil;
      if (!lot.pembeli.includes(k.buyer)) lot.pembeli.push(k.buyer);
    }
  return hasil;
}

export function ringkasPanen(lots: LotTampil[]) {
  const jumlah = (d: LotTampil[], f: (l: LotTampil) => number) =>
    d.reduce((n, l) => n + f(l), 0);
  const siap = lots.filter((l) => l.status === "siap");
  const belum = lots.filter((l) => !dipetik(l.status));
  return {
    siap: jumlah(siap, (l) => l.volume_kg),
    bebas: jumlah(siap, (l) => l.volume_kg - l.dialokasikan),
    dialokasikan: jumlah(siap, (l) => l.dialokasikan),
    pembeli: new Set(siap.flatMap((l) => l.pembeli)).size,
    estimasi: jumlah(belum, (l) => l.volume_kg),
    komoditas: new Set(
      [...siap, ...belum].map((l) => l.commodity.toLowerCase()),
    ).size,
  };
}

// Lot siap yang habis dialokasikan tampil "selesai". Tidak disimpan: kesepakatan batal = kembali siap.
export const statusTampil = (l: LotTampil): StatusLot =>
  l.status === "siap" && l.dialokasikan >= l.volume_kg ? "selesai" : l.status;

// Total kg yang sudah dipetik per komoditas, termasuk yang sudah terjual.
// `sejak` = awal musim per komoditas; tanpa itu semua lot dihitung.
export function totalDipanen(
  lots: LotTampil[],
  sejak = new Map<string, string>(),
) {
  const total = new Map<string, number>();
  for (const l of lots.filter((x) => dipetik(x.status))) {
    const k = l.commodity.trim().toLowerCase();
    if ((l.actual_date ?? "") < (sejak.get(k) ?? "")) continue;
    total.set(k, (total.get(k) ?? 0) + l.volume_kg);
  }
  return total;
}

// Tanggal tanam tertua per komoditas. Satu lahan tanpa tanggal = komoditas itu tidak dibatasi.
// shortcut: catatan panen tidak terikat ke lahan, jadi batasnya per komoditas; ikat lot ke lahan bila perlu per lahan.
export function awalMusim(tanam: { commodity: string; plantedOn: string }[]) {
  const awal = new Map<string, string>();
  for (const t of tanam) {
    const k = t.commodity.trim().toLowerCase();
    const lama = awal.get(k);
    awal.set(k, lama === undefined || t.plantedOn < lama ? t.plantedOn : lama);
  }
  for (const [k, v] of awal) if (!v) awal.delete(k);
  return awal;
}

// Kg yang benar-benar bisa dijual per komoditas (sudah dipanen, belum dialokasikan).
export function stokBebas(lots: LotTampil[]) {
  const stok = new Map<string, number>();
  for (const l of lots) {
    const k = l.commodity.trim().toLowerCase();
    stok.set(
      k,
      (stok.get(k) ?? 0) +
        (l.status === "siap" ? l.volume_kg - l.dialokasikan : 0),
    );
  }
  return stok;
}

// Kg yang sedang ditawarkan ke pembeli (disetujui/terkirim/negosiasi), per komoditas.
// Tidak mengunci stok: hanya untuk peringatan janji ganda saat menyetujui.
export function sedangDitawarkan(
  offers: { commodity: string; volume_kg: number | string; status: string; is_current?: boolean }[],
) {
  const total = new Map<string, number>();
  for (const o of offers) {
    if (o.is_current === false || !["disetujui", "terkirim", "negosiasi"].includes(o.status)) continue;
    const k = o.commodity.trim().toLowerCase();
    total.set(k, (total.get(k) ?? 0) + Number(o.volume_kg));
  }
  return total;
}

// Pesan galat bila volume melebihi stok bebas; null = cukup. Gagal baca stok = ditolak.
// Cek ini untuk pesan yang jelas; yang atomik saat "Sepakat" ada di migrasi 0041.
export async function cekStok(
  farmerId: string | number,
  commodity: string,
  volume: number,
) {
  let lots: LotTampil[];
  try {
    lots = await muatPanen(String(farmerId));
  } catch (e) {
    console.error("cek stok:", e);
    return "Gagal memeriksa stok. Coba lagi.";
  }
  const bebas = stokBebas(lots).get(commodity.trim().toLowerCase()) ?? 0;
  return volume > bebas
    ? `Stok siap jual ${commodity} hanya ${bebas.toLocaleString("id-ID")} kg, penawaran ${volume.toLocaleString("id-ID")} kg. Periksa Data Panen.`
    : null;
}

// Lot tidak boleh diubah/dihapus bila alokasi kesepakatan jadi tidak tertampung; null = aman.
async function alokasiHilang(farmerId: string, id: number) {
  let lots: LotTampil[];
  try {
    lots = await muatPanen(farmerId);
  } catch (e) {
    console.error("cek alokasi:", e);
    return "Gagal memeriksa alokasi. Coba lagi.";
  }
  const lot = lots.find((l) => l.id === Number(id));
  if (!lot?.dialokasikan) return null;
  const sejenis = lots.filter(
    (l) =>
      dipetik(l.status) &&
      l.commodity.trim().toLowerCase() === lot.commodity.trim().toLowerCase(),
  );
  const terpakai = sejenis.reduce((n, l) => n + l.dialokasikan, 0);
  const sisa = sejenis.reduce(
    (n, l) => n + (l.id === lot.id ? 0 : l.volume_kg),
    0,
  );
  return sisa < terpakai
    ? `Lot ini sudah dialokasikan ke ${lot.pembeli.join(", ")}. Batalkan kesepakatannya dulu di Penawaran.`
    : null;
}

export async function hapusLot(farmerId: string, id: number) {
  const hilang = await alokasiHilang(farmerId, id);
  if (hilang) return { ok: false as const, galat: hilang };
  // Filter farmer_id wajib: server memakai service role, jadi RLS tidak melindungi.
  const { data, error } = await getSupabase()
    .from("harvest_lots")
    .delete()
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .select("id");
  return !error && data?.length
    ? { ok: true as const }
    : { ok: false as const, galat: "Gagal menghapus." };
}

export async function muatPanen(farmerId: string) {
  const db = getSupabase();
  const [lot, sepakat] = await Promise.all([
    db
      .from("harvest_lots")
      .select(
        "id,commodity,location,status,grade,volume_kg,harvest_date,actual_date",
      )
      .eq("farmer_id", farmerId)
      .order("harvest_date", { ascending: true }),
    db
      .from("prospect_offers")
      .select("commodity,volume_kg,buyer_prospects(name)")
      .eq("farmer_id", farmerId)
      .eq("status", "kesepakatan")
      .order("id"),
  ]);
  const galat = lot.error ?? sepakat.error;
  if (galat) throw new Error(galat.message);
  return alokasikan(
    (lot.data ?? []).map((l: any) => ({
      ...l,
      id: Number(l.id),
      volume_kg: Number(l.volume_kg),
    })),
    (sepakat.data ?? []).map((o: any) => ({
      commodity: o.commodity,
      volume: Number(o.volume_kg),
      buyer: o.buyer_prospects?.name ?? "-",
    })),
  );
}

const Baru = z
  .object({
    commodity: z.string().trim().min(1).max(80),
    location: z.string().trim().min(1).max(120),
    status: z.enum(STATUS_LOT),
    grade: z.enum(MUTU),
    // "6.000" berarti enam ribu, bukan 6.
    volume_kg: z.preprocess((v) => (typeof v === "string" ? bacaKg(v) : v), z.coerce.number().positive().max(100000)),
    harvest_date: z.iso.date(),
  })
  .refine(
    (l) => !dipetik(l.status) || l.harvest_date <= hariIni(),
    "Hasil yang sudah dipetik tidak bisa bertanggal di masa depan.",
  );

export async function tambahLot(farmerId: string, raw: unknown) {
  const p = Baru.safeParse(raw);
  if (!p.success)
    return {
      ok: false as const,
      galat:
        p.error.issues.find((i) => i.code === "custom")?.message ??
        "Isian belum lengkap atau tidak sah.",
    };
  const { error } = await getSupabase()
    .from("harvest_lots")
    .insert({
      ...p.data,
      farmer_id: farmerId,
      actual_date: dipetik(p.data.status) ? p.data.harvest_date : null,
    });
  if (error) console.error("tambah lot:", error.message);
  return error
    ? { ok: false as const, galat: "Gagal menyimpan." }
    : { ok: true as const };
}

// Isian kg gaya Indonesia: titik = ribuan, koma = desimal.
export const bacaKg = (teks: string) =>
  Number(
    teks
      .trim()
      .replace(/\.(?=\d{3}(\D|$))/g, "")
      .replace(",", "."),
  );

const Volume = z.number().positive().max(100000).optional();

// `volume` = hasil nyata, hanya dipakai saat lot pertama kali dikonfirmasi sudah dipetik.
export async function ubahStatusLot(
  farmerId: string,
  id: number,
  raw: string,
  volume?: unknown,
) {
  const s = z.enum(STATUS_LOT).safeParse(raw);
  const gagal = { ok: false as const, galat: "Gagal mengubah status." };
  if (!s.success) return gagal;
  const kg = Volume.safeParse(volume);
  if (!kg.success)
    return {
      ok: false as const,
      galat: "Jumlah panen harus lebih dari 0 dan paling banyak 100.000 kg.",
    };
  const db = getSupabase();
  // Filter farmer_id wajib: server memakai service role, jadi RLS tidak melindungi.
  const { data: lama } = await db
    .from("harvest_lots")
    .select("actual_date")
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .maybeSingle();
  if (!lama) return gagal;
  const hilang = dipetik(s.data) ? null : await alokasiHilang(farmerId, id);
  if (hilang) return { ok: false as const, galat: hilang };
  const { error } = await db
    .from("harvest_lots")
    .update({
      status: s.data,
      actual_date: dipetik(s.data) ? (lama.actual_date ?? hariIni()) : null,
      ...(kg.data !== undefined &&
        dipetik(s.data) &&
        !lama.actual_date && { volume_kg: kg.data }),
    })
    .eq("id", id)
    .eq("farmer_id", farmerId);
  return error ? gagal : { ok: true as const };
}
