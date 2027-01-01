import { expect, test } from "vitest";
import { buatXlsx } from "./laporanExcel";

test("menghasilkan arsip .xlsx valid, aman dari injeksi rumus, dan memuat formula SUM", () => {
  const bytes = buatXlsx({
    petani: { nama: "Sahal", daerah: "Demak" },
    hariIni: "1 Jan 2027",
    ongkos: 70000,
    perKomoditas: [{ k: "Beras", jumlah: 1, volume: 110, nilai: 2750000 }],
    deals: [
      {
        kode: "#OFF-0057",
        pembeli: '=1+1 & "<Toko>"',
        komoditas: "Beras",
        volume: 110,
        harga: 25000,
        nilai: 2750000,
        kirim: "31 Des 2026",
        status: "Selesai",
        tanggal: "2026-12-31",
        ongkos: 70000,
      },
    ],
  });

  // Magic header ZIP: PK\x03\x04
  expect([bytes[0], bytes[1], bytes[2], bytes[3]]).toEqual([0x50, 0x4b, 0x03, 0x04]);

  const text = new TextDecoder().decode(bytes);
  expect(text).toContain("[Content_Types].xml");
  expect(text).toContain("xl/worksheets/sheet1.xml");
  expect(text).toContain("xl/styles.xml");
  expect(text).toContain("ZYVOPLAN BY ZYVORA");
  // Nama pembeli berbahaya disimpan sebagai inlineStr yang di-escape, bukan <f>
  expect(text).toContain('t="inlineStr"><is><t>=1+1 &amp; &quot;&lt;Toko&gt;&quot;</t></is>');
  expect(text).not.toContain("<f>=1+1");
  expect(text).toContain("<f>SUM(D");
  expect(text).toContain("<v>2750000</v>");
});
