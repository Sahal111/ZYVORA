import { titikDariKoordinat } from "./wilayah";
import { jarakKm, type Titik } from "./matching";
import { semuaPasar } from "./profile";
import { getSupabase } from "./supabase";

type Pasar = { admin1: string; admin2: string; latitude: number | null; longitude: number | null };

// Urutan: wilayah terdekat seprovinsi (maksimal 4), lalu 1 terdekat di provinsi lain.
export function urutkanWilayah(asal: string, pasar: Pasar[], lahan: Titik[]) {
  const kota = new Map<string, Pasar>();
  for (const p of pasar) if (p.admin2 && (!kota.has(p.admin2) || kota.get(p.admin2)!.latitude == null)) kota.set(p.admin2, p);
  const titik = (p?: Pasar) => (p?.latitude != null && p.longitude != null ? { lat: p.latitude, lng: p.longitude } : null);
  const rumah = kota.get(asal);
  const pusat = lahan.length ? lahan : [titik(rumah)].filter((t) => t !== null);
  if (!rumah || !pusat.length) return [asal];
  const urut = [...kota.values()]
    .flatMap((p) => {
      const t = titik(p);
      // Kota petani tanpa koordinat tetap dicari pertama.
      const km = t ? Math.min(...pusat.map((l) => jarakKm(l, t))) : p.admin2 === asal ? 0 : null;
      return km === null ? [] : [{ ...p, km }];
    })
    .sort((a, b) => a.km - b.km);
  const dekat = urut.filter((p) => p.admin1 === rumah.admin1).slice(0, 4);
  const luar = urut.filter((p) => p.admin1 !== rumah.admin1).slice(0, 1);
  return [...dekat, ...luar].map((p) => p.admin2);
}

export async function wilayahCari(farmerId: string | number, asal: string, komoditas: string, dariLahan: boolean) {
  try {
    const [pasar, lahan] = await Promise.all([
      semuaPasar("admin1,admin2,latitude,longitude") as unknown as Promise<Pasar[]>,
      getSupabase().from("farmer_lands").select("commodity,coords").eq("farmer_id", farmerId),
    ]);
    const semua = (dariLahan ? (lahan.data ?? []) : []).flatMap((l) => {
      const t = titikDariKoordinat(String(l.coords ?? ""));
      return t ? [{ komoditas: String(l.commodity).trim().toLowerCase(), ...t }] : [];
    });
    const sejenis = semua.filter((l) => l.komoditas === komoditas.trim().toLowerCase());
    return urutkanWilayah(asal, pasar, sejenis.length ? sejenis : semua);
  } catch (e) {
    console.error("wilayah cari:", e);
    return [asal];
  }
}
