/**
 * Impor harga Bapanas (JSON ekspor Apify) ke price_observations, source "bapanas".
 *   npx tsx scripts/import_bapanas.ts data/bapanas_jabar.json --dry-run
 *   npx tsx scripts/import_bapanas.ts data/bapanas_jabar.json
 * Setiap impor MENGGANTI semua data bapanas lama: sebutkan semua file provinsi sekaligus.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { replaceSource } from "../src/lib/importPrices";

type Baris = { date: string; province: string; city: string; commodity: string; unit: string; priceIdr: number; priceLevel: string };

// Nama Bapanas -> kandidat nama WFP. Yang tidak ada di sini disimpan dengan nama aslinya.
const PETA: Record<string, string[]> = {
  "Cabai Merah Keriting": ["Chili (red, curly)"],
  "Cabai Merah Besar": ["Chili (red, large)"],
  "Cabai Rawit Merah": ["Chili (bird's eye, red)"],
  "Bawang Merah": ["Onions (shallot, medium)", "Onions (shallot)"],
  "Bawang Putih Bonggol": ["Garlic (medium)", "Garlic"],
  "Telur Ayam Ras": ["Eggs (broiler)", "Eggs"],
  "Daging Ayam Ras": ["Meat (chicken, broiler)", "Meat (chicken)"],
  "Daging Sapi Murni": ["Meat (beef, first quality)", "Meat (beef)"],
  "Gula Konsumsi": ["Sugar (local)", "Sugar"],
  "Minyak Goreng Curah": ["Oil (vegetable, bulk)"],
  "Minyak Goreng Kemasan": ["Oil (vegetable, packaged)"],
  "Beras Premium": ["Rice (high quality)", "Rice"],
  "Beras Medium": ["Rice (medium quality)"],
};
const LEWATI = new Set(["Jagung Tk Peternak"]); // harga peternak, bukan eceran

// Ikuti penamaan WFP: "Kota Bogor" -> "KOTA BOGOR", "Kab. Bogor" -> "BOGOR".
const wilayah = (c: string) => c.replace(/^kab(\.|upaten)?\s+/i, "").trim().toUpperCase();

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) throw new Error("Pemakaian: npx tsx scripts/import_bapanas.ts <file.json...> [--dry-run]");

const semua: Baris[] = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")));
const data = semua.filter((r) => r.priceLevel === "consumer" && r.priceIdr > 0 && r.city && !LEWATI.has(r.commodity));
console.log(`Baris: ${semua.length}, dipakai: ${data.length}, wilayah: ${new Set(data.map((r) => r.city)).size}`);

async function main() {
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

  // Bapanas hanya mengisi wilayah yang tidak ada di WFP.
  const baru = new Map<string, string>(); // admin2 -> admin1
  for (const r of data) baru.set(wilayah(r.city), r.province.toUpperCase());
  for (const a of [...baru.keys()]) {
    const { data: x, error } = await db.from("price_observations").select("id").eq("source", "wfp_hdx").eq("admin2", a).limit(1);
    if (error) throw new Error(error.message);
    if (x?.length) baru.delete(a);
  }

  // Satu "pasar" rata-rata per wilayah, supaya wilayahnya muncul di pilihan profil.
  const pasar = [...baru].map(([admin2, admin1]) => ({ name: `Rata-rata Bapanas (${admin2})`, admin1, admin2 }));
  const up = await db.from("markets").upsert(pasar, { onConflict: "name,admin2" }).select("id,admin2");
  if (up.error) throw new Error(up.error.message);
  const id = new Map((up.data ?? []).map((m) => [m.admin2, m.id]));

  const rows = data.filter((r) => baru.has(wilayah(r.city))).map((r) => ({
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
  if (!rows.length) return console.log("Tidak ada wilayah baru.");
  await replaceSource(db, "price_observations", "bapanas", rows, 500);
  console.log(`Selesai: ${rows.length} harga, ${baru.size} wilayah baru: ${[...baru.keys()].join(", ")}`);
}
main().catch((e) => { console.error("GALAT:", e.message); process.exit(1); });
