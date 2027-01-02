import { expect, it } from "vitest";
import { urutkanWilayah } from "./wilayahCari";

const p = (admin1: string, admin2: string, latitude: number | null, longitude: number | null) => ({ admin1, admin2, latitude, longitude });
const pasar = [
  p("JABAR", "Bandung", -6.92, 107.62),
  p("JABAR", "Bogor", -6.59, 106.8),
  p("DKI", "Jakarta", -6.28, 106.84),
  p("JABAR", "Depok", -6.39, 106.85),
];

it("mengurutkan dari yang terdekat, seprovinsi dulu", () => {
  expect(urutkanWilayah("Bogor", pasar, [])).toEqual(["Bogor", "Depok", "Bandung", "Jakarta"]);
  expect(urutkanWilayah("Bogor", pasar, [{ lat: -6.9, lng: 107.6 }])).toEqual(["Bandung", "Bogor", "Depok", "Jakarta"]);
  expect(urutkanWilayah("Tak Dikenal", pasar, [])).toEqual(["Tak Dikenal"]);
});
