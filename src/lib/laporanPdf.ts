import { jsPDF } from "jspdf";
import autoTable, { type UserOptions } from "jspdf-autotable";
import type { susunLaporan } from "./laporan";

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const kg = (n: number) => `${n.toLocaleString("id-ID")} kg`;
export const namaStatus = (s: string) => (s === "-" ? "Belum ada status" : s);

type Deal = Parameters<typeof susunLaporan>[0][number] & {
  kode: string;
  pembeli: string;
  harga: number;
  kirim: string;
};
export type OpsiPdf = {
  info: string[];
  ringkasan: boolean;
  detail: boolean;
  grafik: boolean;
  logo?: Uint8Array;
};

type RGB = [number, number, number];

const C_DARK: RGB = [22, 25, 23]; // #161917
const C_FOREST: RGB = [31, 46, 33]; // #1F2E21
const C_GREEN: RGB = [61, 139, 40]; // #3D8B40
const C_GREEN_DARK: RGB = [39, 100, 42]; // #27642A
const C_GREEN_SOFT: RGB = [235, 245, 233]; // #EBF5E9
const C_SURFACE: RGB = [246, 248, 245]; // #F6F8F5
const C_LINE: RGB = [229, 232, 227]; // #E5E8E3
const C_MUTED: RGB = [82, 86, 82]; // #5C635D
const C_WHITE: RGB = [255, 255, 255];

function warnaStatus(status: string): RGB {
  if (status === "Selesai" || status === "Diterima pembeli") return C_GREEN_DARK;
  if (
    status === "Sedang diantar" ||
    status === "Tiba di tujuan" ||
    status === "Dalam perjalanan"
  ) {
    return C_GREEN;
  }
  if (status === "Barang disiapkan") return C_DARK;
  return [155, 163, 155];
}

function pisahInfo(baris: string): { label?: string; nilai: string } {
  const idx = baris.indexOf(":");
  if (idx > 0 && idx < 24) {
    return {
      label: baris.slice(0, idx).trim(),
      nilai: baris.slice(idx + 1).trim(),
    };
  }
  return { nilai: baris };
}

