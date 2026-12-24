import { describe, expect, it } from "vitest";
import {
  KOMODITAS,
  PETA_PERIODE_GRAFIK,
  SERI_GRAFIK,
  TRANSAKSI,
  formatRp,
  saringKomoditas,
  saringTransaksi,
  susunGrafik,
} from "./laporan";

describe("laporan", () => {
  it("memformat rupiah dan menyaring komoditas", () => {
    expect(formatRp(16000000)).toBe("Rp16.000.000");
    expect(saringKomoditas("all")).toHaveLength(4);
    expect(saringKomoditas("Kentang Granola")).toEqual([KOMODITAS[1]]);
    expect(saringKomoditas("Tidak Ada")).toHaveLength(0);
  });

  it("memfilter transaksi berdasarkan status dan komoditas", () => {
    expect(saringTransaksi("all", "all")).toHaveLength(5);
    expect(saringTransaksi("Lunas", "all")).toHaveLength(4);
    expect(saringTransaksi("DP 50% Terbayar", "all")).toHaveLength(1);
    expect(saringTransaksi("all", "Cabai Rawit Merah")).toHaveLength(2);
    expect(saringTransaksi("DP 50% Terbayar", "Cabai Rawit Merah")).toHaveLength(0);
  });

  it("menjaga nilai transaksi konsisten", () => {
    for (const t of TRANSAKSI) {
      expect(t.net).toBe(t.gross - t.cost);
    }
  });

  it("menghitung koordinat grafik dan memilih titik terakhir sebagai fallback", () => {
    const grafik = susunGrafik(SERI_GRAFIK["30d"], "w4");
    expect(grafik.titik).toHaveLength(4);
    expect(grafik.titik[0]).toMatchObject({ x: 76, yNet: 75, yCost: 158 });
    expect(grafik.terpilih.id).toBe("w4");
    expect(grafik.garisNet).toBe("M 76 75 L 251 66 L 427 71 L 602 31");
    expect(grafik.areaNet.endsWith("L 602 166 L 76 166 Z")).toBe(true);

    const fallback = susunGrafik(SERI_GRAFIK["7d"], "w4");
    expect(fallback.idTerpilih).toBe("d7");
    expect(fallback.terpilih.label).toBe("24 Des");
    expect(fallback.titik).toHaveLength(7);
  });

  it("memetakan periode laporan ke periode grafik", () => {
    expect(PETA_PERIODE_GRAFIK).toEqual({ "7d": "7d", "30d": "30d", q4: "90d" });
  });
});
