import Link from "next/link";
import { getPriceTrend } from "@/agent/tools/prices";
import { getFarmerProfile } from "@/agent/tools/context";
import { muatPanen, ringkasPanen } from "@/lib/panen";
import { dataUsang } from "@/lib/pricing";
import { daftarProspek, hariIni } from "@/lib/prospek";
import { currentFarmer, requireUser } from "../session";
import { GrafikHarga, GrafikStok, type BarisStok } from "./Grafik";

const PANEL =
  "rounded-[20px] border border-[#EFEFEF] bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)]";

// Tren harga komoditas petani; wilayahnya dulu, lalu semua wilayah. Gagal = tanpa grafik, dasbor tetap tampil.
async function trenHarga(farmerId: string, wilayah: string, komoditasPanen?: string) {
  try {
    const komoditas = komoditasPanen ?? (await getFarmerProfile(farmerId)).crops[0]?.commodity;
    if (!komoditas) return null;
    let area = wilayah;
    let { series } = await getPriceTrend({ commodity: komoditas, admin2List: [wilayah], months: 12 });
    if (!series.length) {
      area = "semua wilayah";
      ({ series } = await getPriceTrend({ commodity: komoditas, months: 12 }));
    }
    return series.length ? { komoditas, area, seri: series } : null;
  } catch (e) {
    console.error("tren harga dasbor:", e);
    return null;
  }
}

