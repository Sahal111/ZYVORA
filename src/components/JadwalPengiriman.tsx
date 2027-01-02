"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  NAMA_BULAN,
  buatDetail,
  geserBulan,
  hitungKpi,
  kirimPesanan,
  labelTanggal,
  perbaruiTahapanPersiapan,
  selesaikanPengiriman,
  tandaiTiba,
  terimaPembeli,
  ubahBuktiPengiriman,
  type DataJadwal,
  type DetailJadwal,
  type JenisKalender,
  type Rute,
} from "@/lib/jadwal";
import { perkiraanOngkir, TARIF_PER_KM } from "@/lib/matching";
import { simpanJadwalPetani } from "@/app/(workspace)/dasbor/jadwal-pengiriman/actions";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";
import { KapsulWaktuCuaca } from "./KapsulWaktuCuaca";
import { BannerNotif, useToast } from "./Notifikasi";

type Props = {
  tabAwal?: string;
  rute: Record<string, Rute>;
  awal: DataJadwal;
  profil: {
    admin1: string;
    admin2: string;
    village: string;
    crops: { commodity: string; estVolumeKg?: number }[];
  } | null;
  cuaca: { kota: string; suhu: string; desc: string; aktif: boolean };
};

type TabId = "kalender" | "persiapan" | "pengiriman" | "riwayat";
type FilterKalender = "all" | JenisKalender;

const PER_HALAMAN_RIWAYAT = 10;

const BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const TABS: [TabId, string, string][] = [
  ["kalender", "Kalender", "Kalender — Semua jadwal"],
  ["persiapan", "Persiapan Pesanan", "Persiapan Pesanan — Kesiapan pesanan"],
  ["pengiriman", "Pengiriman", "Pengiriman — Distribusi pesanan"],
  ["riwayat", "Riwayat Pengiriman", "Riwayat Pengiriman — Catatan pengiriman"],
];

const FILTER_KALENDER: FilterKalender[] = [
  "all",
  "Panen",
  "Kesiapan",
  "Persiapan",
  "Pengambilan",
  "Pengiriman",
  "Penerimaan",
];

const ANGKUT = [
  "Diantar sendiri",
  "Sewa pikap",
  "Ekspedisi",
  "Diambil pembeli",
];

const IKON: Record<string, ReactNode> = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </>
  ),
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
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
  check: <polyline points="20 6 9 17 4 12" />,
  filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
  send: (
    <>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </>
  ),
  x: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
  pin: (
    <>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </>
  ),
  chevronRight: <polyline points="9 18 15 12 9 6" />,
  chevronLeft: <polyline points="15 18 9 12 15 6" />,
  file: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </>
  ),
  alert: (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </>
  ),
};

