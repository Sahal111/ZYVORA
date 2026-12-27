/**
 * ZYVORA · AgriTrade Agent
 * Impor harga pangan (format WFP/HDX) ke Supabase.
 * Simpan sebagai: scripts/import_prices.ts
 *
 * Pemakaian:
 *   npx tsx scripts/import_prices.ts data/wfp_food_prices_idn.csv --dry-run
 *   npx tsx scripts/import_prices.ts data/wfp_food_prices_idn.csv
 *   npx tsx scripts/import_prices.ts data/wfp_food_prices_idn.csv --retrieved=2026-12-20
 *
 * --dry-run     : hanya membaca dan menampilkan ringkasan, TIDAK menyentuh database.
 * --retrieved=  : tanggal pengambilan data (default: hari ini), disimpan di kolom retrieved_on.
 *
 * Aman dijalankan ulang: baris baru dimasukkan dulu, baris lama dengan source 'wfp_hdx' dihapus sesudahnya.
 * Jika memasukkan gagal di tengah, baris baru dibatalkan dan data lama tetap utuh.
 * Memerlukan SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env (hanya untuk non-dry-run).
 */
import { indonesia } from "../src/lib/komoditas";
import "dotenv/config";
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { createClient } from "@supabase/supabase-js";
import { isRealDate, replaceSource } from "../src/lib/importPrices";

const SOURCE = "wfp_hdx";
const BATCH = 1000;

type CsvRow = Record<string, string>;
type Obs = {
  obs_date: string;
  marketKey: string;
  admin1: string;
  admin2: string;
  commodity: string;
  level: "retail" | "wholesale" | "producer";
  price_idr: number;
  unit: string;
  priceflag: string | null;
};

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const retrieved =
  args.find((a) => a.startsWith("--retrieved="))?.split("=")[1] ??
  new Date().toISOString().slice(0, 10);

if (!/^\d{4}-\d{2}-\d{2}$/.test(retrieved) || !isRealDate(retrieved)) {
  console.error(`--retrieved harus tanggal sah YYYY-MM-DD, diterima: ${retrieved}`);
  process.exit(1);
}
if (!file) {
  console.error("Pemakaian: npx tsx scripts/import_prices.ts <berkas.csv> [--dry-run] [--retrieved=YYYY-MM-DD]");
  process.exit(1);
}

const toNum = (v: string | undefined): number | null => {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const LEVELS: Record<string, Obs["level"]> = {
  retail: "retail",
  wholesale: "wholesale",
  producer: "producer",
};

// ---------------------------------------------------------------
// 1) Baca dan bersihkan CSV
// ---------------------------------------------------------------
const rows: CsvRow[] = parse(readFileSync(file), {
  columns: true,
  skip_empty_lines: true,
  bom: true,
});

const markets = new Map<
  string,
  { name: string; admin1: string; admin2: string; latitude: number | null; longitude: number | null }
>();
const obs: Obs[] = [];
const skipped = { national: 0, badPrice: 0, badLevel: 0, noDate: 0 };

for (const r of rows) {
  const market = (r.market ?? "").trim();
  const admin2 = (r.admin2 ?? "").trim();
  if (!market || market === "National Average" || !admin2) {
    skipped.national++;
    continue;
  }
  const date = (r.date ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRealDate(date)) {
    skipped.noDate++;
    continue;
  }
  const price = toNum(r.price);
  if (price === null || price <= 0) {
    skipped.badPrice++;
    continue;
  }
  const level = LEVELS[(r.pricetype ?? "").trim().toLowerCase()];
  if (!level) {
    skipped.badLevel++;
    continue;
  }
  const admin1 = (r.admin1 ?? "").trim();
  const key = `${market}|${admin2}`;
  if (!markets.has(key)) {
    markets.set(key, {
      name: market,
      admin1,
      admin2,
      latitude: toNum(r.latitude),
      longitude: toNum(r.longitude),
    });
  }
  obs.push({
    obs_date: date,
    marketKey: key,
    admin1,
    admin2,
    commodity: indonesia((r.commodity ?? "").trim()),
    level,
    price_idr: price,
    unit: (r.unit ?? "KG").trim() || "KG",
    priceflag: (r.priceflag ?? "").trim() || null,
  });
}

const dates = obs.map((o) => o.obs_date).sort();
console.log(`Baris CSV           : ${rows.length}`);
console.log(`Observasi dipakai   : ${obs.length}`);
console.log(`Dilewati            : ${JSON.stringify(skipped)}`);
console.log(`Pasar unik          : ${markets.size}`);
console.log(`Komoditas           : ${[...new Set(obs.map((o) => o.commodity))].join("; ")}`);
console.log(`Rentang tanggal     : ${dates[0]} s.d. ${dates[dates.length - 1]}`);

// Cek kewajaran: rata-rata cabai merah keriting per kota pada bulan terakhir
const sample = obs.filter(
  (o) => o.commodity === "Cabai Merah Keriting" && o.obs_date === dates[dates.length - 1],
);
const byCity = new Map<string, number[]>();
for (const o of sample) byCity.set(o.admin2, [...(byCity.get(o.admin2) ?? []), o.price_idr]);
const watch = ["KOTA BANDUNG", "KOTA JAKARTA TIMUR", "KOTA BOGOR", "KOTA TASIKMALAYA", "TASIKMALAYA"];
console.log(`\nCek kewajaran: cabai merah keriting, ${dates[dates.length - 1]} (rata-rata per kota)`);
for (const c of watch) {
  const v = byCity.get(c);
  console.log(
    `  ${c.padEnd(20)} ${v ? Math.round(v.reduce((a, b) => a + b, 0) / v.length).toLocaleString("id-ID") : "(tidak ada data)"}`,
  );
}

if (dryRun) {
  console.log("\n[dry-run] Selesai. Database tidak diubah.");
  process.exit(0);
}

// ---------------------------------------------------------------
// 2) Tulis ke Supabase
// ---------------------------------------------------------------
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("\nSUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di .env");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  // a) upsert pasar
  const marketList = [...markets.values()];
  for (let i = 0; i < marketList.length; i += 500) {
    const { error } = await supabase
      .from("markets")
      .upsert(marketList.slice(i, i + 500), { onConflict: "name,admin2" });
    if (error) throw new Error(`Gagal upsert markets: ${error.message}`);
  }

  // b) ambil id pasar
  const idByKey = new Map<string, number>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("markets")
      .select("id,name,admin2")
      .range(from, from + 999);
    if (error) throw new Error(`Gagal membaca markets: ${error.message}`);
    for (const m of data ?? []) idByKey.set(`${m.name}|${m.admin2}`, m.id);
    if (!data || data.length < 1000) break;
  }

  // c) masukkan data baru, lalu hapus data lama (lihat replaceSource)
  const payload = obs.map((o) => ({
    obs_date: o.obs_date,
    market_id: idByKey.get(o.marketKey) ?? null,
    admin1: o.admin1,
    admin2: o.admin2,
    commodity: o.commodity,
    level: o.level,
    price_idr: o.price_idr,
    unit: o.unit,
    priceflag: o.priceflag,
    source: SOURCE,
    retrieved_on: retrieved,
  }));
  await replaceSource(supabase, "price_observations", SOURCE, payload, BATCH, (done) =>
    process.stdout.write(`\rMemasukkan ${done}/${payload.length}`),
  );
  console.log(`\nSelesai. ${payload.length} observasi dari ${marketList.length} pasar. retrieved_on=${retrieved}`);
}

main().catch((e) => {
  console.error("\nGALAT:", e.message);
  process.exit(1);
});
