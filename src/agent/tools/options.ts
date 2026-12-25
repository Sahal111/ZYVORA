import { getSupabase } from "../../lib/supabase";
import { namaKomoditas } from "../../lib/komoditas";

// Komoditas yang punya data harga (fungsi SQL list_price_commodities, migrasi 0006).
export async function knownCommodities(): Promise<string[]> {
  const { data, error } = await getSupabase().rpc("list_price_commodities");
  if (error) throw new Error(error.message);
  return (data ?? []) as string[];
}

// Wilayah yang dikenal sistem: tempat buyer dan tempat petani.
export async function knownRegions(): Promise<string[]> {
  const db = getSupabase();
  const [b, f] = await Promise.all([
    db.from("buyers").select("admin2"),
    db.from("farmers").select("admin2"),
  ]);
  if (b.error) throw new Error(b.error.message);
  if (f.error) throw new Error(f.error.message);
  const all = [...(b.data ?? []), ...(f.data ?? [])].map((r) => r.admin2);
  return [...new Set(all.filter(Boolean))].sort() as string[];
}

const show = (xs: string[]) => xs.slice(0, 40).join(" | ");

// Model terbukti mengarang nama ("KABUPATEN BANDUNG", DEC-021). Nama komoditas dan wilayah dari model
// diperiksa terhadap isi database; yang tidak dikenal ditolak dengan daftar pilihan yang sah.
export async function assertKnownOptions(args: unknown) {
  const a = (args ?? {}) as { commodity?: unknown; admin2List?: unknown };
  if (typeof a.commodity === "string") {
    const ok = await knownCommodities();
    if (!ok.includes(a.commodity))
      throw new Error(
        `Komoditas "${a.commodity}" tidak dikenal. Pilihan: ${show(ok.map(namaKomoditas))}`,
      );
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
