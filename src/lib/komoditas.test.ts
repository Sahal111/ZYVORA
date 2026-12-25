import { expect, it } from "vitest";
import { kunciKomoditas, namaKomoditas, NAMA_KOMODITAS } from "./komoditas";

it("nama Indonesia unik dan bisa dikembalikan ke kunci database", () => {
  for (const en of Object.keys(NAMA_KOMODITAS)) expect(kunciKomoditas(namaKomoditas(en))).toBe(en);
  expect(kunciKomoditas(" beras ")).toBe("Rice");
  expect(namaKomoditas("Cabai Lain")).toBe("Cabai Lain");
});
