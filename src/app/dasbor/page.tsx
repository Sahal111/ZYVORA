import Link from "next/link";
import { DasborPanel } from "@/components/DasborPanel";
import { ambilAnalisis } from "@/lib/analisis";
import { muatPanen, ringkasPanen } from "@/lib/panen";
import { dataUsang } from "@/lib/pricing";
import { daftarProspek, hariIni } from "@/lib/prospek";
import { currentFarmer, requireUser } from "../session";

const PANEL =
  "rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)]";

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
  const jam = (new Date().getUTCHours() + 7) % 24; // WIB
  const salam = jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam";
  const perKomoditas = new Map<string, { kg: number; siap: number }>();
  for (const l of lots) {
    if (l.status === "selesai") continue;
    const b = perKomoditas.get(l.commodity) ?? { kg: 0, siap: 0 };
    b.kg += l.volume_kg;
    if (l.status === "siap") b.siap += l.volume_kg - l.dialokasikan;
    perKomoditas.set(l.commodity, b);
  }
  const stok = [...perKomoditas]
    .map(([nama, b]) => ({ nama, kg: b.kg, ket: `${kg(b.siap)} siap, belum dipesan` }))
    .sort((a, b) => b.kg - a.kg);
  // Gagal = panel harga kosong, dasbor tetap tampil.
  const data = petani
    ? await ambilAnalisis(petani.id).catch((e) => {
        console.error("harga dasbor:", e);
        return null;
      })
    : null;
  const utama = data?.komoditas.find((k) => k.nama === lots[0]?.commodity) ?? data?.komoditas[0];
  const harga = utama?.seri[utama.seri.length - 1];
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
      harga ? `Rp${harga.eceran.toLocaleString("id-ID")}` : "-",
      harga ? (dataUsang(`${harga.bulan}-15`) ? "Eceran/kg · data lama" : "Eceran/kg") : "Belum ada data",
      utama?.nama ?? "-",
      "↗",
    ],
  ];
  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4">
        <div>
          <h1 className="m-0 font-rubik text-[26px] font-bold leading-tight">
            Selamat {salam}
            {petani &&
              `, ${petani.name.replace(/\s*\(.*\)$/, "").split(" ")[0]}`}
            !
          </h1>
          <p className="m-0 mt-1 text-sm text-[#525652]">
            Ringkasan kondisi usaha tani, kesiapan panen, dan aktivitas
            penjualan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-4 py-2 font-medium">
            🗓{" "}
            {new Date(hariIni()).toLocaleDateString("id-ID", {
              dateStyle: "medium",
              timeZone: "UTC",
            })}
          </span>
          <Link
            href="/dasbor/ai-agent"
            className="flex items-center gap-2 rounded-full bg-[#161917] py-1.5 pl-5 pr-1.5 font-semibold text-white shadow-md"
          >
            Jalankan AI Agent
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-full bg-[#3D8B40]"
            >
              →
            </span>
          </Link>
        </div>
      </header>

      {!petani && (
        <Link
          href="/profil"
          className="rounded-[20px] border border-[#3D8B40]/50 bg-[#3D8B40]/10 px-5 py-4 text-sm font-semibold"
        >
          Lengkapi identitas dan hasil panen Anda agar AI Agent bisa membantu →
        </Link>
      )}

      <section
        aria-label="Ringkasan Metrik"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        {kartu.map(([judul, nilai, lencana, ket, ikon], i) => {
          const gelap = i === 4;
          return (
            <article
              key={judul}
              className={`group flex flex-col gap-3 rounded-[20px] border p-4 shadow-sm transition-all duration-200 hover:border-[#3D8B40]/50 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)] ${gelap ? "border-[#161917] bg-[#161917] text-white" : "border-[#E5E8E3] bg-white"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {judul}
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-colors ${i === 1 || gelap ? "bg-[#3D8B40]" : "bg-[#161917] group-hover:bg-[#3D8B40]"}`}
                >
                  {ikon}
                </span>
              </div>
              <p className="m-0 whitespace-nowrap text-xl font-bold tabular-nums">
                {nilai}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-semibold ${gelap ? "border-white/30 bg-white/10" : i === 3 ? "border-[#E5E8E3] bg-[#F6F8F5]" : "border-[#3D8B40]/25 bg-[#3D8B40]/5 text-[#27642A]"}`}
                >
                  {lencana}
                </span>
                <span className="opacity-80">{ket}</span>
              </div>
            </article>
          );
        })}
      </section>

      <DasborPanel data={data} stok={stok} awal={utama?.nama} />

      <section className={PANEL}>
        <h2 className="m-0 font-rubik text-base">Perlu ditindaklanjuti</h2>
        {tugas.length ? (
          <ul className="m-0 mt-3 grid list-none gap-2 p-0 text-sm sm:grid-cols-2">
            {tugas.map(([n, teks, href]) => (
              <li key={teks}>
                <Link href={href} className="flex gap-2 rounded-xl border border-[#E5E8E3] bg-[#F6F8F5] p-3 hover:border-[#3D8B40]/55">
                  <b className="tabular-nums">{n}</b> {teks}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 mt-2 text-sm text-[#525652]">Tidak ada yang menunggu.</p>
        )}
      </section>
    </main>
  );
}
