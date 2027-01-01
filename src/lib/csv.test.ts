import { expect, test } from "vitest";
import { keCsv } from "./csv";

test("kutip, angka, dan rumus diamankan", () => {
  expect(keCsv([['Toko "A"; B', 1500], ["=1+1", "-"]])).toBe('\uFEFF"Toko ""A""; B";"1500"\r\n"\'=1+1";"-"');
});
