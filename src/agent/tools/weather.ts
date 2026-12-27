import { z } from "zod";
import { getSupabase } from "../../lib/supabase";
import { getFarmer } from "./context";

// shortcut: TTL tetap 3 jam (selang antar entri prakiraan); belum dicek seberapa sering BMKG memperbarui datanya.
const TTL_MS = 3 * 60 * 60 * 1000;
const ADM4 = /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/;
const RAIN = /hujan|petir/i;
export const BMKG_ATTRIBUTION =
  "Sumber: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika), Prakiraan Cuaca Terbuka.";

// Bentuk respons BMKG yang kita pakai (diverifikasi dari panggilan nyata, fixture bmkg_32.06.24.2002.json).
// Respons lain ditolak di sini, dan yang tersimpan di cache adalah hasil parse (hanya kolom ini).
const slot = z.object({
  local_datetime: z.string(),
  weather_desc: z.string(),
  t: z.number(),
  hu: z.number(),
  ws: z.number(),
});
const forecast = z.object({
  lokasi: z.object({
    // Opsional: cache lama belum menyimpan koordinat.
    lat: z.number().optional(),
    lon: z.number().optional(),
    desa: z.string(),
    kecamatan: z.string(),
    kotkab: z.string(),
    provinsi: z.string(),
    timezone: z.string(),
  }),
  data: z
    .array(z.object({ cuaca: z.array(z.array(slot).min(1)).min(1) }))
    .min(1),
});
type Forecast = z.infer<typeof forecast>;

async function fetchBmkg(adm4: string, f: typeof fetch): Promise<Forecast> {
  const res = await f(
    `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${adm4}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error(`BMKG membalas status ${res.status}`);
  return forecast.parse(await res.json());
}

// ---------- TOOL: get_weather_forecast ----------
// Lokasi diambil dari profil petani (bukan dari model). Cache di weather_cache: segar dipakai langsung;
// kedaluwarsa dicoba diperbarui; bila BMKG gagal, cache lama dipakai dan dilabeli.
export async function getWeatherForecast(
  input: { days?: number },
  farmerId: string,
  deps: { fetch?: typeof fetch; now?: () => number } = {},
) {
  const f = deps.fetch ?? fetch;
  const now = deps.now ?? Date.now;
  const farmer = await getFarmer(farmerId);
  const settings = farmer.settings as { privasi?: { lokasi?: boolean } } | null;
  if (settings?.privasi?.lokasi === false)
    throw new Error(
      "Izin lokasi wilayah dinonaktifkan di Pengaturan; prakiraan cuaca tidak diambil",
    );
  const adm4 = farmer.adm4_code as string | null;
  if (!adm4 || !ADM4.test(adm4))
    throw new Error(
      "Kode lokasi cuaca (adm4_code) petani belum diisi atau tidak sah",
    );

  const db = getSupabase();
  const { data: row, error } = await db
    .from("weather_cache")
    .select("fetched_at,payload")
    .eq("adm4_code", adm4)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const parsed = row ? forecast.safeParse(row.payload) : null;
  const cached =
    row && parsed?.success
      ? { at: new Date(row.fetched_at).getTime(), data: parsed.data }
      : null;

  let data: Forecast;
  let at: number;
  let source: "live" | "cache" = "cache";
  let stale = false;
  if (cached && now() - cached.at < TTL_MS && cached.data.lokasi.lat !== undefined) {
    ({ data, at } = cached);
  } else {
    try {
      data = await fetchBmkg(adm4, f);
      at = now();
      source = "live";
      // Cache yang gagal ditulis tidak menggagalkan jawaban.
      await db
        .from("weather_cache")
        .upsert({
          adm4_code: adm4,
          fetched_at: new Date(at).toISOString(),
          payload: data,
        });
    } catch (e) {
      if (!cached)
        throw new Error(
          `Prakiraan BMKG tidak tersedia dan belum ada cache: ${e instanceof Error ? e.message : e}`,
        );
      ({ data, at } = cached);
      stale = true;
    }
  }

    const ageMinutes = Math.round((now() - at) / 60000);
    // "Hari ini" dihitung di server pada zona waktu lokasi; model tidak boleh menebaknya dari urutan data.
    const tz = data.lokasi.timezone;
    const dayNum = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
    const today = dayNum(
      new Date(now()).toLocaleDateString("en-CA", { timeZone: tz }),
    );
    const weekday = new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      timeZone: "UTC",
    });
    const upcoming = data.data[0].cuaca
      .filter((day) => dayNum(day[0].local_datetime) >= today)
      .slice(0, input.days ?? 3);
    if (!upcoming.length)
      throw new Error(
        "Data prakiraan BMKG sudah lewat; tidak ada hari mendatang",
      );
    const days = upcoming.map((day) => {
      const offset = Math.round(
        (dayNum(day[0].local_datetime) - today) / 864e5,
      );
      return {
        date: day[0].local_datetime.slice(0, 10),
        weekday: weekday.format(dayNum(day[0].local_datetime)),
        offset,
        label: ["hari ini", "besok", "lusa"][offset] ?? `${offset} hari lagi`,
        minTempC: Math.min(...day.map((s) => s.t)),
        maxTempC: Math.max(...day.map((s) => s.t)),
        rainSlots: day.filter((s) => RAIN.test(s.weather_desc)).length,
        slots: day.map((s) => ({
          time: s.local_datetime.slice(11, 16),
          desc: s.weather_desc,
          tempC: s.t,
          humidityPct: s.hu,
          windKmh: s.ws,
        })),
      };
    });
  const l = data.lokasi;
  return {
    location: `${l.desa}, ${l.kecamatan}, ${l.kotkab}, ${l.provinsi}`,
    timezone: l.timezone,
    // Titik desa menurut BMKG, untuk pin lahan di peta.
    point: l.lat === undefined || l.lon === undefined ? null : { lat: l.lat, lng: l.lon, desa: l.desa },
    source,
    stale,
    ageMinutes,
    ...(source === "cache" && {
      note: stale
        ? `DATA CACHE: BMKG tidak dapat dihubungi, ini data ${ageMinutes} menit lalu. Sebutkan bahwa ini data cache.`
        : `Data cache, umur ${ageMinutes} menit.`,
    }),
    days,
    attribution: BMKG_ATTRIBUTION,
  };
}
