"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { simpanProspek } from "@/app/dasbor/jaringan-pembeli/actions";
import {
  masukTab as cocokTab,
  riwayatJual,
  TAB_PEMBELI as TAB,
} from "@/lib/matching";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";
import { KakiTabel } from "./KontrolTabel";
import {
  BarisProspek,
  CariProspek,
  DropdownPil,
  KartuProspek,
  Modal,
  teksProspek,
  type ItemProspek,
  type OpsiDropdown,
} from "./ProspekTersimpan";

const masukTab = (p: ItemProspek, tab: string) =>
  cocokTab(
    { tahap: p.tahap, riwayat: riwayatJual(p.prospect_offers).kali > 0 },
    tab,
  );

const DOT_STATUS: Record<string, string> = {
  all: "bg-[#121315]",
  prospect: "bg-amber-500",
  qualified: "bg-[#57A530]",
  verified: "bg-[#121315]",
  active: "bg-[#57A530]",
  riwayat: "bg-[#9B9B9B]",
  tidak_aktif: "bg-[#ACB3AB]",
};

const LABEL_STATUS_PILL: Record<string, string> = {
  all: "Semua Status",
  prospect: "1. Prospect",
  qualified: "2. Qualified",
  verified: "3. Verified",
  active: "4. Active",
  riwayat: "Riwayat",
  tidak_aktif: "Tidak Aktif",
};

const OPSI_JENIS_USAHA: OpsiDropdown[] = [
  { value: "Koperasi", label: "Koperasi" },
  { value: "Grosir", label: "Grosir" },
  { value: "Pasar Induk", label: "Pasar Induk" },
  { value: "Distributor", label: "Distributor" },
  { value: "Horeka / Restoran", label: "Horeka / Restoran" },
];

const OPSI_SUMBER: OpsiDropdown[] = [
  { value: "Temuan Internet (Maps / Web)", label: "Temuan Internet (Maps / Web)" },
  { value: "Direktori Kementan", label: "Direktori Kementan" },
  { value: "Portal B2B", label: "Portal B2B" },
  { value: "Rekomendasi Mitra", label: "Rekomendasi Mitra" },
];

const PER_HALAMAN = 6;

