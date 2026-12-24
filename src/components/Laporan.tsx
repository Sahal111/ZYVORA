"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  PERIODE_LAPORAN,
  PETA_PERIODE_GRAFIK,
  PILIHAN_KOMODITAS,
  SERI_GRAFIK,
  TRANSAKSI,
  formatRp,
  saringKomoditas,
  saringTransaksi,
  susunGrafik,
  type FilterStatus,
  type PeriodeGrafik,
  type PeriodeLaporan,
} from "@/lib/laporan";

type Props = {
  profil: {
    name: string;
    admin1: string;
    admin2: string;
    village: string;
    crops: { commodity: string; estVolumeKg?: number }[];
  } | null;
  cuaca: { kota: string; suhu: string; desc: string; aktif: boolean };
};

const IKON: Record<string, ReactNode> = {
  menu: (
    <>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </>
  ),
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  x: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  money: (
    <>
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </>
  ),
  trend: (
    <>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </>
  ),
  box: (
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
  ),
  truck: (
    <>
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </>
  ),
  leaf: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </>
  ),
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </>
  ),
};

function I({
  n,
  size = 14,
  className = "",
  strokeWidth = 2,
}: {
  n: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {IKON[n]}
    </svg>
  );
}

function rapikan(s: string) {
  return s.toLowerCase().replace(/(^|\s|\()\S/g, (c) => c.toUpperCase());
}

const MENU_MOBILE = [
  ["Dashboard", "/dasbor"],
  ["Data Panen", "/dasbor/data-panen"],
  ["Jaringan Pembeli", "/dasbor/jaringan-pembeli"],
  ["Analisis Pasar", "/dasbor/analisis-pasar"],
  ["AI Agent", "/dasbor/ai-agent"],
  ["Penawaran", "/dasbor/penawaran"],
  ["Jadwal & Pengiriman", "/dasbor/jadwal-pengiriman"],
  ["Laporan", "/dasbor/laporan"],
  ["Pengaturan", "/dasbor/pengaturan"],
  ["Profil Petani", "/profil"],
];

const PERIODE_PILIHAN: [PeriodeLaporan, string][] = [
  ["7d", "7 Hari"],
  ["30d", "30 Hari (Des 2026)"],
  ["q4", "Kuartal IV 2026"],
];

const GRAFIK_PILIHAN: [PeriodeGrafik, string][] = [
  ["7d", "7 Hari"],
  ["30d", "30 Hari"],
  ["90d", "Kuartal IV"],
];

const STATUS_PILIHAN: [FilterStatus, string][] = [
  ["all", "Semua"],
  ["Lunas", "Lunas"],
  ["DP 50% Terbayar", "Menunggu Pelunasan"],
];

const GAYA_AKTIF: CSSProperties = {
  background: "linear-gradient(135deg, #121315 0%, #252C24 60%, #374631 100%)",
  color: "#FFFFFF",
  boxShadow: "0 4px 12px rgba(18, 19, 21, 0.16)",
};

function Jam() {
  const [waktu, setWaktu] = useState<[string, string] | null>(null);
  useEffect(() => {
    const tik = () => {
      const kini = new Date();
      const jam = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
        .format(kini)
        .replaceAll(".", ":");
      const tanggal = kini.toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      setWaktu([jam, tanggal]);
    };
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
      <span
        className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <I n="clock" size={14} strokeWidth={2.1} />
      </span>
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-[#121315] tabular-nums text-xs">
          {waktu?.[0] ?? "--:--:--"}
        </span>
        <span className="text-[11px] text-[#3F4142]">{waktu?.[1] ?? ""}</span>
      </div>
    </div>
  );
}

export function Laporan({ profil, cuaca }: Props) {
  const [bukaMenu, setBukaMenu] = useState(false);
  const [periode, setPeriode] = useState<PeriodeLaporan>("30d");
  const [periodeGrafik, setPeriodeGrafik] = useState<PeriodeGrafik>("30d");
  const [titikTerpilih, setTitikTerpilih] = useState("w4");
  const [filterKomoditas, setFilterKomoditas] = useState("all");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [bukaRingkasan, setBukaRingkasan] = useState(false);

  const ringkasan = PERIODE_LAPORAN[periode];
  const seri = SERI_GRAFIK[periodeGrafik];
  const grafik = susunGrafik(seri, titikTerpilih);
  const komoditasTampil = saringKomoditas(filterKomoditas);
  const transaksiTampil = saringTransaksi(filterStatus, filterKomoditas);
  const detail = detailId ? (TRANSAKSI.find((t) => t.id === detailId) ?? null) : null;
  const lokasi = cuaca.kota
    ? rapikan(cuaca.kota)
    : profil?.admin2
      ? rapikan(profil.admin2)
      : profil?.admin1
        ? rapikan(profil.admin1)
        : "Lokasi";
  const namaPetani = profil?.name?.trim() || "Petani";
  const asalPetani = profil?.admin2 ? rapikan(profil.admin2) : "Lokasi belum diisi";

  const pilihPeriode = (p: PeriodeLaporan) => {
    setPeriode(p);
    const grafikBaru = PETA_PERIODE_GRAFIK[p];
    setPeriodeGrafik(grafikBaru);
    const points = SERI_GRAFIK[grafikBaru].points;
    setTitikTerpilih(points[points.length - 1].id);
  };

  const pilihGrafik = (p: PeriodeGrafik) => {
    setPeriodeGrafik(p);
    const points = SERI_GRAFIK[p].points;
    setTitikTerpilih(points[points.length - 1].id);
  };

  return (
    <div className="flex-1 min-w-0 bg-white flex flex-col">
      <div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-[1440px] w-full mx-auto">
        <header
          id="workspace-header"
          className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              aria-expanded={bukaMenu}
              onClick={() => setBukaMenu((b) => !b)}
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#EFEFEF] inline-flex items-center justify-center text-[#121315] shrink-0"
            >
              <I n="menu" size={18} />
            </button>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-rubik text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">
                  Laporan
                </h1>
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">
                  Data demo (dummy)
                </span>
              </div>
              <p className="text-[14px] leading-5 text-[#3F4142] m-0 text-balance">
                Ringkasan kinerja penjualan, margin bersih petani, biaya distribusi, dan efektivitas pemenuhan panen.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            <Jam />
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
              <span
                className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="cloud" size={14} />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-[#121315] text-xs">{lokasi}</span>
                <span className="font-semibold text-[#3F7F20] tabular-nums text-[11px]">
                  {cuaca.suhu ? `${cuaca.suhu} · ${cuaca.desc}` : cuaca.desc}
                </span>
              </div>
            </div>
          </div>
        </header>

        {bukaMenu && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden rounded-[20px] bg-[#121315] p-4 text-white flex flex-col gap-2"
          >
            <div className="flex flex-wrap gap-2">
              {MENU_MOBILE.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setBukaMenu(false)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold ${
                    href === "/dasbor/laporan" ? "bg-[#3F7F20] text-white" : "bg-white/10 text-white"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}

        <section id="laporan-ringkasan" aria-label="Ringkasan Kinerja Penjualan" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="rounded-[20px] xl:rounded-full bg-[#F7F8F7]/90 border border-[#EFEFEF] p-1 shadow-[0_8px_24px_-10px_rgba(37,44,36,0.10)] flex flex-wrap items-center gap-1 w-fit"
              role="group"
              aria-label="Filter Periode Laporan"
            >
              {PERIODE_PILIHAN.map(([p, label]) => {
                const aktif = periode === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => pilihPeriode(p)}
                    style={aktif ? GAYA_AKTIF : undefined}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      aktif ? "" : "text-[#3F4142] hover:text-[#121315]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                id="filter-komoditas"
                aria-label="Filter komoditas"
                value={filterKomoditas}
                onChange={(e) => setFilterKomoditas(e.target.value)}
                className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/80 px-4 py-2 text-xs font-semibold text-[#121315] focus:border-[#57A530] focus:ring-2 focus:ring-[#57A530]/20 outline-none"
              >
                <option value="all">Semua Komoditas</option>
                {PILIHAN_KOMODITAS.map((nama) => (
                  <option key={nama} value={nama}>
                    {nama}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setBukaRingkasan(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-4 py-2 text-xs font-semibold transition-colors shadow-sm"
              >
                <I n="file" size={14} strokeWidth={2.1} />
                <span>Ringkasan Cetak</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <article className="group relative rounded-[16px] bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                  Pendapatan Kotor
                </span>
                <span
                  className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <I n="money" size={14} />
                </span>
              </div>
              <div className="relative z-10 flex flex-col gap-1">
                <strong className="font-rubik text-2xl font-bold text-[#121315] tabular-nums leading-none">
                  {ringkasan.gross}
                </strong>
                <span className="text-[11px] font-semibold text-[#3F7F20] tabular-nums">
                  {ringkasan.grossSub}
                </span>
              </div>
            </article>

            <article className="group relative rounded-[16px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] border border-[#121315] text-white p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_12px_28px_-10px_rgba(18,19,21,0.28)] hover:-translate-y-0.5 transition-all">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(87,165,48,0.26),transparent_70%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Pendapatan Bersih
                </span>
                <span
                  className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.35)] inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <I n="trend" size={14} strokeWidth={2.2} />
                </span>
              </div>
              <div className="relative z-10 flex flex-col gap-1">
                <strong className="font-rubik text-2xl font-bold text-white tabular-nums leading-none">
                  {ringkasan.net}
                </strong>
                <span className="text-[11px] font-medium text-white/80 tabular-nums">
                  {ringkasan.netSub}
                </span>
              </div>
            </article>

            <article className="group relative rounded-[16px] bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                  Total Volume Terjual
                </span>
                <span
                  className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <I n="box" size={14} />
                </span>
              </div>
              <div className="relative z-10 flex flex-col gap-1">
                <strong className="font-rubik text-2xl font-bold text-[#121315] tabular-nums leading-none">
                  {ringkasan.volume}
                </strong>
                <span className="text-[11px] font-medium text-[#3F4142] tabular-nums">
                  {ringkasan.volumeSub}
                </span>
              </div>
            </article>

            <article className="group relative rounded-[16px] bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                  Biaya Distribusi
                </span>
                <span
                  className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                  aria-hidden="true"
                >
                  <I n="truck" size={14} />
                </span>
              </div>
              <div className="relative z-10 flex flex-col gap-1">
                <strong className="font-rubik text-2xl font-bold text-[#121315] tabular-nums leading-none">
                  {ringkasan.cost}
                </strong>
                <span className="text-[11px] font-medium text-[#3F4142] tabular-nums">
                  {ringkasan.costSub}
                </span>
              </div>
            </article>
          </div>
        </section>

        <section aria-label="Analisis Pendapatan dan Komoditas" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <article className="xl:col-span-7 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-rubik font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                  Tren Pendapatan Bersih vs Distribusi
                </h2>
                <p className="text-xs text-[#3F4142] m-0 mt-1">
                  Perbandingan pergerakan <strong className="text-[#121315]">Pendapatan Bersih</strong> vs{" "}
                  <strong className="text-[#121315]">Biaya Distribusi</strong> (juta Rp)
                </p>
              </div>
              <div
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F7F8F7] border border-[#EFEFEF]"
                role="tablist"
                aria-label="Periode tren pendapatan"
              >
                {GRAFIK_PILIHAN.map(([p, label]) => {
                  const aktif = periodeGrafik === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      onClick={() => pilihGrafik(p)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                        aktif
                          ? "bg-[#121315] text-white"
                          : "text-[#3F4142] hover:text-[#121315]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-2 text-[#121315] font-medium">
                  <span className="w-3 h-1 rounded-full bg-[#57A530]" aria-hidden="true" />
                  <span>Pendapatan Bersih (Petani)</span>
                </span>
                <span className="inline-flex items-center gap-2 text-[#3F4142]">
                  <span
                    className="w-3 h-0.5 border-t-2 border-dashed border-[#858585]"
                    aria-hidden="true"
                  />
                  <span>Biaya Distribusi (Logistik)</span>
                </span>
              </div>
              <span className="text-[11px] text-[#3F4142] tabular-nums">{seri.note}</span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox="0 0 640 210"
                className="w-full h-[210px] block"
                role="img"
                aria-label="Grafik tren pendapatan bersih dan biaya distribusi"
              >
                <defs>
                  <linearGradient id="laporanAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#57A530" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#57A530" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <line x1="56" y1="24" x2="620" y2="24" stroke="#EFEFEF" strokeWidth="1" />
                <line x1="56" y1="71" x2="620" y2="71" stroke="#EFEFEF" strokeWidth="1" />
                <line x1="56" y1="118" x2="620" y2="118" stroke="#EFEFEF" strokeWidth="1" />
                <line x1="56" y1="166" x2="620" y2="166" stroke="#EFEFEF" strokeWidth="1" />
                <g fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif" textAnchor="end">
                  <text x="46" y="28">{seri.yLabels[0]}</text>
                  <text x="46" y="75">{seri.yLabels[1]}</text>
                  <text x="46" y="122">{seri.yLabels[2]}</text>
                  <text x="46" y="170">{seri.yLabels[3]}</text>
                </g>
                <path
                  d={grafik.garisBiaya}
                  fill="none"
                  stroke="#858585"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
                <path d={grafik.areaNet} fill="url(#laporanAreaGrad)" />
                <path
                  d={grafik.garisNet}
                  fill="none"
                  stroke="#57A530"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {grafik.titik.map((c) => {
                  const aktif = c.id === grafik.idTerpilih;
                  return (
                    <g
                      key={c.id}
                      data-week-id={c.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setTitikTerpilih(c.id)}
                    >
                      <circle cx={c.x} cy={c.yNet} r="14" fill="transparent" />
                      {aktif && (
                        <circle cx={c.x} cy={c.yNet} r="9" fill="#57A530" fillOpacity="0.18" />
                      )}
                      <circle
                        cx={c.x}
                        cy={c.yNet}
                        r={aktif ? 5.5 : 4}
                        fill="#57A530"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={c.x}
                        y="192"
                        fill={aktif ? "#121315" : "#858585"}
                        fontSize="10"
                        fontWeight={aktif ? "600" : "500"}
                        fontFamily="Rubik, sans-serif"
                        textAnchor="middle"
                      >
                        {c.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="pt-3 border-t border-[#EFEFEF] grid grid-cols-3 gap-3 text-xs tabular-nums">
              <div>
                <span className="text-[#3F4142] block">Periode Terpilih</span>
                <strong className="text-[#121315] font-bold text-sm">
                  {grafik.terpilih.label} · {grafik.terpilih.range.replace(" 2026", "")}
                </strong>
              </div>
              <div>
                <span className="text-[#3F4142] block">Pendapatan Bersih</span>
                <strong className="text-[#3F7F20] font-bold text-sm">
                  Rp{grafik.terpilih.net.toFixed(1).replace(".", ",")} jt
                </strong>
              </div>
              <div>
                <span className="text-[#3F4142] block">Biaya Distribusi</span>
                <strong className="text-[#121315] font-bold text-sm">
                  Rp{grafik.terpilih.cost.toFixed(2).replace(".", ",")} jt
                </strong>
              </div>
            </div>
          </article>

          <article className="xl:col-span-5 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <I n="leaf" size={16} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-rubik font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                    Kontribusi Margin
                  </h2>
                  <p className="text-xs text-[#3F4142] m-0 text-balance">
                    Peringkat pendapatan bersih per komoditas.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] shrink-0">
                {komoditasTampil.length} Komoditas
              </span>
            </div>

            <div id="commodity-breakdown" className="flex flex-col divide-y divide-[#EFEFEF]">
              {komoditasTampil.map((c, idx) => (
                <div key={c.name} className="py-2 first:pt-0 last:pb-0 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#121315]">
                      <span className={`w-2 h-2 rounded-full ${c.dot} shrink-0`} aria-hidden="true" />
                      <span>{c.name}</span>
                      <span className="font-normal text-[#3F4142] tabular-nums">· {c.volume}</span>
                    </span>
                    <strong
                      className={`${idx === 0 ? "text-[#3F7F20]" : "text-[#121315]"} font-bold tabular-nums shrink-0`}
                    >
                      {c.net}
                    </strong>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F7F8F7] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${c.bar}`}
                      style={{ width: `${c.pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#3F4142] tabular-nums">
                    <span>Rata-rata {c.avgPrice}</span>
                    <span className="font-semibold text-[#121315]">{c.share} kontribusi</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EFEFEF] grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div>
                <span className="text-[#3F4142] block">Harga Jual Terbobot</span>
                <strong className="text-[#121315] font-bold text-sm">Rp24.736 / kg</strong>
              </div>
              <div className="text-right">
                <span className="text-[#3F4142] block">Total Volume Terjual</span>
                <strong className="text-[#3F7F20] font-bold text-sm">3.420 kg</strong>
              </div>
            </div>
          </article>
        </section>

        <section
          id="laporan-transaksi"
          aria-label="Rincian Transaksi Penjualan"
          className="relative rounded-[20px] bg-gradient-to-b from-white to-[#F7F8F7]/35 border border-[#EFEFEF] p-5 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)] flex flex-col gap-4"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="file" size={16} />
              </span>
              <div className="flex flex-col gap-0.5">
                <h2 className="font-rubik font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                  Rincian Transaksi &amp; Pelunasan
                </h2>
                <p className="text-xs text-[#3F4142] m-0 text-balance">
                  Audit kesepakatan final dari Penawaran dan pengiriman selesai dari Jadwal &amp; Pengiriman.
                </p>
              </div>
            </div>
            <div className="rounded-[20px] xl:rounded-full bg-[#F7F8F7]/90 border border-[#EFEFEF] p-1 shadow-[0_6px_18px_-8px_rgba(37,44,36,0.10)] flex flex-wrap items-center gap-1 w-fit">
              {STATUS_PILIHAN.map(([s, label]) => {
                const aktif = filterStatus === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => setFilterStatus(s)}
                    style={aktif ? GAYA_AKTIF : undefined}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      aktif ? "" : "text-[#3F4142] hover:text-[#121315]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 rounded-[16px] bg-white border border-[#EFEFEF] overflow-x-auto px-3 py-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[#3F4142]">
                  <th className="py-2 pr-3 font-semibold">Kesepakatan</th>
                  <th className="py-2 pr-3 font-semibold">Komoditas &amp; Volume</th>
                  <th className="py-2 pr-3 font-semibold">Pembeli</th>
                  <th className="py-2 pr-3 font-semibold text-right">Kotor</th>
                  <th className="py-2 pr-3 font-semibold text-right">Distribusi</th>
                  <th className="py-2 pr-3 font-semibold text-right">Bersih Petani</th>
                  <th className="py-2 pr-3 font-semibold">Pembayaran</th>
                  <th className="py-2 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF]">
                {transaksiTampil.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-[#3F4142]">
                      Tidak ada transaksi untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  transaksiTampil.map((t) => {
                    const badgeCls =
                      t.status === "Lunas"
                        ? "bg-[#252C24] text-white"
                        : "bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35";
                    return (
                      <tr key={t.id} className="hover:bg-[#F7F8F7]/55 transition-colors">
                        <td className="py-3 pr-3 font-bold text-[#121315] tabular-nums whitespace-nowrap">
                          {t.id}
                        </td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-[#121315]">{t.commodity}</div>
                          <div className="text-[11px] text-[#3F4142] tabular-nums">
                            {t.volume} · {t.date}
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-[#121315]">{t.buyer}</td>
                        <td className="py-3 pr-3 text-right tabular-nums text-[#121315]">
                          {formatRp(t.gross)}
                        </td>
                        <td className="py-3 pr-3 text-right tabular-nums text-[#3F4142]">
                          {formatRp(t.cost)}
                        </td>
                        <td className="py-3 pr-3 text-right tabular-nums font-bold text-[#3F7F20]">
                          {formatRp(t.net)}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeCls}`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailId(t.id)}
                            className="rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] transition-colors"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section
          id="laporan-evaluasi"
          aria-label="Evaluasi Efisiensi AI Agent"
          className="relative rounded-[20px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] text-white p-5 overflow-hidden shadow-[0_12px_32px_rgba(18,19,21,0.20)]"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(360px_circle_at_94%_10%,rgba(87,165,48,0.24),transparent_68%),radial-gradient(240px_circle_at_6%_92%,rgba(87,165,48,0.12),transparent_70%)]"
            aria-hidden="true"
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-white/15 border border-white/20 text-white px-3 py-1 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                Evaluasi Kinerja AI Agent
              </span>
              <h2 className="font-rubik text-xl font-bold text-white m-0">
                Nilai Tambah Negosiasi &amp; Ketepatan Distribusi
              </h2>
              <p className="text-xs text-white/80 m-0 leading-relaxed max-w-prose text-balance">
                Rekomendasi harga berbasis permintaan pasar dan seleksi pembeli tepercaya menjaga margin petani
                tetap di atas rata-rata pasar lokal Garut selama Desember 2026.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-2">
              <div className="rounded-[16px] bg-white/10 border border-white/15 p-3 flex flex-col gap-1">
                <span className="text-[11px] text-white/75">Uplift Harga AI</span>
                <strong className="font-rubik text-base sm:text-lg font-bold text-white tabular-nums">
                  +Rp4.850.000
                </strong>
                <span className="text-[11px] text-white/75">vs harga tengkulak lokal</span>
              </div>
              <div className="rounded-[16px] bg-white/10 border border-white/15 p-3 flex flex-col gap-1">
                <span className="text-[11px] text-white/75">Ketepatan Kirim</span>
                <strong className="font-rubik text-base sm:text-lg font-bold text-white tabular-nums">
                  96,4%
                </strong>
                <span className="text-[11px] text-white/75">27 dari 28 muatan tepat waktu</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {detail && (
        <div
          id="report-detail-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Audit Transaksi ${detail.id}`}
          className="fixed inset-0 z-50 bg-[#252C24]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailId(null);
          }}
        >
          <div className="relative w-full max-w-xl max-h-[90vh] rounded-[20px] bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-[#57A530]/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col my-auto">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(340px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(240px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]"
              aria-hidden="true"
            />
            <div className="relative z-10 px-4 sm:px-5 py-3 border-b border-[#EFEFEF]/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#252C24] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                  {detail.status}
                </span>
                <h2 className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0 truncate">
                  Audit Transaksi {detail.id}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup detail transaksi"
                onClick={() => setDetailId(null)}
                className="w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="x" size={16} strokeWidth={2.2} />
              </button>
            </div>
            <div className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 overflow-y-auto text-xs">
              <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-3 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Komoditas</span>
                  <strong className="text-[#121315]">
                    {detail.commodity} ({detail.volume})
                  </strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Pembeli</span>
                  <strong className="text-[#121315] text-right">{detail.buyer}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Kanal Kesepakatan</span>
                  <strong className="text-[#121315]">{detail.channel}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Referensi Pengiriman</span>
                  <strong className="text-[#121315] tabular-nums">
                    {detail.shipment} · {detail.date}
                  </strong>
                </div>
              </div>
              <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-3 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Nilai Penjualan Kotor</span>
                  <strong className="text-[#121315] tabular-nums">{formatRp(detail.gross)}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Biaya Distribusi</span>
                  <strong className="text-[#121315] tabular-nums">- {formatRp(detail.cost)}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[#EFEFEF]/70">
                  <span className="font-semibold text-[#121315]">Pendapatan Bersih Petani</span>
                  <strong className="text-[#3F7F20] text-sm font-bold tabular-nums">
                    {formatRp(detail.net)}
                  </strong>
                </div>
              </div>
            </div>
            <div className="relative z-10 px-4 sm:px-5 py-2 border-t border-[#EFEFEF]/80 bg-white/70 backdrop-blur-md flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDetailId(null)}
                className="rounded-full bg-[#252C24] hover:bg-[#374631] text-white px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {bukaRingkasan && (
        <div
          id="export-preview-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Ringkasan Laporan Penjualan"
          className="fixed inset-0 z-50 bg-[#252C24]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBukaRingkasan(false);
          }}
        >
          <div className="relative w-full max-w-lg max-h-[90vh] rounded-[20px] bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-[#57A530]/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col my-auto">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(240px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]"
              aria-hidden="true"
            />
            <div className="relative z-10 px-4 sm:px-5 py-3 border-b border-[#EFEFEF]/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#252C24] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                  Ringkasan Periode
                </span>
                <h2 className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0">
                  Ringkasan Laporan Penjualan
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup ringkasan"
                onClick={() => setBukaRingkasan(false)}
                className="no-print w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="x" size={16} strokeWidth={2.2} />
              </button>
            </div>
            <div className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto">
              <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-3 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Petani</span>
                  <strong className="text-[#121315]">
                    {namaPetani} · {asalPetani}
                  </strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Periode Aktif</span>
                  <strong className="text-[#121315]">{ringkasan.label}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Total Pendapatan Kotor</span>
                  <strong className="text-[#121315] tabular-nums">{ringkasan.gross}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[#3F4142]">Total Biaya Distribusi</span>
                  <strong className="text-[#121315] tabular-nums">{ringkasan.cost}</strong>
                </div>
                <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[#EFEFEF]/70">
                  <span className="font-semibold text-[#121315]">Pendapatan Bersih</span>
                  <strong className="text-[#3F7F20] font-bold text-sm tabular-nums">
                    {ringkasan.net}
                  </strong>
                </div>
              </div>
              <p className="text-[#3F4142] m-0 leading-relaxed">
                Seluruh angka pada ringkasan ini adalah <strong>data demo (dummy)</strong>. Gunakan tombol{" "}
                <strong>Cetak</strong> untuk mencetak atau menyimpan sebagai PDF.
              </p>
            </div>
            <div className="no-print relative z-10 px-4 sm:px-5 py-2 border-t border-[#EFEFEF]/80 bg-white/70 backdrop-blur-md flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setBukaRingkasan(false)}
                className="rounded-full bg-white border border-[#EFEFEF] hover:bg-[#F7F8F7] text-[#121315] px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Selesai
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full bg-[#252C24] hover:bg-[#374631] text-white px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
