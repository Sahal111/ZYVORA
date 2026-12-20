import { beforeAll, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import { REGIONS, TOOLS, callTool, geminiDeclarations } from "./registry";

beforeAll(() => {
  const obs = (admin2: string, price: number) => ({
    id: 1,
    obs_date: "2026-11-15",
    admin2,
    commodity: "Chili (red, curly)",
    level: "retail",
    price_idr: price,
  });
  setSupabaseForTests(
    fakeSupabase({
      price_observations: [
        obs("KOTA BANDUNG", 94000),
        obs("KOTA BOGOR", 72000),
      ],
      buyers: [
        {
          id: 1,
          name: "A",
          admin2: "KOTA BANDUNG",
          min_volume_kg: 200,
          max_volume_kg: 5000,
          transport_cost_per_kg: 800,
        },
      ],
    }),
  );
});

describe("callTool: validasi argumen (zod)", () => {
  it("menolak nama wilayah karangan model", async () => {
    const r = await callTool("get_price_snapshot", {
      commodity: "Chili (red, curly)",
      admin2List: ["KOTA BANDUNG", "KABUPATEN BANDUNG"],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("admin2List");
  });
  it("menolak komoditas di luar lingkup", async () => {
    const r = await callTool("get_price_snapshot", {
      commodity: "Chili (bird's eye)",
      admin2List: ["KOTA BANDUNG"],
    });
    expect(r.ok).toBe(false);
  });
  it("menolak volume nol atau negatif", async () => {
    expect(
      (
        await callTool("list_buyers", {
          admin2List: ["KOTA BANDUNG"],
          volumeKg: 0,
        })
      ).ok,
    ).toBe(false);
    expect(
      (
        await callTool("list_buyers", {
          admin2List: ["KOTA BANDUNG"],
          volumeKg: -5,
        })
      ).ok,
    ).toBe(false);
  });
  it("menolak tool yang tidak terdaftar", async () => {
    const r = await callTool("send_offer", {});
    expect(r).toEqual({ ok: false, error: "Tool tidak dikenal: send_offer" });
  });
});

describe("callTool: eksekusi", () => {
  it("get_price_snapshot jalan dengan argumen sah", async () => {
    const r = await callTool("get_price_snapshot", {
      commodity: "Chili (red, curly)",
      admin2List: ["KOTA BANDUNG"],
    });
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(
        (r.result as { prices: { avgPrice: number }[] }).prices[0].avgPrice,
      ).toBe(94000);
  });
  it("list_buyers menandai fitsVolume", async () => {
    const r = await callTool("list_buyers", {
      admin2List: ["KOTA BANDUNG"],
      volumeKg: 2000,
    });
    expect(r.ok).toBe(true);
    if (r.ok)
      expect((r.result as { fitsVolume: boolean }[])[0].fitsVolume).toBe(true);
  });
  it("get_price_trend jalan tanpa admin2List (pakai ambang dari pengaturan)", async () => {
    const r = await callTool("get_price_trend", {
      commodity: "Chili (red, curly)",
    });
    expect(r.ok).toBe(true);
  });
});

describe("deklarasi Gemini", () => {
  const decls = geminiDeclarations();
  it("satu deklarasi per tool, nama snake_case", () => {
    expect(decls.map((d) => d.name)).toEqual(TOOLS.map((t) => t.name));
    for (const d of decls) expect(d.name).toMatch(/^[a-z]+(_[a-z]+)*$/);
  });
  it("daftar wilayah dari skema zod sampai ke deklarasi, tanpa $schema", () => {
    const snap = decls.find((d) => d.name === "get_price_snapshot")!;
    const p = snap.parametersJsonSchema as {
      $schema?: string;
      properties: { admin2List: { items: { enum: string[] } } };
    };
    expect(p.$schema).toBeUndefined();
    expect(p.properties.admin2List.items.enum).toEqual([...REGIONS]);
  });
});
