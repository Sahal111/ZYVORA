import { expect, it } from "vitest";
import { angkaDariTeks } from "./offers";

const baca = (t: string) => [...angkaDariTeks(t)];

it("hanya harga yang dianggap harga", () => {
  expect(baca("tawarkan 500 kilo cabai ke pembeli 2")).toEqual([]);
  expect(baca("jual 2.000 kg atau 2 ton, kirim tanggal 5")).toEqual([]);
  expect(baca("ke Toko Sinar 88 harga 40rb")).toEqual([40000]);
  expect(baca("harga Rp 14.500/kg")).toEqual([14500]);
  expect(baca("14,5 ribu per kg")).toEqual([14500]);
  expect(baca("total 1,5 juta")).toEqual([1500000]);
  expect(baca("harga 1,5 juta per kuintal")).toEqual([]);
});
