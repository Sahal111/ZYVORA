import { idKesepakatan, statusKirim } from "../../lib/jadwal";
import { muatJadwal } from "../../lib/jadwalDb";
import { hariIni } from "../../lib/prospek";

// Hanya membaca: posisi barang diubah petani sendiri di halaman Jadwal & Pengiriman.
export async function getOrderStatus(farmerId: string) {
  const data = await muatJadwal(farmerId);
  const posisi = statusKirim(data);
  const kini = hariIni();
  const berjalan = [...data.prepOrders, ...data.activeShipments].map((o) => {
    const kesepakatan = o.dealId;
    const batas = "deadline" in o && o.deadline !== "-" ? o.deadline : null;
    return {
      kesepakatan,
      pembeli: o.buyer,
      komoditas: o.commodity,
      volume: "totalVol" in o ? `${o.totalVol} kg` : o.volume,
      posisi: posisi.get(kesepakatan),
      batasKirim: batas,
      lewatBatas: batas !== null && batas < kini,
      tanggalKirim: "departDate" in o ? o.departDate : null,
    };
  });
  const selesai = data.historyShipments.slice(0, 10).map((r) => ({
    kesepakatan: r.dealId ?? idKesepakatan(Number(r.id.replace(/\D/g, ""))),
    pembeli: r.buyer,
    komoditas: r.commodity,
    volume: r.volume,
    status: r.status,
    tanggalKirim: r.shipDate,
    tanggalTerima: r.recvDate,
  }));
  return { berjalan, selesaiTerbaru: selesai, jumlahSelesai: data.historyShipments.length };
}
