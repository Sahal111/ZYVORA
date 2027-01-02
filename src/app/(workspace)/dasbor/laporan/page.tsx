import {
  LaporanPanel,
  type DealLaporan,
  type KomoditasLaporan,
} from "@/components/LaporanPanel";
import { idKesepakatan, statusKirim, tanggalKirim } from "@/lib/jadwal";
import { muatJadwal } from "@/lib/jadwalDb";
import { daftarProspek } from "@/lib/prospek";
import { requireFarmer } from "../../../session";

export const metadata = { title: "Laporan | Zyvoplan by ZYVORA" };

export default async function Halaman() {
  const petani = await requireFarmer();
  const [prospek, jadwal] = await Promise.all([
    daftarProspek(petani.id),
    muatJadwal(petani.id),
  ]);
  const posisi = statusKirim(jadwal);
  const dikirim = tanggalKirim(jadwal);

  const deals: DealLaporan[] = prospek
    .flatMap((p) =>
      p.prospect_offers
        .filter((o) => o.status === "kesepakatan")
        .map((o) => {
          const harga = Number(o.counter_price || o.price_per_kg);
          const volume = Number(o.volume_kg);
          const kode = idKesepakatan(o.id);
          return {
            id: o.id,
            kode,
            pembeli: p.name,
            komoditas: o.commodity,
            volume,
            harga,
            nilai: volume * harga,
            kirim: dikirim.get(kode) ?? "-",
            status: posisi.get(kode) ?? "-",
            tanggal: new Date(o.created_at).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
            ongkos: jadwal.historyShipments.reduce((n, s) => n + (s.dealId === kode ? s.cost || 0 : 0), 0),
          };
        }),
    )
    .sort((a, b) => b.id - a.id);

  const ongkos = jadwal.historyShipments.reduce((n, s) => n + (s.cost || 0), 0);
  const kunci = (k: string) => k.trim().toLowerCase();

  // "beras" dan "Beras" satu komoditas; nama yang tampil dari kesepakatan terbaru.
  const perKomoditas: KomoditasLaporan[] = [
    ...new Map([...deals].reverse().map((d) => [kunci(d.komoditas), d.komoditas])),
  ]
    .map(([id, k]) => {
      const cocok = deals.filter((d) => kunci(d.komoditas) === id);
      return {
        k,
        nilai: cocok.reduce((n, d) => n + d.nilai, 0),
        volume: cocok.reduce((n, d) => n + d.volume, 0),
        jumlah: cocok.length,
      };
    })
    .sort((a, b) => b.nilai - a.nilai);

  const hariIni = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  return (
    <LaporanPanel
      deals={deals}
      perKomoditas={perKomoditas}
      ongkos={ongkos}
      hariIni={hariIni}
      petani={{ nama: petani.name.replace(/\s*\(.*\)$/, ""), daerah: petani.admin2 ?? "daerah belum diisi" }}
    />
  );
}