export function buatPdf(
  r: ReturnType<typeof susunLaporan<Deal>>,
  { info, ringkasan, detail, grafik, logo }: OpsiPdf,
) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const PAGE_W = 210;
  const MARGIN = 14;
  const CONTENT_W = PAGE_W - MARGIN * 2; // 182mm

  // Banner header gelap Obsidian-Forest dengan aksen hijau Zyvoplan
  doc.setFillColor(...C_DARK);
  doc.rect(0, 0, PAGE_W, 27, "F");
  // Lapisan kanan bernuansa forest agar terasa hidup seperti kartu KPI utama
  doc.setFillColor(...C_FOREST);
  doc.triangle(126, 0, PAGE_W, 0, PAGE_W, 27, "F");
  doc.setFillColor(...C_GREEN);
  doc.rect(0, 27, PAGE_W, 1.3, "F");

  const teksKiriX = logo ? MARGIN + 16 : MARGIN;
  if (logo) {
    doc.addImage(logo, "PNG", MARGIN, 7, 13, 13);
  }
  doc
    .setFont("helvetica", "bold")
    .setFontSize(14.5)
    .setTextColor(...C_WHITE)
    .text("ZYVOPLAN", teksKiriX, 13.5);
  doc
    .setFont("helvetica", "normal")
    .setFontSize(7.8)
    .setTextColor(200, 212, 198)
    .text("by ZYVORA", teksKiriX, 17.8);

  doc
    .setFont("helvetica", "bold")
    .setFontSize(10.5)
    .setTextColor(...C_WHITE)
    .text("LAPORAN KESEPAKATAN PENJUALAN", PAGE_W - MARGIN, 13.5, {
      align: "right",
    });
  const tglInfo = info.find((s) => /^tanggal laporan:/i.test(s));
  if (tglInfo) {
    doc
      .setFont("helvetica", "normal")
      .setFontSize(7.8)
      .setTextColor(200, 212, 198)
      .text(tglInfo, PAGE_W - MARGIN, 17.8, { align: "right" });
  }

  let y = 32.5;

  // Kartu metadata informasi laporan (2 kolom bersih)
  const infoTampil = info.map(pisahInfo);
  if (infoTampil.length > 0) {
    const baris = Math.ceil(infoTampil.length / 2);
    const kartuTinggi = 4.5 + baris * 8;
    doc
      .setFillColor(...C_SURFACE)
      .setDrawColor(...C_LINE)
      .setLineWidth(0.3)
      .roundedRect(MARGIN, y, CONTENT_W, kartuTinggi, 2.5, 2.5, "FD");

    const kolW = (CONTENT_W - 10) / 2;
    infoTampil.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = MARGIN + 5 + col * (kolW + 4);
      const iy = y + 5 + row * 8;
      if (item.label) {
        doc
          .setFont("helvetica", "bold")
          .setFontSize(6.2)
          .setTextColor(...C_MUTED)
          .text(item.label.toUpperCase(), x, iy);
        doc
          .setFont("helvetica", "normal")
          .setFontSize(8)
          .setTextColor(...C_DARK)
          .text(item.nilai, x, iy + 3.4, { maxWidth: kolW - 2 });
      } else {
        doc
          .setFont("helvetica", "normal")
          .setFontSize(8)
          .setTextColor(...C_DARK)
          .text(item.nilai, x, iy + 1.8, { maxWidth: kolW - 2 });
      }
    });
    y += kartuTinggi + 4.5;
  }

  const judulSeksi = (teks: string) => {
    if (y > 250) {
      doc.addPage();
      y = 16;
    }
    doc.setFillColor(...C_GREEN).roundedRect(MARGIN, y, 2, 4, 0.8, 0.8, "F");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(9)
      .setTextColor(...C_DARK)
      .text(teks.toUpperCase(), MARGIN + 3.8, y + 3.2);
    y += 5.5;
  };

  const jalankanTabel = (opsi: UserOptions) => {
    autoTable(doc, {
      startY: y,
      theme: "plain",
      margin: { left: MARGIN, right: MARGIN, top: 14, bottom: 20 },
      rowPageBreak: "avoid",
      styles: {
        font: "helvetica",
        fontSize: 7.5,
        textColor: C_DARK,
        cellPadding: { top: 2, right: 2.5, bottom: 2, left: 2.5 },
        lineColor: C_LINE,
        lineWidth: { bottom: 0.2 },
        valign: "middle",
      },
      headStyles: {
        fillColor: C_DARK,
        textColor: C_WHITE,
        fontStyle: "bold",
        fontSize: 7,
        cellPadding: { top: 2.3, right: 2.5, bottom: 2.3, left: 2.5 },
        lineWidth: 0,
      },
      alternateRowStyles: { fillColor: C_SURFACE },
      footStyles: {
        fillColor: C_GREEN_SOFT,
        textColor: C_DARK,
        fontStyle: "bold",
        fontSize: 7.3,
        cellPadding: { top: 2.1, right: 2.5, bottom: 2.1, left: 2.5 },
        lineColor: C_GREEN,
        lineWidth: { top: 0.35 },
      },
      ...opsi,
    });
    y =
      (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY + 5;
  };

  if (ringkasan) {
    judulSeksi("Ringkasan Kesepakatan");
    const gap = 3;
    const cardW = (CONTENT_W - gap * 3) / 4;
    const cardH = 17;
    const selesai = r.deals.filter(
      (d) => d.status === "Selesai" || d.status === "Diterima pembeli",
    ).length;

    const kpis = [
      {
        label: "NILAI KESEPAKATAN",
        nilai: rp(r.nilai),
        sub: "Belum tentu lunas",
        gelap: true,
        aksen: C_GREEN,
      },
      {
        label: "TOTAL VOLUME",
        nilai: kg(r.volume),
        sub: "Total volume tercatat",
        gelap: false,
        aksen: C_DARK,
      },
      {
        label: "KESEPAKATAN",
        nilai: String(r.deals.length),
        sub: `${selesai} selesai`,
        gelap: false,
        aksen: C_GREEN,
      },
      {
        label: "BIAYA PENGIRIMAN",
        nilai: rp(r.ongkos),
        sub: "Terpisah dari nilai",
        gelap: false,
        aksen: C_DARK,
      },
    ];

    kpis.forEach((k, i) => {
      const x = MARGIN + i * (cardW + gap);
      doc
        .setFillColor(...(k.gelap ? C_DARK : C_WHITE))
        .setDrawColor(...(k.gelap ? C_DARK : C_LINE))
        .setLineWidth(0.3)
        .roundedRect(x, y, cardW, cardH, 2.5, 2.5, "FD");
      doc
        .setFillColor(...k.aksen)
        .rect(x + 3.2, y + 0.1, cardW - 6.4, 1.1, "F");
      doc
        .setFont("helvetica", "bold")
        .setFontSize(6)
        .setTextColor(...(k.gelap ? ([200, 212, 198] as RGB) : C_MUTED))
        .text(k.label, x + 3.2, y + 5.1);
      doc
        .setFont("helvetica", "bold")
        .setFontSize(10.2)
        .setTextColor(...(k.gelap ? C_WHITE : C_DARK))
        .text(k.nilai, x + 3.2, y + 10.4, { maxWidth: cardW - 6.4 });
      doc
        .setFont("helvetica", "normal")
        .setFontSize(6.3)
        .setTextColor(...(k.gelap ? ([190, 224, 173] as RGB) : C_MUTED))
        .text(k.sub, x + 3.2, y + 14.6);
    });
    y += cardH + 5;

    // Rekapitulasi Komoditas
    judulSeksi("Rekapitulasi Komoditas");
    const maxNilaiKom = Math.max(1, r.komoditas[0]?.nilai ?? 1);
    jalankanTabel({
      head: [
        [
          "KOMODITAS",
          "VOLUME",
          "NILAI",
          "PORSI",
          ...(grafik ? ["GRAFIK NILAI"] : []),
        ],
      ],
      body: r.komoditas.map((k) => {
        const porsi = r.nilai > 0 ? Math.round((k.nilai / r.nilai) * 100) : 0;
        return [
          k.k,
          kg(k.volume),
          rp(k.nilai),
          `${porsi}%`,
          ...(grafik ? [""] : []),
        ];
      }),
      foot: [
        [
          "Total",
          kg(r.volume),
          rp(r.nilai),
          r.nilai > 0 ? "100%" : "0%",
          ...(grafik ? [""] : []),
        ],
      ],
      columnStyles: {
        0: { fontStyle: "bold" },
        1: { halign: "right" },
        2: { halign: "right", fontStyle: "bold" },
        3: { halign: "right", textColor: C_GREEN_DARK, fontStyle: "bold" },
        ...(grafik && { 4: { cellWidth: 60 } }),
      },
      didDrawCell: ({ section, column, row, cell }) => {
        if (!grafik || section !== "body" || column.index !== 4) return;
        const trackX = cell.x + 2.5;
        const trackW = cell.width - 5;
        const barH = 2.8;
        const barY = cell.y + cell.height / 2 - barH / 2;
        const frac = r.komoditas[row.index].nilai / maxNilaiKom;
        const fillW = Math.max(frac > 0 ? 1.6 : 0, trackW * frac);
        doc
          .setFillColor(...C_GREEN_SOFT)
          .roundedRect(trackX, barY, trackW, barH, 1.4, 1.4, "F");
        if (fillW > 0) {
          doc
            .setFillColor(...(row.index === 0 ? C_GREEN_DARK : C_GREEN))
            .roundedRect(trackX, barY, fillW, barH, 1.4, 1.4, "F");
        }
      },
    });

    // Rekapitulasi Status Barang
    judulSeksi("Rekapitulasi Status Barang");
    jalankanTabel({
      head: [["STATUS BARANG", "JUMLAH", "PORSI"]],
      body: r.perStatus.map(([s, n]) => {
        const porsi =
          r.deals.length > 0 ? Math.round((n / r.deals.length) * 100) : 0;
        return [`   ${namaStatus(s)}`, String(n), `${porsi}%`];
      }),
      foot: [["Total", String(r.deals.length), r.deals.length > 0 ? "100%" : "0%"]],
      columnStyles: {
        1: { halign: "right", fontStyle: "bold", cellWidth: 28 },
        2: { halign: "right", textColor: C_MUTED, cellWidth: 28 },
      },
      didDrawCell: ({ section, column, row, cell }) => {
        if (section !== "body" || column.index !== 0) return;
        const status = r.perStatus[row.index]?.[0] ?? "-";
        doc
          .setFillColor(...warnaStatus(status))
          .circle(cell.x + 3.8, cell.y + cell.height / 2, 1.15, "F");
      },
    });
  }

  if (detail) {
    judulSeksi("Detail Kesepakatan");
    jalankanTabel({
      head: [
        [
          "ID",
          "PEMBELI",
          "KOMODITAS",
          "VOLUME",
          "HARGA/KG",
          "NILAI",
          "KIRIM",
          "STATUS BARANG",
        ],
      ],
      body: r.deals.map((d) => [
        d.kode,
        d.pembeli,
        d.komoditas,
        kg(d.volume),
        rp(d.harga),
        rp(d.nilai),
        d.kirim,
        namaStatus(d.status),
      ]),
      foot: [
        [
          "Total",
          `${r.deals.length} kesepakatan`,
          "",
          kg(r.volume),
          "",
          rp(r.nilai),
          "",
          "",
        ],
      ],
      styles: {
        font: "helvetica",
        fontSize: 7.2,
        textColor: C_DARK,
        cellPadding: { top: 1.9, right: 2.2, bottom: 1.9, left: 2.2 },
        lineColor: C_LINE,
        lineWidth: { bottom: 0.2 },
        valign: "middle",
      },
      headStyles: {
        fillColor: C_DARK,
        textColor: C_WHITE,
        fontStyle: "bold",
        fontSize: 6.8,
        cellPadding: { top: 2.2, right: 2.2, bottom: 2.2, left: 2.2 },
        lineWidth: 0,
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 19 },
        3: { halign: "right", cellWidth: 16 },
        4: { halign: "right", cellWidth: 19 },
        5: { halign: "right", fontStyle: "bold", textColor: C_GREEN_DARK, cellWidth: 22 },
        6: { cellWidth: 21 },
        7: { cellWidth: 25 },
      },
    });
  }

  // Kotak catatan & penafian dengan aksen garis hijau kiri
  const isiCatatan =
    "Nilai kesepakatan bukan bukti uang sudah diterima. Status pembayaran belum dicatat di Zyvoplan, dan status barang bukan status pembayaran. Laporan ini tidak menghitung keuntungan bersih. Periode disaring menurut tanggal penawaran dibuat. Dokumen dihasilkan oleh Zyvoplan berdasarkan catatan kesepakatan penjualan.";
  const catatanLines = doc
    .setFont("helvetica", "normal")
    .setFontSize(7.4)
    .splitTextToSize(isiCatatan, CONTENT_W - 10);
  const boxH = 9 + catatanLines.length * 3.4;
  if (y + boxH > 280) {
    doc.addPage();
    y = 16;
  }
  doc
    .setFillColor(...C_SURFACE)
    .setDrawColor(...C_LINE)
    .setLineWidth(0.3)
    .roundedRect(MARGIN, y, CONTENT_W, boxH, 2.5, 2.5, "FD");
  doc
    .setFillColor(...C_GREEN)
    .rect(MARGIN, y + 2, 1.2, boxH - 4, "F");
  doc
    .setFont("helvetica", "bold")
    .setFontSize(7)
    .setTextColor(...C_DARK)
    .text("CATATAN & PENAFIAN", MARGIN + 5, y + 5.2);
  doc
    .setFont("helvetica", "normal")
    .setFontSize(7.4)
    .setTextColor(...C_MUTED)
    .text(catatanLines, MARGIN + 5, y + 8.8, { lineHeightFactor: 1.35 });

  // Running footer di setiap halaman
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc
      .setDrawColor(...C_LINE)
      .setLineWidth(0.25)
      .line(MARGIN, 284, PAGE_W - MARGIN, 284);
    doc
      .setFont("helvetica", "normal")
      .setFontSize(7.2)
      .setTextColor(...C_MUTED)
      .text(
        "Zyvoplan by ZYVORA · Dihasilkan otomatis dari catatan kesepakatan penjualan",
        MARGIN,
        288.5,
      )
      .text(`Halaman ${i} dari ${total}`, PAGE_W - MARGIN, 288.5, {
        align: "right",
      });
  }
  return doc;
}
