import { expect, it } from "vitest";
import { cocokkan, jarakKm, perkiraanOngkir, tahapPembeli, urutCocok, riwayatJual, langkahBerikut, kotaDariAlamat } from "./matching";

const dasar = { status: "berminat", qualified_at: "x", verified_at: "x", demand_kg: 100, demand_until: "2027-01-05" };

it("tahap diturunkan dari bukti; permintaan lewat turun ke verified", () => {
  const t = (p: object) => tahapPembeli({ ...dasar, ...p }, "2027-01-05");
  expect(t({})).toBe("active");
  expect(t({ demand_until: "2027-01-04" })).toBe("verified");
  expect(t({ demand_kg: null })).toBe("verified");
  expect(t({ verified_at: null })).toBe("qualified");
  expect(t({ verified_at: null, qualified_at: null })).toBe("prospect");
  expect(t({ status: "tidak_berminat" })).toBe("tidak_aktif");
});

it("hanya active yang dicocokkan: volume dibatasi stok, jarak dari lahan terdekat", () => {
  const stok = new Map([["cabai", 80]]);
  const lahan = [{ commodity: "Cabai", lat: -7, lng: 108 }, { commodity: "Cabai", lat: -6, lng: 107 }];
  const p = { tahap: "active" as const, commodity: "Cabai", demand_kg: 100, lat: -7, lng: 108 };
  expect(cocokkan(p, stok, lahan)).toEqual({ cocokKg: 80, jarakKm: 0 });
  expect(cocokkan({ ...p, lat: null }, stok, lahan)).toEqual({ cocokKg: 80, jarakKm: null });
  expect(cocokkan({ ...p, tahap: "verified" }, stok, lahan)).toBeNull();
  expect(jarakKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.2, 0);
});

it("urutan: volume, lalu jarak (tak diketahui terakhir), lalu yang tidak cocok", () => {
  const d = [null, { cocokKg: 50, jarakKm: 1 }, { cocokKg: 80, jarakKm: null }, { cocokKg: 80, jarakKm: 9 }].map((cocok) => ({ cocok }));
  expect(d.sort(urutCocok).map((x) => x.cocok && [x.cocok.cocokKg, x.cocok.jarakKm])).toEqual([[80, 9], [80, null], [50, 1], null]);
});

it("perkiraan ongkir dari jarak; jarak tak diketahui tidak ditebak", () => {
  expect(perkiraanOngkir(13)).toBe(65000);
  expect(perkiraanOngkir(null)).toBeNull();
});

it("riwayat hanya menghitung kesepakatan, aksi utama mengikuti penawaran lalu tahap", () => {
  expect(riwayatJual([{ status: "kesepakatan", volume_kg: "100" }, { status: "terkirim", volume_kg: 50 }])).toEqual({ kali: 1, kg: 100 });
  expect(langkahBerikut("prospect", null)).toBe("kualifikasi");
  expect(langkahBerikut("active", null)).toBe("tawarkan");
  expect(langkahBerikut("active", "disetujui")).toBe("kirim");
  expect(langkahBerikut("verified", "terkirim")).toBe("balasan");
  expect(langkahBerikut("tidak_aktif", "disetujui")).toBe("aktifkan");
});

it("perkiraan kota: nama terakhir di alamat menang, KOTA hanya bila disebut", () => {
  const kota = ["DEMAK", "SEMARANG", "KOTA SEMARANG"];
  expect(kotaDariAlamat("Jl. Demak No 1, Semarang, Jawa Tengah", kota)).toBe("SEMARANG");
  expect(kotaDariAlamat("Kec. Genuk, Kota Semarang", kota)).toBe("KOTA SEMARANG");
  expect(kotaDariAlamat("bogor", kota)).toBeNull();
});