function I({
  n,
  size = 14,
  className = "",
  strokeWidth = 2,
}: {
  n: keyof typeof IKON;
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

function ChevronDown({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function rapikan(s: string) {
  return s.toLowerCase().replace(/(^|\s|\()\S/g, (c) => c.toUpperCase());
}

function badgeClass(status: string) {
  const dasar =
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap";
  if (["Siap dipanen", "Siap dikirim", "Diterima pembeli"].includes(status)) {
    return `${dasar} bg-[#3D8B40]/5 border border-[#3D8B40]/25 text-[#27642A]`;
  }
  if (
    ["Dalam perjalanan", "Sedang dipanen", "Dalam persiapan"].includes(status)
  ) {
    return `${dasar} bg-[#161917] text-white border border-[#161917]`;
  }
  if (status === "Bermasalah" || status === "Dibatalkan") {
    return `${dasar} bg-[#B3261E]/10 border border-[#B3261E]/25 text-[#B3261E]`;
  }
  return `${dasar} bg-[#F6F8F5] border border-[#E5E8E3] text-[#525652]`;
}

function dotAcara(type: JenisKalender, status: string) {
  if (status === "Bermasalah" || status === "Dibatalkan") return "bg-[#B3261E]";
  if (
    type === "Penerimaan" ||
    status === "Diterima pembeli" ||
    status === "Selesai dipanen"
  ) {
    return "bg-[#858585]";
  }
  if (type === "Persiapan" || type === "Kesiapan") return "bg-[#161917]";
  if (type === "Pengambilan") return "bg-[#3D8B40]";
  return "bg-[#27642A]";
}

function tanggalJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
    new Date(),
  );
}

function labelJumlahPanel(tab: TabId, count: number) {
  if (tab === "kalender") return `${count} agenda`;
  if (tab === "persiapan") return `${count} pesanan`;
  if (tab === "pengiriman") return `${count} pengiriman`;
  return `${count} arsip`;
}

type OpsiDropdown = {
  value: string;
  label: string;
  dot?: string;
  count?: number;
};

function PillDropdown({
  idPrefix,
  ariaLabel,
  title,
  badgeText,
  options,
  value,
  onChange,
  icon = "filter",
  align = "right",
  fullWidthMobile = false,
  showTriggerCount = true,
  className = "",
}: {
  idPrefix: string;
  ariaLabel: string;
  title: string;
  badgeText: string;
  options: OpsiDropdown[];
  value: string;
  onChange: (val: string) => void;
  icon?: keyof typeof IKON;
  align?: "left" | "right";
  fullWidthMobile?: boolean;
  showTriggerCount?: boolean;
  className?: string;
}) {
  const [buka, setBuka] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!buka) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [buka]);

  const terpilih = options.find((o) => o.value === value) ?? options[0];

  return (
    <div
      ref={rootRef}
      id={`${idPrefix}-dropdown`}
      className={`relative min-w-0 shrink-0 ${fullWidthMobile ? "w-full sm:w-auto" : ""} ${className}`}
    >
      <button
        ref={btnRef}
        type="button"
        id={`${idPrefix}-btn`}
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={`${idPrefix}-popover`}
        aria-label={ariaLabel}
        onClick={() => setBuka((v) => !v)}
        className={`group inline-flex h-8 cursor-pointer items-center justify-between gap-2 rounded-full border bg-white pl-1.5 pr-3 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8B40]/30 ${
          buka
            ? "border-[#27642A]/50 ring-2 ring-[#3D8B40]/10"
            : "border-[#E5E8E3] hover:border-[#161917]/30"
        } ${fullWidthMobile ? "w-full sm:w-auto" : ""}`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
              buka
                ? "border-[#161917] bg-[#161917] text-white"
                : "border-[#E5E8E3]/80 bg-[#F6F8F5] text-[#161917] group-hover:border-[#161917] group-hover:bg-[#161917] group-hover:text-white"
            }`}
            aria-hidden="true"
          >
            <I n={icon} size={10} strokeWidth={2.2} />
          </span>
          <span className="max-w-[140px] truncate whitespace-nowrap">
            {terpilih?.label ?? ariaLabel}
          </span>
          {showTriggerCount && terpilih?.count !== undefined && (
            <span className="rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[#161917]">
              {terpilih.count}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${buka ? "rotate-180 text-[#161917]" : ""}`}
        />
      </button>

      {buka && (
        <div
          id={`${idPrefix}-popover`}
          role="listbox"
          aria-label={ariaLabel}
          className={`dasbor-drawer-enter absolute top-full z-50 mt-2 w-60 max-w-[calc(100vw-2.5rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-2 shadow-[0_18px_40px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)] ${
            fullWidthMobile
              ? "left-0 w-full sm:left-auto sm:right-0 sm:w-60"
              : align === "left"
                ? "left-0"
                : "right-0"
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#E5E8E3]/80 px-1.5 pb-2">
            <span className="font-rubik text-[11px] font-bold text-[#161917]">
              {title}
            </span>
            <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652]">
              {badgeText}
            </span>
          </div>
          <div className="stock-scroll flex max-h-60 flex-col gap-0.5 overflow-y-auto">
            {options.map((opsi) => {
              const isSel = opsi.value === value;
              return (
                <button
                  key={opsi.value}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  onClick={() => {
                    onChange(opsi.value);
                    setBuka(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                    isSel
                      ? "bg-[#161917] font-semibold text-white"
                      : "font-medium text-[#161917] hover:bg-[#F6F8F5]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#9BE08A]" : (opsi.dot ?? "bg-[#858585]")}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{opsi.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {opsi.count !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                          isSel
                            ? "bg-white/15 text-white"
                            : "border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]"
                        }`}
                      >
                        {opsi.count}
                      </span>
                    )}
                    {isSel && (
                      <I
                        n="check"
                        size={13}
                        strokeWidth={2.6}
                        className="shrink-0 text-[#9BE08A]"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function BulanTahunPicker({
  tahun,
  bulan,
  agendaBulanAda,
  tahunOpsi,
  tahunAdaAgenda,
  onGeser,
  onPilihBulan,
  onPilihTahun,
}: {
  tahun: number;
  bulan: number;
  agendaBulanAda: Set<number>;
  tahunOpsi: number[];
  tahunAdaAgenda: Set<number>;
  onGeser: (langkah: number) => void;
  onPilihBulan: (idxBulan: number) => void;
  onPilihTahun: (thn: number) => void;
}) {
  const [bukaBulan, setBukaBulan] = useState(false);
  const [bukaTahun, setBukaTahun] = useState(false);
  const bulanRef = useRef<HTMLDivElement>(null);
  const tahunRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bukaBulan && !bukaTahun) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (bukaBulan && !bulanRef.current?.contains(target)) setBukaBulan(false);
      if (bukaTahun && !tahunRef.current?.contains(target)) setBukaTahun(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBukaBulan(false);
        setBukaTahun(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [bukaBulan, bukaTahun]);

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-[#E5E8E3] bg-white p-1 shadow-[0_1px_2px_rgba(22,25,23,0.04)]">
      <button
        type="button"
        id="cal-prev-month"
        aria-label="Bulan sebelumnya"
        onClick={() => onGeser(-1)}
        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#525652] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
      >
        <I n="chevronLeft" size={12} strokeWidth={2.2} />
      </button>

      {/* Bulan */}
      <div ref={bulanRef} id="cal-month-dropdown" className="relative">
        <button
          type="button"
          id="cal-month-btn"
          aria-haspopup="listbox"
          aria-expanded={bukaBulan}
          aria-controls="cal-month-popover"
          onClick={() => {
            setBukaTahun(false);
            setBukaBulan((v) => !v);
          }}
          className="group inline-flex cursor-pointer items-center gap-1 rounded-full py-0.5 pl-2 pr-1.5 text-xs font-bold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          <span id="cal-month-label">{NAMA_BULAN[bulan - 1]}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${bukaBulan ? "rotate-180" : ""}`}
          />
        </button>
        {bukaBulan && (
          <div
            id="cal-month-popover"
            role="listbox"
            aria-label="Pilih bulan"
            className="dasbor-drawer-enter absolute left-0 top-full z-40 mt-2 w-60 max-w-[calc(100vw-2.5rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-2.5 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
          >
            <div className="mb-1.5 flex items-center justify-between border-b border-[#E5E8E3] px-1.5 pb-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                Pilih Bulan
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-[#525652]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]" />
                Ada agenda
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              {BULAN_PENDEK.map((label, idx) => {
                const isSel = idx + 1 === bulan;
                const ada = agendaBulanAda.has(idx + 1);
                return (
                  <button
                    key={label}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    onClick={() => {
                      onPilihBulan(idx + 1);
                      setBukaBulan(false);
                    }}
                    className={`relative flex cursor-pointer items-center justify-center gap-1 rounded-xl px-2 py-2 text-center text-xs transition-colors ${
                      isSel
                        ? "bg-[#161917] font-semibold text-white"
                        : "font-medium text-[#161917] hover:bg-[#F6F8F5]"
                    }`}
                  >
                    <span>{label}</span>
                    {ada && (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${isSel ? "bg-[#9BE08A]" : "bg-[#3D8B40]"}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <span className="h-3.5 w-px bg-[#E5E8E3]" aria-hidden="true" />

      {/* Tahun */}
      <div ref={tahunRef} id="cal-year-dropdown" className="relative">
        <button
          type="button"
          id="cal-year-btn"
          aria-haspopup="listbox"
          aria-expanded={bukaTahun}
          aria-controls="cal-year-popover"
          onClick={() => {
            setBukaBulan(false);
            setBukaTahun((v) => !v);
          }}
          className="group inline-flex cursor-pointer items-center gap-0.5 rounded-full py-0.5 pl-2 pr-1.5 text-xs font-bold tabular-nums text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          <span id="cal-year-label">{tahun}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${bukaTahun ? "rotate-180" : ""}`}
          />
        </button>
        {bukaTahun && (
          <div
            id="cal-year-popover"
            role="listbox"
            aria-label="Pilih tahun"
            className="dasbor-drawer-enter absolute left-0 top-full z-40 mt-2 w-32 rounded-[20px] border border-[#E5E8E3] bg-white p-1.5 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
          >
            <div className="flex flex-col gap-0.5">
              {tahunOpsi.map((t) => {
                const isSel = t === tahun;
                const ada = tahunAdaAgenda.has(t);
                return (
                  <button
                    key={t}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    onClick={() => {
                      onPilihTahun(t);
                      setBukaTahun(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs tabular-nums transition-colors ${
                      isSel
                        ? "bg-[#161917] font-semibold text-white"
                        : "font-medium text-[#161917] hover:bg-[#F6F8F5]"
                    }`}
                  >
                    <span>{t}</span>
                    {ada && (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${isSel ? "bg-[#9BE08A]" : "bg-[#3D8B40]"}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        id="cal-next-month"
        aria-label="Bulan berikutnya"
        onClick={() => onGeser(1)}
        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#525652] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
      >
        <I n="chevronRight" size={12} strokeWidth={2.2} />
      </button>
    </div>
  );
}

type TahapStepper = {
  label: string;
  state: "done" | "active" | "pending";
  note: string;
};

const adaNilai = (v?: string | null): v is string => {
  if (!v) return false;
  const t = v.trim();
  return t !== "" && t !== "-" && t !== "—" && t !== "Batas -";
};

function susunTahapDetail(detail: DetailJadwal): TahapStepper[] {
  const sudah = (v: string) =>
    v.toLowerCase().includes("selesai") ||
    (adaNilai(v) &&
      !v.toLowerCase().includes("menunggu") &&
      !v.toLowerCase().includes("menyusul") &&
      !v.toLowerCase().includes("terjadwal"));

  const statusLower = detail.eyebrow.toLowerCase();
  const panenDone = sudah(detail.jadwal.panen);
  const persiapanDone =
    sudah(detail.jadwal.persiapan) &&
    !statusLower.includes("belum dimulai") &&
    !statusLower.includes("dalam persiapan") &&
    !statusLower.includes("sebagian siap");
  const ambilDone =
    adaNilai(detail.jadwal.pengambilan) &&
    !detail.jadwal.pengambilan.toLowerCase().includes("menunggu");
    const kirimDone = statusLower.includes("diterima pembeli");
  const kirimAktif =
    !kirimDone &&
    (statusLower.includes("dalam perjalanan") ||
      statusLower.includes("tiba di tujuan") ||
      statusLower.includes("bermasalah"));

  const semua: TahapStepper[] = [
    {
      label: "Panen",
      state: panenDone
        ? "done"
        : statusLower.includes("panen")
          ? "active"
          : "pending",
      note: detail.jadwal.panen,
    },
    {
      label: "Persiapan",
      state: persiapanDone
        ? "done"
        : panenDone && !ambilDone
          ? "active"
          : "pending",
      note: detail.jadwal.persiapan,
    },
    {
      label: "Pengambilan",
      state: ambilDone
        ? "done"
        : persiapanDone && !kirimDone && !kirimAktif
          ? "active"
          : "pending",
      note: detail.jadwal.pengambilan,
    },
    {
      label: "Pengiriman",
      state: kirimDone ? "done" : kirimAktif ? "active" : "pending",
      note: detail.jadwal.pengiriman,
    },
  ];
  // Buang tahap yang belum punya data maupun status aktif/selesai.
  return semua.filter((st) => st.state !== "pending" || adaNilai(st.note));
}

function pisahBuktiPenerimaan(bukti: string): {
  penerima?: string;
  catatan: string;
} {
  const m = bukti.match(/^Diterima\s+([^:]+):\s*(.+)$/s);
  if (m) {
    return { penerima: m[1].trim(), catatan: m[2].trim() };
  }
  return { catatan: bukti.trim() };
}

function ringkasLokasi(teks: string): string {
  const bersih = teks.trim();
  if (bersih.length <= 32) return bersih;
  const kab = bersih.match(/\b(Kabupaten|Kab\.|Kota)\s+[^,]+/i);
  if (kab) return kab[0].trim();
  const bagian = bersih
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  return bagian.slice(0, 2).join(", ");
}

function ModalDetail({
  detail,
  refId,
  ruteRencana,
  bukti,
  onTutup,
}: {
  detail: DetailJadwal;
  refId: string;
  ruteRencana?: Rute;
  bukti?: string;
  onTutup: () => void;
}) {
  const idKode = refId.split(":")[1] ?? "";
  const statusBersih = detail.eyebrow.replace(/^Status( Akhir)?:\s*/i, "");
  const asal = ruteRencana?.asal || detail.distribusi.asal;
  const tujuan = ruteRencana?.tujuan || detail.distribusi.tujuan;
  const adaAsal = adaNilai(asal);
  const adaTujuan = adaNilai(tujuan);
  const ruteTeks =
    adaAsal && adaTujuan
      ? `${asal} → ${tujuan}`
      : adaAsal
        ? asal
        : adaTujuan
          ? tujuan
          : null;
  const ruteRingkas =
    adaAsal && adaTujuan
      ? `${ringkasLokasi(asal)} → ${ringkasLokasi(tujuan)}`
      : adaAsal
        ? ringkasLokasi(asal)
        : adaTujuan
          ? ringkasLokasi(tujuan)
          : null;
  const adaAlamatPanjang =
    (adaAsal && asal.length > 36) || (adaTujuan && tujuan.length > 36);
  const adaBiaya =
    adaNilai(detail.distribusi.biaya) &&
    detail.distribusi.biaya !== "Diisi saat kirim";

  const tahapList = susunTahapDetail(detail);
  const totalTahap = tahapList.length;
  const jumlahSelesai = tahapList.filter((t) => t.state === "done").length;
  const idxAktif = tahapList.findIndex((t) => t.state === "active");
  const tahapTampil =
    totalTahap > 0 && jumlahSelesai === totalTahap
      ? totalTahap
      : idxAktif >= 0
        ? idxAktif + 1
        : Math.max(1, jumlahSelesai);

  const subHeader = [
    adaNilai(detail.pesanan.volume) ? detail.pesanan.volume : null,
    ruteRingkas,
  ].filter(Boolean) as string[];

  const komoditasVol = [
    adaNilai(detail.pesanan.komoditas) ? detail.pesanan.komoditas : null,
    adaNilai(detail.pesanan.volume) ? detail.pesanan.volume : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const highlightPesanan = [
    adaNilai(detail.pesanan.pembeli)
      ? { label: "Pembeli", nilai: detail.pesanan.pembeli }
      : null,
    komoditasVol ? { label: "Komoditas & Volume", nilai: komoditasVol } : null,
  ].filter(Boolean) as { label: string; nilai: string }[];

  const jadwalItems = [
    adaNilai(detail.pesanan.kesepakatan)
      ? {
          label: "Kesepakatan",
          nilai: detail.pesanan.kesepakatan,
          tabular: true,
        }
      : null,
    adaNilai(detail.jadwal.panen)
      ? { label: "Jadwal Panen", nilai: detail.jadwal.panen, tabular: false }
      : null,
    adaNilai(detail.jadwal.persiapan)
      ? { label: "Persiapan", nilai: detail.jadwal.persiapan, tabular: false }
      : null,
    adaNilai(detail.jadwal.pengambilan)
      ? {
          label: "Pengambilan",
          nilai: detail.jadwal.pengambilan,
          tabular: true,
        }
      : null,
  ].filter(Boolean) as { label: string; nilai: string; tabular: boolean }[];

  const distItems = [
    adaNilai(detail.distribusi.transport)
      ? {
          label: "Transportasi",
          nilai: detail.distribusi.transport,
          wide: false,
        }
      : null,
    adaNilai(statusBersih)
      ? { label: "Status", nilai: statusBersih, wide: false }
      : null,
    adaAsal
      ? { label: "Lokasi Asal", nilai: asal, wide: adaAlamatPanjang }
      : null,
    adaTujuan
      ? { label: "Lokasi Tujuan", nilai: tujuan, wide: adaAlamatPanjang }
      : null,
  ].filter(Boolean) as { label: string; nilai: string; wide: boolean }[];

  const adaDistribusi = Boolean(ruteTeks || adaBiaya || distItems.length > 0);
  const gridTahap =
    totalTahap <= 1
      ? "grid-cols-1"
      : totalTahap === 2
        ? "grid-cols-2"
        : totalTahap === 3
          ? "grid-cols-2 sm:grid-cols-3"
          : "grid-cols-2 lg:grid-cols-4";

  return (
    <div
      id="detail-modal"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#161917]/45 p-2.5 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onTutup();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="dasbor-drawer-enter flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_24px_60px_rgba(22,25,23,0.18)]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E8E3] bg-white px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              {idKode && (
                <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#161917]">
                  #{idKode}
                </span>
              )}
              {adaNilai(statusBersih) && (
                <span id="modal-eyebrow" className={badgeClass(statusBersih)}>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      statusBersih === "Bermasalah" ||
                      statusBersih === "Dibatalkan"
                        ? "bg-[#B3261E]"
                        : ["Dalam perjalanan", "Dalam persiapan"].includes(
                              statusBersih,
                            )
                          ? "bg-[#3D8B40] ring-2 ring-[#3D8B40]/30"
                          : "bg-[#27642A]"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{statusBersih}</span>
                </span>
              )}
              {adaNilai(detail.pesanan.kesepakatan) && (
                <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#525652]">
                  {detail.pesanan.kesepakatan}
                </span>
              )}
            </div>
            <h2
              id="modal-title"
              className="m-0 truncate font-rubik text-base font-bold leading-snug text-[#161917] sm:text-xl"
            >
              {adaNilai(detail.pesanan.komoditas) &&
              adaNilai(detail.pesanan.pembeli)
                ? `${detail.pesanan.komoditas} — ${detail.pesanan.pembeli}`
                : detail.title}
            </h2>
            {subHeader.length > 0 && (
              <p className="m-0 mt-1 truncate text-xs text-[#525652]">
                {subHeader.join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            id="close-detail-modal"
            aria-label="Tutup detail"
            onClick={onTutup}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white sm:h-9 sm:w-9"
          >
            <I n="x" size={14} strokeWidth={2.2} />
          </button>
        </div>

        {/* Body */}
        <div
          id="modal-body"
          className="stock-scroll flex-1 divide-y divide-[#E5E8E3] overflow-y-auto bg-white px-4 py-3 text-xs sm:px-5"
        >
          {/* Section 1: Alur & Status */}
          {totalTahap > 0 && (
            <section className="pb-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white sm:h-7 sm:w-7"
                    aria-hidden="true"
                  >
                    <I n="shield" size={13} strokeWidth={2.1} />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                    Alur &amp; Status Jadwal
                  </h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#161917] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                  {`Tahap ${tahapTampil} dari ${totalTahap}`}
                </span>
              </div>

              <div className="rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/60 p-2">
                <ol
                  className={`m-0 grid list-none gap-1.5 p-0 sm:gap-2 ${gridTahap}`}
                >
                  {tahapList.map((st, idx) => {
                    const isDone = st.state === "done";
                    const isActive = st.state === "active";
                    const spanLast =
                      totalTahap === 3 && idx === 2
                        ? "col-span-2 sm:col-span-1"
                        : "";
                    return (
                      <li
                        key={st.label}
                        className={`flex flex-col gap-2 rounded-xl p-2 sm:p-3 ${spanLast} ${
                          isActive
                            ? "border border-[#3D8B40]/30 bg-white shadow-[0_2px_8px_rgba(22,25,23,0.05)]"
                            : isDone
                              ? "border border-[#E5E8E3] bg-white/80"
                              : ""
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                              isDone
                                ? "bg-[#161917] text-white"
                                : isActive
                                  ? "bg-[#27642A] text-white ring-4 ring-[#3D8B40]/15"
                                  : "border border-[#E5E8E3] bg-white text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
                            }`}
                          >
                            {isDone ? (
                              <I n="check" size={11} strokeWidth={2.8} />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          {idx < totalTahap - 1 && (
                            <span
                              aria-hidden="true"
                              className={`hidden h-1 flex-1 rounded-full lg:block ${
                                isDone
                                  ? "bg-[#3D8B40]"
                                  : isActive
                                    ? "bg-[#3D8B40]/35"
                                    : "bg-[#E5E8E3]"
                              }`}
                            />
                          )}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
                            <span
                              className={`text-xs font-bold leading-snug ${
                                isDone || isActive
                                  ? "text-[#161917]"
                                  : "text-[#636863]"
                              }`}
                            >
                              {st.label}
                            </span>
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                isDone
                                  ? "border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]"
                                  : isActive
                                    ? "bg-[#3D8B40]/10 text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25"
                                    : "border border-dashed border-[#CBD2C9] bg-white/70 text-[#858585]"
                              }`}
                            >
                              {isDone
                                ? "Selesai"
                                : isActive
                                  ? "Aktif"
                                  : "Belum"}
                            </span>
                          </div>
                          {adaNilai(st.note) && (
                            <p
                              className={`m-0 mt-1 break-words text-[11px] leading-snug ${
                                isDone || isActive
                                  ? "text-[#525652]"
                                  : "text-[#858585]"
                              }`}
                            >
                              {st.note}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          )}

          {/* Section 2: Pesanan & Jadwal + Detail Distribusi */}
          <div
            className={`grid grid-cols-1 items-stretch gap-3 py-4 ${
              adaDistribusi ? "md:grid-cols-2" : ""
            }`}
          >
            <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white sm:h-7 sm:w-7"
                    aria-hidden="true"
                  >
                    <I n="file" size={13} strokeWidth={2.1} />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                    Pesanan &amp; Jadwal
                  </h3>
                </div>

                {highlightPesanan.length > 0 && (
                  <div
                    className={`grid grid-cols-1 rounded-xl bg-[#F6F8F5]/60 px-3 py-2 max-sm:divide-y max-sm:divide-[#E5E8E3] sm:gap-3 sm:px-3.5 sm:py-2.5 ${
                      highlightPesanan.length > 1 ? "sm:grid-cols-2" : ""
                    }`}
                  >
                    {highlightPesanan.map((h) => (
                      <div
                        key={h.label}
                        className="flex min-w-0 flex-col gap-0.5 max-sm:py-1.5"
                      >
                        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                          {h.label}
                        </span>
                        <span className="min-w-0 break-words text-[13px] font-bold leading-snug tabular-nums text-[#161917] sm:text-[13.5px]">
                          {h.nilai}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {jadwalItems.length > 0 && (
                  <dl
                    className={`m-0 grid grid-cols-1 px-0.5 max-sm:divide-y max-sm:divide-[#E5E8E3] sm:gap-x-4 sm:gap-y-3 sm:px-1 max-sm:[&>div]:flex-row max-sm:[&>div]:items-center max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3 max-sm:[&>div]:py-1.5 max-sm:[&_dd]:text-right ${
                      jadwalItems.length > 1
                        ? "sm:grid-cols-2"
                        : "sm:grid-cols-1"
                    }`}
                  >
                    {jadwalItems.map((item) => (
                      <div
                        key={item.label}
                        className="flex min-w-0 flex-col gap-0.5"
                      >
                        <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                          {item.label}
                        </dt>
                        <dd
                          className={`m-0 min-w-0 break-words text-xs font-semibold text-[#161917] ${
                            item.tabular ? "tabular-nums" : ""
                          }`}
                        >
                          {item.nilai}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              {adaNilai(detail.jadwal.pengiriman) && (
                <div className="flex items-center gap-2 border-t border-[#E5E8E3]/70 pt-2.5 text-[11px] leading-relaxed text-[#525652]">
                  <I n="info" size={13} className="shrink-0 text-[#858585]" />
                  <span className="truncate">{`Pengiriman: ${detail.jadwal.pengiriman}`}</span>
                </div>
              )}
            </section>

            {adaDistribusi && (
              <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4">
                <div className="flex flex-col gap-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#27642A] text-white sm:h-7 sm:w-7"
                      aria-hidden="true"
                    >
                      <I n="truck" size={13} strokeWidth={2.1} />
                    </span>
                    <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                      Detail Distribusi
                    </h3>
                  </div>

                  {(ruteTeks || adaBiaya) && (
                    <div
                      className={`grid grid-cols-1 rounded-xl border border-[#3D8B40]/20 bg-[#3D8B40]/5 px-3 py-2 max-sm:divide-y max-sm:divide-[#3D8B40]/15 sm:px-3.5 sm:py-2.5 ${
                        ruteTeks && adaBiaya
                          ? "sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-4"
                          : ""
                      }`}
                    >
                      {ruteTeks && (
                        <div className="flex min-w-0 flex-col gap-0.5 max-sm:py-1.5">
                          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                            {adaAsal && adaTujuan
                              ? "Rute Pengiriman"
                              : "Lokasi"}
                          </span>
                          <span
                            title={ruteTeks}
                            className="min-w-0 break-words text-[13px] font-bold leading-snug text-[#161917] sm:text-[13.5px]"
                          >
                            {ruteRingkas}
                          </span>
                        </div>
                      )}
                      {adaBiaya && (
                        <div className="flex min-w-0 flex-col gap-0.5 max-sm:flex-row max-sm:items-center max-sm:justify-between max-sm:gap-3 max-sm:py-1.5 sm:shrink-0 sm:text-right">
                          <span className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#374631]">
                            Biaya Distribusi
                          </span>
                          <span className="whitespace-nowrap text-[13px] font-bold leading-snug tabular-nums text-[#27642A] sm:text-[13.5px]">
                            {detail.distribusi.biaya}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {distItems.length > 0 && (
                    <dl
                      className={`m-0 grid grid-cols-1 px-0.5 max-sm:divide-y max-sm:divide-[#E5E8E3] sm:gap-x-4 sm:gap-y-3 sm:px-1 max-sm:[&>div]:flex-row max-sm:[&>div]:items-center max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3 max-sm:[&>div]:py-1.5 max-sm:[&_dd]:text-right ${
                        distItems.length > 1
                          ? "sm:grid-cols-2"
                          : "sm:grid-cols-1"
                      }`}
                    >
                      {distItems.map((item) => (
                        <div
                          key={item.label}
                          className={`flex min-w-0 flex-col gap-0.5 ${
                            item.wide
                              ? "sm:col-span-2 max-sm:!flex-col max-sm:!items-start max-sm:!gap-0.5"
                              : ""
                          }`}
                        >
                          <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                            {item.label}
                          </dt>
                          <dd
                            className={`m-0 min-w-0 break-words text-xs font-semibold leading-snug text-[#161917] ${
                              item.wide ? "max-sm:!text-left" : ""
                            }`}
                          >
                            {item.nilai}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                <div className="flex items-center gap-2 border-t border-[#E5E8E3]/70 pt-2.5 text-[11px] leading-relaxed text-[#525652]">
                  <I n="pin" size={13} className="shrink-0 text-[#858585]" />
                  <span className="truncate">
                    {ruteRencana
                      ? "Rute rencana dari data lokasi petani & pembeli"
                      : "Pengawasan distribusi dicatat oleh petani"}
                  </span>
                </div>
              </section>
            )}
          </div>

          {/* Section 3: Penerima & Catatan */}
          {adaNilai(bukti) &&
            (() => {
              const parsed = pisahBuktiPenerimaan(bukti!);
              return (
                <div className="py-4">
                  <section className="flex flex-col gap-3 rounded-[16px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] sm:h-7 sm:w-7"
                        aria-hidden="true"
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </span>
                      <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                        Penerima &amp; Catatan
                      </h3>
                    </div>

                    <div
                      className={`grid grid-cols-1 gap-3 rounded-xl border border-[#E5E8E3]/80 bg-[#F6F8F5]/65 px-3 py-2.5 sm:px-4 sm:py-3 ${
                        parsed.penerima ? "sm:grid-cols-2 sm:gap-6" : ""
                      }`}
                    >
                      {parsed.penerima && (
                        <div className="flex min-w-0 flex-col gap-1">
                          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                            Nama Penerima
                          </span>
                          <span className="break-words text-xs font-bold leading-snug text-[#161917] sm:text-[13px]">
                            {parsed.penerima}
                          </span>
                        </div>
                      )}
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                          Catatan Penerimaan
                        </span>
                        <p className="m-0 whitespace-pre-wrap break-words text-xs font-bold leading-snug text-[#161917] sm:text-[13px]">
                          {parsed.catatan}
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              );
            })()}

          {/* Section 4: Riwayat Perubahan Status */}
          {detail.timeline && detail.timeline.length > 0 && (
            <section className="flex flex-col gap-3 py-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] sm:h-7 sm:w-7"
                    aria-hidden="true"
                  >
                    <I n="clock" size={13} strokeWidth={2.1} />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                    Riwayat Perubahan Status
                  </h3>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                  {`${detail.timeline.length} catatan`}
                </span>
              </div>
              <ul className="m-0 list-none divide-y divide-[#E5E8E3] overflow-hidden rounded-[16px] border border-[#E5E8E3] bg-white p-0">
                {detail.timeline.map((t, i) => {
                  const parsed = pisahBuktiPenerimaan(t.text);
                  return (
                    <li
                      key={`${t.time}-${t.text}-${i}`}
                      className="flex flex-col justify-between gap-1 px-3.5 py-2.5 text-xs sm:flex-row sm:items-start sm:gap-3 sm:px-4 sm:py-3"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                          aria-hidden="true"
                        />
                        {parsed.penerima ? (
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="break-words font-semibold leading-snug text-[#161917]">
                              {`Diterima oleh ${parsed.penerima}`}
                            </span>
                            <span className="whitespace-pre-wrap break-words text-[11px] leading-snug text-[#525652]">
                              {`Catatan: ${parsed.catatan}`}
                            </span>
                          </div>
                        ) : (
                          <span className="break-words leading-snug text-[#161917]">
                            {t.text}
                          </span>
                        )}
                      </div>
                      {adaNilai(t.time) && (
                        <span className="shrink-0 whitespace-nowrap pl-4 text-[11px] font-medium tabular-nums text-[#525652] sm:pl-0">
                          {t.time}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[#E5E8E3] bg-[#F6F8F5]/40 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#3D8B40]"
              aria-hidden="true"
            />
            <span className="truncate text-xs text-[#525652]">
              Kontrol Mutlak Petani · Pantau jadwal &amp; detail pengiriman
            </span>
          </div>
          <button
            type="button"
            onClick={onTutup}
            className="shrink-0 cursor-pointer rounded-full bg-[#161917] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#3D8B40] sm:px-4 sm:py-2 sm:text-xs"
          >
            Tutup
          </button>
        </div>
      </aside>
    </div>
  );
}

function ModalKonfirmasiSelesai({
  shipmentId,
  onBatal,
  onKonfirmasi,
}: {
  shipmentId: string;
  onBatal: () => void;
  onKonfirmasi: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161917]/40 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onBatal();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="konfirm-selesai-title"
        className="dasbor-drawer-enter w-full max-w-md overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_24px_60px_rgba(22,25,23,0.18)]"
      >
        <div className="flex items-start gap-3 border-b border-[#E5E8E3] px-5 py-4">
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A]"
            aria-hidden="true"
          >
            <I n="check" size={16} strokeWidth={2.4} />
          </span>
          <div className="min-w-0">
            <h2
              id="konfirm-selesai-title"
              className="m-0 font-rubik text-base font-bold text-[#161917]"
            >
              Arsipkan pengiriman #{shipmentId}?
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#525652]">
              Pengiriman akan dipindahkan ke Riwayat Pengiriman sebagai selesai.
              Tindakan ini tidak bisa dibatalkan.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 bg-[#F6F8F5]/40 px-5 py-3">
          <button
            type="button"
            onClick={onBatal}
            className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-1.5 text-xs font-semibold text-[#161917] transition-colors hover:border-[#161917]/35"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onKonfirmasi}
            className="cursor-pointer rounded-full bg-[#3D8B40] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2E6E31]"
          >
            Ya, Selesaikan
          </button>
        </div>
      </div>
    </div>
  );
}

function AngkutanDropdown({
  idPrefix,
  value,
  onChange,
  invalid = false,
}: {
  idPrefix: string;
  value: string;
  onChange: (val: string) => void;
  invalid?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!buka) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [buka]);

  const [openUp, setOpenUp] = useState(false);

  useLayoutEffect(() => {
    if (!buka) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ruangBawah = window.innerHeight - rect.bottom;
    setOpenUp(ruangBawah < 232 && rect.top > ruangBawah);
  }, [buka]);

  return (
    <div
      ref={rootRef}
      className={`relative w-full min-w-0 ${buka ? "z-40" : ""}`}
    >
      <button
        ref={btnRef}
        type="button"
        id={`${idPrefix}-btn`}
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={`${idPrefix}-popover`}
        aria-label="Angkutan"
        aria-invalid={invalid || undefined}
        onClick={() => setBuka((v) => !v)}
        className={`group inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border bg-white pl-2 pr-3 text-left text-xs shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8B40]/30 ${
          invalid
            ? "border-[#B3261E]/60"
            : buka
              ? "border-[#27642A]/50 ring-2 ring-[#3D8B40]/10"
              : "border-[#E5E8E3] hover:border-[#161917]/30"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
              buka
                ? "border-[#161917] bg-[#161917] text-white"
                : "border-[#E5E8E3]/80 bg-[#F6F8F5] text-[#161917] group-hover:border-[#161917] group-hover:bg-[#161917] group-hover:text-white"
            }`}
            aria-hidden="true"
          >
            <I n="truck" size={11} strokeWidth={2.2} />
          </span>
          <span
            className={`truncate whitespace-nowrap ${
              value
                ? "font-semibold text-[#161917]"
                : "font-medium text-[#858585]"
            }`}
          >
            {value || "Pilih angkutan"}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${buka ? "rotate-180 text-[#161917]" : ""}`}
        />
      </button>

      {buka && (
        <div
          id={`${idPrefix}-popover`}
          role="listbox"
          aria-label="Pilih angkutan"
          className={`dasbor-drawer-enter absolute left-0 z-50 w-full min-w-[220px] max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-2 shadow-[0_18px_40px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)] ${
            openUp ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#E5E8E3]/80 px-1.5 pb-2">
            <span className="font-rubik text-[11px] font-bold text-[#161917]">
              Pilih Angkutan
            </span>
            <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652]">
              {`${ANGKUT.length} Opsi`}
            </span>
          </div>
          <div className="stock-scroll flex max-h-60 flex-col gap-0.5 overflow-y-auto">
            {ANGKUT.map((a) => {
              const isSel = a === value;
              return (
                <button
                  key={a}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  onClick={() => {
                    onChange(a);
                    setBuka(false);
                    btnRef.current?.focus();
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isSel
                      ? "bg-[#161917] font-semibold text-white"
                      : "font-medium text-[#161917] hover:bg-[#F6F8F5]"
                  }`}
                >
                  <span className="truncate">{a}</span>
                  {isSel && (
                    <I
                      n="check"
                      size={13}
                      strokeWidth={2.6}
                      className="shrink-0 text-[#9BE08A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const HARI_ETA = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

function DatePickerEta({
  idPrefix,
  minIso,
  value,
  onChange,
}: {
  idPrefix: string;
  minIso: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewYm, setViewYm] = useState(() => (value || minIso).slice(0, 7));
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const hitungPosisi = useCallback(() => {
    const tr = wrapRef.current?.getBoundingClientRect();
    const pop = popRef.current;
    if (!tr || !pop) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pw = pop.offsetWidth || 288;
    const ph = pop.offsetHeight || 312;
    const margin = 12;
    if (vw < 480) {
      setPos({
        left: Math.max(margin, (vw - pw) / 2),
        top: Math.max(margin, (vh - ph) / 2),
      });
      return;
    }
    const left = Math.min(Math.max(margin, tr.left), vw - pw - margin);
    const ruangBawah = vh - tr.bottom - margin;
    const ruangAtas = tr.top - margin;
    const top =
      ruangBawah >= ph + 8 || ruangBawah >= ruangAtas
        ? Math.min(tr.bottom + 8, vh - ph - margin)
        : Math.max(margin, tr.top - ph - 8);
    setPos({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    setViewYm((value || minIso).slice(0, 7));
  }, [open, value, minIso]);

  useLayoutEffect(() => {
    if (!open) return;
    hitungPosisi();
    window.addEventListener("resize", hitungPosisi);
    window.addEventListener("scroll", hitungPosisi, true);
    return () => {
      window.removeEventListener("resize", hitungPosisi);
      window.removeEventListener("scroll", hitungPosisi, true);
    };
  }, [open, viewYm, hitungPosisi]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !wrapRef.current?.contains(target) &&
        !popRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const [y, m] = viewYm.split("-").map(Number);
  const firstWeekdayUtc = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const mondayOffset = (firstWeekdayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const prevDisabled = viewYm <= minIso.slice(0, 7);

  const pilih = (iso: string) => {
    onChange(iso);
    setOpen(false);
    btnRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="relative w-full min-w-0">
      <div
        className={`group flex h-10 w-full items-center justify-between gap-1 rounded-full border bg-white pl-2 pr-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all ${
          open
            ? "border-[#27642A]/50 ring-2 ring-[#3D8B40]/10"
            : "border-[#E5E8E3] hover:border-[#161917]/30"
        }`}
      >
        <button
          ref={btnRef}
          type="button"
          id={`${idPrefix}-btn`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${idPrefix}-popover`}
          aria-label="Estimasi tiba"
          onClick={() => setOpen((v) => !v)}
          className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs focus:outline-none"
        >
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
              open
                ? "border-[#161917] bg-[#161917] text-white"
                : "border-[#E5E8E3]/80 bg-[#F6F8F5] text-[#161917] group-hover:border-[#161917] group-hover:bg-[#161917] group-hover:text-white"
            }`}
            aria-hidden="true"
          >
            <I n="calendar" size={11} strokeWidth={2.1} />
          </span>
          <span
            className={`truncate whitespace-nowrap tabular-nums ${
              value
                ? "font-semibold text-[#161917]"
                : "font-medium text-[#858585]"
            }`}
          >
            {value ? labelTanggal(value, true) : "Pilih tanggal"}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {value && (
            <button
              type="button"
              aria-label="Hapus tanggal"
              onClick={() => onChange("")}
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#858585] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
            >
              <I n="x" size={11} strokeWidth={2.4} />
            </button>
          )}
          <ChevronDown
            className={`pointer-events-none h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${open ? "rotate-180 text-[#161917]" : ""}`}
          />
        </div>
      </div>

      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[70] bg-[#161917]/20 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none"
          />
          <div
            ref={popRef}
            id={`${idPrefix}-popover`}
            role="dialog"
            aria-label="Pilih estimasi tiba"
            style={
              pos
                ? { top: pos.top, left: pos.left, visibility: "visible" }
                : { top: 0, left: 0, visibility: "hidden" }
            }
            className="fixed z-[80] w-[288px] max-w-[calc(100vw-1.5rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_20px_48px_rgba(22,25,23,0.18),0_4px_12px_rgba(22,25,23,0.06)]"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#E5E8E3]/80 pb-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A]"
                  aria-hidden="true"
                >
                  <I n="calendar" size={14} strokeWidth={2.1} />
                </span>
                <div className="min-w-0">
                  <p className="m-0 text-[10px] font-semibold uppercase leading-tight tracking-wider text-[#525652]">
                    Estimasi Tiba
                  </p>
                  <p className="m-0 mt-0.5 truncate font-rubik text-sm font-bold leading-tight text-[#161917]">
                    {`${NAMA_BULAN[m - 1]} ${y}`}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Bulan sebelumnya"
                  disabled={prevDisabled}
                  onClick={() => setViewYm((cur) => geserBulan(cur, -1))}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <I n="chevronLeft" size={12} strokeWidth={2.2} />
                </button>
                <button
                  type="button"
                  aria-label="Bulan berikutnya"
                  onClick={() => setViewYm((cur) => geserBulan(cur, 1))}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
                >
                  <I n="chevronRight" size={12} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            <div className="rounded-[16px] border border-[#E5E8E3]/80 bg-[#F6F8F5]/70 p-2.5">
              <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                {HARI_ETA.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
                {Array.from({ length: mondayOffset }).map((_, i) => (
                  <span key={`empty-${i}`} aria-hidden="true" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const iso = `${viewYm}-${String(day).padStart(2, "0")}`;
                  const isPast = iso < minIso;
                  const isSelected = iso === value;
                  const isToday = iso === minIso;
                  const base =
                    "inline-flex h-8 w-8 items-center justify-center rounded-full text-xs transition-all ";
                  if (isPast) {
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled
                        className={`${base}cursor-not-allowed text-[#525652]/30`}
                      >
                        {day}
                      </button>
                    );
                  }
                  if (isSelected) {
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => pilih(iso)}
                        className={`${base}cursor-pointer bg-[#3D8B40] font-semibold text-white shadow-[0_2px_6px_rgba(61,139,64,0.3)]`}
                      >
                        {day}
                      </button>
                    );
                  }
                  if (isToday) {
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => pilih(iso)}
                        className={`${base}cursor-pointer bg-[#EBF5E9] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/30 hover:bg-[#3D8B40]/15`}
                      >
                        {day}
                      </button>
                    );
                  }
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => pilih(iso)}
                      className={`${base}cursor-pointer font-medium text-[#161917] hover:bg-white hover:text-[#27642A] hover:shadow-sm`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E5E8E3]/80 pt-2.5 text-[11px]">
              <button
                type="button"
                onClick={() => pilih("")}
                className="cursor-pointer font-medium text-[#525652] transition-colors hover:text-[#161917]"
              >
                Kosongkan
              </button>
              <button
                type="button"
                onClick={() => pilih(minIso)}
                className="cursor-pointer font-semibold text-[#27642A] transition-colors hover:text-[#3D8B40]"
              >
                Hari Ini
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function FormKirim({
  rute,
  kirim,
}: {
  rute?: Rute;
  kirim: (a: {
    transport: string;
    biaya: number;
    asal?: string;
    tujuan?: string;
    eta?: string;
  }) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const idPrefix = `angkutan-${uid}`;
  const etaPrefix = `eta-${uid}`;
  const minEta = tanggalJakarta();
  const perkiraan = perkiraanOngkir(rute?.jarakKm ?? null);
  const [transport, setTransport] = useState("");
  const [biaya, setBiaya] = useState(String(perkiraan ?? ""));
  const [galatAngkut, setGalatAngkut] = useState(false);
  const [eta, setEta] = useState("");

  return (
    <form
      className="flex flex-col gap-3 rounded-[16px] border border-[#3D8B40]/25 bg-[#EBF5E9]/45 p-3.5 sm:p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!transport) {
          setGalatAngkut(true);
          document.getElementById(`${idPrefix}-btn`)?.focus();
          return;
        }
        setGalatAngkut(false);
        kirim({
          transport,
          biaya: Number(biaya),
          asal: rute?.asal,
          tujuan: rute?.tujuan,
          eta,
        });
      }}
    >
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-6 lg:col-span-3">
          <label
            htmlFor={`${idPrefix}-btn`}
            className="text-[11px] font-semibold leading-none text-[#161917]"
          >
            Pilih Angkutan
          </label>
          <AngkutanDropdown
            idPrefix={idPrefix}
            value={transport}
            invalid={galatAngkut}
            onChange={(val) => {
              setTransport(val);
              setGalatAngkut(false);
              setBiaya(
                val === "Diambil pembeli" ? "0" : String(perkiraan ?? ""),
              );
            }}
          />
        </div>

        <label className="flex min-w-0 flex-col gap-1.5 sm:col-span-6 lg:col-span-3">
          <span className="text-[11px] font-semibold leading-none text-[#161917]">
            Biaya Kirim
          </span>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-2 inline-flex h-6 items-center justify-center rounded-full border border-[#E5E8E3]/80 bg-[#F6F8F5] px-2 text-[10px] font-bold text-[#525652]">
              Rp
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={biaya}
              onChange={(e) => setBiaya(e.target.value)}
              placeholder="50000"
              aria-label="Biaya kirim dalam rupiah"
              className="h-10 w-full rounded-full border border-[#E5E8E3] bg-white pl-12 pr-3.5 text-xs font-semibold tabular-nums text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all [appearance:textfield] hover:border-[#161917]/30 focus:border-[#27642A]/50 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/15 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
        </label>

        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-6 lg:col-span-3">
          <label
            htmlFor={`${etaPrefix}-btn`}
            className="text-[11px] font-semibold leading-none text-[#161917]"
          >
            Estimasi Tiba (opsional)
          </label>
          <DatePickerEta
            idPrefix={etaPrefix}
            minIso={minEta}
            value={eta}
            onChange={setEta}
          />
        </div>

        <div className="sm:col-span-6 lg:col-span-3">
          <button
            type="submit"
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#27642A] px-4 text-xs font-semibold text-white shadow-[0_2px_6px_rgba(39,100,42,0.22)] transition-colors hover:bg-[#3D8B40] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8B40]/40"
          >
            <I n="send" size={13} strokeWidth={2.2} />
            <span>Kirim Sekarang</span>
          </button>
        </div>
      </div>

      {galatAngkut && (
        <BannerNotif varian="galat" ringkas>
          Pilih jenis angkutan terlebih dahulu.
        </BannerNotif>
      )}

      <p className="m-0 flex items-center gap-1.5 border-t border-[#3D8B40]/15 pt-2.5 text-[11px] leading-snug text-[#525652]">
        <I n="info" size={12} className="shrink-0 text-[#27642A]" />
        <span>
          {perkiraan == null
            ? "Jarak belum diketahui; isi biaya sendiri."
            : `Perkiraan (ASUMSI): ±${rute!.jarakKm} km garis lurus × Rp${TARIF_PER_KM.toLocaleString("id-ID")}/km. Ubah sesuai ongkos asli.`}
        </span>
      </p>
    </form>
  );
}

function FormTerima({
  terima,
}: {
  terima: (nama: string, catatan: string) => void;
}) {
  return (
    <form
      className="grid grid-cols-1 items-end gap-3 rounded-[16px] border border-[#3D8B40]/25 bg-[#3D8B40]/5 p-3.5 sm:grid-cols-12"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        terima(String(f.get("nama")), String(f.get("catatan")));
      }}
    >
      <label className="flex flex-col gap-1 sm:col-span-4">
        <span className="text-[11px] font-semibold text-[#161917]">
          Nama Penerima
        </span>
        <input
          name="nama"
          required
          maxLength={80}
          pattern=".*\S.*"
          placeholder="Contoh: Pak Budi"
          aria-label="Nama penerima"
          className="w-full rounded-xl border border-[#E5E8E3] bg-white px-3 py-2 text-xs text-[#161917] placeholder:text-[#858585] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8B40]"
        />
      </label>

      <label className="flex flex-col gap-1 sm:col-span-5">
        <span className="text-[11px] font-semibold text-[#161917]">
          Catatan Penerimaan
        </span>
        <input
          name="catatan"
          required
          maxLength={300}
          pattern=".*\S.*"
          placeholder="Contoh: 100 kg lengkap dan segar"
          aria-label="Catatan penerimaan"
          className="w-full rounded-xl border border-[#E5E8E3] bg-white px-3 py-2 text-xs text-[#161917] placeholder:text-[#858585] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3D8B40]"
        />
      </label>

      <div className="sm:col-span-3">
        <button
          type="submit"
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#27642A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128]"
        >
          <I n="check" size={13} strokeWidth={2.5} />
          <span>Catat Diterima</span>
        </button>
      </div>
    </form>
  );
}

export function JadwalPengiriman({
  awal,
  rute,
  profil,
  cuaca,
  tabAwal,
}: Props) {
  const [tab, setTab] = useState<TabId>(
    () => TABS.find(([id]) => id === tabAwal)?.[0] ?? "kalender",
  );
  const toast = useToast();
  const [data, setData] = useState<DataJadwal>(awal);
  const [gagalSimpan, setGagalSimpan] = useState(false);

  const [hariIni] = useState(tanggalJakarta);
  const [bulanTahun, setBulanTahun] = useState(() => hariIni.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(() =>
    Number(hariIni.slice(8, 10)),
  );
  const [jenisKalender, setJenisKalender] = useState<FilterKalender>("all");
  const [persiapanStatus, setPersiapanStatus] = useState("all");
  const [pengirimanStatus, setPengirimanStatus] = useState("all");
  const [riwayatFilter, setRiwayatFilter] = useState({
    periode: "all",
    komoditas: "all",
    pembeli: "all",
  });
  const [riwayatPage, setRiwayatPage] = useState(1);
  const [detailRef, setDetailRef] = useState<string | null>(null);
  const [konfirmSelesaiId, setKonfirmSelesaiId] = useState<string | null>(null);

  const versi = useRef(awal.versi ?? null);
  const antrean = useRef(Promise.resolve());
  useEffect(() => {
    if (data === awal) return;
    antrean.current = antrean.current
      .then(() => simpanJadwalPetani(data, versi.current))
      .then(
        (r) => {
          if (r.ok) versi.current = r.versi;
          setGagalSimpan(!r.ok);
          if (!r.ok)
            toast.galat(
              "Gagal menyimpan perubahan jadwal. Muat ulang halaman lalu coba kembali.",
            );
        },
        () => {
          setGagalSimpan(true);
          toast.galat(
            "Gagal menyimpan perubahan jadwal. Periksa koneksi lalu coba kembali.",
          );
        },
      );
    // Hanya perubahan `data` yang disimpan: `awal` ikut berganti setelah revalidatePath.
  }, [data]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailRef(null);
        setKonfirmSelesaiId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const kpi = hitungKpi(data);
  const detail = detailRef ? buatDetail(data, detailRef) : null;
  const buktiDetail =
    detail && detailRef?.startsWith("riwayat:")
      ? data.historyShipments.find(
          (r) => r.id === detailRef.slice("riwayat:".length),
        )?.proof
      : undefined;
  const ruteRencana =
    detail && detailRef?.startsWith("persiapan:")
      ? rute[detail.pesanan.kesepakatan]
      : undefined;
  const lokasi = cuaca.kota
    ? rapikan(cuaca.kota)
    : profil?.admin2
      ? rapikan(profil.admin2)
      : profil?.admin1
        ? rapikan(profil.admin1)
        : "Lokasi";

  const jumlahTab: Record<TabId, number> = {
    kalender: data.calendarEvents.length,
    persiapan: data.prepOrders.length,
    pengiriman: data.activeShipments.length,
    riwayat: data.historyShipments.length,
  };

  const volDalamPersiapan = data.prepOrders
    .filter((o) => ["Dalam persiapan", "Sebagian siap"].includes(o.status))
    .reduce((sum, o) => sum + o.totalVol, 0);
  const ruteAktifPertama = data.activeShipments.find(
    (s) => s.status === "Dalam perjalanan",
  );

  const [tahun, bulan] = bulanTahun.split("-").map(Number);
  const namaBulan = `${NAMA_BULAN[bulan - 1]} ${tahun}`;
  const pindahBulan = (langkah: number) => {
    setBulanTahun((b) => geserBulan(b, langkah));
    setSelectedDay(1);
  };
  const hariPertama =
    (new Date(Date.UTC(tahun, bulan - 1, 1)).getUTCDay() + 6) % 7;
  const jumlahHari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();

  const { agendaBulanAda, tahunOpsi, tahunAdaAgenda } = useMemo(() => {
    const bulanSet = new Set<number>();
    const tahunSet = new Set<number>();
    const nowYear = Number(hariIni.slice(0, 4));
    const listTahun = new Set<number>([
      nowYear - 1,
      nowYear,
      nowYear + 1,
      tahun,
    ]);
    for (const e of data.calendarEvents) {
      const m = e.dateLabel.match(/([A-Za-z]+)\s+(\d{4})$/);
      if (!m) continue;
      const idxB = NAMA_BULAN.indexOf(m[1]) + 1;
      const thn = Number(m[2]);
      if (thn) {
        tahunSet.add(thn);
        listTahun.add(thn);
      }
      if (thn === tahun && idxB > 0) bulanSet.add(idxB);
    }
    return {
      agendaBulanAda: bulanSet,
      tahunOpsi: [...listTahun].sort((a, b) => a - b),
      tahunAdaAgenda: tahunSet,
    };
  }, [data.calendarEvents, hariIni, tahun]);

  const acaraSemuaBulanIni = data.calendarEvents.filter((e) =>
    e.dateLabel.endsWith(` ${namaBulan}`),
  );
  const jenisKalenderAda = new Set<string>(
    acaraSemuaBulanIni.map((e) => e.type),
  );
  const jenisKalenderUrut = [
    ...FILTER_KALENDER.filter(
      (j): j is JenisKalender => j !== "all" && jenisKalenderAda.has(j),
    ),
    ...[...jenisKalenderAda].filter(
      (j): j is JenisKalender => !FILTER_KALENDER.includes(j as FilterKalender),
    ),
  ];
  const jenisKalenderAktif: FilterKalender =
    jenisKalender === "all" || jenisKalenderAda.has(jenisKalender)
      ? jenisKalender
      : "all";
  const acaraBulanIni = acaraSemuaBulanIni.filter(
    (e) => jenisKalenderAktif === "all" || e.type === jenisKalenderAktif,
  );
  const acaraHariIni = acaraBulanIni.filter((e) => e.day === selectedDay);

  const urutanStatusPersiapan = [
    "Belum dimulai",
    "Sebagian siap",
    "Dalam persiapan",
    "Siap dikirim",
  ];
  const dotStatusPersiapan = (status: string) =>
    status === "Siap dikirim"
      ? "bg-[#27642A]"
      : status === "Dalam persiapan"
        ? "bg-[#161917]"
        : status === "Sebagian siap"
          ? "bg-[#858585]"
          : status === "Belum dimulai"
            ? "bg-[#ACB3AB]"
            : "bg-[#858585]";
  const persiapanStatusAda = new Set(data.prepOrders.map((o) => o.status));
  const statusPersiapanUrut = [
    ...urutanStatusPersiapan.filter((s) => persiapanStatusAda.has(s)),
    ...[...persiapanStatusAda].filter(
      (s) => !urutanStatusPersiapan.includes(s),
    ),
  ];
  const persiapanStatusAktif =
    persiapanStatus === "all" || persiapanStatusAda.has(persiapanStatus)
      ? persiapanStatus
      : "all";
  const persiapanItems = data.prepOrders.filter(
    (o) => persiapanStatusAktif === "all" || o.status === persiapanStatusAktif,
  );

  const urutanStatusPengiriman = [
    "Dalam perjalanan",
    "Tiba di tujuan",
    "Diterima pembeli",
    "Bermasalah",
  ];
  const dotStatusPengiriman = (status: string) =>
    status === "Diterima pembeli"
      ? "bg-[#27642A]"
      : status === "Dalam perjalanan"
        ? "bg-[#161917]"
        : status === "Bermasalah"
          ? "bg-[#B3261E]"
          : "bg-[#858585]";
  const pengirimanStatusAda = new Set(
    data.activeShipments.map((s) => s.status),
  );
  const statusPengirimanUrut = [
    ...urutanStatusPengiriman.filter((s) => pengirimanStatusAda.has(s)),
    ...[...pengirimanStatusAda].filter(
      (s) => !urutanStatusPengiriman.includes(s),
    ),
  ];
  const pengirimanStatusAktif =
    pengirimanStatus === "all" || pengirimanStatusAda.has(pengirimanStatus)
      ? pengirimanStatus
      : "all";
  const pengirimanItems = data.activeShipments.filter(
    (s) =>
      pengirimanStatusAktif === "all" || s.status === pengirimanStatusAktif,
  );

  const periodeUnik = [...new Set(data.historyShipments.map((r) => r.period))];
  const komoditasUnik = [
    ...new Set(data.historyShipments.map((r) => r.commodity)),
  ];
  const pembeliUnik = [...new Set(data.historyShipments.map((r) => r.buyer))];

  const periodeAktif =
    riwayatFilter.periode === "all" ||
    periodeUnik.includes(riwayatFilter.periode)
      ? riwayatFilter.periode
      : "all";
  const komoditasAktif =
    riwayatFilter.komoditas === "all" ||
    komoditasUnik.includes(riwayatFilter.komoditas)
      ? riwayatFilter.komoditas
      : "all";
  const pembeliAktif =
    riwayatFilter.pembeli === "all" ||
    pembeliUnik.includes(riwayatFilter.pembeli)
      ? riwayatFilter.pembeli
      : "all";

  const riwayatRows = data.historyShipments.filter(
    (r) =>
      (periodeAktif === "all" || r.period === periodeAktif) &&
      (komoditasAktif === "all" || r.commodity === komoditasAktif) &&
      (pembeliAktif === "all" || r.buyer === pembeliAktif),
  );
  const totalBiaya = riwayatRows.reduce((sum, r) => sum + r.cost, 0);
  const totalHalamanRiwayat = Math.max(
    1,
    Math.ceil(riwayatRows.length / PER_HALAMAN_RIWAYAT),
  );
  const halamanRiwayatAman = Math.min(riwayatPage, totalHalamanRiwayat);
  const awalRiwayat = (halamanRiwayatAman - 1) * PER_HALAMAN_RIWAYAT;
  const akhirRiwayat = Math.min(
    awalRiwayat + PER_HALAMAN_RIWAYAT,
    riwayatRows.length,
  );
  const riwayatHalaman = riwayatRows.slice(awalRiwayat, akhirRiwayat);

  const opsiKalender: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Aktivitas",
      dot: "bg-[#3D8B40]",
      count: acaraSemuaBulanIni.length,
    },
    ...jenisKalenderUrut.map((jenis) => ({
      value: jenis,
      label: jenis,
      dot:
        jenis === "Panen" || jenis === "Pengiriman"
          ? "bg-[#27642A]"
          : jenis === "Pengambilan"
            ? "bg-[#3D8B40]"
            : jenis === "Penerimaan"
              ? "bg-[#858585]"
              : "bg-[#161917]",
      count: acaraSemuaBulanIni.filter((e) => e.type === jenis).length,
    })),
  ];

  const opsiPersiapan: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Status",
      dot: "bg-[#3D8B40]",
      count: data.prepOrders.length,
    },
    ...statusPersiapanUrut.map((val) => ({
      value: val,
      label: val,
      dot: dotStatusPersiapan(val),
      count: data.prepOrders.filter((o) => o.status === val).length,
    })),
  ];

  const opsiPengiriman: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Status",
      dot: "bg-[#3D8B40]",
      count: data.activeShipments.length,
    },
    ...statusPengirimanUrut.map((val) => ({
      value: val,
      label: val,
      dot: dotStatusPengiriman(val),
      count: data.activeShipments.filter((s) => s.status === val).length,
    })),
  ];

  const opsiPeriode: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Periode",
      dot: "bg-[#3D8B40]",
      count: data.historyShipments.length,
    },
    ...periodeUnik.map((v) => ({
      value: v,
      label: v,
      dot: "bg-[#27642A]",
      count: data.historyShipments.filter((r) => r.period === v).length,
    })),
  ];
  const opsiKomoditas: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Komoditas",
      dot: "bg-[#3D8B40]",
      count: data.historyShipments.length,
    },
    ...komoditasUnik.map((v) => ({
      value: v,
      label: v,
      dot: "bg-[#3D8B40]",
      count: data.historyShipments.filter((r) => r.commodity === v).length,
    })),
  ];
  const opsiPembeli: OpsiDropdown[] = [
    {
      value: "all",
      label: "Semua Pembeli",
      dot: "bg-[#3D8B40]",
      count: data.historyShipments.length,
    },
    ...pembeliUnik.map((v) => ({
      value: v,
      label: v,
      dot: "bg-[#161917]",
      count: data.historyShipments.filter((r) => r.buyer === v).length,
    })),
  ];

  const ubahFilterRiwayat = (
    kunci: keyof typeof riwayatFilter,
    nilai: string,
  ) => {
    setRiwayatFilter((f) => ({ ...f, [kunci]: nilai }));
    setRiwayatPage(1);
  };

  const tabAktifMeta = TABS.find(([id]) => id === tab) ?? TABS[0];
  const isToday = (d: number) =>
    hariIni ===
    `${tahun}-${String(bulan).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-white font-rubik text-[#161917]">
      <MobileNavDrawer />

      {/* Sticky Compact Mobile Top Bar (< lg) */}
      <header className="sticky top-0 z-40 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <KapsulWaktuCuaca
          compact
          cuaca={{
            kota: cuaca.kota ? rapikan(cuaca.kota) : "",
            suhu: cuaca.suhu,
            desc: cuaca.desc,
          }}
        />
      </header>

      <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
        {/* Mobile Title + Weather Strip (< lg) */}
        <section className="flex flex-col gap-2 lg:hidden">
          <div>
            <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#161917] sm:text-[22px]">
              Jadwal &amp; Pengiriman
            </h1>
            <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#525652] sm:text-[13px]">
              Siapkan pesanan, kirim, dan pantau sampai diterima pembeli.
            </p>
          </div>
          {cuaca.aktif && (
            <div className="flex items-center gap-2 rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/70 px-3 py-1.5 text-[11px]">
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
                aria-hidden="true"
              >
                <I n="cloud" size={12} />
              </span>
              <span className="min-w-0 truncate">
                <strong className="font-bold text-[#161917]">{lokasi}</strong>
                <span className="mx-1.5 text-[#ACB3AB]">·</span>
                <span className="font-medium tabular-nums text-[#27642A]">
                  {cuaca.suhu ? `${cuaca.suhu} · ${cuaca.desc}` : cuaca.desc}
                </span>
              </span>
            </div>
          )}
        </section>

        {/* Desktop Header (lg+) */}
        <header
          id="workspace-header"
          className="hidden items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4 lg:flex"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] text-[#161917]">
              Jadwal &amp; Pengiriman
            </h1>
            <p className="m-0 text-[14px] leading-5 text-[#525652]">
              Siapkan pesanan, kirim, dan pantau sampai diterima pembeli.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <KapsulWaktuCuaca
              cuaca={{
                kota: cuaca.kota ? rapikan(cuaca.kota) : "",
                suhu: cuaca.suhu,
                desc: cuaca.desc,
              }}
            />
          </div>
        </header>

        {/* 1. Ringkasan 3 Metrik Utama */}
        <section
          id="jadwal-ringkasan"
          aria-label="Ringkasan Jadwal dan Pengiriman"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4"
        >
          {/* KPI 1: Dalam Persiapan */}
          <article className="group relative flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#3D8B40]/50 sm:gap-3 sm:rounded-[20px] sm:p-4">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652] sm:text-xs">
                <span className="sm:hidden">Persiapan</span>
                <span className="hidden sm:inline">Dalam Persiapan</span>
              </span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white transition-colors group-hover:bg-[#3D8B40] sm:h-8 sm:w-8"
                aria-hidden="true"
              >
                <I n="box" size={12} />
              </span>
            </div>
            <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
              <p
                id="kpi-persiapan"
                className="m-0 font-rubik text-lg font-bold leading-none tabular-nums text-[#161917] sm:text-[22px]"
              >
                {kpi.dalamPersiapan}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-1 sm:justify-between">
                <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] sm:px-2.5 sm:text-xs">
                  Sortir &amp; kemas
                </span>
                <span className="hidden text-xs tabular-nums text-[#525652] sm:inline">
                  {`${volDalamPersiapan.toLocaleString("id-ID")} kg total`}
                </span>
              </div>
            </div>
          </article>

          {/* KPI 2: Sedang Berjalan */}
          <article className="group relative flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#3D8B40]/50 sm:gap-3 sm:rounded-[20px] sm:p-4">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#27642A] sm:text-xs">
                <span className="sm:hidden">Berjalan</span>
                <span className="hidden sm:inline">Sedang Berjalan</span>
              </span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white sm:h-8 sm:w-8"
                aria-hidden="true"
              >
                <I n="truck" size={12} />
              </span>
            </div>
            <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
              <p
                id="kpi-kirim-jalan"
                className="m-0 font-rubik text-lg font-bold leading-none tabular-nums text-[#161917] sm:text-[22px]"
              >
                {kpi.sedangBerjalan}
              </p>
              <div className="flex flex-wrap items-center justify-end gap-1 sm:justify-between">
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#3D8B40]/25 bg-[#3D8B40]/5 px-2 py-0.5 text-[10px] font-semibold text-[#27642A] sm:gap-1.5 sm:px-2.5 sm:text-xs">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                    aria-hidden="true"
                  />
                  Dalam Rute
                </span>
                <span className="hidden max-w-[140px] truncate text-xs text-[#525652] sm:inline">
                  {ruteAktifPertama
                    ? `${ruteAktifPertama.origin} → ${ruteAktifPertama.destination}`
                    : "Belum ada rute"}
                </span>
              </div>
            </div>
          </article>

          {/* KPI 3: Tunggu Konfirmasi (Dark Obsidian-Forest Highlight Card) */}
          <article className="relative col-span-2 flex items-center justify-between gap-3 overflow-hidden rounded-[16px] bg-gradient-to-br from-[#161917] via-[#161917] to-[#1F2E21] p-3.5 shadow-[0_10px_24px_rgba(22,25,23,0.16)] sm:col-span-1 sm:flex-col sm:items-stretch sm:justify-between sm:rounded-[20px] sm:p-4">
            <div
              className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full border border-white/10 sm:h-28 sm:w-28"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center gap-3 sm:flex-row-reverse sm:justify-between sm:gap-2">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white shadow-[0_3px_10px_rgba(61,139,64,0.4)]"
                aria-hidden="true"
              >
                <I n="check" size={14} strokeWidth={2.4} />
              </span>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/75 sm:text-xs">
                  Tunggu Konfirmasi
                </span>
                <p
                  id="kpi-tunggu-konfirmasi"
                  className="m-0 mt-0.5 font-rubik text-lg font-bold leading-none tabular-nums text-white sm:hidden"
                >
                  {kpi.tungguKonfirmasi}
                </p>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 sm:flex-col sm:items-stretch sm:gap-1.5">
              <p className="m-0 hidden font-rubik text-[22px] font-bold leading-none tabular-nums text-white sm:block">
                {kpi.tungguKonfirmasi}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-white sm:text-xs">
                  Menunggu bukti
                </span>
                <span className="hidden whitespace-nowrap text-xs text-white/70 sm:inline">
                  Tiba di tujuan
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* 2. Unified Operational Workspace Panel */}
        <main className="flex flex-col gap-4">
          <section className="flex flex-col rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]">
            {/* Panel Header with Segmented Pill Switcher */}
            <div className="flex flex-col gap-3 rounded-t-[20px] border-b border-[#E5E8E3] bg-white px-4 py-3.5 sm:px-5 sm:py-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex shrink-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="panel-active-title"
                    className="m-0 font-rubik text-[15px] font-bold text-[#161917] sm:text-base"
                  >
                    {tabAktifMeta[1]}
                  </h2>
                  <span
                    id="panel-active-count"
                    className="text-xs font-medium tabular-nums text-[#525652]"
                  >
                    {`· ${labelJumlahPanel(tab, jumlahTab[tab])}`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#525652]">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                      aria-hidden="true"
                    />
                    <span>Siap</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917]"
                      aria-hidden="true"
                    />
                    <span>Proses</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#858585]"
                      aria-hidden="true"
                    />
                    <span>Rencana</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B3261E]"
                      aria-hidden="true"
                    />
                    <span>Kendala</span>
                  </span>
                </div>
              </div>

              <div
                id="sched-tabs"
                role="tablist"
                aria-label="Submenu Jadwal dan Pengiriman"
                className="grid grid-cols-2 gap-1 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5] p-1 sm:flex sm:flex-wrap sm:items-center xl:flex-nowrap xl:rounded-full"
              >
                {TABS.map(([id, label, title]) => {
                  const aktif = tab === id;
                  const labelSingkat =
                    id === "persiapan"
                      ? "Persiapan"
                      : id === "riwayat"
                        ? "Riwayat"
                        : label;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={aktif}
                      title={title}
                      onClick={() => setTab(id)}
                      className={`inline-flex cursor-pointer items-center justify-between gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:justify-center sm:py-1 ${
                        aktif
                          ? "bg-[#161917] text-white"
                          : "text-[#525652] hover:text-[#161917]"
                      }`}
                    >
                      <span>
                        <span className="sm:hidden">{labelSingkat}</span>
                        <span className="hidden sm:inline">{label}</span>
                      </span>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                          aktif
                            ? "border-white/20 bg-white/15 text-white"
                            : "border-[#E5E8E3] bg-white text-[#161917]"
                        }`}
                      >
                        {jumlahTab[id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {gagalSimpan && (
              <div className="border-b border-[#E5E8E3] px-4 py-2.5 sm:px-5">
                <BannerNotif
                  varian="galat"
                  onTutup={() => setGagalSimpan(false)}
                >
                  Gagal menyimpan perubahan. Muat ulang halaman lalu coba
                  kembali.
                </BannerNotif>
              </div>
            )}

            {/* PANEL A: KALENDER */}
            {tab === "kalender" && (
              <div
                id="panel-kalender"
                role="tabpanel"
                className="grid grid-cols-1 items-stretch gap-4 p-3.5 sm:p-5 lg:grid-cols-2"
              >
                {/* Left Zone: Mini-Calendar */}
                <div className="flex flex-col rounded-[20px] border border-[#E5E8E3] bg-white lg:h-[498px]">
                  <div className="flex shrink-0 flex-col gap-2 rounded-t-[20px] border-b border-[#E5E8E3] bg-[#F6F8F5]/35 p-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-3 sm:py-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <BulanTahunPicker
                        tahun={tahun}
                        bulan={bulan}
                        agendaBulanAda={agendaBulanAda}
                        tahunOpsi={tahunOpsi}
                        tahunAdaAgenda={tahunAdaAgenda}
                        onGeser={pindahBulan}
                        onPilihBulan={(b) => {
                          setBulanTahun(
                            `${tahun}-${String(b).padStart(2, "0")}`,
                          );
                          setSelectedDay(1);
                        }}
                        onPilihTahun={(t) => {
                          setBulanTahun(
                            `${t}-${String(bulan).padStart(2, "0")}`,
                          );
                          setSelectedDay(1);
                        }}
                      />
                      <button
                        type="button"
                        id="cal-today-btn"
                        onClick={() => {
                          setBulanTahun(hariIni.slice(0, 7));
                          setSelectedDay(Number(hariIni.slice(8, 10)));
                        }}
                        className="shrink-0 cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#161917] transition-colors hover:border-[#161917]/30 hover:bg-[#F6F8F5] sm:hidden"
                      >
                        Hari Ini
                      </button>
                    </div>

                    {jenisKalenderUrut.length > 0 && (
                      <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <span className="text-[10.5px] font-medium text-[#525652] sm:hidden">
                          Filter aktivitas
                        </span>
                        <PillDropdown
                          idPrefix="cal-type-filter"
                          ariaLabel="Filter jenis aktivitas kalender"
                          title="Jenis Aktivitas"
                          badgeText={`${jenisKalenderUrut.length} Jenis`}
                          options={opsiKalender}
                          value={jenisKalenderAktif}
                          onChange={(v) =>
                            setJenisKalender(v as FilterKalender)
                          }
                        />
                      </div>
                    )}
                  </div>

                  {/* 7-Column Calendar Grid */}
                  <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4">
                    <div className="mb-1.5 grid shrink-0 grid-cols-7 gap-1 border-b border-[#E5E8E3]/70 pb-2 text-center text-[10.5px] font-semibold uppercase tracking-wider text-[#525652] sm:gap-1.5 sm:text-[11px]">
                      <span>Sen</span>
                      <span>Sel</span>
                      <span>Rab</span>
                      <span>Kam</span>
                      <span>Jum</span>
                      <span className="text-[#858585]">Sab</span>
                      <span className="text-[#858585]">Min</span>
                    </div>
                    <div
                      id="calendar-grid"
                      className="grid grid-cols-7 gap-1 sm:gap-1.5 lg:min-h-0 lg:flex-1 lg:auto-rows-fr"
                    >
                      {Array.from({ length: hariPertama }, (_, i) => (
                        <div
                          key={`kosong-${i}`}
                          className="h-10 sm:h-11 lg:h-full lg:min-h-[44px]"
                        />
                      ))}
                      {Array.from({ length: jumlahHari }, (_, i) => i + 1).map(
                        (d) => {
                          const acaraTgl = acaraBulanIni.filter(
                            (e) => e.day === d,
                          );
                          const dipilih = d === selectedDay;
                          const hariIniTgl = isToday(d);
                          return (
                            <button
                              key={d}
                              type="button"
                              aria-pressed={dipilih}
                              aria-label={`${d} ${namaBulan}${acaraTgl.length > 0 ? `, ${acaraTgl.length} agenda` : ""}`}
                              onClick={() => setSelectedDay(d)}
                              className={`flex h-10 cursor-pointer flex-col items-center justify-between rounded-2xl px-1 py-1.5 transition-all sm:h-11 lg:h-full lg:min-h-[44px] lg:justify-center lg:gap-1.5 ${
                                dipilih
                                  ? "bg-[#161917] text-white shadow-[0_4px_12px_rgba(22,25,23,0.16)]"
                                  : hariIniTgl
                                    ? "bg-[#3D8B40]/10 text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/40 hover:bg-[#3D8B40]/15"
                                    : "bg-transparent text-[#525652] hover:bg-[#F6F8F5]"
                              }`}
                            >
                              <span
                                className={`mt-0.5 text-xs leading-none tabular-nums lg:mt-0 ${
                                  dipilih
                                    ? "font-bold text-white"
                                    : acaraTgl.length > 0 || hariIniTgl
                                      ? "font-bold text-[#161917]"
                                      : "font-medium"
                                }`}
                              >
                                {d}
                              </span>
                              <div className="flex h-1.5 items-center justify-center gap-0.5">
                                {acaraTgl.slice(0, 3).map((ev, idx) => (
                                  <span
                                    key={`${ev.id}-${idx}`}
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      dipilih
                                        ? idx === 1
                                          ? "bg-white/80"
                                          : "bg-[#3D8B40]"
                                        : dotAcara(ev.type, ev.status)
                                    }`}
                                    aria-hidden="true"
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>

                  {/* Legend Footer */}
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-b-[20px] border-t border-[#E5E8E3] bg-[#F6F8F5]/25 px-3 py-2.5 text-[10px] text-[#525652]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#27642A]" />
                        Panen / Kirim
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#161917]" />
                        Persiapan
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#858585]" />
                        Selesai
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#27642A]">
                      <span className="h-2 w-2 rounded-full bg-[#27642A]" />
                      Hari ini
                    </span>
                  </div>
                </div>

                {/* Right Zone: Selected Date Agenda */}
                <div className="flex flex-col rounded-[20px] border border-[#E5E8E3] bg-white lg:h-[498px]">
                  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E5E8E3] px-4 py-3">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <h3
                        id="selected-date-label"
                        className="m-0 truncate font-rubik text-sm font-bold text-[#161917] sm:text-base"
                      >
                        {`${selectedDay} ${namaBulan}`}
                      </h3>
                      <span className="shrink-0 text-xs text-[#525652]">
                        Agenda
                      </span>
                    </div>
                    <span
                      id="selected-date-count"
                      className="shrink-0 text-xs font-semibold tabular-nums text-[#525652]"
                    >
                      {`${acaraHariIni.length} aktivitas`}
                    </span>
                  </div>

                  <div
                    id="selected-date-events"
                    className="stock-scroll flex max-h-[452px] min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3.5 py-3 lg:max-h-none"
                  >
                    {acaraHariIni.length === 0 ? (
                      <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/60 px-4 py-8 text-center">
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#858585] ring-1 ring-inset ring-[#E5E8E3]"
                          aria-hidden="true"
                        >
                          <I n="calendar" size={16} />
                        </span>
                        <p className="m-0 text-xs text-[#525652]">
                          Tidak ada aktivitas terjadwal pada tanggal ini.
                        </p>
                      </div>
                    ) : (
                      acaraHariIni.map((ev) => (
                        <article
                          key={ev.id}
                          className="flex shrink-0 flex-col gap-2 rounded-xl border border-[#E5E8E3] bg-[#F6F8F5]/35 p-3 transition-colors hover:border-[#161917]/20 hover:bg-[#F6F8F5]/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:rounded-[16px] sm:py-2.5"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-1">
                            <div className="flex items-start justify-between gap-2 sm:flex-wrap sm:items-center sm:justify-start sm:gap-1.5">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${dotAcara(ev.type, ev.status)}`}
                                  aria-hidden="true"
                                />
                                <h4 className="m-0 font-rubik text-[12.5px] font-bold leading-snug text-[#161917] sm:text-sm">
                                  {ev.title}
                                </h4>
                              </div>
                              <span
                                className={`${badgeClass(ev.status)} shrink-0`}
                              >
                                {ev.status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pl-3.5 sm:block">
                              <p className="m-0 min-w-0 text-[11px] leading-snug text-[#525652] sm:text-xs">
                                <span className="hidden sm:inline">
                                  {ev.type} ·{" "}
                                </span>
                                <span className="font-medium text-[#161917]">
                                  {ev.commodity}
                                </span>{" "}
                                ·{" "}
                                <span className="font-semibold tabular-nums text-[#161917]">
                                  {ev.volume}
                                </span>{" "}
                                · {ev.location}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailRef(`${ev.refType}:${ev.refId}`)
                                }
                                className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[#27642A] hover:text-[#4A9128] sm:hidden"
                              >
                                <span>Detail</span>
                                <I
                                  n="chevronRight"
                                  size={12}
                                  strokeWidth={2.2}
                                />
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailRef(`${ev.refType}:${ev.refId}`)
                            }
                            className="hidden shrink-0 cursor-pointer items-center gap-0.5 text-xs font-semibold text-[#27642A] hover:text-[#4A9128] sm:inline-flex"
                          >
                            <span>Detail</span>
                            <I n="chevronRight" size={13} strokeWidth={2.2} />
                          </button>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* PANEL B: PERSIAPAN PESANAN */}
            {tab === "persiapan" && (
              <div
                id="panel-persiapan"
                role="tabpanel"
                className="flex flex-col"
              >
                <div className="flex items-center justify-between gap-2.5 border-b border-[#E5E8E3] bg-white px-4 py-3 sm:px-5">
                  <p className="m-0 min-w-0 flex-1 text-[11px] leading-snug text-[#525652] sm:text-xs">
                    Pantau progres sortir, timbang, pengemasan, dan kesiapan
                    stok sebelum pesanan dikirim.
                  </p>
                  {statusPersiapanUrut.length > 0 && (
                    <PillDropdown
                      idPrefix="persiapan-status"
                      ariaLabel="Filter status persiapan"
                      title="Status Persiapan"
                      badgeText={`${statusPersiapanUrut.length} Status`}
                      options={opsiPersiapan}
                      value={persiapanStatusAktif}
                      onChange={setPersiapanStatus}
                      showTriggerCount={false}
                    />
                  )}
                </div>

                <div
                  id="persiapan-grid"
                  className="flex flex-col gap-3 rounded-b-[20px] bg-[#F6F8F5]/30 p-3.5 sm:p-5"
                >
                  {persiapanItems.length === 0 ? (
                    <div className="rounded-[20px] border border-[#E5E8E3] bg-white p-6 text-center text-xs text-[#525652]">
                      Tidak ada pesanan dengan status tersebut.
                    </div>
                  ) : (
                    persiapanItems.map((o) => {
                      const pct =
                        o.totalVol > 0
                          ? Math.round((o.readyVol / o.totalVol) * 100)
                          : 0;
                      const jmlSelesai = o.steps.filter((s) => s.done).length;
                      return (
                        <article
                          key={o.id}
                          className="flex flex-col gap-3.5 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-colors hover:border-[#161917]/20 sm:p-5"
                        >
                          <div className="flex items-start justify-between gap-2 sm:flex-wrap sm:gap-3">
                            <div className="flex min-w-0 flex-col gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#161917] sm:px-2.5 sm:text-[11px]">
                                  #{o.id}
                                </span>
                                <span className={badgeClass(o.status)}>
                                  {o.status}
                                </span>
                                {o.grade && o.grade !== "-" && (
                                  <span className="hidden rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#525652] sm:inline-flex">
                                    {o.grade}
                                  </span>
                                )}
                              </div>
                              <div className="hidden flex-wrap items-baseline gap-x-2.5 gap-y-0.5 sm:flex">
                                <h3 className="m-0 font-rubik text-lg font-bold text-[#161917]">
                                  {o.commodity}
                                </h3>
                                <span className="text-xs text-[#525652]">
                                  {o.buyer}
                                </span>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              {(o.storage !== "-" || o.packing !== "-") && (
                                <div className="hidden flex-col gap-0.5 text-right sm:flex">
                                  {o.storage && o.storage !== "-" && (
                                    <span className="text-[11px] font-semibold text-[#161917]">
                                      {o.storage}
                                    </span>
                                  )}
                                  {o.packing && o.packing !== "-" && (
                                    <span className="text-[11px] text-[#525652]">
                                      {o.packing}
                                    </span>
                                  )}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setDetailRef(`persiapan:${o.id}`)
                                }
                                className="shrink-0 cursor-pointer rounded-full bg-[#161917] px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#3D8B40] sm:px-4 sm:py-1.5"
                              >
                                Detail
                              </button>
                            </div>
                          </div>

                          <div className="min-w-0 sm:hidden">
                            <h3 className="m-0 font-rubik text-[14px] font-bold leading-snug text-[#161917]">
                              {o.commodity}
                            </h3>
                            <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                              {o.grade && o.grade !== "-"
                                ? `${o.buyer} · ${o.grade}`
                                : o.buyer}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12">
                            {/* Volume & Progress */}
                            <div className="flex flex-col justify-between gap-2.5 rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/65 p-3.5 lg:col-span-4">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Kesiapan Stok
                                </span>
                                <div className="flex items-baseline gap-1.5 tabular-nums">
                                  <span className="text-sm font-bold text-[#27642A]">
                                    {pct}%
                                  </span>
                                  <span className="text-[11px] text-[#525652]">
                                    {`(${o.readyVol}/${o.totalVol} kg)`}
                                  </span>
                                </div>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full border border-[#E5E8E3]/60 bg-white">
                                <div
                                  className="h-full rounded-full bg-[#3D8B40] transition-all duration-300"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525652]">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]" />
                                  Siap{" "}
                                  <strong className="tabular-nums text-[#161917]">
                                    {o.readyVol} kg
                                  </strong>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#858585]" />
                                  Sisa{" "}
                                  <strong className="tabular-nums text-[#161917]">
                                    {o.pendingVol} kg
                                  </strong>
                                </span>
                                <span className="tabular-nums">
                                  Batas{" "}
                                  <strong className="text-[#161917]">
                                    {o.deadline}
                                  </strong>
                                </span>
                              </div>
                            </div>

                            {/* Interactive 4-Step Checklist */}
                            <div className="flex flex-col justify-between gap-2.5 rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/35 p-3.5 lg:col-span-8">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Tahapan Persiapan
                                </span>
                                <span className="text-[11px] font-semibold tabular-nums text-[#161917]">
                                  {`${jmlSelesai}/${o.steps.length} selesai`}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
                                {o.steps.map((s, idx) => (
                                  <label
                                    key={s.label}
                                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${
                                      s.done
                                        ? "border-[#3D8B40]/30 bg-[#EBF5E9]/45 text-[#161917]"
                                        : "border-[#E5E8E3] bg-white text-[#525652] hover:border-[#3D8B40]/45 hover:text-[#161917]"
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={s.done}
                                      onChange={(e) =>
                                        setData((d) =>
                                          perbaruiTahapanPersiapan(
                                            d,
                                            o.id,
                                            idx,
                                            e.target.checked,
                                          ),
                                        )
                                      }
                                      className="sr-only"
                                    />
                                    <span
                                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                        s.done
                                          ? "bg-[#27642A] text-white"
                                          : "border border-[#E5E8E3] bg-white"
                                      }`}
                                      aria-hidden="true"
                                    >
                                      {s.done && (
                                        <I
                                          n="check"
                                          size={10}
                                          strokeWidth={3}
                                        />
                                      )}
                                    </span>
                                    <span className="text-[11px] font-semibold leading-tight">
                                      {s.label}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>

                          {o.steps.every((s) => s.done) && (
                            <FormKirim
                              rute={rute[o.dealId]}
                              kirim={(angkut) =>
                                setData((d) =>
                                  kirimPesanan(
                                    d,
                                    o.id,
                                    tanggalJakarta(),
                                    angkut,
                                  ),
                                )
                              }
                            />
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* PANEL C: PENGIRIMAN */}
            {tab === "pengiriman" && (
              <div
                id="panel-pengiriman"
                role="tabpanel"
                className="flex flex-col"
              >
                <div className="flex items-center justify-between gap-2.5 border-b border-[#E5E8E3] bg-white px-4 py-3 sm:px-5">
                  <p className="m-0 min-w-0 flex-1 text-[11px] leading-snug text-[#525652] sm:text-xs">
                    <span className="sm:hidden">
                      Status <strong>Diterima</strong> wajib nama &amp; catatan
                      penerima.
                    </span>
                    <span className="hidden sm:inline">
                      Pengiriman dibuat dari kesepakatan penjualan tercatat.
                      Status <strong>Diterima pembeli</strong> mensyaratkan nama
                      penerima dan catatan penerimaan.
                    </span>
                  </p>
                  {statusPengirimanUrut.length > 0 && (
                    <PillDropdown
                      idPrefix="pengiriman-status"
                      ariaLabel="Filter status pengiriman"
                      title="Status Pengiriman"
                      badgeText={`${statusPengirimanUrut.length} Status`}
                      options={opsiPengiriman}
                      value={pengirimanStatusAktif}
                      onChange={setPengirimanStatus}
                      showTriggerCount={false}
                    />
                  )}
                </div>

                <div
                  id="pengiriman-grid"
                  className="flex flex-col gap-3 rounded-b-[20px] bg-[#F6F8F5]/30 p-3.5 sm:p-5"
                >
                  {pengirimanItems.length === 0 ? (
                    <div className="rounded-[20px] border border-[#E5E8E3] bg-white p-6 text-center text-xs text-[#525652]">
                      Tidak ada pengiriman dengan status tersebut.
                    </div>
                  ) : (
                    pengirimanItems.map((s) => (
                      <article
                        key={s.id}
                        className="flex flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-colors hover:border-[#161917]/20 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#161917]">
                                #{s.id}
                              </span>
                              <span className="rounded-full bg-[#F6F8F5]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#525652]">
                                {`Kesepakatan ${s.dealId}`}
                              </span>
                              <span className={badgeClass(s.status)}>
                                {s.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="m-0 font-rubik text-base font-bold text-[#161917]">
                                {s.commodity}
                              </h3>
                              <span className="rounded-full border border-[#3D8B40]/20 bg-[#3D8B40]/5 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#27642A]">
                                {s.volume}
                              </span>
                              <span className="text-xs text-[#525652]">
                                · {s.buyer}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                            {s.status === "Dalam perjalanan" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setData((d) =>
                                    tandaiTiba(d, s.id, tanggalJakarta()),
                                  )
                                }
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-3.5 py-2 text-xs font-semibold text-[#161917] transition-colors hover:border-[#161917]/40 sm:flex-none sm:py-1.5"
                              >
                                <I n="pin" size={12} strokeWidth={2.2} />
                                <span>Sudah Tiba</span>
                              </button>
                            )}
                            {s.status === "Diterima pembeli" && (
                              <button
                                type="button"
                                onClick={() => setKonfirmSelesaiId(s.id)}
                                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#27642A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128] sm:flex-none sm:py-1.5"
                              >
                                <I n="check" size={12} strokeWidth={2.6} />
                                <span>Selesai</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDetailRef(`pengiriman:${s.id}`)}
                              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-[#161917] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D8B40] sm:py-1.5"
                            >
                              <span>Detail</span>
                              <I n="chevronRight" size={12} strokeWidth={2.4} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                          {/* Route & Schedule */}
                          <div className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/45 p-3 lg:col-span-7">
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#161917]"
                                  aria-hidden="true"
                                />
                                <div className="flex min-w-0 flex-col">
                                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                    Asal
                                  </span>
                                  <span className="truncate text-xs font-bold text-[#161917]">
                                    {s.origin && s.origin !== "-"
                                      ? s.origin
                                      : "—"}
                                  </span>
                                </div>
                              </div>
                              <div
                                className="flex w-7 shrink-0 items-center gap-1 sm:w-14"
                                aria-hidden="true"
                              >
                                <span className="hidden h-px flex-1 bg-[#E5E8E3] sm:block" />
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#525652] mx-auto">
                                  <I
                                    n="chevronRight"
                                    size={10}
                                    strokeWidth={2.4}
                                  />
                                </span>
                                <span className="hidden h-px flex-1 bg-[#E5E8E3] sm:block" />
                              </div>
                              <div className="flex min-w-0 items-center justify-end gap-2 text-right">
                                <div className="flex min-w-0 flex-col">
                                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                    Tujuan
                                  </span>
                                  <span className="truncate text-xs font-bold text-[#161917]">
                                    {s.destination}
                                  </span>
                                </div>
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3D8B40] ring-4 ring-[#3D8B40]/15"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 border-t border-[#E5E8E3]/70 pt-2.5 text-xs">
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Berangkat
                                </span>
                                <span className="font-semibold tabular-nums text-[#161917]">
                                  {s.departDate}
                                </span>
                              </div>
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Estimasi Tiba
                                </span>
                                <span className="font-semibold tabular-nums text-[#161917]">
                                  {s.etaDate && s.etaDate !== "-"
                                    ? s.etaDate
                                    : "—"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Transport & Cost */}
                          <div className="flex flex-col justify-between gap-3 rounded-[16px] border border-[#3D8B40]/20 bg-[#3D8B40]/5 p-3 lg:col-span-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#3D8B40]/20 bg-white text-[#27642A]"
                                  aria-hidden="true"
                                >
                                  <I n="truck" size={14} />
                                </span>
                                <div className="flex min-w-0 flex-col gap-0.5">
                                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                    Transportasi
                                  </span>
                                  <span className="truncate text-xs font-bold text-[#161917]">
                                    {s.transport}
                                  </span>
                                </div>
                              </div>
                              <div className="flex shrink-0 flex-col items-end gap-0.5">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#374631]">
                                  Biaya Kirim
                                </span>
                                <span className="text-sm font-bold tabular-nums text-[#27642A]">
                                  {s.cost}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-[#3D8B40]/15 pt-2.5 text-[11px] text-[#525652]">
                              <span className="truncate">
                                {s.status === "Dalam perjalanan"
                                  ? "Menunggu barang tiba di tujuan"
                                  : s.status === "Tiba di tujuan"
                                    ? "Menunggu pencatatan penerimaan"
                                    : "Siap diarsipkan ke riwayat"}
                              </span>
                              <span className="shrink-0 font-semibold text-[#374631]">
                                {s.dealId}
                              </span>
                            </div>
                          </div>
                        </div>

                        {s.status === "Tiba di tujuan" && (
                          <FormTerima
                            terima={(nama, catatan) =>
                              setData((d) =>
                                terimaPembeli(
                                  d,
                                  s.id,
                                  tanggalJakarta(),
                                  nama,
                                  catatan,
                                ),
                              )
                            }
                          />
                        )}

                        {s.status === "Diterima pembeli" && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[#3D8B40]/25 bg-[#3D8B40]/5 px-3.5 py-2.5 text-xs">
                            <span className="min-w-0 font-medium text-[#27642A]">
                              {[...s.timeline]
                                .reverse()
                                .find((t) => t.text.startsWith("Diterima "))
                                ?.text ?? "Penerimaan tercatat"}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setData((d) =>
                                  ubahBuktiPengiriman(
                                    d,
                                    s.id,
                                    "buyerConfirm",
                                    false,
                                  ),
                                )
                              }
                              className="shrink-0 cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[11px] font-semibold text-[#525652] transition-colors hover:border-[#161917]/30 hover:text-[#161917]"
                            >
                              Koreksi
                            </button>
                          </div>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* PANEL D: RIWAYAT PENGIRIMAN */}
            {tab === "riwayat" && (
              <div id="panel-riwayat" role="tabpanel" className="flex flex-col">
                <div className="flex flex-col gap-2.5 border-b border-[#E5E8E3] bg-white px-4 py-3 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex items-center justify-between gap-2.5 xl:contents">
                    <p className="m-0 min-w-0 flex-1 text-[11px] leading-snug text-[#525652] sm:text-xs xl:order-1 xl:flex-none">
                      Arsip selesai &amp; rincian biaya kirim.
                    </p>

                    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-1 text-[11px] sm:px-3 sm:py-1.5 sm:text-xs xl:order-3">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#525652]">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                          aria-hidden="true"
                        />
                        Total Biaya:
                      </span>
                      <strong
                        id="riwayat-total-biaya"
                        className="whitespace-nowrap font-bold tabular-nums text-[#27642A]"
                      >
                        {`Rp${totalBiaya.toLocaleString("id-ID")}`}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2 xl:order-2 xl:ml-auto xl:shrink-0 xl:flex-nowrap">
                    {periodeUnik.length > 0 && (
                      <PillDropdown
                        idPrefix="riwayat-periode"
                        ariaLabel="Filter periode"
                        title="Periode Pengiriman"
                        badgeText={`${periodeUnik.length} Periode`}
                        options={opsiPeriode}
                        value={periodeAktif}
                        onChange={(v) => ubahFilterRiwayat("periode", v)}
                        icon="calendar"
                        showTriggerCount={false}
                        fullWidthMobile
                      />
                    )}
                    {komoditasUnik.length > 0 && (
                      <PillDropdown
                        idPrefix="riwayat-komoditas"
                        ariaLabel="Filter komoditas"
                        title="Filter Komoditas"
                        badgeText={`${komoditasUnik.length} Komoditas`}
                        options={opsiKomoditas}
                        value={komoditasAktif}
                        onChange={(v) => ubahFilterRiwayat("komoditas", v)}
                        showTriggerCount={false}
                        fullWidthMobile
                      />
                    )}
                    {pembeliUnik.length > 0 && (
                      <PillDropdown
                        idPrefix="riwayat-pembeli"
                        ariaLabel="Filter pembeli"
                        title="Filter Pembeli"
                        badgeText={`${pembeliUnik.length} Pembeli`}
                        options={opsiPembeli}
                        value={pembeliAktif}
                        onChange={(v) => ubahFilterRiwayat("pembeli", v)}
                        showTriggerCount={false}
                        fullWidthMobile
                        className={
                          periodeUnik.length > 0 && komoditasUnik.length > 0
                            ? "col-span-2 sm:col-span-1"
                            : ""
                        }
                      />
                    )}
                    {(periodeAktif !== "all" ||
                      komoditasAktif !== "all" ||
                      pembeliAktif !== "all") && (
                      <button
                        type="button"
                        onClick={() => {
                          setRiwayatFilter({
                            periode: "all",
                            komoditas: "all",
                            pembeli: "all",
                          });
                          setRiwayatPage(1);
                        }}
                        className="col-span-2 shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#B3261E] transition-colors hover:border-[#B3261E]/40 hover:bg-[#B3261E]/5 sm:w-auto"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-b-[20px] bg-[#F6F8F5]/30 p-3.5 sm:p-5">
                  <div className="overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]">
                    {/* Mobile Cards (< md) */}
                    <div className="flex flex-col gap-2.5 p-3 md:hidden">
                      {riwayatHalaman.length === 0 ? (
                        <p className="m-0 py-6 text-center text-xs text-[#525652]">
                          Tidak ada riwayat pengiriman yang cocok.
                        </p>
                      ) : (
                        riwayatHalaman.map((r) => (
                          <article
                            key={r.id}
                            className="flex flex-col gap-2.5 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#161917]">
                                  #{r.id}
                                </span>
                                <span className={badgeClass(r.status)}>
                                  {r.status}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setDetailRef(`riwayat:${r.id}`)}
                                className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917]/35"
                              >
                                Detail &gt;
                              </button>
                            </div>
                            <div className="min-w-0">
                              <p className="m-0 text-[13px] font-semibold leading-snug text-[#161917]">
                                {r.buyer}
                              </p>
                              <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                                {r.commodity} ·{" "}
                                <strong className="tabular-nums text-[#161917]">
                                  {r.volume}
                                </strong>
                              </p>
                            </div>
                            <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E5E8E3]/80 bg-[#F6F8F5]/55 px-2.5 py-2 tabular-nums">
                              <div className="min-w-0">
                                <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Kirim
                                </span>
                                <span className="mt-0.5 block whitespace-nowrap text-[10.5px] font-semibold text-[#161917]">
                                  {r.shipDate}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Terima
                                </span>
                                <span className="mt-0.5 block whitespace-nowrap text-[10.5px] font-semibold text-[#161917]">
                                  {r.recvDate}
                                </span>
                              </div>
                              <div className="min-w-0 text-right">
                                <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-[#525652]">
                                  Biaya Kirim
                                </span>
                                <span className="mt-0.5 block whitespace-nowrap text-[10.5px] font-bold text-[#27642A]">
                                  {r.cost
                                    ? `Rp${r.cost.toLocaleString("id-ID")}`
                                    : "—"}
                                </span>
                              </div>
                            </div>
                          </article>
                        ))
                      )}
                    </div>

                    {/* Desktop/Tablet Table (md+) */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="w-full min-w-[820px] border-collapse text-left">
                        <thead>
                          <tr className="border-b border-[#E5E8E3] bg-[#F6F8F5]/50 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                            <th className="whitespace-nowrap px-4 py-3">
                              ID Pengiriman
                            </th>
                            <th className="whitespace-nowrap px-3 py-3">
                              Pembeli
                            </th>
                            <th className="whitespace-nowrap px-3 py-3">
                              Komoditas
                            </th>
                            <th className="whitespace-nowrap px-3 py-3 text-right">
                              Volume
                            </th>
                            <th className="whitespace-nowrap px-3 py-3">
                              Tanggal Kirim
                            </th>
                            <th className="whitespace-nowrap px-3 py-3">
                              Tanggal Terima
                            </th>
                            <th className="whitespace-nowrap px-3 py-3 text-right">
                              Biaya Kirim
                            </th>
                            <th className="whitespace-nowrap px-3 py-3">
                              Status
                            </th>
                            <th className="px-4 py-3 text-right">
                              <span className="sr-only">Detail</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody
                          id="riwayat-tbody"
                          className="divide-y divide-[#E5E8E3] text-xs"
                        >
                          {riwayatHalaman.length === 0 ? (
                            <tr>
                              <td
                                colSpan={9}
                                className="px-4 py-8 text-center text-xs text-[#525652]"
                              >
                                Tidak ada riwayat pengiriman yang cocok.
                              </td>
                            </tr>
                          ) : (
                            riwayatHalaman.map((r) => (
                              <tr
                                key={r.id}
                                className="transition-colors hover:bg-[#F6F8F5]/50"
                              >
                                <td className="whitespace-nowrap px-4 py-3.5">
                                  <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#161917]">
                                    #{r.id}
                                  </span>
                                </td>
                                <td className="px-3 py-3.5 font-semibold text-[#161917]">
                                  {r.buyer}
                                </td>
                                <td className="px-3 py-3.5 text-[#161917]">
                                  {r.commodity}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums">
                                  {r.volume}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-[#525652]">
                                  {r.shipDate}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-[#525652]">
                                  {r.recvDate}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3.5 text-right font-semibold tabular-nums">
                                  {r.cost
                                    ? `Rp${r.cost.toLocaleString("id-ID")}`
                                    : "-"}
                                </td>
                                <td className="whitespace-nowrap px-3 py-3.5">
                                  <span className={badgeClass(r.status)}>
                                    {r.status}
                                  </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDetailRef(`riwayat:${r.id}`)
                                    }
                                    className="cursor-pointer whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917]/35 hover:bg-[#F6F8F5]"
                                  >
                                    Detail &gt;
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E5E8E3] bg-[#F6F8F5]/30 px-3.5 py-2.5 text-[11px] text-[#525652] sm:px-4 sm:py-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span>
                          Menampilkan{" "}
                          <strong
                            id="riwayat-visible-count"
                            className="font-semibold tabular-nums text-[#161917]"
                          >
                            {riwayatRows.length === 0
                              ? "0 riwayat pengiriman"
                              : `${awalRiwayat + 1}–${akhirRiwayat} dari ${riwayatRows.length} riwayat pengiriman`}
                          </strong>
                        </span>
                        <span
                          className="hidden h-3.5 w-px bg-[#E5E8E3] sm:block"
                          aria-hidden="true"
                        />
                        <span className="hidden text-[#525652] sm:inline">
                          Semua catatan penerimaan tersimpan
                        </span>
                      </div>
                      <nav
                        aria-label="Navigasi halaman riwayat pengiriman"
                        className="inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
                      >
                        <button
                          type="button"
                          aria-label="Halaman sebelumnya"
                          disabled={halamanRiwayatAman <= 1}
                          onClick={() =>
                            setRiwayatPage((p) => Math.max(1, p - 1))
                          }
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
                        >
                          <I n="chevronLeft" size={13} strokeWidth={2.2} />
                        </button>
                        <span className="border-x border-[#E5E8E3] px-2.5 py-1 text-[11px] font-semibold leading-none tabular-nums text-[#161917]">
                          {halamanRiwayatAman} / {totalHalamanRiwayat}
                        </span>
                        <button
                          type="button"
                          aria-label="Halaman berikutnya"
                          disabled={halamanRiwayatAman >= totalHalamanRiwayat}
                          onClick={() =>
                            setRiwayatPage((p) =>
                              Math.min(totalHalamanRiwayat, p + 1),
                            )
                          }
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
                        >
                          <I n="chevronRight" size={13} strokeWidth={2.2} />
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      {detail && detailRef && (
        <ModalDetail
          detail={detail}
          refId={detailRef}
          ruteRencana={ruteRencana}
          bukti={buktiDetail}
          onTutup={() => setDetailRef(null)}
        />
      )}

      {konfirmSelesaiId && (
        <ModalKonfirmasiSelesai
          shipmentId={konfirmSelesaiId}
          onBatal={() => setKonfirmSelesaiId(null)}
          onKonfirmasi={() => {
            const id = konfirmSelesaiId;
            setKonfirmSelesaiId(null);
            setData((d) => selesaikanPengiriman(d, id, tanggalJakarta()));
          }}
        />
      )}
    </div>
  );
}
