import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gabungWilayah } from "./profile";
import { namaBerkas, saring, type Kecamatan } from "./wilayah";
import { titikDariKoordinat } from "./wilayah";

const baca = (kota: string) => JSON.parse(readFileSync(`public/wilayah/${namaBerkas(kota)}.json`, "utf8")) as Kecamatan[];
const kode = (kota: string) => saring(kota, baca(kota)).flatMap((k) => k[2].map(([c]) => c));

describe("daftar wilayah", () => {
  it("nama kota dari data harga menemukan berkasnya", () => {
    expect(namaBerkas("KOTAWARINGIN TIMUR")).toBe("KOTAWARINGINTIMUR");
    expect(namaBerkas("KOTA BARU")).toBe("KOTABARU");
    for (const k of ["KOTAWARINGIN TIMUR", "KOTA BARU", "JAKARTA PUSAT", "KOTA BOGOR"]) expect(kode(k).length).toBeGreaterThan(0);
  });

  it("tanpa awalan Kota menawarkan kabupaten dan kota, dengan awalan hanya kota", () => {
    expect(kode("TASIKMALAYA")).toContain("32.06.24.2002");
    expect(kode("KOTA TASIKMALAYA")).not.toContain("32.06.24.2002");
    expect(kode("KOTA TASIKMALAYA").every((c) => c.startsWith("32.78."))).toBe(true);
  });
});

describe("gabungWilayah", () => {
  const nama = (pasar: string[]) => gabungWilayah(pasar.map((admin2) => ({ admin1: "JAWA BARAT", admin2 }))).map((w) => w.admin2);
  const jumlah = (daftar: string[], n: string) => daftar.filter((x) => x === n).length;

  it("tanpa data harga, seluruh kabupaten/kota tetap tersedia", () => {
    expect(nama([]).length).toBeGreaterThan(500);
  });

  it("Jakarta di data harga ditulis KOTA JAKARTA ..., tidak boleh dobel", () => {
    const d = nama(["KOTA JAKARTA SELATAN"]);
    expect(d).not.toContain("JAKARTA SELATAN");
    expect(jumlah(d, "KOTA JAKARTA SELATAN")).toBe(1);
  });

  it("daerah berpasar tidak dobel; kota senama kabupaten tetap bisa dipilih", () => {
    const d = nama(["TASIKMALAYA", "KOTA BOGOR", "JAKARTA PUSAT", "KOTA BARU", "KOTAWARINGIN TIMUR"]);
    for (const n of ["TASIKMALAYA", "KOTA TASIKMALAYA", "BOGOR", "KOTA BOGOR", "JAKARTA PUSAT", "KOTA BARU", "KOTAWARINGIN TIMUR"]) expect(jumlah(d, n)).toBe(1);
    expect(d).not.toContain("KOTABARU");
    expect(d).not.toContain("KOTAWARINGINTIMUR");
  });
});

it("titikDariKoordinat hanya menerima titik di Indonesia", () => {
  expect(titikDariKoordinat("-7.36, 108.12")).toEqual({ lat: -7.36, lng: 108.12 });
  for (const t of ["", "Blok A", "-7,36 108,12", "51.5, -0.1"]) expect(titikDariKoordinat(t), t).toBeNull();
});
