import { describe, expect, it } from "vitest";
import { ongkosPerKg, DEFAULT_SETTINGS, detectSpike, rankDestinations, roundToNearest, dataUsang, angkaRupiah } from "./pricing";

describe("roundToNearest", () => {
  it("membulatkan ke kelipatan 500", () => {
    expect(roundToNearest(70697, 500)).toBe(70500);
    expect(roundToNearest(53900, 500)).toBe(54000);
  });
});

describe("detectSpike", () => {
  // Rata-rata nasional cabai merah keriting (analisis data, Jul-Nov 2026)
  const series = [
    { month: "2026-07", price: 48730 },
    { month: "2026-08", price: 46943 },
    { month: "2026-09", price: 51951 },
    { month: "2026-10", price: 70859 },
    { month: "2026-11", price: 79479 },
  ];
  it("mendeteksi lonjakan Nov 2026 (~+29% vs rata-rata Sep-Okt)", () => {
    const r = detectSpike(series, 0.2);
    expect(r.status).toBe("ok");
    if (r.status === "ok") {
      expect(r.isSpike).toBe(true);
      expect(r.latestMonth).toBe("2026-11");
      expect(r.changePct).toBeCloseTo(0.294, 2);
    }
  });
  it("tidak menandai lonjakan pada harga datar", () => {
    const flat = [
      { month: "2026-01", price: 50000 },
      { month: "2026-02", price: 50500 },
      { month: "2026-03", price: 51000 },
    ];
    const r = detectSpike(flat, 0.2);
    expect(r.status === "ok" && r.isSpike).toBe(false);
  });
  it("melaporkan data kurang jika < 3 bulan", () => {
    expect(detectSpike(series.slice(0, 2), 0.2).status).toBe("insufficient_data");
  });
  it("tidak bergantung pada urutan input", () => {
    const r = detectSpike([...series].reverse(), 0.2);
    expect(r.status === "ok" && r.latestMonth).toBe("2026-11");
  });
});

describe("rankDestinations", () => {
  // Harga eceran cabai merah keriting Nov 2026 + ongkos dummy (ASUMSI)
  const dests = [
    { admin2: "KOTA BANDUNG", retailPrice: 94075, transportPerKg: 800 },
    { admin2: "KOTA JAKARTA TIMUR", retailPrice: 66075, transportPerKg: 1500 },
    { admin2: "KOTA BOGOR", retailPrice: 72500, transportPerKg: 1200 },
    { admin2: "KOTA TASIKMALAYA", retailPrice: 71250, transportPerKg: 300 },
  ];
  const ranked = rankDestinations(dests, 55000, DEFAULT_SETTINGS);

  it("urutan: Bandung, Bogor, Tasikmalaya, Jakarta Timur", () => {
    expect(ranked.map((r) => r.admin2)).toEqual([
      "KOTA BANDUNG",
      "KOTA BOGOR",
      "KOTA TASIKMALAYA",
      "KOTA JAKARTA TIMUR",
    ]);
  });
  it("Bandung: net ~70.697, usulan 70.500, di atas harga minimal", () => {
    const b = ranked[0];
    expect(b.netPerKg).toBeCloseTo(70697, 0);
    expect(b.suggestedPrice).toBe(70500);
    expect(b.belowMin).toBe(false);
    expect(b.basis).toBe("retail_x_factor");
  });
  it("kota di bawah harga minimal diberi peringatan, usulan tidak turun dari minimal", () => {
    const jt = ranked.find((r) => r.admin2 === "KOTA JAKARTA TIMUR")!;
    expect(jt.belowMin).toBe(true);
    expect(jt.suggestedPrice).toBe(55000);
  });
  it("memakai harga grosir bila tersedia", () => {
    const r = rankDestinations(
      [{ admin2: "X", retailPrice: 100000, wholesalePrice: 60000, transportPerKg: 1000 }],
      50000,
      DEFAULT_SETTINGS,
    )[0];
    expect(r.basis).toBe("wholesale");
    expect(r.referencePrice).toBe(60000);
    expect(r.netPerKg).toBeCloseTo(60000 * 0.95 - 1000, 5);
  });
  it("harga minimal null tetap memeringkat dan menghitung netTotal bila volume diberi", () => {
    const r = rankDestinations(
      [{ admin2: "X", retailPrice: 100000, wholesalePrice: 60000, transportPerKg: 1000 }],
      null,
      DEFAULT_SETTINGS,
      10,
    )[0];
    expect(r.belowMin).toBeNull();
    expect(r.suggestedPrice).toBe(56000);
    expect(r.netTotal).toBe(560000);
  });
});

it("ongkosPerKg: sekota, seprovinsi, luar provinsi atau tidak dikenal", () => {
  const l = [{ admin1: "A", admin2: "x" }, { admin1: "A", admin2: "y" }, { admin1: "B", admin2: "z" }];
  expect([ongkosPerKg("x", "x", l), ongkosPerKg("x", "y", l), ongkosPerKg("x", "z", l), ongkosPerKg("?", "y", l)]).toEqual([300, 1000, 2000, 2000]);
});

it("G15: data dianggap usang setelah lebih dari 62 hari", () => {
  const sekarang = Date.parse("2026-12-27");
  expect(dataUsang("2026-10-26", sekarang)).toBe(false); // 62 hari
  expect(dataUsang("2026-10-25", sekarang)).toBe(true);
  expect(dataUsang("2024-01-15", sekarang)).toBe(true);
});

it("angkaRupiah: titik ribuan diterima", () => {
  expect(angkaRupiah("13.000")).toBe(13000);
  expect(angkaRupiah("13000")).toBe(13000);
  expect(angkaRupiah("1.250.000")).toBe(1250000);
  expect(angkaRupiah("")).toBeNaN();
  expect(angkaRupiah("13,000")).toBeNaN();
});
