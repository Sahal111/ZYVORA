import Link from "next/link";
import {
  DasborPanel,
  type Stok,
  type TugasItem,
} from "@/components/DasborPanel";
import { rp } from "@/components/format";
import { ambilAnalisis } from "@/lib/analisis";
import { muatPanen, ringkasPanen } from "@/lib/panen";
import { dataUsang } from "@/lib/pricing";
import { daftarProspek, hariIni, komoditasPetani } from "@/lib/prospek";
import { currentFarmer, requireUser } from "../session";

export default async function Dasbor() {
  await requireUser();
  const petani = await currentFarmer();
  const [lots, prospek, cropsAktif] = petani
    ? await Promise.all([
        muatPanen(petani.id),
        daftarProspek(petani.id),
        komoditasPetani(petani.id).catch(() => []),
      ])
    : [[], [], []];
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
  const salam =
    jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam";
  const namaDepan = petani
    ? petani.name.replace(/\s*\(.*\)$/, "").trim().split(/\s+/)[0]
    : "";

  const perKomoditas = new Map<
    string,
    { kg: number; siap: number; lokasi: Set<string>; grade: Set<string> }
  >();
  const semuaLokasi = new Set<string>();
  for (const l of lots) {
    if (l.status === "selesai") continue;
    const b = perKomoditas.get(l.commodity) ?? {
      kg: 0,
      siap: 0,
      lokasi: new Set<string>(),
      grade: new Set<string>(),
    };
    b.kg += l.volume_kg;
    if (l.status === "siap") b.siap += l.volume_kg - l.dialokasikan;
    const lok = l.location.trim();
    if (lok && lok !== "-") {
      b.lokasi.add(lok);
      semuaLokasi.add(lok);
    }
    const grd = l.grade.trim();
    if (grd && grd !== "-") b.grade.add(grd);
    perKomoditas.set(l.commodity, b);
  }
  const stok: Stok[] = [...perKomoditas]
    .map(([nama, b]) => {
      const lokLabel =
        b.lokasi.size === 1
          ? [...b.lokasi][0]
          : b.lokasi.size > 1
            ? `${b.lokasi.size} lokasi`
            : "";
      const grdLabel = b.grade.size === 1 ? [...b.grade][0] : "";
      const meta = [lokLabel, grdLabel].filter(Boolean).join(" · ");
      return {
        nama,
        kg: b.kg,
        ket: meta || `${kg(b.siap)} siap bebas`,
      };
    })
    .sort((a, b) => b.kg - a.kg);

  // Gagal = panel harga kosong, dasbor tetap tampil.
  const data = petani
    ? await ambilAnalisis(petani.id).catch((e) => {
        console.error("harga dasbor:", e);
        return null;
      })
    : null;
  // Hanya komoditas aktif dari Profil Petani (farmer_crops), tanpa mencampur Data Panen atau acuan tambahan.
  const daftarProfil = [
    ...new Set(cropsAktif.map((s) => s.trim()).filter(Boolean)),
  ];
  const profilSet = new Set(daftarProfil.map((s) => s.toLowerCase()));
  const utama =
    data?.komoditas.find((k) => profilSet.has(k.nama.trim().toLowerCase())) ??
    data?.komoditas[0];
  const harga = utama?.seri[utama.seri.length - 1];

  const jumlah = (status: string) =>
    tawaran.filter((o) => o.status === status).length;
  const nPersetujuan = jumlah("persetujuan");
  const nDisetujui = jumlah("disetujui");
  const nMenungguPanen = lots.filter((l) => l.status === "menunggu").length;
  const nTanpaKontak = calon.filter((p) => !p.phone && !p.email).length;

  const tugas: TugasItem[] = [
    ...(nPersetujuan
      ? [
          {
            key: "persetujuan" as const,
            judul: "Menunggu Persetujuan",
            ket: `${nPersetujuan} penawaran perlu ditinjau`,
            count: nPersetujuan,
            href: "/dasbor/penawaran",
          },
        ]
      : []),
    ...(nDisetujui
      ? [
          {
            key: "disetujui" as const,
            judul: "Penawaran Setuju",
            ket: `${nDisetujui} penawaran belum dikirim`,
            count: nDisetujui,
            href: "/dasbor/penawaran",
          },
        ]
      : []),
    ...(nTanpaKontak
      ? [
          {
            key: "kontak" as const,
            judul: "Calon Pembeli",
            ket: `${nTanpaKontak} mitra belum ada kontak`,
            count: nTanpaKontak,
            href: "/dasbor/jaringan-pembeli",
          },
        ]
      : []),
    ...(nMenungguPanen
      ? [
          {
            key: "menunggu" as const,
            judul: "Menunggu Dipanen",
            ket: `${nMenungguPanen} lot belum dipetik`,
            count: nMenungguPanen,
            href: "/dasbor/data-panen",
          },
        ]
      : []),
  ];

  const totalStokProses = panen.siap + panen.estimasi;
  const siapPersen = totalStokProses
    ? Math.round((panen.siap / totalStokProses) * 100)
    : 0;
  const komoditasDipetik = new Set(
    dipetik.map((l) => l.commodity.toLowerCase()),
  ).size;
  const berminat = calon.filter((p) => p.status === "berminat").length;
  const adaKontak = calon.filter((p) => p.phone || p.email).length;
  const hargaUsang = harga ? dataUsang(`${harga.bulan}-15`) : false;

  const kartu: {
    judul: string;
    nilai: string;
    lencana: string;
    ket: string;
    varian: "netral" | "siap" | "kontras" | "tinjau" | "gelap";
    ikon: React.ReactNode;
  }[] = [
    {
      judul: "Hasil Panen",
      nilai: kg(dipetik.reduce((n, l) => n + l.volume_kg, 0)),
      lencana: `${komoditasDipetik} komoditas`,
      ket: `${dipetik.length} lot dipetik`,
      varian: "netral",
      ikon: (
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      ),
    },
    {
      judul: "Siap Jual",
      nilai: kg(panen.bebas),
      lencana: `${siapPersen}% siap`,
      ket: `bebas dari ${kg(panen.siap)} siap`,
      varian: "siap",
      ikon: <polyline points="20 6 9 17 4 12" />,
    },
    {
      judul: "Jaringan Pembeli",
      nilai: `${calon.length} Prospek`,
      lencana: `${berminat} berminat`,
      ket: `${adaKontak} ada kontak`,
      varian: "kontras",
      ikon: (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
        </>
      ),
    },
    {
      judul: "Penawaran Aktif",
      nilai: `${tawaran.length} Penawaran`,
      lencana: `${nPersetujuan} perlu tinjau`,
      ket: `${nDisetujui} disetujui`,
      varian: "tinjau",
      ikon: (
        <>
          <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <line x1="7" y1="7" x2="7.01" y2="7" />
        </>
      ),
    },
    {
      judul: "Referensi Pasar",
      nilai: harga ? rp(harga.eceran) : "–",
      lencana: harga ? (hargaUsang ? "Eceran · lama" : "Eceran") : "Belum ada",
      ket: utama ? `${utama.nama}/kg` : "–",
      varian: "gelap",
      ikon: (
        <>
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </>
      ),
    },
  ];

  const kpiSection = (
    <section
      id="ringkasan"
      aria-label="Ringkasan Metrik"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      {kartu.map((k) => {
        const gelap = k.varian === "gelap";
        const ikonKelas =
          k.varian === "siap"
            ? "bg-[#3D8B40] text-white"
            : gelap
              ? "bg-[#3D8B40] text-white border border-white/15"
              : "bg-[#161917] text-white group-hover:bg-[#3D8B40] transition-colors duration-200";
        const lencanaKelas =
          k.varian === "siap"
            ? "bg-[#161917] text-white"
            : k.varian === "kontras"
              ? "bg-white ring-1 ring-inset ring-[#E5E8E3] shadow-[0_1px_2px_rgba(22,25,23,0.05)] text-[#161917]"
              : k.varian === "tinjau"
                ? "bg-[#F6F8F5] ring-1 ring-inset ring-[#E5E8E3] text-[#161917]"
                : gelap
                  ? "bg-white/10 ring-1 ring-inset ring-white/20 text-white"
                  : "bg-[#F6F8F5] ring-1 ring-inset ring-[#E5E8E3] text-[#525652]";

        return (
          <article
            key={k.judul}
            className={
              gelap
                ? "relative flex flex-col justify-between gap-3 overflow-hidden rounded-[20px] border border-[#161917] bg-[#161917] p-4 text-white shadow-[0_2px_6px_rgba(23,25,24,0.08)]"
                : "group relative flex flex-col justify-between gap-3 overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all duration-200 hover:border-[#5E9E4E]/50 hover:shadow-[0_2px_8px_rgba(23,25,24,0.06)]"
            }
          >
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${gelap ? "text-white/80" : "text-[#525652]"}`}
              >
                {k.judul}
              </span>
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${ikonKelas}`}
                aria-hidden="true"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={k.varian === "siap" ? "2.2" : "2"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {k.ikon}
                </svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p
                className={`m-0 whitespace-nowrap font-rubik text-[18px] leading-tight font-bold tabular-nums xl:text-[21px] ${gelap ? "text-white" : "text-[#161917]"}`}
              >
                {k.nilai}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span
                  className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${lencanaKelas}`}
                >
                  {k.lencana}
                </span>
                <span
                  className={`max-w-[116px] truncate whitespace-nowrap text-xs ${gelap ? "text-white/75" : "text-[#525652]"}`}
                  title={k.ket}
                >
                  {k.ket}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );

  return (
    <DasborPanel
      salam={salam}
      namaDepan={namaDepan}
      todayIso={hariIni()}
      topBanner={
        !petani ? (
          <Link
            href="/profil"
            className="rounded-[20px] border border-[#3D8B40]/30 bg-[#EBF5E9] px-5 py-4 text-sm font-semibold text-[#27642A] transition-colors duration-[180ms] hover:border-[#3D8B40]/60"
          >
            Lengkapi identitas dan hasil panen Anda agar AI Agent bisa membantu
            →
          </Link>
        ) : undefined
      }
      kpiSlot={kpiSection}
      data={data}
      komoditasPetani={daftarProfil}
      stok={stok}
      jumlahLokasi={semuaLokasi.size}
      tugas={tugas}
      awal={utama?.nama}
    />
  );
}
