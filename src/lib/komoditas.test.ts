import { expect, it } from "vitest";
import { hasilTani } from "./komoditas";

it("membuang olahan dan hewani, meneruskan hasil tani termasuk yang baru", () => {
  expect(hasilTani(["Beras Premium", "Minyakita", "Minyak Goreng Curah", "Gula Konsumsi", "Tepung Terigu Kemasan", "Ikan Kembung", "Daging Sapi Murni", "Telur Ayam Ras", "Garam Konsumsi", "Jagung Tk Peternak", "Tomat"]))
    .toEqual(["Beras Premium", "Jagung Tk Peternak", "Tomat"]);
});
