// Data halaman Analisis Pasar. Semua angka dari database; yang bukan data diberi penanda (ASUMSI) atau null.
import { z } from "zod";
import { knownCommodities } from "../agent/tools/options";
import { getFarmerProfile, getSettings } from "../agent/tools/context";
import { getPriceSnapshot, getPriceTrend } from "../agent/tools/prices";
import { getWeatherForecast } from "../agent/tools/weather";
import { listLocations } from "./profile";
import { ongkosPerKg } from "./pricing";
import { getSupabase } from "./supabase";

// Nama WFP yang datanya masih diperbarui; nama lama (mis. "Bawang Merah") berhenti di Mei 2024.
const UTAMA = [
  "Cabai Merah Keriting",
  "Cabai Merah Besar",
  "Bawang Merah Ukuran Sedang",
  "Bawang Putih Ukuran Sedang",
  "Beras Kualitas Medium",
  "Gula Lokal",
  "Daging Sapi Kualitas 1",
  "Telur",
  "Daging Ayam",
  "Minyak Goreng",
];

export function pilihKomoditas(
  punyaPetani: string[],
  tersedia: string[],
  maks = 12,
) {
  return [...new Set([...punyaPetani, ...UTAMA, ...tersedia])]
    .filter((k) => tersedia.includes(k))
    .slice(0, maks);
}

export function ubahPersen(seri: { eceran: number }[]) {
  if (seri.length < 2) return null;
  const [lama, baru] = seri.slice(-2);
  return ((baru.eceran - lama.eceran) / lama.eceran) * 100;
}

export type Titik = {
  bulan: string;
  eceran: number;
  grosir: number;
  produsen: number | null;
};

// Label sumber harga terbaru di wilayah itu (grafik tren tetap dari riwayat WFP).
async function sumberTerbaru(commodity: string, wilayah: string | null) {
  let q = getSupabase()
    .from("price_observations")
    .select("source")
    .eq("commodity", commodity)
    .eq("level", "retail");
  q = wilayah ? q.eq("admin2", wilayah) : q.neq("source", "bapanas");
  const { data, error } = await q.order("obs_date", { ascending: false }).limit(1);
  if (error) throw new Error(error.message);
  return String(data?.[0]?.source ?? "");
}

// Data harga hanya berubah saat impor, jadi disimpan 10 menit di memori server. Tidak berisi data pribadi.
const simpanan = new Map<
  string,
  { sampai: number; hasil: ReturnType<typeof komoditas> }
>();
function komoditasTersimpan(...arg: Parameters<typeof komoditas>) {
  const kunci = JSON.stringify(arg);
  const ada = simpanan.get(kunci);
  if (ada && ada.sampai > Date.now()) return ada.hasil;
  const hasil = komoditas(...arg);
  simpanan.set(kunci, { sampai: Date.now() + 10 * 60_000, hasil });
  hasil.catch(() => simpanan.delete(kunci)); // galat tidak disimpan
  return hasil;
}

async function komoditas(
  nama: string,
  asal: string,
  calon: string[],
  faktor: number,
) {
  let wilayah: string | null = asal;
  let eceran = await getPriceTrend({
    commodity: nama,
    admin2List: [asal],
    months: 12,
  });
  if (!eceran.series.length) {
    wilayah = null; // tidak ada data di wilayah petani: pakai rata-rata semua pasar, dan bilang begitu
    eceran = await getPriceTrend({ commodity: nama, months: 12 });
  }
  const filter = wilayah ? [wilayah] : undefined;
  const [grosir, produsen, banding, snap, sumber] = await Promise.all([
    getPriceTrend({
      commodity: nama,
      admin2List: filter,
      months: 12,
      level: "wholesale",
    }),
    getPriceTrend({
      commodity: nama,
      admin2List: filter,
      months: 12,
      level: "producer",
    }),
    getPriceSnapshot({ commodity: nama, admin2List: calon }),
    wilayah
      ? getPriceSnapshot({ commodity: nama, admin2List: [wilayah] })
      : null,
    sumberTerbaru(nama, wilayah),
  ]);
  const peta = (s: { month: string; price: number }[]) =>
    new Map(s.map((p) => [p.month, p.price]));
  const g = peta(grosir.series);
  const p = peta(produsen.series);
  const seri: Titik[] = eceran.series.map((e) => ({
    bulan: e.month,
    eceran: e.price,
    grosir: g.get(e.month) ?? Math.round(e.price * faktor),
    produsen: p.get(e.month) ?? null,
  }));
  return {
    nama,
    wilayah,
    sumber,
    tanggal:
      snap?.date ?? (seri.length ? `${seri[seri.length - 1].bulan}-15` : null),
    grosirAsumsi: !eceran.series.every((e) => g.has(e.month)),
    seri,
    ubahPct: ubahPersen(seri),
    tanggalBanding: banding.date,
    banding: calon
      .flatMap((a) => banding.prices.filter((x) => x.admin2 === a))
      .slice(0, 5)
      .map((x) => ({ wilayah: x.admin2, harga: x.avgPrice })),
  };
}