export function JaringanPembeli({
  prospek,
  komoditas,
  ditawarkan = {},
}: {
  prospek: ItemProspek[];
  komoditas: string[];
  ditawarkan?: Record<string, number>;
}) {
  const [status, setStatus] = useState("all");
  const [halaman, setHalaman] = useState(1);
  const [cari, setCari] = useState("");
  const [komoditasPilih, setKomoditasPilih] = useState("");
  const [buka, setBuka] = useState(false);
  const [galat, setGalat] = useState("");
  const [sibukSimpan, mulaiSimpan] = useTransition();

  const [jenisUsaha, setJenisUsaha] = useState("Koperasi");
  const [komoditasBaru, setKomoditasBaru] = useState("");
  const [sumberBaru, setSumberBaru] = useState("Temuan Internet (Maps / Web)");

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const tampil = (p: ItemProspek) =>
    masukTab(p, status) &&
    (!komoditasPilih ||
      p.commodity.trim().toLowerCase() === komoditasPilih.trim().toLowerCase()) &&
    teksProspek(p).includes(cari.trim().toLowerCase());

  const baru = prospek.filter((p) => p.tahap === "prospect").length;
  const terkualifikasi = prospek.filter((p) => p.tahap === "qualified").length;
  const terverifikasi = prospek.filter((p) => p.tahap === "verified").length;
  const aktif = prospek.filter((p) => p.tahap === "active").length;
  const riwayatCount = prospek.filter(
    (p) => riwayatJual(p.prospect_offers).kali > 0,
  ).length;
  const nonaktif = prospek.filter((p) => p.status === "tidak_berminat").length;
  const perluDitinjau = baru + terkualifikasi;
  const total = prospek.length;
  const daftarTampil = prospek.filter(tampil);
  const tampilCount = daftarTampil.length;
  const jumlahHalaman = Math.max(1, Math.ceil(tampilCount / PER_HALAMAN));
  const halamanAman = Math.min(halaman, jumlahHalaman);
  const awal = (halamanAman - 1) * PER_HALAMAN;
  const daftarHalaman = daftarTampil.slice(awal, awal + PER_HALAMAN);
  const idHalaman = new Set(daftarHalaman.map((p) => p.id));
  const adaFilter = status !== "all" || !!komoditasPilih || !!cari.trim();

  const hariIni = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const opsiStatus: OpsiDropdown[] = TAB.map(([id, teks]) => ({
    value: id,
    label: LABEL_STATUS_PILL[id] ?? teks,
    dotClass: DOT_STATUS[id] ?? "bg-[#121315]",
    count: prospek.filter((p) => masukTab(p, id)).length,
  }));
  const countAktifStatus = prospek.filter((p) => masukTab(p, status)).length;

  const opsiFilterKomoditas: OpsiDropdown[] = [
    { value: "", label: "Semua komoditas" },
    ...komoditas.map((k) => ({ value: k, label: k })),
  ];

  const opsiKomoditasBaru: OpsiDropdown[] = komoditas.map((k) => ({
    value: k,
    label: k,
  }));

  const bukaModalTambah = () => {
    setGalat("");
    setJenisUsaha("Koperasi");
    setKomoditasBaru("");
    setSumberBaru("Temuan Internet (Maps / Web)");
    setBuka(true);
  };

  return (
    <>
      <MobileNavDrawer />

      {/* Mobile / Tablet Sticky Top Bar (< lg) — identical to Dashboard & Data Panen */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white py-1 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3]">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#3D8B40]"
            aria-hidden="true"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          <span className="whitespace-nowrap tabular-nums">{hariIni}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="@container flex min-w-0 flex-col gap-4 sm:gap-5">
          {/* Mobile / Tablet Title & Primary CTA (Side-by-Side) */}
          <section className="flex items-center justify-between gap-2.5 lg:hidden">
            <div className="min-w-0">
              <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#121315] sm:text-[22px]">
                Jaringan Pembeli
              </h1>
              <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] sm:text-[13px]">
                Prospek, verifikasi &amp; pembeli aktif
              </p>
            </div>
            <button
              type="button"
              id="open-add-buyer-mobile"
              onClick={bukaModalTambah}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#121315] py-1 pl-3 pr-1 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(23,25,24,0.12)] transition-colors hover:bg-[#252C24] sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs"
            >
              <span>Tambah Prospek</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
                aria-hidden="true"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </span>
            </button>
          </section>

          {/* Desktop Header (lg+) */}
          <header className="hidden flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-4 lg:flex">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] tracking-normal text-[#121315]">
                Jaringan Pembeli
              </h1>
              <p className="m-0 text-[14px] leading-5 text-[#3F4142]">
                Kelola prospek temuan internet, verifikasi bukti usaha, dan
                pembeli aktif terkonfirmasi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 px-4 py-2 text-[14px] leading-5 text-[#121315]">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#3F7F20]"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span className="font-medium tabular-nums">{hariIni}</span>
              </div>

              <button
                type="button"
                id="open-add-buyer"
                onClick={bukaModalTambah}
                className="group inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#121315] py-1.5 pl-5 pr-1.5 text-[14px] font-semibold leading-5 text-white shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors hover:bg-[#252C24]"
              >
                <span>Tambah Prospek</span>
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
                  aria-hidden="true"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </span>
              </button>
            </div>
          </header>

          {/* Row 1: 3 Summary KPI Cards (compact 3-col on mobile matching Data Panen) */}
          <section
            aria-label="Ringkasan Jaringan Pembeli"
            className="grid grid-cols-3 gap-2 sm:gap-4"
          >
            {/* KPI 1: Pembeli Aktif */}
            <article className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#EFEFEF] bg-white p-2.5 shadow-[0_2px_12px_rgba(18,19,21,0.04)] transition-all hover:border-[#57A530]/50 sm:gap-3 sm:rounded-[20px] sm:p-4">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(18,19,21,0.04),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
                <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-[#3F4142] sm:text-xs sm:tracking-wider">
                  <span className="sm:hidden">Aktif</span>
                  <span className="hidden sm:inline">Pembeli Aktif</span>
                </span>
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white transition-colors group-hover:bg-[#57A530] sm:h-8 sm:w-8"
                  aria-hidden="true"
                >
                  <svg
                    className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              </div>
              <div className="relative z-10 flex min-w-0 flex-col gap-0.5 sm:gap-1">
                <p className="m-0 min-w-0 truncate font-rubik text-[13px] font-bold leading-tight tabular-nums text-[#121315] min-[390px]:text-[14px] sm:text-lg @[860px]:text-[22px]">
                  {aktif} Mitra
                </p>
                <span className="truncate text-[9.5px] font-medium text-[#3F7F20] sm:hidden">
                  Terkonfirmasi
                </span>
                <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                  <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-0.5 text-xs font-semibold text-[#121315]">
                    Terkonfirmasi
                  </span>
                  <span className="truncate text-xs text-[#3F4142]">
                    Permintaan berlaku
                  </span>
                </div>
              </div>
            </article>

            {/* KPI 2: Perlu Ditinjau */}
            <article className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#EFEFEF] bg-white p-2.5 shadow-[0_2px_12px_rgba(18,19,21,0.04)] transition-all hover:border-[#57A530]/50 sm:gap-3 sm:rounded-[20px] sm:p-4">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(18,19,21,0.04),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
                <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-[#3F4142] sm:text-xs sm:tracking-wider">
                  <span className="sm:hidden">Ditinjau</span>
                  <span className="hidden sm:inline">Perlu Ditinjau</span>
                </span>
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white transition-colors group-hover:bg-[#57A530] sm:h-8 sm:w-8"
                  aria-hidden="true"
                >
                  <svg
                    className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
              </div>
              <div className="relative z-10 flex min-w-0 flex-col gap-0.5 sm:gap-1">
                <p className="m-0 min-w-0 truncate font-rubik text-[13px] font-bold leading-tight tabular-nums text-[#121315] min-[390px]:text-[14px] sm:text-lg @[860px]:text-[22px]">
                  {perluDitinjau} Prospek
                </p>
                <span className="truncate text-[9.5px] text-[#3F4142] sm:hidden">
                  Belum verifikasi
                </span>
                <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                  <span className="truncate text-xs tabular-nums text-[#3F4142]">
                    {baru} Prospect · {terkualifikasi} Qualified
                  </span>
                </div>
              </div>
            </article>

            {/* KPI 3: Semua Prospek (Dark Obsidian-Forest Card) */}
            <article className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] bg-gradient-to-br from-[#121315] via-[#121315] to-[#252C24] p-2.5 shadow-[0_10px_24px_rgba(18,19,21,0.16)] sm:gap-3 sm:rounded-[20px] sm:p-4">
              <div
                className="pointer-events-none absolute -bottom-6 -right-6 h-28 w-28 rounded-full border border-white/10"
                aria-hidden="true"
              />
              <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
                <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-white/75 sm:text-xs sm:tracking-wider">
                  <span className="sm:hidden">Semua</span>
                  <span className="hidden sm:inline">Semua Prospek</span>
                </span>
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.4)] sm:h-8 sm:w-8"
                  aria-hidden="true"
                >
                  <svg
                    className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
              </div>
              <div className="relative z-10 flex min-w-0 flex-col gap-0.5 sm:gap-1">
                <p className="m-0 min-w-0 truncate font-rubik text-[13px] font-bold leading-tight tabular-nums text-white min-[390px]:text-[14px] sm:text-lg @[860px]:text-[22px]">
                  {total} Entitas
                </p>
                <span className="truncate text-[9.5px] tabular-nums text-white/75 sm:hidden">
                  {nonaktif} nonaktif
                </span>
                <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                  <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {nonaktif} Tidak Aktif
                  </span>
                  <span className="truncate text-xs text-white/70">
                    Web &amp; Manual
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* Row 2: Clean Inline Info Strip */}
          <section
            aria-label="Direct Outreach & Aturan Prospek"
            className="px-1 py-0.5"
          >
            <div className="flex flex-col gap-1.5 @[720px]:flex-row @[720px]:items-center @[720px]:justify-between @[720px]:gap-5">
              <div className="flex min-w-0 items-start gap-2 @[720px]:items-center">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0 text-[#3F4142] @[720px]:mt-0"
                  aria-hidden="true"
                >
                  <path d="M22 2 11 13" />
                  <path d="m22 2-7 20-4-9-9-4 20-7z" />
                </svg>
                <p className="m-0 text-[10.5px] leading-snug text-[#3F4142] sm:text-[11px] [text-wrap:balance]">
                  <strong className="font-rubik font-semibold text-[#121315]">
                    Direct Outreach
                  </strong>{" "}
                  <span className="sm:hidden">: Hubungi pembeli setelah penawaran disetujui.</span>
                  <span className="hidden sm:inline">· Hubungi calon pembeli langsung setelah penawaran jual disetujui petani.</span>
                </p>
              </div>

              <div className="flex min-w-0 items-start gap-2 @[720px]:items-center">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0 text-[#3F4142] @[720px]:mt-0"
                  aria-hidden="true"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <p className="m-0 text-[10.5px] leading-snug text-[#3F4142] sm:text-[11px] [text-wrap:balance]">
                  <strong className="font-rubik font-semibold text-[#121315]">
                    Aturan Prospek
                  </strong>{" "}
                  <span className="sm:hidden">: Prospek internet belum diverifikasi aplikasi.</span>
                  <span className="hidden sm:inline">· Prospek temuan internet belum diverifikasi aplikasi. Periksa sendiri sebelum bertransaksi.</span>
                </p>
              </div>
            </div>
          </section>

          {/* Row 3: Slim Google Maps Prospect Finder Bar */}
          <CariProspek pilihan={komoditas} onToast={showToast} />

          {/* Row 4: Modern Buyer Network Table Panel */}
          <section
            id="daftar-pembeli"
            className="flex flex-col rounded-[20px] border border-[#EFEFEF] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
          >
            {/* Panel Header with Integrated Search & Filter Dropdowns */}
            <div className="flex flex-col gap-2.5 rounded-t-[20px] border-b border-[#EFEFEF] bg-white p-3.5 sm:gap-3 sm:px-5 sm:py-4 @[920px]:flex-row @[920px]:items-center @[920px]:justify-between">
              <div className="flex min-w-0 shrink-0 flex-col gap-1">
                <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                  <h2 className="m-0 truncate font-rubik text-sm font-bold tracking-normal text-[#121315] sm:text-[16px] sm:leading-[23px]">
                    <span className="sm:hidden">Daftar Pembeli</span>
                    <span className="hidden sm:inline">Daftar Prospek &amp; Pembeli</span>
                  </h2>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#3F4142] sm:text-xs">
                    · {total} Entitas
                  </span>
                </div>
                <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#3F4142] sm:flex">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                    <span>Prospect</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#57A530]" aria-hidden="true" />
                    <span>Qualified</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#121315]" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5A9B3A]" aria-hidden="true" />
                    <span>Active</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9B9B9B]" aria-hidden="true" />
                    <span>Riwayat</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ACB3AB]" aria-hidden="true" />
                    <span>Inactive</span>
                  </span>
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center @[920px]:w-auto @[920px]:flex-nowrap">
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                  {/* Status Filter Dropdown */}
                  <DropdownPil
                    id="buyer-status-filter"
                    ariaLabel="Filter status pembeli"
                    popoverTitle="Status Pembeli"
                    badgeText={`${total} Entitas`}
                    options={opsiStatus}
                    value={status}
                    onChange={(v) => {
                      setStatus(v);
                      setHalaman(1);
                    }}
                    fullWidth
                    align="left"
                    iconBare
                    showSelectedCount
                    popoverWidthClass="w-56"
                    triggerClassName="px-3 py-2 hover:bg-[#F7F8F7]/40 hover:ring-[#121315]/25 max-sm:gap-1 max-sm:px-2.5 max-sm:text-[11px] sm:px-3.5"
                    leadingIcon={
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
                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                      </svg>
                    }
                    placeholder={`${LABEL_STATUS_PILL[status] ?? "Semua Status"} (${countAktifStatus})`}
                  />

                  {/* Commodity Filter Dropdown */}
                  <DropdownPil
                    id="buyer-commodity-filter"
                    ariaLabel="Filter komoditas"
                    popoverTitle="Komoditas"
                    badgeText={`${komoditas.length} Jenis`}
                    options={opsiFilterKomoditas}
                    value={komoditasPilih}
                    onChange={(v) => {
                      setKomoditasPilih(v);
                      setHalaman(1);
                    }}
                    fullWidth
                    align="right"
                    iconBare
                    popoverWidthClass="w-52"
                    triggerClassName="px-3 py-2 hover:bg-[#F7F8F7]/40 hover:ring-[#121315]/25 max-sm:gap-1 max-sm:px-2.5 max-sm:text-[11px] sm:px-3.5"
                    leadingIcon={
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
                        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                      </svg>
                    }
                    placeholder="Semua komoditas"
                  />
                </div>

                {/* Search Input */}
                <div className="relative w-full shrink-0 sm:flex-1 @[920px]:w-52 @[920px]:flex-none">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3F4142]"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    id="buyer-search"
                    type="search"
                    value={cari}
                    onChange={(e) => {
                      setCari(e.target.value);
                      setHalaman(1);
                    }}
                    aria-label="Cari pembeli"
                    placeholder="Cari usaha, lokasi, komoditas..."
                    className="w-full rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/50 py-2 pl-9 pr-4 text-xs text-[#121315] transition-all placeholder:text-[#3F4142] hover:bg-[#F7F8F7]/75 focus:border-[#57A530] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
                  />
                </div>
              </div>
            </div>

            {/* Mobile & Narrow Container Card List (< 720px, matching Data Panen) */}
            <div
              id="buyer-mobile-list"
              className="flex flex-col gap-2.5 bg-white p-3 @[720px]:hidden"
            >
              {daftarHalaman.map((p) => (
                <KartuProspek
                  key={p.id}
                  p={p}
                  ditawarkanKg={ditawarkan[p.commodity.trim().toLowerCase()] ?? 0}
                  onToast={showToast}
                />
              ))}
            </div>

            {/* Desktop & Wide Tablet 5-Column Table (>= 720px) */}
            <div className="hidden overflow-x-auto @[720px]:block">
              <table className="w-full min-w-[740px] border-collapse text-left @[960px]:min-w-0">
                <thead>
                  <tr className="border-b border-[#EFEFEF] bg-[#F7F8F7]/40 text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                    <th className="py-3.5 pl-5 pr-3 font-semibold">Pembeli</th>
                    <th className="px-3 py-3.5 font-semibold">Komoditas</th>
                    <th className="px-3 py-3.5 font-semibold">
                      Sumber &amp; Kontak
                    </th>
                    <th className="px-3 py-3.5 font-semibold">Tahap</th>
                    <th className="py-3.5 pl-3 pr-5 text-right font-semibold">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody
                  id="buyer-table-body"
                  className="divide-y divide-[#EFEFEF]/70 text-xs"
                >
                  {prospek.map((p) => (
                    <BarisProspek
                      key={p.id}
                      p={p}
                      tampil={(x) => idHalaman.has(x.id)}
                      ditawarkanKg={
                        ditawarkan[p.commodity.trim().toLowerCase()] ?? 0
                      }
                      onToast={showToast}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {tampilCount === 0 && (
              <div id="buyer-empty-state" className="px-5 py-8 text-center">
                <div
                  className="mx-auto mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142]"
                  aria-hidden="true"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <p className="m-0 font-rubik text-sm font-semibold text-[#121315]">
                  {total === 0
                    ? "Belum ada prospek atau pembeli tersimpan"
                    : "Tidak ada prospek atau pembeli yang cocok"}
                </p>
                <p className="m-0 mt-1 text-xs text-[#3F4142]">
                  {total === 0
                    ? "Cari calon pembeli di Google Maps atau tambahkan prospek secara manual."
                    : "Coba ubah kata kunci pencarian atau pilih filter status dan komoditas lain."}
                </p>
                {adaFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("all");
                      setKomoditasPilih("");
                      setCari("");
                      setHalaman(1);
                    }}
                    className="mt-3 inline-flex cursor-pointer items-center rounded-full border border-[#EFEFEF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#57A530]"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}

            <KakiTabel
              rentang={`${tampilCount ? awal + 1 : 0}–${awal + daftarHalaman.length} dari ${tampilCount} entitas`}
              ringkasan={[
                { nilai: aktif, label: "Active", titik: "bg-[#3D8B40]", hijau: true },
                { nilai: terverifikasi, label: "Verified", titik: "bg-[#161917]" },
                { nilai: perluDitinjau, label: "Prospect/Qualified", titik: "bg-amber-500" },
                { nilai: riwayatCount, label: "Riwayat", titik: "bg-[#9A9E99]" },
                { nilai: nonaktif, label: "Inactive", titik: "bg-[#A2A8A1]" },
              ]}
              ubin={[
                { label: "Aktif", teks: `${aktif} Mitra`, titik: "bg-[#3D8B40]", hijau: true },
                { label: "Ditinjau", teks: `${perluDitinjau} Prospek`, titik: "bg-[#161917]" },
              ]}
              halaman={halamanAman}
              total={jumlahHalaman}
              onHalaman={setHalaman}
            />
          </section>
        </div>

        {/* Modal: Tambah Prospek Pembeli */}
        {buka && (
          <Modal
            label="Tambah Prospek Pembeli"
            kelas="max-w-lg"
            tutup={() => setBuka(false)}
          >
            <div className="flex flex-col gap-3 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] pb-3">
                <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white sm:hidden">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></svg>
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="m-0 font-rubik text-[16px] font-bold leading-[23px] tracking-normal text-[#121315]">
                    Tambah Prospek Pembeli
                  </h2>
                  <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] [text-wrap:balance] sm:text-xs">
                    Prospek baru masuk ke tahap Prospect hingga profil dan bukti
                    usaha diverifikasi.
                  </p>
                </div>
                <button
                  type="button"
                  id="close-add-buyer"
                  onClick={() => setBuka(false)}
                  aria-label="Tutup"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F7F8F7] text-[#3F4142] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:bg-[#121315] hover:text-white hover:ring-[#121315]"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!komoditasBaru) {
                    setGalat("Pilih komoditas dari daftar di profil Anda.");
                    return;
                  }
                  const formData = new FormData(e.currentTarget);
                  mulaiSimpan(async () => {
                    const r = await simpanProspek(formData);
                    if (r.ok) {
                      setBuka(false);
                      showToast("Prospek baru ditambahkan ke daftar.");
                    } else {
                      setGalat(r.galat);
                    }
                  });
                }}
                className="grid grid-cols-1 gap-3 text-xs"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="input-name"
                      className="mb-1.5 block text-[11px] font-semibold text-[#121315]"
                    >
                      Nama Usaha
                    </label>
                    <input
                      id="input-name"
                      name="name"
                      type="text"
                      required
                      placeholder="Contoh: Koperasi Tani Makmur"
                      className="w-full rounded-full bg-white px-3.5 py-2 text-xs text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#EFEFEF] focus:outline-none focus:ring-2 focus:ring-[#121315]/25"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-[11px] font-semibold text-[#121315]">
                      Jenis Usaha
                    </span>
                    <DropdownPil
                      id="modal-type"
                      name="type"
                      ariaLabel="Pilih jenis usaha"
                      popoverTitle="Jenis Usaha"
                      badgeText={`${OPSI_JENIS_USAHA.length} Kategori`}
                      options={OPSI_JENIS_USAHA}
                      value={jenisUsaha}
                      onChange={setJenisUsaha}
                      align="right"
                      popoverWidthClass="w-full sm:w-52"
                      leadingIcon={
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 21h18" />
                          <path d="M5 21V7l8-4v18" />
                          <path d="M19 21V11l-6-4" />
                        </svg>
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="input-location"
                      className="mb-1.5 block text-[11px] font-semibold text-[#121315]"
                    >
                      Lokasi
                    </label>
                    <input
                      id="input-location"
                      name="location"
                      type="text"
                      required
                      placeholder="Contoh: Bandung, Jawa Barat"
                      className="w-full rounded-full bg-white px-3.5 py-2 text-xs text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#EFEFEF] focus:outline-none focus:ring-2 focus:ring-[#121315]/25"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-[11px] font-semibold text-[#121315]">
                      Komoditas Dibutuhkan
                    </span>
                    <DropdownPil
                      id="modal-commodity"
                      name="commodity"
                      ariaLabel="Komoditas Dibutuhkan"
                      popoverTitle="Komoditas"
                      badgeText={`${komoditas.length} Pilihan`}
                      options={opsiKomoditasBaru}
                      value={komoditasBaru}
                      onChange={(val) => {
                        setKomoditasBaru(val);
                        if (galat) setGalat("");
                      }}
                      placeholder="Pilih komoditas"
                      align="right"
                      popoverWidthClass="w-full sm:w-56"
                      disabled={komoditas.length === 0}
                      leadingIcon={
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                        </svg>
                      }
                    />
                    {komoditas.length === 0 && (
                      <p className="m-0 mt-1 text-[11px] text-[#3F4142]">
                        Belum ada komoditas.{" "}
                        <a
                          href="/profil"
                          className="font-semibold text-[#3F7F20] underline"
                        >
                          Tambah di Profil
                        </a>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="input-volume"
                      className="mb-1.5 block text-[11px] font-semibold text-[#121315]"
                    >
                      Volume Kebutuhan (kg, belum dikonfirmasi)
                    </label>
                    <input
                      id="input-volume"
                      name="volume_kg"
                      type="number"
                      min="1"
                      required
                      placeholder="250"
                      className="w-full rounded-full bg-white px-3.5 py-2 text-xs tabular-nums text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#EFEFEF] focus:outline-none focus:ring-2 focus:ring-[#121315]/25"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-[11px] font-semibold text-[#121315]">
                      Sumber Informasi
                    </span>
                    <DropdownPil
                      id="modal-source"
                      name="source"
                      ariaLabel="Pilih sumber informasi"
                      popoverTitle="Sumber Info"
                      badgeText={`${OPSI_SUMBER.length} Sumber`}
                      options={OPSI_SUMBER}
                      value={sumberBaru}
                      onChange={setSumberBaru}
                      align="right"
                      popoverWidthClass="w-full sm:w-60"
                      leadingIcon={
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <line x1="2" y1="12" x2="22" y2="12" />
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                      }
                    />
                  </div>
                </div>

                {galat && (
                  <p
                    role="alert"
                    className="m-0 flex items-center gap-2 rounded-2xl border border-[#C62828]/30 bg-[#C62828]/5 px-3 py-2 font-semibold text-[#C62828]"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C62828] text-white"
                    >
                      !
                    </span>
                    <span>{galat}</span>
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 border-t border-[#EFEFEF] pt-3">
                  <button
                    type="button"
                    id="cancel-add-buyer"
                    onClick={() => setBuka(false)}
                    className="cursor-pointer rounded-full bg-[#F7F8F7] px-4 py-2 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:bg-[#EFEFEF]/60"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={sibukSimpan}
                    className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#121315] py-1.5 pl-4 pr-1.5 max-sm:bg-[#3F7F20] max-sm:py-2 max-sm:pr-4 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(22,25,23,0.14)] transition-colors hover:bg-[#57A530] disabled:opacity-50"
                  >
                    <span>
                      {sibukSimpan ? "Menyimpan…" : "Simpan sebagai Prospek"}
                    </span>
                    <span
                      className="inline-flex max-sm:hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </Modal>
        )}

        {/* Toast Notification */}
        {toast && (
          <div
            id="action-toast"
            role="status"
            aria-live="polite"
            className="fixed inset-x-4 bottom-4 z-[90] flex items-center gap-2 rounded-full bg-[#121315] px-4 py-2.5 text-xs font-medium text-white shadow-lg sm:inset-x-auto sm:bottom-5 sm:right-5"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span className="truncate">{toast}</span>
          </div>
        )}
      </main>
    </>
  );
}
