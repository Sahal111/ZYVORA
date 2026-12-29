/**
 * Impor harga Bapanas ke price_observations, source "bapanas". Riwayat lama tetap disimpan.
 *   npx tsx scripts/import_bapanas.ts --apify            (ambil langsung: semua komoditas, kab/kota; butuh APIFY_TOKEN.
 *     Bawaan Jawa Barat; provinsi lain lewat BAPANAS_PROVINCES="Jawa Barat,Jawa Tengah")
 *   npx tsx scripts/import_bapanas.ts data/bapanas_jabar.json
 *   tambahkan --dry-run untuk tidak menulis ke database (dengan --apify tetap memakai kredit Apify)
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { daftarProvinsi, isRealDate, upsertByDate } from "../src/lib/importPrices";

type Baris = { date: string; province: string; city: string; commodity: string; unit: string; priceIdr: number; priceLevel: string };

// Nama Bapanas -> kandidat nama WFP. Yang tidak ada di sini disimpan dengan nama aslinya.
const PETA: Record<string, string[]> = {
  "Cabai Merah Keriting": ["Cabai Merah Keriting"],
  "Cabai Merah Besar": ["Cabai Merah Besar"],
  "Cabai Rawit Merah": ["Cabai Rawit Merah"],
  "Bawang Merah": ["Bawang Merah Ukuran Sedang", "Bawang Merah"],
  "Bawang Putih Bonggol": ["Bawang Putih Ukuran Sedang", "Bawang Putih"],
  "Telur Ayam Ras": ["Telur Ayam Ras", "Telur"],
  "Daging Ayam Ras": ["Daging Ayam Ras", "Daging Ayam"],
  "Daging Sapi Murni": ["Daging Sapi Kualitas 1", "Daging Sapi"],
  "Gula Konsumsi": ["Gula Lokal", "Gula"],
  "Minyak Goreng Curah": ["Minyak Goreng Curah"],
  "Minyak Goreng Kemasan": ["Minyak Goreng Kemasan"],
  "Beras Premium": ["Beras Kualitas Tinggi", "Beras"],
  "Beras Medium": ["Beras Kualitas Medium"],
};
const LEWATI = new Set(["Jagung Tk Peternak"]); // harga peternak, bukan eceran

// Ikuti penamaan WFP: "Kota Bogor" -> "KOTA BOGOR", "Kab. Bogor" -> "BOGOR".
const wilayah = (c: string) => c.replace(/^kab(\.|upaten)?\s+/i, "").trim().toUpperCase();

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith("--"));
const apify = args.includes("--apify");
if (!files.length && !apify) throw new Error("Pemakaian: npx tsx scripts/import_bapanas.ts <file.json...> | --apify [--dry-run]");

async function dariApify(): Promise<Baris[]> {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error("APIFY_TOKEN belum diisi.");
  const provinces = daftarProvinsi(process.env.BAPANAS_PROVINCES);
  const res = await fetch("https://api.apify.com/v2/acts/fuschia_flyer~indonesia-food-prices/run-sync-get-dataset-items", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    // maxItems membatasi biaya (Apify menagih per baris); Jawa Barat sekitar 540 baris sekali ambil.
    // shortcut: satu panggilan sinkron untuk semua provinsi; pecah per provinsi bila kena batas waktu.
    body: JSON.stringify({ geography: "city", provinces, priceLevels: ["consumer"], maxItems: 800 * provinces.length }),
    signal: AbortSignal.timeout(310_000),
  });
  if (!res.ok) throw new Error(`Apify ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

async function main() {
  const semua: Baris[] = [...(apify ? await dariApify() : []), ...files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")) as Baris[])];
  const data = semua.filter((r) => r.priceLevel === "consumer" && r.priceIdr > 0 && r.city && isRealDate(r.date) && !LEWATI.has(r.commodity));
  console.log(`Baris: ${semua.length}, dipakai: ${data.length}, wilayah: ${new Set(data.map((r) => r.city)).size}, terbaru: ${data.map((r) => r.date).sort().at(-1)}`);
  if (!data.length) throw new Error("Tidak ada harga yang bisa dipakai; format atau sumber mungkin berubah.");
  if (args.includes("--dry-run")) return console.log("[dry-run] Database tidak diubah.");
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

  // Pilih nama WFP yang datanya paling baru.
  const nama = new Map<string, string>();
  for (const [asal, calon] of Object.entries(PETA)) {
    let terbaik = { n: calon[0], d: "" };
    for (const n of calon) {
      const { data: x, error } = await db.from("price_observations").select("obs_date")
        .eq("source", "wfp_hdx").eq("commodity", n).order("obs_date", { ascending: false }).limit(1);
      if (error) throw new Error(error.message);
      if (x?.[0] && x[0].obs_date > terbaik.d) terbaik = { n, d: x[0].obs_date };
    }
    nama.set(asal, terbaik.n);
  }

  const baru = new Map<string, string>(); // admin2 -> admin1
  for (const r of data) baru.set(wilayah(r.city), r.province.toUpperCase());

  // Satu "pasar" rata-rata per wilayah, supaya wilayahnya muncul di pilihan profil.
  const pasar = [...baru].map(([admin2, admin1]) => ({ name: `Rata-rata Bapanas (${admin2})`, admin1, admin2 }));
  const up = await db.from("markets").upsert(pasar, { onConflict: "name,admin2" }).select("id,admin2");
  if (up.error) throw new Error(up.error.message);
  const id = new Map((up.data ?? []).map((m) => [m.admin2, m.id]));

  const rows = data.map((r) => ({
    obs_date: r.date,
    market_id: id.get(wilayah(r.city)) ?? null,
    admin1: baru.get(wilayah(r.city)),
    admin2: wilayah(r.city),
    commodity: nama.get(r.commodity) ?? r.commodity,
    level: "retail",
    price_idr: r.priceIdr,
    unit: /liter/i.test(r.unit) ? "L" : "KG",
    priceflag: "aggregate",
    source: "bapanas",
    retrieved_on: new Date().toISOString().slice(0, 10),
  }));
  await upsertByDate(db, "price_observations", "bapanas", rows, 500);
  console.log(`Selesai: ${rows.length} harga, ${baru.size} wilayah.`);
}
main().catch((e) => { console.error("GALAT:", e.message); process.exit(1); });
