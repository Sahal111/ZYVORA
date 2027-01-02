import { expect, it } from "vitest";
import { nomorWa , kirimLewat } from "./kontak";

it("hanya menerima nomor seluler Indonesia", () => {
  expect(nomorWa("+62 812-3456-7890")).toBe("6281234567890");
  expect(nomorWa("0812 3456 7890")).toBe("6281234567890");
  expect(nomorWa("(0251) 8321234")).toBeNull();
  expect(nomorWa(null)).toBeNull();
});

it("telepon kantor tidak dianggap bisa WhatsApp", () => {
  expect(kirimLewat("+62 251 8330313", null)).toContain("telepon saja");
  expect(kirimLewat("+62 811-1002-059", "a@b.id")).toBe("WhatsApp atau email");
});
