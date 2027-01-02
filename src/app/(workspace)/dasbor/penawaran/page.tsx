import { Penawaran } from "@/components/penawaran/Penawaran";
import type { Offer, Status } from "@/components/penawaran/data";
import { idKesepakatan, statusKirim } from "@/lib/jadwal";
import { muatJadwal } from "@/lib/jadwalDb";
import { sedangDitawarkan } from "@/lib/panen";
import { daftarProspek } from "@/lib/prospek";
import { requireFarmer } from "../../../session";

export const metadata = { title: "Penawaran | Zyvoplan by ZYVORA" };

const tanggal = (t: string) => new Date(t).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function Halaman({ searchParams }: { searchParams: Promise<{ lihat?: string }> }) {
  const { lihat } = await searchParams;
  const petani = await requireFarmer();
  const [prospek, jadwal] = await Promise.all([daftarProspek(petani.id), muatJadwal(petani.id)]);
  // Status "sudah diterima" hanya ada di jadwal; penawarannya tetap "kesepakatan".
  const diterima = new Map(jadwal.historyShipments.map((r) => [r.dealId, r.recvDate]));
  const posisi = statusKirim(jadwal);
  const ditawarkan = Object.fromEntries(sedangDitawarkan(prospek.flatMap((p) => p.prospect_offers)));
  const daftar: Offer[] = prospek
    .flatMap((p) => p.prospect_offers.map((o) => ({
      id: idKesepakatan(o.id),
      nomor: o.id,
      prospek: p.id,
      pembeli: p.name,
      phone: p.phone,
      email: p.email,
      lokasiPembeli: p.location,
      komoditas: o.commodity,
      volume: Number(o.volume_kg),
      // Setelah sepakat, harga yang berlaku adalah harga tawar pembeli (bila ada).
      harga: Number((o.status === "kesepakatan" && o.counter_price) || o.price_per_kg),
      hargaTawar: o.counter_price ? Number(o.counter_price) : null,
      tanggalButuh: o.need_date ? tanggal(o.need_date) : "-",
      disetujui: o.approved_at ? tanggal(o.approved_at) : null,
      dikirim: o.sent_at ? tanggal(o.sent_at) : null,
      pesan: o.message,
      pengiriman: (o.status === "kesepakatan" && posisi.get(idKesepakatan(o.id))) || null,
      status: o.status as Status,
      diterima: (o.status === "kesepakatan" && diterima.get(idKesepakatan(o.id))) || null,
    })))
    .sort((a, b) => b.nomor - a.nomor);
  return <Penawaran lihat={Number(lihat)} daftar={daftar} ditawarkan={ditawarkan} hariIni={tanggal(new Date().toISOString())} />;
}
