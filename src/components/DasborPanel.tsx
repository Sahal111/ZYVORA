"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { Analisis } from "@/lib/analisis";
import { DEFAULT_SETTINGS } from "@/lib/pricing";
import { CommodityDropdown, type CommodityOption } from "./CommodityDropdown";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";
import { DatePickerDasbor } from "./DatePickerDasbor";
import { bulan, kota, ribu, rp, sumberData, tgl } from "./format";

export type Stok = { nama: string; kg: number; ket: string };

export type TugasItem = {
  key: "persetujuan" | "disetujui" | "menunggu" | "kontak";
  judul: string;
  ket: string;
  count: number;
  href: string;
};

type OpenMenu = "date" | "price" | "regional" | null;

const DOT_STOK = [
  "bg-[#3D8B40]",
  "bg-[#5E9E4E]",
  "bg-[#27642A]",
  "bg-[#161917]",
  "bg-[#9BE08A]",
];
const SEGMEN_BAR = [
  "bg-[#161917]",
  "bg-[#3D8B40]",
  "bg-[#5E9E4E]",
  "bg-[#5E9E4E]/60",
  "bg-[#EBF5E9]",
];
const DOT_TABEL = [
  "bg-[#3D8B40]",
  "bg-[#4CA64F]",
  "bg-[#161917]",
  "bg-[#9BE08A]",
  "bg-[#626662]",
];

const PERIODE_OPSI = [
  { n: 3, label: "3 Bln", tag: "3B" },
  { n: 6, label: "6 Bln", tag: "6B" },
  { n: 12, label: "12 Bln", tag: "12B" },
] as const;

const CHART_LEFT = 56;
const CHART_RIGHT = 624;
const CHART_TOP = 34;
const CHART_BASELINE = 228;
const CHART_WIDTH = CHART_RIGHT - CHART_LEFT;

const HBAR_X0 = 82;
const HBAR_W = 256;

function formatAxisRp(val: number) {
  const rb = Math.round(val / 1000);
  return rb >= 1 ? `Rp${rb}rb` : `Rp${Math.round(val)}`;
}

function formatAxisK(val: number) {
  if (val <= 0) return "0";
  const rb = val / 1000;
  return `${Number.isInteger(rb) ? rb : rb.toFixed(1).replace(".", ",")}k`;
}

function niceStep(range: number, ticks: number) {
  const raw = Math.max(1, range / ticks);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const mult =
    norm <= 1
      ? 1
      : norm <= 2
        ? 2
        : norm <= 2.5
          ? 2.5
          : norm <= 4
            ? 4
            : norm <= 5
              ? 5
              : norm <= 6
                ? 6
                : norm <= 8
                  ? 8
                  : 10;
  return mult * mag;
}

function hitungSkalaY(values: number[], forceZeroMin = false) {
  const minRaw = Math.min(...values);
  const maxRaw = Math.max(...values);
  if (forceZeroMin) {
    const step = niceStep(Math.max(1000, maxRaw * 1.1), 3);
    const yMax = step * 3;
    return { yMin: 0, yMax, ticks: [yMax, step * 2, step, 0] };
  }
  const pad = Math.max((maxRaw - minRaw) * 0.25, maxRaw * 0.15, 1000);
  const step = niceStep(maxRaw - Math.max(0, minRaw - pad) + pad, 3);
  const yMin = Math.max(0, Math.floor((minRaw - pad * 0.5) / step) * step);
  const yMax = Math.max(
    yMin + step * 3,
    Math.ceil((maxRaw + pad * 0.3) / step) * step,
  );
  const actualStep = (yMax - yMin) / 3;
  return {
    yMin,
    yMax,
    ticks: [yMax, yMax - actualStep, yMax - actualStep * 2, yMin],
  };
}

function hitungSkalaX(maxVal: number) {
  const step = niceStep(Math.max(1000, maxVal * 1.12), 4);
  const maxAxis = Math.ceil(Math.max(1000, maxVal * 1.12) / step) * step;
  return {
    maxAxis,
    ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => maxAxis * f),
  };
}

function bulanPendek(m: string) {
  return new Date(m + "-15").toLocaleDateString("id-ID", {
    month: "short",
    timeZone: "UTC",
  });
}

function formatPersen(n: number) {
  return `${n > 0 ? "+" : ""}${n.toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function IkonTugas({ jenis }: { jenis: TugasItem["key"] }) {
  if (jenis === "disetujui") {
    return (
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
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    );
  }
  if (jenis === "kontak") {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    );
  }
  if (jenis === "menunggu") {
    return (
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
    );
  }
  return (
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
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}

function BadgeTren({ n, tag }: { n: number | null; tag?: string }) {
  if (n === null) {
    return (
      <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#525652] ring-1 ring-inset ring-[#E5E8E3] sm:px-3 sm:py-1.5 sm:text-[11px]">
        –
      </span>
    );
  }
  const turun = n < 0;
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset sm:px-3 sm:py-1.5 sm:text-[11px] ${
        turun
          ? "bg-rose-500/10 text-[#B3261E] ring-rose-600/20"
          : "bg-[#3D8B40]/10 text-[#27642A] ring-[#3D8B40]/25"
      }`}
    >
      {turun ? "▼" : "▲"} {formatPersen(n)}
      {tag ? ` (${tag})` : ""}
    </span>
  );
}

