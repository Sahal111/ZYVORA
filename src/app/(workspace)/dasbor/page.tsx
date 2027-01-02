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
import { currentFarmer, requireUser } from "../../session";

export default async function Dasbor() {
  await requireUser();
  const petani = await currentFarmer();
  // Gagal memuat harga = panel harga kosong, dasbor tetap tampil.
  const [lots, prospek, cropsAktif, data] = petani
    ? await Promise.all([
        muatPanen(petani.id),
        daftarProspek(petani.id),
        komoditasPetani(petani.id).catch(() => []),
        ambilAnalisis(petani.id, { ringkas: true }).catch((e) => {
          console.error("harga dasbor:", e);
          return null;
        }),
      ])
    : [[], [], [], null];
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
  const aktif = calon.filter((p) => p.tahap === "active").length;
  const adaKontak = calon.filter((p) => p.phone || p.email).length;
  const hargaUsang = harga ? dataUsang(`${harga.bulan}-15`) : false;

  const kartu: {
    judul: string;
    judulMobile?: string;
    nilai: string;
    nilaiMobile?: string;
    lencana: string;
    lencanaMobile?: string;
    ket: string;
    ketMobile?: string;
    varian: "netral" | "siap" | "kontras" | "tinjau" | "gelap";
    ikon: React.ReactNode;
  }[] = [
    {
      judul: "Hasil Panen",
      nilai: kg(dipetik.reduce((n, l) => n + l.volume_kg, 0)),
      lencana: `${komoditasDipetik} komoditas`,
      ket: `${dipetik.length} lot dipetik`,
      ketMobile: `${dipetik.length} lot`,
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
      judulMobile: "Pembeli",
      nilai: `${calon.length} Prospek`,
      lencana: `${aktif} active`,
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
      judulMobile: "Penawaran",
      nilai: `${tawaran.length} Penawaran`,
      nilaiMobile: `${tawaran.length} Aktif`,
      lencana: `${nPersetujuan} perlu tinjau`,
      lencanaMobile: `${nPersetujuan} tinjau`,
      ket: `${nDisetujui} disetujui`,
      ketMobile: `${nDisetujui} setuju`,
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
      className="grid grid-cols-3 gap-1.5 min-[390px]:gap-2 sm:gap-3 @[940px]:grid-cols-5 @[940px]:gap-3.5 @[1080px]:gap-4"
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
              ? "bg-[#EBF5E9] text-[#27642A] sm:bg-white sm:text-[#161917] sm:ring-1 sm:ring-inset sm:ring-[#E5E8E3] sm:shadow-[0_1px_2px_rgba(22,25,23,0.05)]"
              : k.varian === "tinjau"
                ? "bg-[#F6F8F5] ring-1 ring-inset ring-[#E5E8E3] text-[#161917]"
                : gelap
                  ? "bg-white/10 ring-1 ring-inset ring-white/20 text-white"
                  : "bg-[#F6F8F5] ring-1 ring-inset ring-[#E5E8E3] text-[#525652]";
        const tampilBadgeMobile = k.varian === "siap" || k.varian === "kontras";

        if (gelap) {
          return (
            <article
              key={k.judul}
              className="relative col-span-2 flex min-w-0 flex-row items-center justify-between gap-2 overflow-hidden rounded-[16px] border border-[#161917] bg-[#161917] p-2.5 text-white shadow-[0_2px_6px_rgba(22,25,23,0.08)] sm:p-3.5 @[940px]:col-span-1 @[940px]:flex-col @[940px]:items-stretch @[940px]:justify-between @[940px]:gap-2.5 @[940px]:rounded-[20px] @[940px]:p-3 @[1080px]:gap-3 @[1080px]:p-4"
            >
              <div className="relative z-10 flex min-w-0 flex-col gap-0.5 @[940px]:contents">
                <div className="flex min-w-0 items-center justify-between gap-1.5 @[1080px]:gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 @[940px]:flex-nowrap">
                    <span className="min-w-0 truncate text-[8.5px] font-semibold uppercase tracking-[0.015em] text-white/80 min-[400px]:text-[9px] sm:text-[10.5px] sm:tracking-wider @[940px]:text-[10px] @[940px]:tracking-[0.015em] @[1080px]:text-xs @[1080px]:tracking-wider">
                      {k.judul}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-1.5 py-0.5 text-[8.5px] font-semibold tabular-nums min-[400px]:text-[9px] @[940px]:hidden ${lencanaKelas}`}
                    >
                      {k.lencana}
                    </span>
                  </div>
                  <span
                    className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-full @[940px]:inline-flex @[1080px]:h-8 @[1080px]:w-8 ${ikonKelas}`}
                    aria-hidden="true"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {k.ikon}
                    </svg>
                  </span>
                </div>
                <div className="relative z-10 flex min-w-0 flex-col gap-0.5 @[940px]:gap-1">
                  <p className="m-0 min-w-0 truncate font-rubik text-[15px] leading-tight font-bold tabular-nums text-white sm:text-[18px] @[940px]:text-[16px] @[1040px]:text-[18px] @[1120px]:text-[21px]">
                    {k.nilai}
                    {harga && (
                      <span className="text-[10px] font-normal text-white/70 sm:text-xs @[940px]:hidden">
                        /kg
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span
                      className={`hidden items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums @[940px]:inline-flex @[1080px]:px-2.5 @[1080px]:text-xs ${lencanaKelas}`}
                    >
                      {k.lencana}
                    </span>
                    <span
                      className="max-w-full truncate text-[9.5px] text-white/75 sm:text-[11px] @[1080px]:text-xs"
                      title={k.ket}
                    >
                      {k.ket}
                    </span>
                  </div>
                </div>
              </div>
              <span
                className={`relative z-10 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 @[940px]:hidden ${ikonKelas}`}
                aria-hidden="true"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {k.ikon}
                </svg>
              </span>
            </article>
          );
        }

        return (
          <article
            key={k.judul}
            className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#E5E8E3] bg-white p-2 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all duration-200 hover:border-[#5E9E4E]/50 hover:shadow-[0_2px_8px_rgba(22,25,23,0.06)] min-[390px]:p-2.5 sm:gap-2.5 sm:p-3.5 @[940px]:gap-2.5 @[940px]:rounded-[20px] @[940px]:p-3 @[1080px]:gap-3 @[1080px]:p-4"
          >
            <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-1.5 @[1080px]:gap-2">
              <span className="min-w-0 truncate text-[8.5px] font-semibold uppercase tracking-normal text-[#525652] min-[400px]:text-[9px] sm:text-[10.5px] sm:tracking-wider @[940px]:text-[10px] @[940px]:tracking-[0.015em] @[1080px]:text-xs @[1080px]:tracking-wider">
                {k.judulMobile ? (
                  <>
                    <span className="sm:hidden">{k.judulMobile}</span>
                    <span className="hidden sm:inline">{k.judul}</span>
                  </>
                ) : (
                  k.judul
                )}
              </span>
              <span
                className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full min-[400px]:h-5 min-[400px]:w-5 sm:h-7 sm:w-7 @[1080px]:h-8 @[1080px]:w-8 ${ikonKelas}`}
                aria-hidden="true"
              >
                <svg
                  className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5"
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
            <div className="relative z-10 flex min-w-0 flex-col gap-1">
              <p
                className="m-0 min-w-0 truncate font-rubik text-[12px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[13.5px] sm:text-[17px] @[940px]:text-[16px] @[1040px]:text-[18px] @[1120px]:text-[21px]"
                title={k.nilai}
              >
                {k.nilaiMobile ? (
                  <>
                    <span className="sm:hidden">{k.nilaiMobile}</span>
                    <span className="hidden sm:inline">{k.nilai}</span>
                  </>
                ) : (
                  k.nilai
                )}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                {tampilBadgeMobile ? (
                  <>
                    <span
                      className={`inline-flex items-center whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9px] font-semibold tabular-nums sm:px-2.5 sm:text-[11px] @[940px]:px-2 @[940px]:text-[10.5px] @[1080px]:px-2.5 @[1080px]:text-xs ${lencanaKelas}`}
                    >
                      {k.lencana}
                    </span>
                    <span
                      className="hidden max-w-full truncate whitespace-nowrap text-[11px] text-[#525652] sm:inline @[940px]:text-[10.5px] @[1080px]:text-xs"
                      title={k.ket}
                    >
                      {k.ket}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[9px] leading-tight text-[#525652] min-[390px]:text-[9.5px] sm:hidden">
                      {k.lencanaMobile ?? k.lencana} · {k.ketMobile ?? k.ket}
                    </span>
                    <span
                      className={`hidden items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums sm:inline-flex @[940px]:px-2 @[940px]:text-[10.5px] @[1080px]:px-2.5 @[1080px]:text-xs ${lencanaKelas}`}
                    >
                      {k.lencana}
                    </span>
                    <span
                      className="hidden max-w-full truncate whitespace-nowrap text-[11px] text-[#525652] sm:inline @[940px]:text-[10.5px] @[1080px]:text-xs"
                      title={k.ket}
                    >
                      {k.ket}
                    </span>
                  </>
                )}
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
            className="group flex items-center justify-between gap-3 rounded-[16px] px-4 py-3 text-xs font-semibold text-white transition-all duration-[180ms] hover:brightness-110 sm:px-5 sm:py-3.5 sm:text-sm"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(61,139,64, 0.35)",
              boxShadow: "0 8px 22px rgba(22, 25, 23, 0.14)",
            }}
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: "#3D8B40", color: "#FFFFFF" }}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </span>
              <span className="min-w-0 text-white">
                Lengkapi identitas dan hasil panen Anda agar AI Agent bisa
                membantu
              </span>
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.10)",
                color: "#9BE08A",
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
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
