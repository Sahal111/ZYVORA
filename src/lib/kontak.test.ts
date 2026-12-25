import { expect, it } from "vitest";
import { nomorWa } from "./kontak";

it("hanya menerima nomor seluler Indonesia", () => {
  expect(nomorWa("+62 812-3456-7890")).toBe("6281234567890");
  expect(nomorWa("0812 3456 7890")).toBe("6281234567890");
  expect(nomorWa("(0251) 8321234")).toBeNull();
  expect(nomorWa(null)).toBeNull();
});
