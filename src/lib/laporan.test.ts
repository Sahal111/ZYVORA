import { expect, test } from "vitest";
import { susunLaporan } from "./laporan";

const d = (komoditas: string, tanggal: string, status: string) => ({ komoditas, tanggal, status, volume: 10, nilai: 100, ongkos: 5 });

test("saring periode dan status, lalu rekap", () => {
  const data = [d("Beras", "2027-01-01", "Selesai"), d("beras", "2027-01-31", "Selesai"), d("Cabai", "2027-02-01", "Selesai"), d("Cabai", "2027-01-10", "-")];
  const r = susunLaporan(data, "2027-01-01", "2027-01-31", "Selesai");
  expect([r.nilai, r.volume, r.ongkos, r.deals.length]).toEqual([200, 20, 10, 2]);
  expect(r.komoditas).toEqual([{ k: "Beras", volume: 20, nilai: 200 }]);
});

test("PDF terbentuk dan berlanjut ke halaman berikutnya", async () => {
  const { buatPdf } = await import("./laporanPdf");
  const data = Array.from({ length: 60 }, () => ({ ...d("Beras", "2027-01-01", "Selesai"), kode: "#OFF-0001", pembeli: "Toko", harga: 10, kirim: "-" }));
  const pdf = buatPdf(susunLaporan(data, "", "", ""), { info: ["Petani: A"], ringkasan: true, detail: true, grafik: true });
  expect(pdf.output().startsWith("%PDF")).toBe(true);
  expect(pdf.getNumberOfPages()).toBeGreaterThan(1);
});
