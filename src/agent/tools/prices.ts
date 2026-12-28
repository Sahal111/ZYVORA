import { getSupabase } from "../../lib/supabase";
import { knownCommodities, knownRegions } from "./options";
import { dataUsang, DEFAULT_SETTINGS, detectSpike, type MonthlyPoint } from "../../lib/pricing";

export type Level = "retail" | "wholesale" | "producer";

type PageResult<T> = { data: T[] | null; error: { message: string } | null };

// Supabase membatasi 1000 baris per permintaan, jadi baca per halaman.
async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<PageResult<T>>,
): Promise<T[]> {
  const size = 1000;
  const out: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < size) break;
  }
  return out;
}

async function latestDate(
  commodity: string,
  level: Level,
  admin2List?: string[],
  tanpaSumber?: string,
): Promise<string | null> {
  let q = getSupabase()
    .from("price_observations")
    .select("obs_date")
    .eq("commodity", commodity)
    .eq("level", level);
    if (admin2List?.length) q = q.in("admin2", admin2List);
    if (tanpaSumber) q = q.neq("source", tanpaSumber);
    const { data, error } = await q
      .order("obs_date", { ascending: false })
      .limit(1);
  if (error) throw new Error(error.message);
  return data?.[0]?.obs_date ?? null;
}

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

// ---------- TOOL: get_price_snapshot ----------
// Harga terbaru per kota/kabupaten (rata-rata semua pasar di kota itu).
export async function getPriceSnapshot(input: {
  commodity: string;
  admin2List: string[];
  level?: Level;
}) {
  const level = input.level ?? "retail";
  const date = await latestDate(input.commodity, level, input.admin2List);
  if (!date)
    return { date: null, level, prices: [], missing: input.admin2List };

  // Tanggal tiap sumber berbeda, jadi ambil tanggal terbaru PER wilayah (maksimal 62 hari ke belakang).
  const sejak = new Date(Date.parse(date) - 62 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const rows = await fetchAllRows<{
    admin2: string;
    price_idr: number;
    obs_date: string;
    source: string;
  }>((from, to) =>
    getSupabase()
      .from("price_observations")
      .select("admin2,price_idr,obs_date,source")
      .eq("commodity", input.commodity)
      .eq("level", level)
      .gte("obs_date", sejak)
      .in("admin2", input.admin2List)
      .order("id", { ascending: true })
      .range(from, to),
  );

  const byCity = new Map<string, { date: string; sumber: string; v: number[] }>();
  for (const r of rows) {
    const c = byCity.get(r.admin2);
    if (!c || r.obs_date > c.date)
      byCity.set(r.admin2, { date: r.obs_date, sumber: r.source, v: [Number(r.price_idr)] });
    else if (r.obs_date === c.date) c.v.push(Number(r.price_idr));
  }
  const prices = [...byCity.entries()].map(([admin2, c]) => ({
    admin2,
    date: c.date,
    sumber: c.sumber,
    avgPrice: Math.round(mean(c.v)),
    marketCount: c.v.length,
    usang: dataUsang(c.date),
  }));
  const missing = input.admin2List.filter((a) => !byCity.has(a));
  return { date, level, prices, missing, usang: dataUsang(date) };
}

// Untuk agen: "BOGOR" dan "KOTA BOGOR" sering tertukar, dan sumber berbeda memakai nama komoditas berbeda
// ("Beras" vs "Beras Kualitas Medium"), jadi keduanya ikut diperiksa.
export async function cariHarga(input: { commodity: string; admin2List: string[] }) {
  const [wilayah, komoditas] = await Promise.all([knownRegions(), knownCommodities()]);
  const admin2List = [...new Set(input.admin2List.flatMap((a) => [a, a.startsWith("KOTA ") ? a.slice(5) : `KOTA ${a}`]))]
    .filter((a) => wilayah.includes(a));
  const [utama, ...varian] = await Promise.all(
    [input.commodity, ...komoditas.filter((k) => k.startsWith(`${input.commodity} `))].map(async (commodity) => ({
      commodity,
      ...(await getPriceSnapshot({ commodity, admin2List })),
    })),
  );
  return { ...utama, varianLain: varian.filter((v) => v.date) };
}

function startMonth(latest: string, months: number): string {
  const [y, m] = latest.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 - (months - 1), 1)).toISOString().slice(0, 10);
}

// ---------- TOOL: get_price_trend ----------
// Rata-rata harga per bulan + deteksi lonjakan. admin2List kosong = semua pasar.
export async function getPriceTrend(input: {
  commodity: string;
  admin2List?: string[];
  months?: number;
  level?: Level;
  threshold?: number;
}) {
  const level = input.level ?? "retail";
  // Tren memakai riwayat WFP saja: Bapanas hanya satu tanggal dan sebagian wilayah.
  const latest = await latestDate(
    input.commodity,
    level,
    input.admin2List,
    "bapanas",
  );
  if (!latest) {
    return {
      commodity: input.commodity,
      level,
      series: [] as MonthlyPoint[],
      spike: detectSpike([], 0),
    };
  }
  const since = startMonth(latest, input.months ?? 6);

  const rows = await fetchAllRows<{ obs_date: string; price_idr: number }>(
    (from, to) => {
      let q = getSupabase()
        .from("price_observations")
        .select("obs_date,price_idr")
        .eq("commodity", input.commodity)
        .eq("level", level)
        .neq("source", "bapanas")
        .gte("obs_date", since);
      if (input.admin2List?.length) q = q.in("admin2", input.admin2List);
      return q.order("id", { ascending: true }).range(from, to);
    },
  );

  const byMonth = new Map<string, number[]>();
  for (const r of rows) {
    const month = r.obs_date.slice(0, 7);
    byMonth.set(month, [...(byMonth.get(month) ?? []), Number(r.price_idr)]);
  }
  const series: MonthlyPoint[] = [...byMonth.entries()]
    .map(([month, v]) => ({ month, price: Math.round(mean(v)) }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const spike = detectSpike(
    series,
    input.threshold ?? DEFAULT_SETTINGS.spikeThreshold,
  );
  // Bulanan, jadi umurnya dihitung dari tengah bulan terakhir (sama dengan Beranda).
  const akhir = series.at(-1);
  return { commodity: input.commodity, level, series, spike, usang: !!akhir && dataUsang(`${akhir.month}-15`) };
}
