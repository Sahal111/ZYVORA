import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { fakeSupabase } from "../../test/fakeSupabase";
import { setSupabaseForTests } from "../../lib/supabase";
import { getPriceSnapshot, getPriceTrend } from "./prices";
import { listBuyers } from "./context";

beforeAll(() => {
  const csv: Record<string, string>[] = parse(readFileSync("data/cabai_2024.csv"), { columns: true, skip_empty_lines: true });
  let id = 0;
  const price_observations = csv.map((r) => ({
    id: ++id, obs_date: r.date, admin2: r.admin2, commodity: r.commodity,
    level: r.pricetype.toLowerCase(), price_idr: Number(r.price),
  }));
  const buyers = [
    { id: 1, name: "A", admin2: "KOTA BANDUNG", min_volume_kg: 200, max_volume_kg: 5000, transport_cost_per_kg: 800 },
    { id: 2, name: "B", admin2: "KOTA BANDUNG", min_volume_kg: 20, max_volume_kg: 200, transport_cost_per_kg: 800 },
  ];
  setSupabaseForTests(fakeSupabase({ price_observations, buyers }));
});

describe("get_price_snapshot (data nyata cabai_2024.csv)", () => {
  it("harga terbaru 15 Nov 2026 per kota cocok dengan analisis", async () => {
    const r = await getPriceSnapshot({
      commodity: "Chili (red, curly)",
      admin2List: ["KOTA BANDUNG", "KOTA JAKARTA TIMUR", "KOTA BOGOR", "KOTA TASIKMALAYA", "TASIKMALAYA"],
    });
    expect(r.date).toBe("2026-11-15");
    const m = Object.fromEntries(r.prices.map((p) => [p.admin2, p.avgPrice]));
    expect(m["KOTA BANDUNG"]).toBe(94075);
    expect(m["KOTA JAKARTA TIMUR"]).toBe(66075);
    expect(m["KOTA BOGOR"]).toBe(72500);
    expect(m["KOTA TASIKMALAYA"]).toBe(71250);
    expect(m["TASIKMALAYA"]).toBe(77500);
    expect(r.missing).toEqual([]);
  });
  it("kota tanpa data dilaporkan di 'missing' (mis. Garut), bukan dikarang", async () => {
    const r = await getPriceSnapshot({ commodity: "Chili (red, curly)", admin2List: ["GARUT", "KOTA BANDUNG"] });
    expect(r.missing).toEqual(["GARUT"]);
    expect(r.prices.map((p) => p.admin2)).toEqual(["KOTA BANDUNG"]);
  });
  it("komoditas yang tidak ada mengembalikan date null", async () => {
    const r = await getPriceSnapshot({ commodity: "Durian", admin2List: ["KOTA BANDUNG"] });
    expect(r.date).toBeNull();
  });
});

describe("get_price_trend (data nyata)", () => {
  it("rata-rata nasional keriting Sep/Okt/Nov 2026 dan lonjakan terdeteksi", async () => {
    const r = await getPriceTrend({ commodity: "Chili (red, curly)", months: 6 });
    const m = Object.fromEntries(r.series.map((p) => [p.month, p.price]));
    expect(m["2026-09"]).toBe(51951);
    expect(m["2026-10"]).toBe(70859);
    expect(m["2026-11"]).toBe(79479);
    expect(r.spike.status).toBe("ok");
    if (r.spike.status === "ok") {
      expect(r.spike.isSpike).toBe(true);
      expect(r.spike.changePct).toBeGreaterThan(0.28);
    }
  });
  it("komoditas dengan data hanya 2024 tetap bisa dihitung relatif ke tanggal terbarunya", async () => {
    const r = await getPriceTrend({ commodity: "Chili (red)", months: 6 });
    expect(r.series[0].month).toBe("2024-01");
    expect(r.series.length).toBe(5);
  });
});

describe("list_buyers", () => {
  it("menandai pembeli yang muat volume", async () => {
    const r = await listBuyers({ admin2List: ["KOTA BANDUNG"], volumeKg: 2000 });
    expect(r.find((b) => b.name === "A")!.fitsVolume).toBe(true);
    expect(r.find((b) => b.name === "B")!.fitsVolume).toBe(false);
  });
});