export async function ambilRiwayat(farmerId: string) {
  const { data, error } = await getSupabase()
    .from("market_analyses")
    .select("id,commodity,region,retail_price,price_date,note,created_at")
    .eq("farmer_id", farmerId)
    .order("created_at", { ascending: false })
    .limit(20);
  // Tabel belum ada (migrasi 0008 belum dijalankan): halaman tetap tampil.
  if (error) {
    console.error("riwayat analisis:", error.message);
    return null;
  }
  return (data ?? []).map((r) => ({
    id: String(r.id),
    komoditas: String(r.commodity),
    wilayah: String(r.region),
    harga: Number(r.retail_price),
    tanggalHarga: String(r.price_date),
    catatan: String(r.note),
    dibuat: String(r.created_at),
  }));
}

export async function ambilAnalisis(farmerId: string) {
  const [profil, tersedia, lokasi, settings, riwayat, cuaca] =
    await Promise.all([
      getFarmerProfile(farmerId),
      knownCommodities(),
      listLocations(),
      getSettings(),
      ambilRiwayat(farmerId),
      getWeatherForecast({ days: 1 }, farmerId).catch(() => null),
    ]);
  const asal = profil.admin2;
  // Daerah petani bisa tanpa pasar; provinsi dari profil.
  const provinsi =
    lokasi.find((l) => l.admin2 === asal)?.admin1 ?? profil.admin1;
  const calon = [
    ...new Set([
      asal,
      ...lokasi.filter((l) => l.admin1 === provinsi).map((l) => l.admin2),
    ]),
  ].slice(0, 15);
  // Satu komoditas per giliran: puluhan kueri sekaligus kena statement timeout di Supabase.
  const daftar = [];
  for (const k of pilihKomoditas(
    profil.crops.map((c) => c.commodity),
    tersedia,
  ))
    daftar.push(
      await komoditasTersimpan(k, asal, calon, settings.wholesaleFactor),
    );
  const hari = cuaca?.days[0];
  return {
    asal,
    komoditas: daftar,
    ongkos: calon.map((wilayah) => ({
      wilayah,
      perKg: ongkosPerKg(asal, wilayah, lokasi),
    })),
    cuaca: hari
      ? {
          lokasi: cuaca.location,
          label: hari.label,
          suhu: `${hari.minTempC}–${hari.maxTempC}°C`,
          keterangan: [...new Set(hari.slots.map((s) => s.desc))].join(", "),
          hujan: hari.rainSlots > 0,
          basi: cuaca.stale,
        }
      : null,
    faktorGrosir: settings.wholesaleFactor,
    riwayat,
  };
}
export type Analisis = Awaited<ReturnType<typeof ambilAnalisis>>;

const Isian = z.object({
  commodity: z.string().min(1).max(80),
  region: z.string().min(1).max(80),
  note: z
    .string()
    .trim()
    .min(1, "Catatan wajib diisi")
    .max(300, "Catatan terlalu panjang"),
});

// farmerId dari sesi. Harga diambil ulang di server, tidak pernah dipercaya dari formulir.
export async function simpanAnalisis(farmerId: string, raw: unknown) {
  const f = Isian.safeParse(raw);
  if (!f.success)
    return { ok: false as const, galat: f.error.issues[0].message };
  const { commodity, region, note } = f.data;
  const snap = await getPriceSnapshot({ commodity, admin2List: [region] });
  const harga = snap.prices[0];
  if (!harga || !snap.date)
    return {
      ok: false as const,
      galat: "Tidak ada data harga untuk komoditas dan wilayah itu.",
    };
  const { error } = await getSupabase().from("market_analyses").insert({
    farmer_id: farmerId,
    commodity,
    region,
    retail_price: harga.avgPrice,
    price_date: snap.date,
    note,
  });
  if (error) {
    console.error("simpan analisis:", error.message);
    return {
      ok: false as const,
      galat: "Gagal menyimpan. Pastikan migrasi 0008 sudah dijalankan.",
    };
  }
  return { ok: true as const };
}
