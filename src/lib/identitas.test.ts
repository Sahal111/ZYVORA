import { describe, expect, it } from "vitest";
import { bacaIdentitas, nomorDariSurel } from "./identitas";

describe("bacaIdentitas", () => {
  it("semua bentuk nomor yang sama menjadi satu akun", () => {
    for (const n of ["081234567890", "6281234567890", "+62 812-3456-7890"])
      expect(bacaIdentitas(n)).toEqual({ surel: "6281234567890@hp.zyvora.invalid", telepon: "6281234567890", hp: true });
  });
  it("surel dirapikan", () => {
    expect(bacaIdentitas(" Budi@Contoh.id ")).toEqual({ surel: "budi@contoh.id", hp: false });
  });
  it("menolak isian tidak sah dan domain internal", () => {
    for (const x of ["", "budi", "12345", "6281234567890@hp.zyvora.invalid"])
      expect(bacaIdentitas(x)).toBeNull();
  });
  it("mengembalikan nomor dari surel internal", () => {
    expect(nomorDariSurel("6281234567890@hp.zyvora.invalid")).toBe("081234567890");
    expect(nomorDariSurel("budi@contoh.id")).toBe("");
  });
});
