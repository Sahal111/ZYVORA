import { listLocations } from "../../lib/profile";
import { getSupabase } from "../../lib/supabase";

// Komoditas yang punya data harga (fungsi SQL list_price_commodities, migrasi 0006).
export async function knownCommodities(): Promise<string[]> {
  const { data, error } = await getSupabase().rpc("list_price_commodities");
  if (error) throw new Error(error.message);
  return (data ?? []) as string[];
}

// Wilayah yang dikenal sistem: semua kabupaten/kota yang punya pasar di data harga.
export async function knownRegions(): Promise<string[]> {
  return [...new Set((await listLocations()).map((l) => l.admin2))].sort();
}

const show = (xs: string[]) => xs.slice(0, 40).join(" | ");

// Model terbukti mengarang nama ("KABUPATEN BANDUNG", DEC-021). Nama komoditas dan wilayah dari model
// diperiksa terhadap isi database; yang tidak dikenal ditolak dengan daftar pilihan yang sah.
export async function assertKnownOptions(args: unknown) {
  const a = (args ?? {}) as { commodity?: unknown; admin2List?: unknown };
  if (typeof a.commodity === "string") {
    const ok = await knownCommodities();
    // Model sering menulis huruf kecil; pakai ejaan database supaya query tool tetap cocok.
    const nama = a.commodity.trim().toLowerCase();
    const sah = ok.find((k) => k.toLowerCase() === nama);
    if (!sah)
      throw new Error(
        `Komoditas "${a.commodity}" tidak dikenal. Pilihan: ${show(ok)}`,
      );
    a.commodity = sah;
  }
  if (Array.isArray(a.admin2List)) {
    const ok = await knownRegions();
    const bad = (a.admin2List as string[]).filter((x) => !ok.includes(x));
    if (bad.length)
      throw new Error(
        `Nilai admin2List tidak dikenal: ${bad.join(", ")}. Pilihan: ${show(ok)}`,
      );
  }
}
