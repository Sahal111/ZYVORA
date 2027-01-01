import { jsPDF } from "jspdf";
import autoTable, { type UserOptions } from "jspdf-autotable";
import type { susunLaporan } from "./laporan";

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const kg = (n: number) => `${n.toLocaleString("id-ID")} kg`;
export const namaStatus = (s: string) => (s === "-" ? "Belum ada status" : s);

type Deal = Parameters<typeof susunLaporan>[0][number] & { kode: string; pembeli: string; harga: number; kirim: string };
export type OpsiPdf = { info: string[]; ringkasan: boolean; detail: boolean; grafik: boolean; logo?: Uint8Array };

export function buatPdf(r: ReturnType<typeof susunLaporan<Deal>>, { info, ringkasan, detail, grafik, logo }: OpsiPdf) {
  const doc = new jsPDF();
  let y = 16;
  if (logo) doc.addImage(logo, "PNG", 14, 10, 20, 20);
  const tengah = (teks: string, ukuran: number, gaya = "bold") => {
    doc.setFont("helvetica", gaya).setFontSize(ukuran).text(teks, 105, y, { align: "center" });
    y += ukuran * 0.5;
  };
  tengah("ZYVOPLAN", 16);
  tengah("BY ZYVORA", 9, "normal");
  y += 2;
  tengah("LAPORAN KESEPAKATAN PENJUALAN", 12);
  doc.line(14, y - 2, 196, y - 2);
  doc.setFont("helvetica", "normal").setFontSize(9).text(info, 14, y + 4);
  y += 4 + info.length * 4.5;

  const tabel = (judul: string, opsi: UserOptions) => {
    // Judul tidak boleh tertinggal sendirian di kaki halaman.
    if (y > 260) { doc.addPage(); y = 16; }
    doc.setFont("helvetica", "bold").setFontSize(11).text(judul, 14, y + 4);
    autoTable(doc, { startY: y + 6, theme: "grid", margin: { left: 14, right: 14 }, rowPageBreak: "avoid", styles: { fontSize: 8, textColor: 0, lineColor: 150 }, headStyles: { fillColor: 235, textColor: 0 }, ...opsi });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;
  };

  if (ringkasan) {
    tabel("Ringkasan", { body: [["Total nilai kesepakatan", rp(r.nilai)], ["Total volume", kg(r.volume)], ["Jumlah kesepakatan", r.deals.length], ["Biaya pengiriman (terpisah dari nilai)", rp(r.ongkos)]], columnStyles: { 1: { halign: "right" } } });
    tabel("Rekapitulasi Komoditas", {
      head: [["Komoditas", "Volume", "Nilai", ...(grafik ? ["Grafik nilai"] : [])]],
      body: r.komoditas.map((k) => [k.k, kg(k.volume), rp(k.nilai), ...(grafik ? [""] : [])]),
      columnStyles: { 1: { halign: "right" }, 2: { halign: "right" }, ...(grafik && { 3: { cellWidth: 70 } }) },
      didDrawCell: ({ section, column, row, cell }) => {
        if (!grafik || section !== "body" || column.index !== 3) return;
        doc.setFillColor("#3F7F20").rect(cell.x + 2, cell.y + cell.height / 2 - 1.2, ((cell.width - 4) * r.komoditas[row.index].nilai) / (r.komoditas[0].nilai || 1), 2.4, "F");
      },
    });
    tabel("Rekapitulasi Status Barang", { head: [["Status", "Jumlah"]], body: r.perStatus.map(([s, n]) => [namaStatus(s), n]) });
  }
  if (detail) {
    tabel("Detail Kesepakatan", {
      head: [["ID", "Pembeli", "Komoditas", "Volume", "Harga/kg", "Nilai", "Kirim", "Status barang"]],
      body: r.deals.map((d) => [d.kode, d.pembeli, d.komoditas, kg(d.volume), rp(d.harga), rp(d.nilai), d.kirim, namaStatus(d.status)]),
      columnStyles: { 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right" } },
    });
  }

  const catatan = doc.setFont("helvetica", "normal").setFontSize(8).splitTextToSize("Nilai kesepakatan bukan bukti uang sudah diterima. Status pembayaran belum dicatat di Zyvoplan, dan status barang bukan status pembayaran. Laporan ini tidak menghitung keuntungan bersih. Periode disaring menurut tanggal penawaran dibuat. Dokumen dihasilkan oleh Zyvoplan berdasarkan catatan kesepakatan penjualan.", 182);
  if (y > 270) { doc.addPage(); y = 16; }
  doc.text(catatan, 14, y + 4);
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) doc.setPage(i).text(`Halaman ${i} dari ${total}`, 196, 290, { align: "right" });
  return doc;
}
