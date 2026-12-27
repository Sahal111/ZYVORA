import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase } from "../../test/fakeSupabase";
import { setSupabaseForTests } from "../../lib/supabase";
import { callTool } from "../registry";
import { BMKG_ATTRIBUTION, getWeatherForecast } from "./weather";

// Respons BMKG nyata (20 Des 2026): hari 1 = 2 slot, hari 2 dan 3 = 8 slot; hujan hanya di hari 2 (3 slot).
const FIXTURE = JSON.parse(
  readFileSync(
    join(__dirname, "../../test/fixtures/bmkg_32.06.24.2002.json"),
    "utf8",
  ),
);
const FARMER = "Pak Dedi (dummy)";
const FID = "00000000-0000-4000-8000-0000000000f1";

const ADM4 = "32.06.24.2002";
const T0 = Date.parse("2026-12-20T12:00:00Z");
const HOUR = 3600 * 1000;

type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    farmers: [
      {
        id: FID,
        name: FARMER,
        admin2: "TASIKMALAYA",
        adm4_code: ADM4,
        min_price_idr: 50000,
      },
    ],
    weather_cache: [],
  };
  setSupabaseForTests(fakeSupabase(t, { weather_cache: "adm4_code" }));
});

const okFetch = () =>
  vi.fn(
    async () => new Response(JSON.stringify(FIXTURE), { status: 200 }),
  ) as unknown as typeof fetch;
const failFetch = (status = 503) =>
  vi.fn(
    async () => new Response("down", { status }),
  ) as unknown as typeof fetch;
const rejectFetch = () =>
  vi.fn(async () => {
    throw new Error("jaringan putus");
  }) as unknown as typeof fetch;
const run = (fetchFn: typeof fetch, now = T0, days?: number) =>
  getWeatherForecast({ days }, FID, { fetch: fetchFn, now: () => now });
const seedCache = (ageMs: number, payload: unknown = FIXTURE) =>
  t.weather_cache.push({
    adm4_code: ADM4,
    fetched_at: new Date(T0 - ageMs).toISOString(),
    payload,
  });

