import { Penawaran } from "@/components/penawaran/Penawaran";
import type { Offer, Status } from "@/components/penawaran/data";
import { daftarProspek } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export const metadata = { title: "Penawaran | AgriTrade Agent" };

const tanggal = (t: string) => new Date(t).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });

export default async function Halaman() {
  const petani = await requireFarmer();
  const daftar: Offer[] = (await daftarProspek(petani.id))
    .filter((p) => p.offer_status)
    .map((p) => ({
      id: `#OFF-${String(p.id).padStart(4, "0")}`,
      nomor: p.id,
      pembeli: p.name,
      phone: p.phone,
      email: p.email,
      lokasiPembeli: p.location,
      komoditas: p.commodity,
      volume: Number(p.volume_kg),
      harga: Number(p.price_per_kg),
      tanggalButuh: p.need_date ? tanggal(p.need_date) : "-",
      disetujui: p.offer_sent_at ? tanggal(p.offer_sent_at) : null,
      pesan: p.offer_message ?? "",
      status: p.offer_status as Status,
    }));
  return <Penawaran daftar={daftar} hariIni={tanggal(new Date().toISOString())} />;
}
