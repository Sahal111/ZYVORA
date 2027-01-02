import { beforeAll, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import {
  TOOLS,
  callTool as call,
  geminiDeclarations,
  type ToolContext,
} from "./registry";

const FID = "00000000-0000-4000-8000-0000000000f1";
const FID3 = "00000000-0000-4000-8000-0000000000f3";
const FID2 = "00000000-0000-4000-8000-0000000000f2";
const ctx: ToolContext = { farmerId: FID };
const callTool = (name: string, args: unknown, c: ToolContext = ctx) =>
  call(name, args, c);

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
        { ...obs("KOTA BANDUNG", 30000), commodity: "Shallot" },
      ],
      farmer_crops: [
        {
          farmer_id: FID3,
          commodity: "Chili (red, curly)",
          est_volume_kg: 1500,
          min_price_idr: 60000,
        },
      ],
      markets: [
        { admin1: "JAWA BARAT", admin2: "TASIKMALAYA" },
        { admin1: "JAWA BARAT", admin2: "KOTA BANDUNG" },
        { admin1: "JAWA BARAT", admin2: "KOTA BOGOR" },
      ],
      farmer_lands: [
        { farmer_id: FID, name: "A", area_ha: 1, coords: "-6.9, 110.6" },
        { farmer_id: FID2, name: "B", area_ha: 1, coords: "-6.9, 110.6" },
      ],
      farmers: [
        {
          id: FID,
          name: "Pak Dedi (dummy)",
          admin2: "TASIKMALAYA",
          adm4_code: "32.06.24.2002",
          min_price_idr: 50000,
        },
        {
          id: FID2,
          name: "Petani Menuntut",
          admin2: "TASIKMALAYA",
          adm4_code: null,
          min_price_idr: 80000,
          settings: { privasi: { lokasi: false } },
        },
        {
          id: FID3,
          name: "Petani Baru",
          admin2: "KOTA BOGOR",
          adm4_code: null,
          min_price_idr: null,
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
  it("menolak tool yang tidak terdaftar", async () => {
    const r = await callTool("hapus_semua", {});
    expect(r).toEqual({
      ok: false,
      error: "Tool tidak dikenal: hapus_semua",
    });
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
  it("get_price_trend jalan tanpa admin2List (pakai ambang dari pengaturan)", async () => {
    const r = await callTool("get_price_trend", {
      commodity: "Chili (red, curly)",
    });
    expect(r.ok).toBe(true);
  });
});

describe("estimate_net_return", () => {
  const args = {
    commodity: "Chili (red, curly)",
    admin2List: ["KOTA BANDUNG", "KOTA BOGOR"],
    volumeKg: 2000,
  };
  type Out = {
    ranking: {
      admin2: string;
      transportPerKg: number;
      netPerKg: number;
      suggestedPrice: number;
      belowMin: boolean;
    }[];
  };

  it("semua kota berharga diperingkat tanpa tabel pembeli, dengan ongkos perkiraan", async () => {
    const r = await callTool("estimate_net_return", args);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const { ranking } = r.result as Out;
    expect(ranking.map((x) => x.admin2)).toEqual(["KOTA BANDUNG", "KOTA BOGOR"]);
    expect(ranking[0].transportPerKg).toBe(1000); // seprovinsi
    expect(ranking[0].netPerKg).toBeCloseTo(94000 * 0.8 * 0.95 - 1000, 6);
  });
  it("harga minimal diambil dari petani sesi, bukan dari model", async () => {
    const r = await callTool("estimate_net_return", args, {
      farmerId: FID2,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const top = (r.result as Out).ranking[0];
    expect(top.belowMin).toBe(true);
    expect(top.suggestedPrice).toBe(80000);
  });
  it("petani tidak dikenal menghasilkan galat, bukan angka", async () => {
    const r = await callTool("estimate_net_return", args, {
      farmerId: "00000000-0000-4000-8000-0000000000ff",
    });
    expect(r.ok).toBe(false);
  });
});

describe("komoditas dan profil dinamis (DEC-039)", () => {
  const args = {
    commodity: "Chili (red, curly)",
    admin2List: ["KOTA BANDUNG", "KOTA BOGOR"],
    volumeKg: 2000,
  };
  it("komoditas yang tidak punya data harga ditolak dengan daftar pilihan", async () => {
    const r = await callTool("get_price_snapshot", {
      commodity: "Durian",
      admin2List: ["KOTA BANDUNG"],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/tidak dikenal.*Chili \(red, curly\)/);
  });
  it("beda huruf besar/kecil tetap diterima", async () => {
    const r = await callTool("get_price_snapshot", { commodity: " shallot ", admin2List: ["KOTA BANDUNG"] });
    expect(r).toMatchObject({ ok: true });
  });
  it("komoditas lain yang punya data harga diterima", async () => {
    const r = await callTool("get_price_snapshot", {
      commodity: "Shallot",
      admin2List: ["KOTA BANDUNG"],
    });
    expect(r.ok).toBe(true);
  });
  it("harga minimal diambil per komoditas dari farmer_crops, tanpa harga lama", async () => {
    const r = await callTool("estimate_net_return", args, { farmerId: FID3 });
    expect(r.ok).toBe(true);
    if (r.ok) expect((r.result as { farmerMinPrice: number }).farmerMinPrice).toBe(60000);
  });
  it("komoditas tanpa harga minimal tetap diperingkat dengan netTotal, tanpa menebak belowMin", async () => {
    const r = await callTool(
      "estimate_net_return",
      { ...args, commodity: "Shallot", volumeKg: 100 },
      { farmerId: FID3 },
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const out = r.result as {
      farmerMinPrice: number | null;
      ranking: { netPerKg: number; netTotal: number; belowMin: boolean | null }[];
    };
    expect(out.farmerMinPrice).toBeNull();
    expect(out.ranking[0].belowMin).toBeNull();
    expect(out.ranking[0].netTotal).toBe(Math.round(out.ranking[0].netPerKg * 100));
  });
  it("get_farmer_profile: komoditas petani dan wilayah sah, tanpa user_id", async () => {
    const r = await callTool("get_farmer_profile", {}, { farmerId: FID3 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const p = r.result as { crops: { commodity: string; minPriceIdr: number }[]; destinationRegions: string[] };
    expect(p.crops).toEqual([
      { commodity: "Chili (red, curly)", stokSiapJualKg: 0, perkiraanProfilKg: 1500, minPriceIdr: 60000, sudahDipanenKg: 0, belumDipanenKg: 1500 },
    ]);
    expect(p.destinationRegions).toContain("KOTA BANDUNG");
    expect(JSON.stringify(r.result)).not.toContain("user_id");
  });
});

it("koordinat lahan hanya keluar bila izin lokasi aktif", async () => {
  const coords = async (farmerId: string) => {
    const r = await callTool("get_farmer_profile", {}, { farmerId });
    if (!r.ok) throw new Error("tool gagal");
    return (r.result as { lands: { coords: string }[] }).lands[0].coords;
  };
  expect(await coords(FID)).toBe("-6.9, 110.6");
  expect(await coords(FID2)).toBe("");
});

describe("deklarasi Gemini", () => {
  const decls = geminiDeclarations();
  it("satu deklarasi per tool, nama snake_case", () => {
    expect(decls.map((d) => d.name)).toEqual(TOOLS.map((t) => t.name));
    for (const d of decls) expect(d.name).toMatch(/^[a-z]+(_[a-z]+)*$/);
  });
  it("skema wilayah sampai ke deklarasi sebagai daftar string, tanpa $schema", () => {
    const snap = decls.find((d) => d.name === "get_price_snapshot")!;
    const p = snap.parametersJsonSchema as {
      $schema?: string;
      properties: { admin2List: { items: { type: string } } };
    };
    expect(p.$schema).toBeUndefined();
    expect(p.properties.admin2List.items.type).toBe("string");
  });
  it("identitas petani dan runId tidak muncul di parameter yang bisa diisi model", () => {
    for (const d of decls) {
      const p = JSON.stringify(d.parametersJsonSchema).toLowerCase();
      expect(p).not.toContain("farmer");
      expect(p).not.toContain("runid");
    }
  });
});

it("estimate_net_return memeriksa pasangan KOTA X / X, sama dengan get_price_snapshot", async () => {
  const obs = (admin2: string, price: number) => ({ id: 1, obs_date: "2026-11-15", admin2, commodity: "Beras", level: "retail", price_idr: price });
  setSupabaseForTests(fakeSupabase({
    price_observations: [obs("BOGOR", 14000), obs("KOTA BOGOR", 15000)],
    markets: [{ admin1: "JAWA BARAT", admin2: "BOGOR" }, { admin1: "JAWA BARAT", admin2: "KOTA BOGOR" }],
    farmers: [{ id: FID, name: "A", admin2: "BOGOR", min_price_idr: null }],
    farmer_crops: [],
  }));
  const r = await callTool("estimate_net_return", { commodity: "Beras", admin2List: ["BOGOR"], volumeKg: 100 });
  expect(r).toMatchObject({ ok: true });
  if (r.ok) expect((r.result as { ranking: { admin2: string }[] }).ranking.map((x) => x.admin2).sort()).toEqual(["BOGOR", "KOTA BOGOR"]);
});