export function DasborPanel({
  salam,
  namaDepan,
  todayIso,
  topBanner,
  kpiSlot,
  data,
  komoditasPetani,
  stok,
  jumlahLokasi = 0,
  tugas,
  awal,
}: {
  salam: string;
  namaDepan: string;
  todayIso: string;
  topBanner?: React.ReactNode;
  kpiSlot: React.ReactNode;
  data: Analisis | null;
  komoditasPetani?: string[];
  stok: Stok[];
  jumlahLokasi?: number;
  tugas: TugasItem[];
  awal?: string;
}) {
  const semuaDaftar = data?.komoditas ?? [];
  type ItemKomoditas = Analisis["komoditas"][number];
  const cariDiSemua = (namaKomoditas: string): ItemKomoditas => {
    const target = namaKomoditas.trim().toLowerCase();
    const cocok = semuaDaftar.find((k) => k.nama.trim().toLowerCase() === target);
    if (cocok) return cocok;

    const asal = data?.asal ?? "";
    const semuaBaris = (data?.semua ?? []).filter(
      (r) => r.komoditas.trim().toLowerCase() === target,
    );
    const provinsiSet = new Set(
      [asal, ...(data?.ongkos ?? []).map((o) => o.wilayah)].filter(Boolean),
    );
    const barisAsal = semuaBaris.find((r) => r.wilayah === asal) ?? null;
    const barisProvinsi = semuaBaris.filter(
      (r) => r.wilayah !== asal && provinsiSet.has(r.wilayah),
    );
    const barisLain = semuaBaris.filter(
      (r) => r.wilayah !== asal && !provinsiSet.has(r.wilayah),
    );
    const pilihanBanding = [
      ...(barisAsal ? [barisAsal] : []),
      ...barisProvinsi,
      ...(barisAsal || barisProvinsi.length ? [] : barisLain),
    ].slice(0, 5);
    const acuan = barisAsal ?? pilihanBanding[0] ?? null;

    return {
      nama: namaKomoditas,
      wilayah: barisAsal ? asal : null,
      sumber: acuan?.sumber ?? "",
      tanggal: acuan?.tanggal ?? null,
      kini: acuan
        ? {
            admin2: acuan.wilayah,
            avgPrice: acuan.harga,
            date: acuan.tanggal,
            sumber: acuan.sumber,
            usang: acuan.usang,
            marketCount: 1,
          }
        : null,
      grosirAsumsi: true,
      seri: [],
      ubahPct: null,
      tanggalBanding: acuan?.tanggal ?? null,
      sumberBanding: [...new Set(pilihanBanding.map((b) => b.sumber))],
      banding: pilihanBanding.map((b) => ({
        wilayah: b.wilayah,
        harga: b.harga,
      })),
    };
  };

  // Sumber tunggal: komoditas aktif dari Profil Petani (farmer_crops), diperkaya dari data.komoditas atau data.semua.
  const daftar: ItemKomoditas[] =
    komoditasPetani === undefined
      ? semuaDaftar
      : [
          ...new Map(
            komoditasPetani
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s) => [s.toLowerCase(), s]),
          ).values(),
        ].map(cariDiSemua);
  const [nama, setNama] = useState<string | undefined>(awal);
  const [regionalNama, setRegionalNama] = useState<string | undefined>(awal);
  const [periode, setPeriode] = useState<3 | 6 | 12>(6);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [cari, setCari] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);

  const setDateOpen = useCallback(
    (next: boolean) => setOpenMenu(next ? "date" : null),
    [],
  );
  const setPriceOpen = useCallback(
    (next: boolean) => setOpenMenu(next ? "price" : null),
    [],
  );
  const setRegionalOpen = useCallback(
    (next: boolean) => setOpenMenu(next ? "regional" : null),
    [],
  );

  const d =
    daftar.find((k) => k.nama.toLowerCase() === (nama ?? "").toLowerCase()) ??
    daftar[0];
  const dReg =
    daftar.find(
      (k) => k.nama.toLowerCase() === (regionalNama ?? "").toLowerCase(),
    ) ?? d;

  const seri = (d?.seri.slice(-periode) ?? []).map((t) => ({
    ...t,
    selisih: Math.max(0, t.eceran - t.grosir),
  }));
  const hasProdusen = seri.length > 0 && seri.every((t) => t.produsen !== null);
  const lastIdx = Math.max(0, seri.length - 1);

  const restingIdx =
    selectedIdx === null
      ? lastIdx
      : Math.max(0, Math.min(lastIdx, selectedIdx));
  const isHovering = hoverIdx !== null && seri.length > 0;
  const idx = isHovering
    ? Math.max(0, Math.min(lastIdx, hoverIdx))
    : restingIdx;
  const titikAktif = seri[idx];
  const pCfg = PERIODE_OPSI.find((p) => p.n === periode) ?? PERIODE_OPSI[1];

  const ubahPeriode =
    seri.length >= 2
      ? hasProdusen
        ? ((seri[lastIdx].produsen! - seri[0].produsen!) /
            seri[0].produsen!) *
          100
        : ((seri[lastIdx].eceran - seri[0].eceran) / seri[0].eceran) * 100
      : null;

  const pilihKomoditas = (baru: string) => {
    setNama(baru);
    setSelectedIdx(null);
    setHoverIdx(null);
  };

  const handleSelectDate = (iso: string) => {
    setSelectedDate(iso);
    const monthKey = iso.slice(0, 7);
    const matchIdx = seri.findIndex((t) => t.bulan === monthKey);
    if (matchIdx >= 0) {
      setSelectedIdx(matchIdx);
    } else if (iso === todayIso) {
      setSelectedIdx(null);
    }
  };

  // Dropdown options (real commodities from farmer profile)
  const priceDropdownOptions: CommodityOption[] = daftar.map((k, i) => {
    const t = k.seri[k.seri.length - 1];
    const harga = k.kini?.avgPrice ?? t?.eceran ?? null;
    return {
      value: k.nama,
      label: k.nama,
      priceText: harga !== null ? rp(harga) : "–",
      dotClass: DOT_STOK[i % DOT_STOK.length],
    };
  });

  const regionalDropdownOptions: CommodityOption[] = daftar.map((k, i) => {
    const basis =
      k.banding.find((b) => b.wilayah === data?.asal) ?? k.banding[0];
    return {
      value: k.nama,
      label: k.nama,
      priceText: basis ? ribu(basis.harga) : "–",
      dotClass: DOT_STOK[i % DOT_STOK.length],
    };
  });

  // 3-series grouped bars matching template (#3D8B40, #161917, #A2A8A1)
  const seriesBars = hasProdusen
    ? ([
        { key: "produsen", label: "Produsen", color: "#3D8B40" },
        {
          key: "grosir",
          label: d?.grosirAsumsi ? "Grosir (asumsi)" : "Grosir",
          color: "#161917",
        },
        { key: "eceran", label: "Eceran", color: "#A2A8A1" },
      ] as const)
    : ([
        { key: "eceran", label: "Eceran", color: "#3D8B40" },
        {
          key: "grosir",
          label: d?.grosirAsumsi ? "Grosir (asumsi)" : "Grosir",
          color: "#161917",
        },
        {
          key: "selisih",
          label: d?.grosirAsumsi ? "Selisih (asumsi)" : "Selisih",
          color: "#A2A8A1",
        },
      ] as const);

  const allYValues = seri.flatMap((t) =>
    seriesBars.map((s) => Number(t[s.key] ?? 0)),
  );
  const scaleY = allYValues.length
    ? hitungSkalaY(allYValues, !hasProdusen)
    : { yMin: 0, yMax: 30000, ticks: [30000, 20000, 10000, 0] };

  const yToSvg = (val: number) => {
    const ratio = (val - scaleY.yMin) / Math.max(1, scaleY.yMax - scaleY.yMin);
    return Math.max(
      CHART_TOP,
      Math.min(
        CHART_BASELINE - 8,
        CHART_BASELINE - ratio * (CHART_BASELINE - CHART_TOP),
      ),
    );
  };

  const count = Math.max(1, seri.length);
  const slotW = CHART_WIDTH / count;
  const barCount = seriesBars.length;
  const barW = count <= 3 ? 14 : count <= 6 ? 11 : 7;
  const barGap = count <= 3 ? 5 : count <= 6 ? 4 : 2;
  const groupW = barCount * barW + (barCount - 1) * barGap;
  const highlightW = Math.min(82, Math.max(groupW + 14, slotW - 10));
  const getCx = (i: number) => CHART_LEFT + slotW * (i + 0.5);
  const activeCx = getCx(idx);
  const activeColX = Math.max(
    CHART_LEFT,
    Math.min(CHART_RIGHT - highlightW, activeCx - highlightW / 2),
  );
  const tooltipLeftPct = Math.max(12, Math.min(88, (activeCx / 640) * 100));

  const heroValues = seri.map((t) => (hasProdusen ? t.produsen! : t.eceran));
  const avgHero = heroValues.length
    ? Math.round(heroValues.reduce((a, b) => a + b, 0) / heroValues.length)
    : 0;
  const minHero = heroValues.length ? Math.min(...heroValues) : 0;
  const selisihAktif = titikAktif
    ? Math.max(
        0,
        hasProdusen
          ? titikAktif.eceran - (titikAktif.produsen ?? 0)
          : titikAktif.selisih,
      )
    : 0;
  const marginPersen =
    titikAktif && titikAktif.grosir > 0
      ? Math.round((titikAktif.selisih / titikAktif.grosir) * 100)
      : 0;
  const asumsiPersen = data ? Math.round((1 - data.faktorGrosir) * 100) : Math.round((1 - DEFAULT_SETTINGS.wholesaleFactor) * 100);
  const activeMonths = seri.map((t) => t.bulan);
  const rangeLabel =
    seri.length > 0 ? `${bulan(seri[0].bulan)} – ${bulan(seri[lastIdx].bulan)}` : "";
  const latestDataIso =
    d?.kini?.date ??
    (seri.length > 0 ? `${seri[lastIdx].bulan}-15` : null);

  // Stok Panen
  const totalStok = stok.reduce((n, s) => n + s.kg, 0);
  const persenStok = (kg: number) =>
    totalStok ? Math.round((kg / totalStok) * 100) : 0;
  const stokTop = stok.slice(0, 5);
  const stokSisaKg = stok.slice(5).reduce((n, s) => n + s.kg, 0);
  const stokFilter = stok.filter((s) => {
    const q = cari.trim().toLowerCase();
    return (
      !q ||
      s.nama.toLowerCase().includes(q) ||
      s.ket.toLowerCase().includes(q)
    );
  });

  // Perbandingan Antarwilayah (independent commodity dReg!)
  const banding = dReg?.banding ?? [];
  const basisItem =
    banding.find((b) => b.wilayah === data?.asal) ?? banding[0] ?? null;
  const scaleX = hitungSkalaX(
    banding.length ? Math.max(...banding.map((b) => b.harga)) : 10000,
  );
  const xWidth = (val: number) =>
    Math.max(14, Math.min(HBAR_W, (val / scaleX.maxAxis) * HBAR_W));
  const basisRefX = basisItem ? HBAR_X0 + xWidth(basisItem.harga) : HBAR_X0;
  const hbarSvgHeight = Math.max(120, banding.length * 37 + 44);
  const tujuanOngkir = banding.find(
    (b) =>
      b.wilayah !== data?.asal && data?.ongkosWilayah[b.wilayah] !== undefined,
  );

  const tanggalTabel =
    semuaDaftar[0]?.kini?.date ?? semuaDaftar[0]?.tanggal ?? null;
  const sumberTabel = [
    ...new Set(
      semuaDaftar
        .slice(0, 5)
        .map((k) => sumberData(k.kini?.sumber ?? k.sumber))
        .filter((s) => s !== "–"),
    ),
  ].join(" + ");

  const hargaKiniFallback = d?.kini ?? null;
  const grosirKiniFallback = hargaKiniFallback
    ? Math.round(hargaKiniFallback.avgPrice * (data?.faktorGrosir ?? DEFAULT_SETTINGS.wholesaleFactor))
    : 0;
  const selisihKiniFallback = hargaKiniFallback
    ? Math.max(0, hargaKiniFallback.avgPrice - grosirKiniFallback)
    : 0;
  const marginKiniFallback =
    grosirKiniFallback > 0
      ? Math.round((selisihKiniFallback / grosirKiniFallback) * 100)
      : 0;
  const komoditasSet = new Set(daftar.map((k) => k.nama.toLowerCase()));
  const totalTugasItem = tugas.length;

  return (
    <>
      <MobileNavDrawer />

      {/* Mobile / Tablet Sticky Top Bar (< lg) — pure flexbox, zero display:contents/grid overlap */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <div className="shrink-0">
          <DatePickerDasbor
            compact
            todayIso={todayIso}
            selectedIso={selectedDate}
            latestDataIso={latestDataIso}
            activeMonths={activeMonths}
            rangeLabel={rangeLabel}
            open={openMenu === "date"}
            onOpenChange={setDateOpen}
            onSelectDate={handleSelectDate}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:px-6 lg:gap-5 lg:px-8 lg:py-6">
        {/* Mobile / Tablet Greeting & Primary CTA (< lg) */}
        <section className="flex items-center justify-between gap-2 lg:hidden">
          <div className="min-w-0">
            <h1 className="m-0 font-rubik text-[15.5px] leading-[1.2] font-bold tracking-[-0.02em] text-[#161917] min-[390px]:text-[17px] min-[430px]:text-[19px] sm:text-[22px]">
              Selamat {salam}
              {namaDepan ? `, ${namaDepan}` : ""}!
            </h1>
            <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#525652] sm:text-[13px]">
              Ringkasan usaha tani &amp; penjualan
            </p>
          </div>
          <Link
            href="/dasbor/ai-agent"
            className="group inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-2.5 pr-1 text-[10.5px] leading-4 font-semibold text-white shadow-[0_2px_6px_rgba(22,25,23,0.12)] transition-colors duration-200 hover:bg-[#3D8B40] min-[390px]:gap-1.5 min-[390px]:pl-3 sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs"
          >
            <span>Jalankan AI Agent</span>
            <span
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:translate-x-0.5 min-[390px]:h-6 min-[390px]:w-6"
              aria-hidden="true"
            >
              <svg
                className="h-3 w-3"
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
        </section>

        {/* Desktop Header (lg+) */}
        <header className="hidden flex-wrap items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4 lg:flex">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 font-rubik text-[26px] leading-[34px] font-bold tracking-normal text-[#161917]">
              Selamat {salam}
              {namaDepan ? `, ${namaDepan}` : ""}!
            </h1>
            <p className="m-0 text-[14px] leading-5 text-[#525652]">
              Ringkasan kondisi usaha tani, kesiapan panen, dan aktivitas
              penjualan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DatePickerDasbor
              idSuffix="-desktop"
              todayIso={todayIso}
              selectedIso={selectedDate}
              latestDataIso={latestDataIso}
              activeMonths={activeMonths}
              rangeLabel={rangeLabel}
              open={openMenu === "date"}
              onOpenChange={setDateOpen}
              onSelectDate={handleSelectDate}
            />
            <Link
              href="/dasbor/ai-agent"
              className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#161917] py-1.5 pl-5 pr-1.5 text-[14px] leading-5 font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors duration-200 hover:bg-[#3D8B40]"
            >
              <span>Jalankan AI Agent</span>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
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
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </span>
            </Link>
          </div>
        </header>

        <div className="@container flex min-w-0 flex-col gap-4 lg:gap-5">
          {topBanner}

          {kpiSlot}

      {/* Row 2: Unified Analytics & Operations Panel (container query: <640 Actions->Chart->Stock | 640-939 Chart full + Stock|Actions | 940+ 8/4 desktop) */}
      <section
        id="rencana-panen"
        className="grid grid-cols-1 items-stretch gap-4 @[640px]:grid-cols-2 @[940px]:grid-cols-12"
      >
        {/* Grafik Harga per Komoditas */}
        <article className="relative order-2 flex min-w-0 flex-col justify-start gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:gap-4 sm:p-5 @[640px]:order-1 @[640px]:col-span-2 @[940px]:col-span-8">
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {/* Header with Icon Badge + Commodity Count + Trend Pill */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
              <div className="contents sm:flex sm:min-w-0 sm:items-center sm:gap-3">
                <div className="col-span-2 flex min-w-0 items-center gap-2 sm:contents">
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15 sm:h-9 sm:w-9 sm:rounded-2xl"
                    aria-hidden="true"
                  >
                    <svg
                      className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 3v18h18" />
                      <path d="m19 9-5 5-4-4-3 3" />
                    </svg>
                  </span>
                  <div className="flex min-w-0 flex-wrap items-center gap-2 sm:hidden">
                    <h2 className="m-0 font-rubik text-[15px] leading-tight font-bold tracking-tight text-[#161917]">
                      Grafik Harga per Komoditas
                    </h2>
                  </div>
                </div>
                <div className="col-start-1 row-start-2 min-w-0 sm:col-auto sm:row-auto">
                  <div className="hidden flex-wrap items-center gap-2 sm:flex">
                    <h2 className="m-0 font-rubik text-[16px] leading-[23px] font-bold tracking-tight text-[#161917]">
                      Grafik Harga per Komoditas
                    </h2>
                    {daftar.length > 0 && (
                      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                        {daftar.length} Komoditas
                      </span>
                    )}
                  </div>
                  <p className="m-0 flex flex-wrap items-center gap-1 text-[10.5px] text-[#525652] sm:mt-0.5 sm:gap-1.5 sm:text-xs">
                    <svg
                      className="hidden h-3.5 w-3.5 shrink-0 text-[#626662] sm:inline"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {d && titikAktif ? (
                      <>
                        <span className="font-medium tabular-nums text-[#161917]">
                          {rangeLabel}
                        </span>
                        <span className="text-[#9A9E99]" aria-hidden="true">
                          ·
                        </span>
                        <span>{sumberData(d.sumber)}</span>
                        {d.wilayah === null && (
                          <>
                            <span
                              className="hidden text-[#9A9E99] sm:inline"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span className="hidden sm:inline">
                              Rata-rata semua pasar
                            </span>
                          </>
                        )}
                      </>
                    ) : d && hargaKiniFallback ? (
                      <>
                        <span className="font-medium tabular-nums text-[#161917]">
                          {tgl(hargaKiniFallback.date)}
                        </span>
                        <span className="text-[#9A9E99]" aria-hidden="true">
                          ·
                        </span>
                        <span>{sumberData(hargaKiniFallback.sumber)}</span>
                        {d.wilayah === null && (
                          <>
                            <span
                              className="hidden text-[#9A9E99] sm:inline"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span className="hidden sm:inline">
                              {kota(hargaKiniFallback.admin2)}
                            </span>
                          </>
                        )}
                      </>
                    ) : (
                      <span>Data harga komoditas bulanan</span>
                    )}
                  </p>
                </div>
              </div>

              {d && (
                <div className="col-start-2 row-start-2 justify-self-end sm:col-auto sm:row-auto">
                  <BadgeTren n={ubahPeriode} tag={pCfg.tag} />
                </div>
              )}
            </div>

            {/* Unified Control Toolbar */}
            {d && (
              <div className="flex min-w-0 items-center justify-between gap-1.5 rounded-full bg-[#F6F8F5]/85 p-1 ring-1 ring-inset ring-[#E5E8E3] sm:flex-wrap sm:gap-2 sm:rounded-2xl sm:px-2.5 sm:py-2">
                <CommodityDropdown
                  idPrefix="price-commodity"
                  ariaLabel="Pilih komoditas grafik harga"
                  popoverTitle="Pilih Komoditas"
                  badgeText={`${daftar.length} Komoditas`}
                  options={priceDropdownOptions}
                  value={d.nama}
                  open={openMenu === "price"}
                  onOpenChange={setPriceOpen}
                  onSelect={pilihKomoditas}
                  fullWidthMobile
                />

                <div
                  className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.03)] ring-1 ring-inset ring-[#E5E8E3]"
                  role="tablist"
                  aria-label="Periode tren harga"
                >
                  {PERIODE_OPSI.map((p) => (
                    <button
                      key={p.n}
                      type="button"
                      role="tab"
                      aria-label={p.label}
                      aria-selected={periode === p.n}
                      onClick={() => {
                        setPeriode(p.n);
                        setSelectedIdx(null);
                        setHoverIdx(null);
                      }}
                      className={`cursor-pointer rounded-full px-2 py-1 text-[10px] font-semibold transition-all duration-200 sm:px-3 sm:text-[11px] ${
                        periode === p.n
                          ? "bg-[#161917] text-white shadow-[0_1px_2px_rgba(22,25,23,0.12)]"
                          : "text-[#525652] hover:text-[#161917]"
                      }`}
                    >
                      <span className="sm:hidden">{p.tag}</span>
                      <span className="hidden sm:inline">{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Minimal 3-Tier Price Strip with Vertical Dividers */}
            {d && !titikAktif && hargaKiniFallback && (
              <div className="grid grid-cols-3 divide-x divide-[#E5E8E3] border-y border-[#E5E8E3] py-1.5 sm:py-2">
                <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                  <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40] sm:h-2 sm:w-2"
                      aria-hidden="true"
                    />
                    <span>Eceran</span>
                  </span>
                  <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                    {rp(hargaKiniFallback.avgPrice)}
                    <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                      /kg
                    </span>
                  </div>
                  <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                    {tgl(hargaKiniFallback.date)}
                  </span>
                </div>

                <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                  <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917] sm:h-2 sm:w-2"
                      aria-hidden="true"
                    />
                    <span>
                      Grosir
                      <span className="hidden sm:inline"> (Asumsi)</span>
                    </span>
                  </span>
                  <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                    {rp(grosirKiniFallback)}
                    <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                      /kg
                    </span>
                  </div>
                  <span className="mt-0.5 text-[8.5px] leading-tight text-[#525652] sm:text-[10px]">
                    Asumsi -{asumsiPersen}%
                  </span>
                </div>

                <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                  <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A2A8A1] sm:h-2 sm:w-2"
                      aria-hidden="true"
                    />
                    <span>Selisih</span>
                  </span>
                  <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#27642A] min-[390px]:text-[11px] sm:text-base">
                    +{rp(selisihKiniFallback)}
                    <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                      /kg
                    </span>
                  </div>
                  <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                    +{marginKiniFallback}%{" "}
                    <span className="hidden sm:inline">margin </span>(asumsi)
                  </span>
                </div>
              </div>
            )}

            {d && titikAktif && (
              <div className="grid grid-cols-3 divide-x divide-[#E5E8E3] border-y border-[#E5E8E3] py-1.5 sm:py-2">
                {hasProdusen ? (
                  <>
                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>Produsen</span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                        {rp(titikAktif.produsen!)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                        Avg {rp(avgHero)}
                        <span className="hidden sm:inline">
                          {" "}
                          · Min {rp(minHero)}
                        </span>
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>
                          Grosir
                          {d.grosirAsumsi && (
                            <span className="hidden sm:inline"> (Asumsi)</span>
                          )}
                        </span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                        {rp(titikAktif.grosir)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight text-[#525652] sm:text-[10px]">
                        {d.grosirAsumsi
                          ? `Asumsi -${asumsiPersen}%`
                          : "Referensi Pasar"}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A2A8A1] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>Eceran</span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#27642A] min-[390px]:text-[11px] sm:text-base">
                        {rp(titikAktif.eceran)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                        +{rp(selisihAktif)}/kg
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>Eceran</span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                        {rp(titikAktif.eceran)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                        Avg {rp(avgHero)}
                        <span className="hidden sm:inline">
                          {" "}
                          · Min {rp(minHero)}
                        </span>
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>
                          Grosir
                          {d.grosirAsumsi && (
                            <span className="hidden sm:inline"> (Asumsi)</span>
                          )}
                        </span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[11px] sm:text-base">
                        {rp(titikAktif.grosir)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight text-[#525652] sm:text-[10px]">
                        {d.grosirAsumsi
                          ? `Asumsi -${asumsiPersen}%`
                          : "Referensi Pasar"}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col items-center px-0.5 text-center sm:px-2">
                      <span className="inline-flex items-center justify-center gap-1 text-[9.5px] leading-tight font-medium text-[#525652] sm:gap-1.5 sm:text-[11px]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A2A8A1] sm:h-2 sm:w-2"
                          aria-hidden="true"
                        />
                        <span>Selisih</span>
                      </span>
                      <div className="mt-0.5 font-rubik text-[10.5px] leading-tight font-bold tabular-nums text-[#27642A] min-[390px]:text-[11px] sm:text-base">
                        +{rp(selisihAktif)}
                        <span className="text-[8px] font-normal text-[#525652] sm:text-[11px]">
                          /kg
                        </span>
                      </div>
                      <span className="mt-0.5 text-[8.5px] leading-tight tabular-nums text-[#525652] sm:text-[10px]">
                        +{marginPersen}%
                        {d.grosirAsumsi ? (
                          <>
                            {" "}
                            <span className="hidden sm:inline">margin </span>
                            (asumsi)
                          </>
                        ) : (
                          " margin"
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 3-Series Grouped Rounded Column SVG Chart + Glassmorphic Hover Tooltip */}
          {d && titikAktif ? (
            <div className="relative w-full">
              <div
                id="price-hover-tooltip"
                style={
                  { "--tt-x": `${tooltipLeftPct}%` } as React.CSSProperties
                }
                className={`pointer-events-none absolute left-[clamp(80px,var(--tt-x),calc(100%-80px))] top-1 z-20 min-w-[152px] -translate-x-1/2 rounded-2xl bg-[#161917]/95 px-2.5 py-2 text-white shadow-[0_12px_28px_rgba(22,25,23,0.24)] ring-1 ring-white/10 backdrop-blur-sm transition-all duration-200 ease-out sm:left-[clamp(96px,var(--tt-x),calc(100%-96px))] sm:min-w-[178px] sm:px-3 sm:py-2.5 ${
                  isHovering
                    ? "scale-100 opacity-100"
                    : "scale-95 opacity-0"
                }`}
                aria-hidden="true"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                  <span className="text-[11px] font-semibold text-white">
                    {bulan(titikAktif.bulan)}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4CA64F]" />
                </div>
                <div className="flex flex-col gap-1 text-[11px]">
                  {hasProdusen ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]" />
                          Produsen
                        </span>
                        <span className="font-semibold tabular-nums text-white">
                          {rp(titikAktif.produsen!)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                          {d.grosirAsumsi ? "Grosir (asumsi)" : "Grosir"}
                        </span>
                        <span className="font-semibold tabular-nums text-white">
                          {rp(titikAktif.grosir)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-white/10 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9A9E99]" />
                          Eceran
                        </span>
                        <span className="font-bold tabular-nums text-[#9BE08A]">
                          {rp(titikAktif.eceran)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]" />
                          Eceran
                        </span>
                        <span className="font-semibold tabular-nums text-white">
                          {rp(titikAktif.eceran)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                          {d.grosirAsumsi ? "Grosir (asumsi)" : "Grosir"}
                        </span>
                        <span className="font-semibold tabular-nums text-white">
                          {rp(titikAktif.grosir)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-white/10 pt-1">
                        <span className="inline-flex items-center gap-1.5 text-white/75">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#9A9E99]" />
                          Selisih
                        </span>
                        <span className="font-bold tabular-nums text-[#9BE08A]">
                          +{rp(titikAktif.selisih)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <svg
                id="commodity-price-svg"
                viewBox="0 0 640 272"
                className="block h-auto w-full select-none"
                role="img"
                aria-label={`Grafik batang berkelompok harga ${d.nama} ${seri.length} bulan terakhir`}
                onMouseLeave={() => setHoverIdx(null)}
              >
                <defs>
                  <linearGradient
                    id="activeColGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#EBF5E9" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#EBF5E9" stopOpacity="0.25" />
                  </linearGradient>
                </defs>

                {/* Horizontal Dashed Gridlines & Solid Baseline */}
                <g stroke="#E5E8E3" strokeWidth="1" strokeDasharray="4 4">
                  <line x1={CHART_LEFT} y1={34} x2={CHART_RIGHT} y2={34} />
                  <line x1={CHART_LEFT} y1={99} x2={CHART_RIGHT} y2={99} />
                  <line x1={CHART_LEFT} y1={163} x2={CHART_RIGHT} y2={163} />
                </g>
                <line
                  x1={CHART_LEFT}
                  y1={CHART_BASELINE}
                  x2={CHART_RIGHT}
                  y2={CHART_BASELINE}
                  stroke="#E5E8E3"
                  strokeWidth="1"
                />

                {/* Gradient Active Month Highlight Column & Crosshair */}
                <rect
                  id="price-active-col"
                  x={activeColX}
                  y={26}
                  width={highlightW}
                  height={CHART_BASELINE - 26}
                  rx="12"
                  fill="url(#activeColGrad)"
                  stroke="#3D8B40"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                />
                <line
                  id="price-crosshair"
                  x1={activeCx}
                  y1={20}
                  x2={activeCx}
                  y2={CHART_BASELINE}
                  stroke="#3D8B40"
                  strokeOpacity={isHovering ? 0.55 : 0.28}
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Y-Axis Labels */}
                <g
                  id="price-y-labels"
                  fill="#626662"
                  fontWeight="500"
                  fontFamily="var(--font-rubik)"
                  textAnchor="end"
                  className="text-[13px] sm:text-[10.5px]"
                >
                  <text x="50" y="38">{formatAxisRp(scaleY.ticks[0])}</text>
                  <text x="50" y="103">{formatAxisRp(scaleY.ticks[1])}</text>
                  <text x="50" y="167">{formatAxisRp(scaleY.ticks[2])}</text>
                  <text x="50" y="228">{formatAxisRp(scaleY.ticks[3])}</text>
                </g>

                {/* Grouped Rounded Columns with Hover Lift & Dimming */}
                <g id="price-bar-groups">
                  {seri.map((t, i) => {
                    const cx = getCx(i);
                    const xStart = cx - groupW / 2;
                    const isAct = i === idx;
                    const groupClass = isHovering
                      ? isAct
                        ? "is-hovered"
                        : "is-dimmed"
                      : "";
                    return (
                      <g
                        key={t.bulan}
                        className={groupClass}
                        opacity={isHovering ? (isAct ? 1 : 0.42) : isAct ? 1 : 0.82}
                      >
                        {seriesBars.map((s, bi) => {
                          const val = Number(t[s.key] ?? 0);
                          const y = yToSvg(val);
                          const h = Math.max(8, CHART_BASELINE - y);
                          return (
                            <rect
                              key={s.key}
                              className="dasbor-bar-rect"
                              x={xStart + bi * (barW + barGap)}
                              y={y}
                              width={barW}
                              height={h}
                              rx="4"
                              fill={s.color}
                            />
                          );
                        })}
                      </g>
                    );
                  })}
                </g>

                {/* Baseline Active Dot */}
                <circle
                  id="price-active-dot"
                  cx={activeCx}
                  cy={CHART_BASELINE}
                  r="3.5"
                  fill="#3D8B40"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                {/* Interactive Hover / Click / Keyboard Hit Zones */}
                <g id="price-day-zones" className="cursor-pointer" fill="transparent">
                  {seri.map((t, i) => {
                    const ringkas = hasProdusen
                      ? `${bulan(t.bulan)}: Produsen ${rp(t.produsen!)}, Grosir ${rp(t.grosir)}, Eceran ${rp(t.eceran)}`
                      : `${bulan(t.bulan)}: Eceran ${rp(t.eceran)}, ${d.grosirAsumsi ? "Grosir (asumsi)" : "Grosir"} ${rp(t.grosir)}, Selisih ${rp(t.selisih)}`;
                    return (
                      <rect
                        key={t.bulan}
                        x={CHART_LEFT + slotW * i}
                        y={18}
                        width={slotW}
                        height={CHART_BASELINE - 14}
                        role="button"
                        tabIndex={0}
                        aria-label={ringkas}
                        onMouseEnter={() => setHoverIdx(i)}
                        onClick={() => {
                          setSelectedIdx(i);
                          setHoverIdx(i);
                        }}
                        onFocus={() => setHoverIdx(i)}
                        onBlur={() => setHoverIdx(null)}
                        onKeyDown={(e) => {
                          if (e.key === "ArrowLeft") {
                            e.preventDefault();
                            const next = Math.max(0, i - 1);
                            setSelectedIdx(next);
                            setHoverIdx(next);
                          } else if (e.key === "ArrowRight") {
                            e.preventDefault();
                            const next = Math.min(lastIdx, i + 1);
                            setSelectedIdx(next);
                            setHoverIdx(next);
                          }
                        }}
                      />
                    );
                  })}
                </g>

                {/* X-Axis Labels */}
                <g
                  id="price-x-labels"
                  fontFamily="var(--font-rubik)"
                  textAnchor="middle"
                  className={
                    count >= 12
                      ? "text-[11px] sm:text-[10px]"
                      : "text-[13px] sm:text-[11px]"
                  }
                >
                  {seri.map((t, i) => {
                    const isAct = i === idx;
                    return (
                      <text
                        key={t.bulan}
                        x={getCx(i)}
                        y={254}
                        fill={isAct ? "#161917" : "#626662"}
                        fontWeight={isAct ? "700" : "500"}
                      >
                        {count >= 12 ? bulanPendek(t.bulan) : bulan(t.bulan)}
                      </text>
                    );
                  })}
                </g>
              </svg>
            </div>
          ) : d ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/60 px-4 py-12 text-center">
              <p className="m-0 text-sm font-medium text-[#161917]">
                {hargaKiniFallback
                  ? `Riwayat harga bulanan belum tersedia untuk ${d.nama}.`
                  : `Belum ada data harga untuk ${d.nama}.`}
              </p>
              <p className="m-0 text-xs text-[#525652]">
                {hargaKiniFallback
                  ? "Harga terbaru ditampilkan di atas dan perbandingan wilayah tetap tersedia di bawah."
                  : "Pilih komoditas lain dari dropdown atau kelola daftar di Profil Petani."}
              </p>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/60 px-4 py-12 text-center">
              <p className="m-0 text-sm font-medium text-[#161917]">
                Belum ada komoditas terdaftar di Profil Petani.
              </p>
              <p className="m-0 text-xs text-[#525652]">
                Tambahkan komoditas pertanian di Profil Petani untuk mulai
                memantau harga pasar.
              </p>
              <Link
                href="/profil"
                className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#161917] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#3D8B40]"
              >
                Buka Profil Petani
              </Link>
            </div>
          )}
        </article>

        {/* Right rail on @[940px]+ (Stock above Actions); flat grid order on narrower containers */}
        <div className="contents @[940px]:order-2 @[940px]:col-span-4 @[940px]:flex @[940px]:flex-col @[940px]:gap-3">
          {/* Card 1: Stok Panen per Komoditas */}
          <aside className="order-3 flex min-w-0 flex-col justify-between gap-2.5 rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4 @[640px]:order-2 @[640px]:col-span-1 @[940px]:order-none @[940px]:gap-2">
            <div className="flex min-h-0 flex-col gap-2">
              <div className="flex flex-col gap-1.5 @[940px]:flex-row @[940px]:items-center @[940px]:justify-between @[940px]:gap-2">
                <div className="flex items-center justify-between gap-2 @[940px]:block @[940px]:min-w-0">
                  <h2 className="m-0 truncate font-rubik text-sm font-bold leading-snug tracking-normal text-[#161917]">
                    Stok Panen per Komoditas
                  </h2>
                  <Link
                    href="/dasbor/data-panen"
                    className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-2.5 pr-1 text-[11px] font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors duration-200 hover:bg-[#3D8B40] @[940px]:hidden"
                  >
                    <span>Kelola Stok</span>
                    <span
                      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </Link>
                  <p className="m-0 mt-0.5 hidden text-[11px] text-[#525652] @[940px]:block">
                    {stok.length} komoditas aktif
                    {jumlahLokasi > 0 ? ` · ${jumlahLokasi} lokasi` : ""}
                  </p>
                </div>
                <p className="m-0 truncate text-[11px] text-[#525652] @[940px]:hidden">
                  <strong className="font-semibold tabular-nums text-[#161917]">
                    {totalStok.toLocaleString("id-ID")} kg
                  </strong>{" "}
                  · {stok.length} komoditas aktif
                  {jumlahLokasi > 0 ? ` · ${jumlahLokasi} lokasi` : ""}
                </p>
                <span className="hidden shrink-0 items-center whitespace-nowrap rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#161917] ring-1 ring-inset ring-[#E5E8E3] @[940px]:inline-flex">
                  {totalStok.toLocaleString("id-ID")} kg
                </span>
              </div>

              {/* 6-Segment Proportional Distribution Bar */}
              <div
                className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-[#F6F8F5] sm:h-2"
                role="img"
                aria-label={
                  stok.length
                    ? `Proporsi stok ${stok.length} komoditas`
                    : "Belum ada stok panen"
                }
              >
                {stokTop.map((s, i) => (
                  <div
                    key={s.nama}
                    title={`${s.nama}: ${persenStok(s.kg)}%`}
                    className={`h-full transition-all duration-300 ${SEGMEN_BAR[i]} ${i === 0 ? "rounded-l-full" : ""} ${i === stokTop.length - 1 && stokSisaKg <= 0 ? "rounded-r-full" : ""}`}
                    style={{
                      width: `${totalStok ? (s.kg / totalStok) * 100 : 0}%`,
                      minWidth: s.kg > 0 ? "4px" : undefined,
                    }}
                  />
                ))}
                {stokSisaKg > 0 && (
                  <div
                    title={`Lainnya: ${persenStok(stokSisaKg)}%`}
                    className="h-full rounded-r-full bg-[#A2A8A1]/55 transition-all duration-300"
                    style={{
                      width: `${totalStok ? (stokSisaKg / totalStok) * 100 : 0}%`,
                      minWidth: "4px",
                    }}
                  />
                )}
              </div>

              {/* Compact Search Input (hidden on mobile to match template) */}
              <div className="relative hidden sm:block">
                <label htmlFor="stock-commodity-search" className="sr-only">
                  Cari komoditas stok
                </label>
                <svg
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#525652]"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="9" r="6" />
                  <path d="M13.5 13.5L17 17" strokeLinecap="round" />
                </svg>
                <input
                  id="stock-commodity-search"
                  type="search"
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari komoditas stok..."
                  className="w-full rounded-full border border-[#E5E8E3] bg-[#F6F8F5] py-1.5 pl-8 pr-3 text-xs text-[#161917] placeholder:text-[#626662] transition-all duration-200 focus:border-[#3D8B40]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/20"
                />
              </div>

              {/* Compact Scrollable Stock List */}
              <ul
                id="stock-commodity-list"
                className="stock-scroll m-0 flex max-h-[204px] list-none flex-col gap-1.5 overflow-y-auto px-0 py-0.5 pr-1 text-xs @[940px]:max-h-[156px] @[940px]:pr-1.5"
              >
                {stokFilter.length > 0 ? (
                  stokFilter.map((s) => {
                    const origIdx = stok.indexOf(s);
                    const adaHarga = komoditasSet.has(s.nama.toLowerCase());
                    const isSel =
                      d && s.nama.toLowerCase() === d.nama.toLowerCase();
                    const dot = DOT_STOK[origIdx] ?? "bg-[#A2A8A1]";
                    return (
                      <li key={s.nama}>
                        <button
                          type="button"
                          onClick={() => {
                            if (adaHarga) pilihKomoditas(s.nama);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors duration-[180ms] @[940px]:px-2.5 @[940px]:py-1.5 ${
                            adaHarga ? "cursor-pointer" : "cursor-default"
                          } ${
                            isSel
                              ? "border-[#3D8B40]/45 bg-[#EBF5E9]/70"
                              : "border-[#E5E8E3] bg-[#F6F8F5]/60 hover:bg-[#F6F8F5]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5 @[940px]:gap-2">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${dot}`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="truncate font-semibold leading-snug text-[#161917] @[940px]:leading-tight">
                                {s.nama}
                              </div>
                              <div className="truncate text-[11px] leading-snug text-[#525652] @[940px]:text-[10px]">
                                {s.ket}
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 text-right tabular-nums">
                            <span className="font-rubik font-bold text-[#161917]">
                              {s.kg.toLocaleString("id-ID")} kg
                            </span>
                            <span className="ml-1 text-[11px] text-[#525652] @[940px]:text-[10px]">
                              {persenStok(s.kg)}%
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })
                ) : (
                  <li className="py-5 text-center text-[11px] text-[#525652]">
                    {stok.length === 0
                      ? "Belum ada stok panen aktif."
                      : "Komoditas tidak ditemukan"}
                  </li>
                )}
              </ul>
            </div>

            <Link
              href="/dasbor/data-panen"
              className="group hidden w-full items-center justify-between gap-2 rounded-full bg-[#161917] py-1.5 pl-3 pr-1.5 text-xs font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors duration-200 hover:bg-[#3D8B40] @[940px]:inline-flex"
            >
              <span>Kelola Stok Panen</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                <svg
                  width="11"
                  height="11"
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
          </aside>

          {/* Card 2: Compact Perlu Ditindaklanjuti (above chart on <640 container, beside stock on 640-939, below stock on 940+) */}
          <aside
            id="tindak-lanjut"
            aria-label="Perlu Ditindaklanjuti"
            className="order-1 flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#E5E8E3] bg-white p-2.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4 @[640px]:order-3 @[640px]:col-span-1 @[640px]:rounded-[20px] @[940px]:order-none @[940px]:flex-1"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 @[940px]:block">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#3D8B40] @[940px]:hidden"
                  aria-hidden="true"
                />
                <h2 className="m-0 truncate font-rubik text-xs font-bold tracking-normal text-[#161917] sm:text-sm">
                  Perlu Ditindaklanjuti
                </h2>
                <p className="m-0 mt-0.5 hidden text-[11px] text-[#525652] @[940px]:block">
                  Prioritas pengiriman &amp; kontak mitra
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[#EBF5E9] px-2 py-0.5 text-[9.5px] font-bold tabular-nums text-[#27642A] sm:text-[11px] @[940px]:bg-[#F6F8F5] @[940px]:px-2.5 @[940px]:text-[#161917] @[940px]:ring-1 @[940px]:ring-inset @[940px]:ring-[#E5E8E3]">
                {totalTugasItem} Aksi
              </span>
            </div>

            {tugas.length > 0 ? (
              <div className="stock-scroll grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2.5 @[640px]:flex @[640px]:flex-col @[640px]:gap-1.5 @[940px]:max-h-[164px] @[940px]:overflow-y-auto @[940px]:pr-0.5">
                {tugas.map((item, i) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`group flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E5E8E3] bg-[#F6F8F5]/60 px-2.5 py-2 transition-all duration-200 hover:border-[#3D8B40]/40 hover:bg-[#EBF5E9]/60 @[940px]:justify-between ${
                      tugas.length % 2 === 1 && i === tugas.length - 1
                        ? "sm:col-span-2 @[640px]:col-span-1"
                        : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                          i % 2 === 0
                            ? "bg-[#EBF5E9] text-[#3D8B40]"
                            : "bg-[#161917] text-white group-hover:bg-[#3D8B40]"
                        }`}
                        aria-hidden="true"
                      >
                        <IkonTugas jenis={item.key} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 @[940px]:block">
                          <span className="text-xs leading-tight font-semibold text-[#161917]">
                            {item.judul}
                          </span>
                          <svg
                            className="h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3D8B40] @[940px]:hidden"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                        <div className="mt-0.5 text-[10.5px] leading-snug text-[#525652] sm:text-[10px]">
                          {item.ket}
                        </div>
                      </div>
                    </div>
                    <span
                      className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#3D8B40] @[940px]:inline-flex"
                      aria-hidden="true"
                    >
                      <svg
                        width="11"
                        height="11"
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
                ))}
              </div>
            ) : (
              <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/60 px-3 py-3">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#3D8B40]"
                  aria-hidden="true"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight text-[#161917]">
                    Semua sudah beres
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#525652]">
                    Tidak ada tindakan yang menunggu.
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Row 2.5: Perbandingan Antarwilayah (5 cols) + Ringkasan Analisis Pasar (7 cols) */}
      {semuaDaftar.length > 0 && (
        <section
          aria-label="Perbandingan Wilayah dan Ringkasan Analisis Pasar"
          className="grid grid-cols-1 items-stretch gap-4 @[940px]:grid-cols-12"
        >
          {/* Left 5 cols: Regional Price Comparison with Independent Filter Toolbar */}
          <article className="flex min-w-0 flex-col justify-between gap-2.5 rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:gap-3 sm:p-5 @[940px]:col-span-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2 sm:gap-3">
                <div className="min-w-0">
                  <h2 className="m-0 font-rubik text-sm font-bold leading-snug tracking-normal text-[#161917] sm:text-[16px] sm:leading-[23px]">
                    Perbandingan Antarwilayah
                  </h2>
                  <p className="m-0 mt-0.5 text-[11px] text-[#525652] sm:mt-1 sm:text-xs">
                    Harga wilayah Anda vs wilayah lain (Rp/kg)
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] sm:bg-white sm:px-2.5 sm:text-[11px]">
                  {banding.length} Wilayah
                </span>
              </div>

              {/* Independent Commodity Filter Toolbar */}
              {dReg && (
                <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl bg-[#F6F8F5]/85 p-1.5 ring-1 ring-inset ring-[#E5E8E3] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2 sm:px-2.5 sm:py-1.5">
                  <CommodityDropdown
                    idPrefix="regional-commodity"
                    ariaLabel="Filter komoditas perbandingan antarwilayah"
                    popoverTitle="Filter Komoditas"
                    badgeText={`Basis ${kota(data!.asal)}`}
                    options={regionalDropdownOptions}
                    value={dReg.nama}
                    open={openMenu === "regional"}
                    onOpenChange={setRegionalOpen}
                    onSelect={(val) => setRegionalNama(val)}
                    fullWidthMobile
                    fullWidthPopoverMobile
                  />
                  <div className="flex items-center justify-between gap-2 px-1 text-[10.5px] sm:contents">
                    <div className="flex items-center gap-2.5 sm:hidden">
                      <span className="inline-flex items-center gap-1 font-medium text-[#161917]">
                        <span
                          className="h-2 w-2 rounded-full bg-[#3D8B40]"
                          aria-hidden="true"
                        />
                        <span>Wilayah Anda</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#161917]">
                        <span
                          className="h-2 w-2 rounded-full bg-[#161917]"
                          aria-hidden="true"
                        />
                        <span>Wilayah Lain</span>
                      </span>
                    </div>
                    {basisItem && (
                      <span className="shrink-0 font-semibold tabular-nums text-[#27642A] sm:px-1.5 sm:text-[11px]">
                        Basis: {kota(basisItem.wilayah)} {ribu(basisItem.harga)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {dReg && banding.length > 0 && basisItem ? (
              <>
                {/* Legend (tablet/desktop; inline in toolbar on mobile) */}
                <div className="hidden flex-wrap items-center gap-3 text-[11px] sm:flex">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#161917]">
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#3D8B40]"
                      aria-hidden="true"
                    />
                    <span>Wilayah Anda</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#161917]">
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#161917]"
                      aria-hidden="true"
                    />
                    <span>Wilayah Lain</span>
                  </span>
                </div>

                {/* Horizontal Capsule Bar Chart SVG */}
                <div className="w-full overflow-hidden">
                  <svg
                    id="regional-comparison-svg"
                    viewBox={`0 0 420 ${hbarSvgHeight}`}
                    className="block h-auto w-full"
                    role="img"
                    aria-label={`Bagan perbandingan harga eceran ${dReg.nama} antarwilayah`}
                  >
                    <line
                      x1={HBAR_X0}
                      y1={10}
                      x2={HBAR_X0}
                      y2={hbarSvgHeight - 32}
                      stroke="#E5E8E3"
                      strokeWidth="1"
                    />
                    {[0.25, 0.5, 0.75].map((f) => (
                      <line
                        key={f}
                        x1={HBAR_X0 + HBAR_W * f}
                        y1={10}
                        x2={HBAR_X0 + HBAR_W * f}
                        y2={hbarSvgHeight - 32}
                        stroke="#E5E8E3"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                    ))}
                    <line
                      x1={HBAR_X0 + HBAR_W}
                      y1={10}
                      x2={HBAR_X0 + HBAR_W}
                      y2={hbarSvgHeight - 32}
                      stroke="#E5E8E3"
                      strokeWidth="1"
                    />

                    {/* Baseline Reference */}
                    <line
                      className="dasbor-ref-line"
                      x1={basisRefX}
                      y1={10}
                      x2={basisRefX}
                      y2={hbarSvgHeight - 32}
                      stroke="#3D8B40"
                      strokeWidth="1"
                      strokeOpacity="0.55"
                      strokeDasharray="3 3"
                    />

                    {/* X-Axis Labels */}
                    {scaleX.ticks.map((tick, ti) => (
                      <text
                        key={ti}
                        x={HBAR_X0 + HBAR_W * (ti / 4)}
                        y={hbarSvgHeight - 14}
                        textAnchor="middle"
                        fill="#626662"
                        fontFamily="var(--font-rubik)"
                        className="text-[11px] sm:text-[10px]"
                      >
                        {formatAxisK(tick)}
                      </text>
                    ))}

                    {banding.map((b, i) => {
                      const y = 20 + i * 37;
                      const w = xWidth(b.harga);
                      const isBasis = b.wilayah === basisItem.wilayah;
                      const isAsal = b.wilayah === data!.asal;
                      const diffPct = basisItem.harga
                        ? Math.round(
                            ((b.harga - basisItem.harga) / basisItem.harga) * 100,
                          )
                        : 0;
                      const labelKota = kota(b.wilayah);
                      const labelRingkas =
                        labelKota.length > 11
                          ? `${labelKota.slice(0, 10)}…`
                          : labelKota;
                      return (
                        <g key={b.wilayah}>
                          <title>{`${labelKota}: ${rp(b.harga)}/kg`}</title>
                          <text
                            x={0}
                            y={y + 8}
                            fill="#161917"
                            fontWeight="600"
                            fontFamily="var(--font-rubik)"
                            className="text-[12.5px] sm:text-[11.5px]"
                          >
                            {labelRingkas}
                          </text>
                          <text
                            x={0}
                            y={y + 20}
                            fill={isAsal ? "#27642A" : "#626662"}
                            fontWeight={isAsal ? "600" : "500"}
                            fontFamily="var(--font-rubik)"
                            className="text-[10px] sm:text-[9px]"
                          >
                            {isAsal ? "Wilayah Anda" : "Wilayah Lain"}
                          </text>
                          <rect
                            x={HBAR_X0}
                            y={y}
                            width={HBAR_W}
                            height={14}
                            rx={7}
                            fill="#F6F8F5"
                          />
                          <rect
                            className="dasbor-hbar-rect"
                            x={HBAR_X0}
                            y={y}
                            width={w}
                            height={14}
                            rx={7}
                            fill={isAsal ? "#3D8B40" : "#161917"}
                          />
                          <circle
                            className="dasbor-hbar-dot"
                            cx={HBAR_X0 + w - 5}
                            cy={y + 7}
                            r={3.5}
                            fill="#FFFFFF"
                            fillOpacity="0.95"
                          />
                          <text
                            x={346}
                            y={y + 11}
                            fill={isAsal ? "#27642A" : "#161917"}
                            fontWeight="700"
                            fontFamily="var(--font-rubik)"
                            className="text-[11.5px] sm:text-[11px]"
                          >
                            {ribu(b.harga)}
                          </text>
                          <text
                            x={387}
                            y={y + 11}
                            fill={
                              isBasis
                                ? "#27642A"
                                : diffPct < 0
                                  ? "#B3261E"
                                  : "#626662"
                            }
                            fontWeight={isBasis ? "600" : "500"}
                            fontFamily="var(--font-rubik)"
                            className="text-[10.5px] sm:text-[9.5px]"
                          >
                            {isBasis
                              ? "Basis"
                              : `${diffPct > 0 ? "+" : ""}${diffPct}%`}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </>
            ) : (
              <p className="m-0 rounded-2xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/60 px-4 py-10 text-center text-xs text-[#525652]">
                Belum ada data perbandingan antarwilayah untuk komoditas ini.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E8E3] pt-2.5 text-[10.5px] text-[#525652] sm:pt-3 sm:text-[11px]">
              <span>
                {tujuanOngkir ? (
                  <>
                    <span className="sm:hidden">Ongkir </span>
                    <span className="hidden sm:inline">Estimasi ongkir </span>
                    {kota(data!.asal)} → {kota(tujuanOngkir.wilayah)}:{" "}
                    <strong className="text-[#161917]">
                      {rp(data!.ongkosWilayah[tujuanOngkir.wilayah])}/kg
                    </strong>{" "}
                    (asumsi)
                  </>
                ) : (
                  <>
                    Wilayah asal:{" "}
                    <strong className="text-[#161917]">
                      {kota(data!.asal)}
                    </strong>
                  </>
                )}
              </span>
              <span className="shrink-0 font-semibold text-[#27642A]">
                {dReg
                  ? `${dReg.sumberBanding.map(sumberData).join(" + ") || "–"} · ${tgl(dReg.tanggalBanding)}`
                  : "–"}
              </span>
            </div>
          </article>

          {/* Right 7 cols: Ringkasan Analisis Pasar */}
          <article
            id="harga-pasar"
            className="relative flex min-w-0 flex-col justify-between gap-2.5 overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:gap-3 sm:p-5 @[940px]:col-span-7"
          >
            <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="m-0 font-rubik text-sm font-bold leading-snug tracking-normal text-[#161917] sm:text-[16px] sm:leading-[23px]">
                      Ringkasan Analisis Pasar
                    </h2>
                    <span className="hidden items-center whitespace-nowrap rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-[10px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3] sm:inline-flex">
                      {kota(data!.asal)}
                    </span>
                  </div>
                  <p className="m-0 mt-0.5 text-[11px] text-[#525652] sm:mt-1 sm:text-xs">
                    <span className="sm:hidden">
                      <span className="font-semibold text-[#161917]">
                        {kota(data!.asal)}
                      </span>{" "}
                      · Eceran, grosir, &amp; distribusi/kg
                    </span>
                    <span className="hidden sm:inline">
                      Harga komoditas eceran, estimasi grosir, dan biaya
                      distribusi per kg
                    </span>
                  </p>
                </div>
                <Link
                  href="/dasbor/analisis-pasar"
                  className="group inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-2.5 pr-1 text-[11px] font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors duration-200 hover:bg-[#3D8B40] sm:gap-2 sm:pl-3 sm:text-xs"
                >
                  <span>
                    Analisis
                    <span className="hidden sm:inline"> Pasar</span>
                  </span>
                  <span
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:translate-x-0.5 sm:h-6 sm:w-6"
                    aria-hidden="true"
                  >
                    <svg
                      className="h-2.5 w-2.5 sm:h-[11px] sm:w-[11px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </Link>
              </div>

              {/* Mobile Compact Card List (< md) */}
              <div className="flex flex-col gap-1.5 md:hidden">
                {semuaDaftar.slice(0, 5).map((k, i) => {
                  const t = k.seri[k.seri.length - 1];
                  const bisaPilih = komoditasSet.has(k.nama.toLowerCase());
                  const aktifRow = !!d && k.nama === d.nama;
                  const turun = (k.ubahPct ?? 0) < 0;
                  const ongkosAsal = data!.ongkosWilayah[data!.asal] ?? 0;
                  return (
                    <div
                      key={k.nama}
                      role={bisaPilih ? "button" : undefined}
                      tabIndex={bisaPilih ? 0 : undefined}
                      onClick={() => {
                        if (bisaPilih) pilihKomoditas(k.nama);
                      }}
                      onKeyDown={(e) => {
                        if (bisaPilih && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          pilihKomoditas(k.nama);
                        }
                      }}
                      className={`flex flex-col gap-1.5 rounded-2xl border px-3 py-2.5 transition-colors duration-[180ms] ${
                        bisaPilih ? "cursor-pointer" : "cursor-default"
                      } ${
                        aktifRow
                          ? "border-[#3D8B40]/45 bg-[#EBF5E9]/50"
                          : "border-[#E5E8E3] bg-[#F6F8F5]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${DOT_TABEL[i % DOT_TABEL.length]}`}
                            aria-hidden="true"
                          />
                          <span className="truncate text-xs font-semibold text-[#161917]">
                            {k.nama}
                          </span>
                        </div>
                        {k.ubahPct === null ? (
                          <span className="shrink-0 text-[10px] font-semibold text-[#525652]">
                            –
                          </span>
                        ) : (
                          <span
                            className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ring-1 ring-inset ${
                              turun
                                ? "bg-rose-500/10 text-[#B3261E] ring-rose-600/20"
                                : "bg-[#3D8B40]/10 text-[#27642A] ring-[#3D8B40]/20"
                            }`}
                          >
                            {formatPersen(k.ubahPct)}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2 border-t border-[#E5E8E3]/70 pt-1.5 text-[11px] tabular-nums">
                        <div className="min-w-0">
                          <div className="text-[10px] text-[#525652]">Eceran</div>
                          <div className="truncate font-bold text-[#161917]">
                            {rp(k.kini?.avgPrice ?? t.eceran)}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[10px] text-[#525652]">
                            Grosir
                            {k.grosirAsumsi ? ` (-${asumsiPersen}%)` : ""}
                          </div>
                          <div className="truncate font-semibold text-[#161917]">
                            {rp(t.grosir)}
                          </div>
                        </div>
                        <div className="min-w-0 text-right">
                          <div className="text-[10px] text-[#525652]">
                            Distribusi
                          </div>
                          <div className="truncate font-medium text-[#525652]">
                            {rp(ongkosAsal)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop Table (md+) */}
              <div className="hidden overflow-x-auto rounded-2xl border border-[#E5E8E3] bg-white md:block">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E5E8E3] bg-[#F6F8F5] text-[10px] leading-tight font-semibold uppercase tracking-wide text-[#525652]">
                      <th className="py-2.5 pl-3 pr-2 font-semibold">
                        Komoditas
                      </th>
                      <th className="px-1.5 py-2.5 text-center font-semibold">
                        Harga
                        <br />
                        Eceran
                      </th>
                      <th className="px-1.5 py-2.5 text-center font-semibold">
                        Grosir
                      </th>
                      <th className="px-1.5 py-2.5 text-center font-semibold">
                        Sumber &amp;
                        <br />
                        Pembaruan
                      </th>
                      <th className="px-1.5 py-2.5 text-center font-semibold">
                        Biaya
                        <br />
                        Distribusi
                      </th>
                      <th className="py-2.5 pl-1.5 pr-3 text-center font-semibold">
                        Tren
                        <br />
                        Bulanan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8E3] text-[11px]">
                    {semuaDaftar.slice(0, 5).map((k, i) => {
                      const t = k.seri[k.seri.length - 1];
                      const bisaPilih = komoditasSet.has(k.nama.toLowerCase());
                      const aktifRow = !!d && k.nama === d.nama;
                      const turun = (k.ubahPct ?? 0) < 0;
                      const ongkosAsal = data!.ongkosWilayah[data!.asal] ?? 0;
                      return (
                        <tr
                          key={k.nama}
                          tabIndex={bisaPilih ? 0 : undefined}
                          onClick={() => {
                            if (bisaPilih) pilihKomoditas(k.nama);
                          }}
                          onKeyDown={(e) => {
                            if (bisaPilih && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              pilihKomoditas(k.nama);
                            }
                          }}
                          className={`transition-colors duration-[180ms] ${
                            bisaPilih ? "cursor-pointer" : "cursor-default"
                          } ${
                            aktifRow
                              ? "bg-[#EBF5E9]/45 hover:bg-[#EBF5E9]/70"
                              : "hover:bg-[#EBF5E9]/55"
                          }`}
                        >
                          <td className="py-2.5 pl-3 pr-2 align-middle">
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${DOT_TABEL[i % DOT_TABEL.length]}`}
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <div className="font-semibold leading-tight text-[#161917]">
                                  {k.nama}
                                </div>
                                <div className="mt-0.5 whitespace-nowrap text-[10px] text-[#525652]">
                                  {kota(k.wilayah)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-1.5 py-2.5 text-center align-middle font-bold tabular-nums text-[#161917]">
                            {rp(k.kini?.avgPrice ?? t.eceran)}
                          </td>
                          <td className="whitespace-nowrap px-1.5 py-2.5 text-center align-middle tabular-nums">
                            <div className="font-medium text-[#161917]">
                              {rp(t.grosir)}
                            </div>
                            {k.grosirAsumsi && (
                              <div className="mt-0.5 text-[9.5px] text-[#525652]">
                                Asumsi -{asumsiPersen}%
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-1.5 py-2.5 text-center align-middle">
                            <div className="font-medium text-[#161917]">
                              {sumberData(k.kini?.sumber ?? k.sumber)}
                            </div>
                            <div className="mt-0.5 text-[9.5px] text-[#525652]">
                              {tgl(k.kini?.date ?? k.tanggal)}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-1.5 py-2.5 text-center align-middle tabular-nums text-[#525652]">
                            <div>{rp(ongkosAsal)}</div>
                            <div className="mt-0.5 text-[9.5px] text-[#525652]">
                              Asumsi
                            </div>
                          </td>
                          <td className="whitespace-nowrap py-2.5 pl-1.5 pr-3 text-center align-middle tabular-nums">
                            {k.ubahPct === null ? (
                              <span className="text-[#525652]">–</span>
                            ) : (
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset ${
                                  turun
                                    ? "bg-rose-500/10 text-[#B3261E] ring-rose-600/20"
                                    : "bg-[#3D8B40]/10 text-[#27642A] ring-[#3D8B40]/20"
                                }`}
                              >
                                {formatPersen(k.ubahPct)}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E8E3] pt-2.5 text-[10.5px] text-[#525652] sm:pt-3 sm:text-[11px]">
              <span>
                Sumber:{" "}
                <strong className="text-[#161917]">
                  {sumberTabel || "–"}
                </strong>{" "}
                · {kota(data!.asal)}
                <span className="hidden sm:inline"> · {tgl(tanggalTabel)}</span>
              </span>
              <span className="shrink-0 font-semibold text-[#27642A] sm:hidden">
                {tgl(tanggalTabel)}
              </span>
              <span className="w-full text-[10px] text-[#525652] sm:w-auto sm:text-[11px]">
                Grosir &amp; biaya distribusi merupakan asumsi/kg
              </span>
            </div>
          </article>
        </section>
      )}
        </div>
      </main>
    </>
  );
}