export default async function Dasbor() {
  await requireUser();
  const petani = await currentFarmer();
  const [lots, prospek] = petani
    ? await Promise.all([muatPanen(petani.id), daftarProspek(petani.id)])
    : [[], []];
  const panen = ringkasPanen(lots);
  const dipetik = lots.filter(
    (l) => l.status === "siap" || l.status === "selesai",
  );
  const calon = prospek.filter((p) => p.status !== "tidak_berminat");
  const tawaran = prospek
    .flatMap((p) => p.prospect_offers)
    .filter(
      (o) =>
        o.is_current && o.status !== "ditolak" && o.status !== "kesepakatan",
    );
  const kg = (n: number) => `${n.toLocaleString("id-ID")} kg`;
  const perKomoditas = new Map<string, BarisStok>();
  for (const l of lots) {
    const b = perKomoditas.get(l.commodity) ?? { nama: l.commodity, bebas: 0, dialokasikan: 0, belum: 0 };
    if (l.status === "siap") {
      b.bebas += l.volume_kg - l.dialokasikan;
      b.dialokasikan += l.dialokasikan;
    } else if (l.status !== "selesai") b.belum += l.volume_kg;
    perKomoditas.set(l.commodity, b);
  }
  const stok = [...perKomoditas.values()].filter((b) => b.bebas + b.dialokasikan + b.belum > 0);
  const harga = petani ? await trenHarga(petani.id, petani.admin2, lots[0]?.commodity) : null;
  const hargaUsang = !!harga && dataUsang(`${harga.seri[harga.seri.length - 1].month}-15`);
  const jumlah = (status: string) => tawaran.filter((o) => o.status === status).length;
  const tugas = [
    [jumlah("persetujuan"), "penawaran menunggu persetujuan", "/dasbor/penawaran"],
    [jumlah("disetujui"), "penawaran disetujui, belum dikirim", "/dasbor/penawaran"],
    [lots.filter((l) => l.status === "menunggu").length, "lot menunggu dipanen", "/dasbor/data-panen"],
    [calon.filter((p) => !p.phone && !p.email).length, "calon pembeli belum ada kontak", "/dasbor/jaringan-pembeli"],
  ].filter(([n]) => n) as [number, string, string][];
  const kartu = [
    [
      "Hasil Panen",
      kg(dipetik.reduce((n, l) => n + l.volume_kg, 0)),
      `${new Set(dipetik.map((l) => l.commodity.toLowerCase())).size} komoditas`,
      `${dipetik.length} lot dipetik`,
      "◔",
    ],
    [
      "Siap Jual",
      kg(panen.siap),
      `${kg(panen.bebas)} bebas`,
      `${kg(panen.estimasi)} belum panen`,
      "✓",
    ],
    [
      "Jaringan Pembeli",
      `${calon.length} Prospek`,
      `${calon.filter((p) => p.status === "berminat").length} berminat`,
      `${calon.filter((p) => p.phone || p.email).length} ada kontak`,
      "♙",
    ],
    [
      "Penawaran Aktif",
      `${tawaran.length} Penawaran`,
      `${tawaran.filter((o) => o.status === "persetujuan").length} perlu tinjau`,
      `${tawaran.filter((o) => o.status === "disetujui").length} disetujui`,
      "◇",
    ],
    [
      "Referensi Pasar",
      harga ? `Rp${harga.seri[harga.seri.length - 1].price.toLocaleString("id-ID")}` : "-",
      harga ? (hargaUsang ? "Eceran/kg · data lama" : "Eceran/kg") : "Belum ada data",
      harga?.komoditas ?? "-",
      "↗",
    ],
  ];
  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-4">
        <div>
          <h1 className="m-0 font-rubik text-[26px] font-bold leading-tight">
            Halo
            {petani &&
              `, ${petani.name.replace(/\s*\(.*\)$/, "").split(" ")[0]}`}
            !
          </h1>
          <p className="m-0 mt-1 text-sm text-[#3F4142]">
            Ringkasan kondisi usaha tani, kesiapan panen, dan aktivitas
            penjualan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-4 py-2 font-medium">
            🗓{" "}
            {new Date(hariIni()).toLocaleDateString("id-ID", {
              dateStyle: "medium",
              timeZone: "UTC",
            })}
          </span>
          <Link
            href="/dasbor/ai-agent"
            className="flex items-center gap-2 rounded-full bg-[#121315] py-1.5 pl-5 pr-1.5 font-semibold text-white shadow-md"
          >
            Jalankan AI Agent
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-full bg-[#57A530]"
            >
              →
            </span>
          </Link>
        </div>
      </header>

      {!petani && (
        <Link
          href="/profil"
          className="rounded-[20px] border border-[#57A530]/50 bg-[#57A530]/10 px-5 py-4 text-sm font-semibold"
        >
          Lengkapi identitas dan hasil panen Anda agar AI Agent bisa membantu →
        </Link>
      )}

      <section
        aria-label="Ringkasan Metrik"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {kartu.map(([judul, nilai, lencana, ket, ikon], i) => {
          const gelap = i === 4;
          return (
            <article
              key={judul}
              className={`group flex flex-col gap-3 rounded-[20px] border p-4 shadow-sm transition-all duration-200 hover:border-[#57A530]/50 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)] ${gelap ? "border-[#252C24] bg-gradient-to-br from-[#121315] to-[#374631] text-white" : "border-[#EFEFEF] bg-[radial-gradient(140px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {judul}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-colors ${i === 1 || gelap ? "bg-[#57A530]" : "bg-[#121315] group-hover:bg-[#57A530]"}`}
                >
                  {ikon}
                </span>
              </div>
              <p className="m-0 whitespace-nowrap text-xl font-bold tabular-nums">
                {nilai}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-semibold ${gelap ? "border-white/30 bg-white/10" : i === 3 ? "border-[#EFEFEF] bg-[#F7F8F7]" : "border-[#57A530]/25 bg-[#57A530]/5 text-[#3F7F20]"}`}
                >
                  {lencana}
                </span>
                <span className="opacity-80">{ket}</span>
              </div>
            </article>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className={`${PANEL} flex flex-col gap-4`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="m-0 font-rubik text-base">Stok panen per komoditas</h2>
            <Link href="/dasbor/data-panen" className="text-xs font-semibold text-[#3F7F20]">Data Panen</Link>
          </div>
          {stok.length ? <GrafikStok baris={stok} /> : <p className="m-0 text-sm text-[#3F4142]">Belum ada stok. Catat panen di Data Panen untuk melihat grafiknya.</p>}
        </section>

        <section className={`${PANEL} flex flex-col gap-3`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="m-0 font-rubik text-base">Harga {harga?.komoditas ?? "pasar"} 12 bulan</h2>
              {harga && <p className="m-0 text-xs text-[#3F4142]">Rata-rata eceran, {harga.area.toLowerCase()} (data WFP)</p>}
            </div>
            <Link href="/dasbor/analisis-pasar" className="text-xs font-semibold text-[#3F7F20]">Analisis Pasar</Link>
          </div>
          {hargaUsang && (
            <p role="status" className="m-0 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <strong>Data lama.</strong> Harga terakhir berumur lebih dari 62 hari, jangan dipakai sebagai harga saat ini.
            </p>
          )}
          {harga ? <GrafikHarga seri={harga.seri} /> : <p className="m-0 text-sm text-[#3F4142]">Belum ada data harga. Isi komoditas di Profil atau Data Panen.</p>}
        </section>
      </div>

      <section className={PANEL}>
        <h2 className="m-0 font-rubik text-base">Perlu ditindaklanjuti</h2>
        {tugas.length ? (
          <ul className="m-0 mt-3 grid list-none gap-2 p-0 text-sm sm:grid-cols-2">
            {tugas.map(([n, teks, href]) => (
              <li key={teks}>
                <Link href={href} className="flex gap-2 rounded-xl border border-[#EFEFEF] bg-[#F7F8F7] p-3 hover:border-[#57A530]/55">
                  <b className="tabular-nums">{n}</b> {teks}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 mt-2 text-sm text-[#3F4142]">Tidak ada yang menunggu.</p>
        )}
      </section>
    </main>
  );
}