describe("get_weather_forecast", () => {
  it("cache kosong: ambil dari BMKG, ringkas per hari, tulis cache, sertakan atribusi", async () => {
    const f = okFetch();
    const r = await run(f);
    expect(f).toHaveBeenCalledTimes(1);
    expect((f as any).mock.calls[0][0]).toBe(
      `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${ADM4}`,
    );
    expect(r).toMatchObject({
      source: "live",
      stale: false,
      timezone: "Asia/Jakarta",
      attribution: BMKG_ATTRIBUTION,
    });
    expect(r.location).toBe("Singaparna, Singaparna, Tasikmalaya, Jawa Barat");
    expect(r.days.map((d) => d.slots.length)).toEqual([2, 8, 8]);
    expect(r.days.map((d) => d.rainSlots)).toEqual([0, 3, 0]);
    expect(r.days[1]).toMatchObject({
      date: "2026-12-21",
      minTempC: 22,
      maxTempC: 24,
    });
    expect(r.days[0].slots[0]).toEqual({
      time: "19:00",
      desc: "Berawan",
      tempC: 23,
      humidityPct: 98,
      windKmh: 2.2,
    });
    expect(r).not.toHaveProperty("note");
    expect(t.weather_cache).toHaveLength(1);
    expect(t.weather_cache[0].fetched_at).toBe(new Date(T0).toISOString());
  });

  it("cache segar: BMKG tidak dipanggil, dilabeli cache", async () => {
    seedCache(HOUR);
    const f = okFetch();
    const r = await run(f);
    expect(f).not.toHaveBeenCalled();
    expect(r).toMatchObject({ source: "cache", stale: false, ageMinutes: 60 });
    expect(r.note).toContain("cache");
  });

  it("cache kedaluwarsa dan BMKG sukses: diperbarui", async () => {
    seedCache(4 * HOUR);
    const f = okFetch();
    const r = await run(f);
    expect(f).toHaveBeenCalledTimes(1);
    expect(r.source).toBe("live");
    expect(t.weather_cache).toHaveLength(1);
    expect(t.weather_cache[0].fetched_at).toBe(new Date(T0).toISOString());
  });

  it("BMKG gagal (503, jaringan, atau bentuk respons salah) dan ada cache lama: pakai cache dengan label", async () => {
    const bad = vi.fn(
      async () => new Response(JSON.stringify({ data: [] }), { status: 200 }),
    ) as unknown as typeof fetch;
    for (const f of [failFetch(503), rejectFetch(), bad]) {
      t.weather_cache.length = 0;
      seedCache(5 * HOUR);
      const r = await run(f);
      expect(r).toMatchObject({
        source: "cache",
        stale: true,
        ageMinutes: 300,
      });
      expect(r.note).toContain("DATA CACHE");
      expect(r.days).toHaveLength(3);
    }
  });

  it("BMKG gagal dan tidak ada cache: galat, bukan angka karangan", async () => {
    await expect(run(failFetch())).rejects.toThrow(
      /tidak tersedia dan belum ada cache/,
    );
  });

  it("cache rusak dianggap tidak ada", async () => {
    seedCache(HOUR, { bukan: "prakiraan" });
    const f = okFetch();
    expect((await run(f)).source).toBe("live");
    expect(f).toHaveBeenCalledTimes(1);
  });

    it("label relatif dihitung dari tanggal server (WIB), data lampau dibuang", async () => {
      const r = await run(okFetch());
      expect(r.days.map((d) => [d.label, d.weekday])).toEqual([
        ["hari ini", "Minggu"],
        ["besok", "Senin"],
        ["lusa", "Selasa"],
      ]);
      // 22 Des 06:00 WIB: hari 20 dan 21 sudah lewat, tinggal "hari ini" = 22.
      t.weather_cache.length = 0;
      seedCache(HOUR);
      const late = Date.parse("2026-12-21T23:00:00Z");
      const r2 = await getWeatherForecast({}, FID, {
        fetch: failFetch(),
        now: () => late,
      });
      expect(r2.days.map((d) => [d.date, d.label])).toEqual([
        ["2026-12-22", "hari ini"],
      ]);
    });
    
  it("cache lama tanpa koordinat diambil ulang; kalau BMKG gagal tetap dipakai tanpa titik", async () => {
    const { lat: _a, lon: _o, ...lokasi } = FIXTURE.lokasi;
    seedCache(HOUR, { ...FIXTURE, lokasi });
    expect(await run(failFetch())).toMatchObject({ stale: true, point: null });
    const r = await run(okFetch());
    expect(r.source).toBe("live");
    expect(r.point).toEqual({ lat: FIXTURE.lokasi.lat, lng: FIXTURE.lokasi.lon, desa: FIXTURE.lokasi.desa });
  });

  it("days membatasi jumlah hari", async () => {
    expect((await run(okFetch(), T0, 1)).days).toHaveLength(1);
    expect((await run(okFetch(), T0, 2)).days).toHaveLength(2);
  });

  it("izin lokasi dimatikan: galat dan BMKG tidak dipanggil", async () => {
    t.farmers[0].settings = { privasi: { lokasi: false } };
    const f = okFetch();
    await expect(run(f)).rejects.toThrow(/Izin lokasi wilayah dinonaktifkan/);
    expect(f).not.toHaveBeenCalled();
  });

  it("petani tanpa adm4_code: galat dan BMKG tidak dipanggil", async () => {
    t.farmers[0].adm4_code = null;
    const f = okFetch();
    await expect(run(f)).rejects.toThrow(/adm4_code/);
    expect(f).not.toHaveBeenCalled();
  });

  it("lewat callTool: lokasi dari profil petani, argumen adm4 dari model diabaikan", async () => {
    const f = vi.fn(
      async (..._args: unknown[]) =>
        new Response(JSON.stringify(FIXTURE), { status: 200 }),
    );
       vi.stubGlobal("fetch", f);
       // callTool memakai Date.now; bekukan ke T0 agar fixture tidak kedaluwarsa.
       vi.useFakeTimers({ toFake: ["Date"] });
       vi.setSystemTime(T0);
       try {
         const r = await callTool(
           "get_weather_forecast",
           { adm4: "99.99.99.9999", days: 1 },
           { farmerId: FID },
         );
         expect(r.ok).toBe(true);
         expect(String(f.mock.calls[0][0])).toContain(`adm4=${ADM4}`);
         expect(String(f.mock.calls[0][0])).not.toContain("99.99");
       } finally {
         vi.useRealTimers();
         vi.unstubAllGlobals();
       }
    expect(
      (
        await callTool(
          "get_weather_forecast",
          { days: 9 },
          { farmerId: FID },
        )
      ).ok,
    ).toBe(false);
  });
});
