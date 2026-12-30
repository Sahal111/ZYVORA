import { idKesepakatan, statusKirim, tanggalKirim } from "@/lib/jadwal";
import { muatJadwal } from "@/lib/jadwalDb";
import { daftarProspek } from "@/lib/prospek";
import { requireFarmer } from "../../session";
import { Cetak } from "./Cetak";

export const metadata = { title: "Laporan | Zyvoplan by ZYVORA" };

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

export default async function Halaman() {
  const petani = await requireFarmer();
  const [prospek, jadwal] = await Promise.all([daftarProspek(petani.id), muatJadwal(petani.id)]);
  const posisi = statusKirim(jadwal);
  const dikirim = tanggalKirim(jadwal);
  const deals = prospek
    .flatMap((p) => p.prospect_offers.filter((o) => o.status === "kesepakatan").map((o) => {
      const harga = Number(o.counter_price || o.price_per_kg);
      const volume = Number(o.volume_kg);
      return { id: o.id, pembeli: p.name, komoditas: o.commodity, volume, harga, nilai: volume * harga, kirim: dikirim.get(idKesepakatan(o.id)) ?? "-", status: posisi.get(idKesepakatan(o.id)) ?? "-" };
    }))
    .sort((a, b) => b.id - a.id);
  const total = (f: (d: (typeof deals)[number]) => number) => deals.reduce((n, d) => n + f(d), 0);
  const ongkos = jadwal.historyShipments.reduce((n, s) => n + (s.cost || 0), 0);
  const kunci = (k: string) => k.trim().toLowerCase();
  // "beras" dan "Beras" satu komoditas; nama yang tampil dari kesepakatan terbaru.
  const perKomoditas = [...new Map([...deals].reverse().map((d) => [kunci(d.komoditas), d.komoditas]))]
    .map(([id, k]) => ({ k, nilai: total((d) => (kunci(d.komoditas) === id ? d.nilai : 0)) }))
    .sort((a, b) => b.nilai - a.nilai);
  const kartu = [
    ["Nilai kesepakatan", rp(total((d) => d.nilai))],
    ["Volume disepakati", `${total((d) => d.volume).toLocaleString("id-ID")} kg`],
    ["Jumlah kesepakatan", String(deals.length)],
    ["Biaya kirim tercatat", rp(ongkos)],
  ];
  const PANEL = "rounded-[20px] border border-[#EFEFEF] bg-white p-4 shadow-sm";

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-4 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFEF] pb-4">
        <div>
          <h1 className="m-0 font-rubik text-[26px] font-bold">Laporan</h1>
          <p className="m-0 mt-1 text-sm text-[#3F4142]">Semua kesepakatan yang Anda catat. Nilai kesepakatan belum tentu sudah dibayar.</p>
        </div>
        <Cetak />
      </header>
      <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kartu.map(([judul, nilai]) => (
          <article key={judul} className={PANEL}>
            <p className="m-0 text-xs text-[#3F4142]">{judul}</p>
            <p className="m-0 mt-1 text-xl font-bold tabular-nums">{nilai}</p>
          </article>
        ))}
      </section>
      {!deals.length ? (
        <p className={`${PANEL} m-0 text-sm`}>Belum ada kesepakatan. Tandai penawaran sebagai “Sepakat” di menu Penawaran.</p>
      ) : (
        <>
          <section className={PANEL}>
            <h2 className="m-0 font-rubik text-base">Nilai per komoditas</h2>
            {perKomoditas.map(({ k, nilai }) => (
              <div key={k} className="mt-3 text-xs">
                <div className="mb-1 flex justify-between gap-2"><b>{k}</b><span className="tabular-nums">{rp(nilai)}</span></div>
                <div className="h-3 rounded-full bg-[#57A530]" style={{ width: `${(nilai / perKomoditas[0].nilai) * 100}%` }} />
              </div>
            ))}
          </section>
          <section className={`${PANEL} overflow-x-auto`}>
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-[#3F4142]">
                <tr>{["Pembeli", "Komoditas", "Volume", "Harga/kg", "Nilai", "Tanggal kirim", "Status barang"].map((h) => <th key={h} className="pb-2 pr-3">{h}</th>)}</tr>
              </thead>
              <tbody className="tabular-nums">
                {deals.map((d) => (
                  <tr key={d.id} className="border-t border-[#EFEFEF]">
                    {[d.pembeli, d.komoditas, `${d.volume.toLocaleString("id-ID")} kg`, rp(d.harga), rp(d.nilai), d.kirim, d.status].map((v, i) => <td key={i} className="py-2 pr-3">{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}
