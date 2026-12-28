import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "./supabase";
import { ambilRiwayat, pilihKomoditas, semuaHarga, simpanAnalisis, ubahPersen } from "./analisis";

let t: Record<string, Record<string, any>[]>;
beforeEach(() => {
  t = {
    price_observations: [
      { commodity: "Tomatoes", level: "retail", admin2: "GARUT", obs_date: "2026-11-15", price_idr: 9000 },
      { commodity: "Tomatoes", level: "retail", admin2: "GARUT", obs_date: "2026-11-15", price_idr: 11000 },
    ],
  };
  setSupabaseForTests(fakeSupabase(t));
});

describe("analisis pasar", () => {
  it("komoditas petani didahulukan, yang tidak punya data dibuang", () => {
    expect(pilihKomoditas(["Rice", "Fiktif"], ["Potatoes", "Rice"])).toEqual(["Rice", "Potatoes"]);
  });
  it("tabel memakai harga terbaru tiap wilayah beserta sumbernya", async () => {
    t.price_observations.push(
      { commodity: "Tomatoes", level: "retail", admin2: "BOGOR", obs_date: "2026-11-15", price_idr: 8000, source: "wfp_hdx" },
      { commodity: "Tomatoes", level: "retail", admin2: "BEKASI", obs_date: "2024-05-15", price_idr: 7000, source: "wfp_hdx" },
      { commodity: "Tomatoes", level: "retail", admin2: "BOGOR", obs_date: "2026-12-28", price_idr: 9500, source: "bapanas" },
    );
    const r = await semuaHarga(["Tomatoes"], ["GARUT", "BOGOR", "BEKASI", "KOSONG"]);
    expect(r.map((x) => [x.wilayah, x.harga, x.tanggal])).toEqual([["BEKASI", 7000, "2024-05-15"], ["BOGOR", 9500, "2026-12-28"], ["GARUT", 10000, "2026-11-15"]]);
    expect(r[1].sumber).toBe("bapanas");
  });
  it("persen perubahan butuh dua bulan", () => {
    expect(ubahPersen([{ eceran: 100 }])).toBeNull();
    expect(ubahPersen([{ eceran: 100 }, { eceran: 110 }])).toBeCloseTo(10);
  });
  it("menyimpan harga dari database, bukan dari formulir", async () => {
    const r = await simpanAnalisis("f1", {
      commodity: "Tomatoes", region: "GARUT", note: "tahan dulu", retail_price: 1,
    });
    expect(r.ok).toBe(true);
    expect(t.market_analyses[0]).toMatchObject({ farmer_id: "f1", retail_price: 10000, price_date: "2026-11-15" });
    expect(await ambilRiwayat("f2")).toEqual([]);
  });
  it("menolak catatan kosong dan wilayah tanpa data", async () => {
    expect((await simpanAnalisis("f1", { commodity: "Tomatoes", region: "GARUT", note: " " })).ok).toBe(false);
    expect((await simpanAnalisis("f1", { commodity: "Tomatoes", region: "BOGOR", note: "x" })).ok).toBe(false);
  });
});
