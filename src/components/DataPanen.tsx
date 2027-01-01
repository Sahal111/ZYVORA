"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { hapus, simpanLot, ubahStatus } from "@/app/dasbor/data-panen/actions";
import {
  bacaKg,
  MUTU,
  ringkasPanen,
  STATUS_LOT,
  statusTampil,
  type LotTampil,
  type StatusLot,
} from "@/lib/panen";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";
import { KapsulWaktuCuaca } from "./KapsulWaktuCuaca";
import { BannerNotif, useToast } from "./Notifikasi";

type LahanPilihan = {
  id: string;
  name: string;
  location: string;
  commodity: string;
};

type BarisLot = LotTampil & { status: StatusLot; otomatis: boolean };

type MenuRowState = {
  lot: BarisLot;
  top: number;
  left: number;
};

const PAGE_SIZE = 10;

const NAMA: Record<StatusLot, string> = {
  perencanaan: "Perencanaan",
  menunggu: "Menunggu Panen",
  siap: "Siap Dijual",
  selesai: "Selesai",
};

const AWALAN: Record<StatusLot, string> = {
  perencanaan: "PLN",
  menunggu: "EST",
  siap: "PN",
  selesai: "PN",
};

const STATUS_STYLE: Record<
  StatusLot,
  { btn: string; dot: string; label: string }
> = {
  perencanaan: {
    label: "Perencanaan",
    btn: "bg-[#F6F8F5]/80 border-[#E5E8E3] hover:border-[#161917]/35 hover:bg-[#F6F8F5] text-[#525652]",
    dot: "bg-[#A2A8A1]",
  },
  menunggu: {
    label: "Menunggu Panen",
    btn: "bg-white border-[#E5E8E3] hover:border-[#161917]/35 hover:bg-[#F6F8F5]/60 text-[#161917]",
    dot: "bg-[#161917]",
  },
  siap: {
    label: "Siap Dijual",
    btn: "bg-[#3D8B40]/5 border-[#3D8B40]/25 hover:border-[#3D8B40]/50 hover:bg-[#3D8B40]/10 text-[#27642A]",
    dot: "bg-[#3D8B40]",
  },
  selesai: {
    label: "Selesai",
    btn: "bg-[#EBF5E9] border-[#3D8B40]/25 hover:border-[#3D8B40]/50 text-[#27642A]",
    dot: "bg-[#27642A]",
  },
};

const STATUS_DESC: Record<StatusLot, string> = {
  perencanaan: "Estimasi awal",
  menunggu: "Belum dipetik",
  siap: "Aktual dipetik",
  selesai: "Terjual / selesai",
};

const STATUS_MOBILE_STYLE: Record<
  StatusLot,
  { btn: string; dot: string; chev: string }
> = {
  perencanaan: {
    btn: "bg-white ring-1 ring-inset ring-[#E5E8E3] hover:ring-[#161917]/35 text-[#525652]",
    dot: "bg-[#626662]",
    chev: "opacity-55",
  },
  menunggu: {
    btn: "bg-white ring-1 ring-inset ring-[#E5E8E3] shadow-[0_1px_2px_rgba(22,25,23,0.04)] hover:ring-[#161917]/35 text-[#161917]",
    dot: "bg-[#5E9E4E]",
    chev: "opacity-55",
  },
  siap: {
    btn: "bg-[#EBF5E9] ring-1 ring-inset ring-[#3D8B40]/30 hover:ring-[#3D8B40]/55 text-[#27642A]",
    dot: "bg-[#3D8B40]",
    chev: "opacity-65",
  },
  selesai: {
    btn: "bg-[#161917] text-white shadow-[0_1px_2px_rgba(22,25,23,0.12)] hover:bg-[#2E6E31]",
    dot: "bg-[#9BE08A]",
    chev: "opacity-75",
  },
};

const tglPendek = (t: string) =>
  new Date(t).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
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
const HARI_HEADER = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

const kg = (n: number) => `${n.toLocaleString("id-ID")} kg`;
const tgl = (t: string) =>
  new Date(t).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

function parseIso(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

function toIso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function geserHari(iso: string, delta: number) {
  const { y, m, d } = parseIso(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return toIso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function labelTanggalPendek(iso: string) {
  const { y, m, d } = parseIso(iso);
  return `${d} ${BULAN_PENDEK[m - 1] ?? ""} ${y}`;
}

function kodeLot(l: BarisLot) {
  return `#${AWALAN[l.status]}-${l.harvest_date.slice(2, 4)}${l.harvest_date.slice(5, 7)}-${l.id}`;
}

function IkonCheck() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-[#3D8B40]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IkonHapus() {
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
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function FilterStatusDropdown({
  value,
  counts,
  onChange,
}: {
  value: string;
  counts: Record<string, number>;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const opsi = [
    { key: "all", label: "Semua Status", dot: "bg-[#161917]" },
    { key: "siap", label: "Siap Dijual", dot: "bg-[#3D8B40]" },
    { key: "menunggu", label: "Menunggu Panen", dot: "bg-[#161917]/45" },
    { key: "perencanaan", label: "Perencanaan", dot: "bg-[#9A9E99]" },
    { key: "selesai", label: "Selesai", dot: "bg-[#A2A8A1]" },
  ];
  const aktif = opsi.find((o) => o.key === value) ?? opsi[0];

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Filter status panen"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#161917] transition-colors duration-[180ms] hover:border-[#161917]/30 hover:bg-[#F6F8F5]/40 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-[#525652] sm:h-[13px] sm:w-[13px]"
          aria-hidden="true"
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span className="whitespace-nowrap font-semibold text-[#161917]">
          {aktif.label}
        </span>
        <span className="text-[10.5px] font-medium tabular-nums text-[#525652] sm:text-[11px]">
          ({counts[aktif.key] ?? 0})
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-[#525652] transition-transform duration-150 sm:h-3.5 sm:w-3.5 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Pilih status panen"
          className="dasbor-drawer-enter absolute right-0 top-full z-30 mt-1.5 flex w-52 flex-col gap-0.5 rounded-2xl border border-[#E5E8E3] bg-white p-1.5 shadow-[0_10px_28px_rgba(22,25,23,0.12)] sm:w-56"
        >
          {opsi.map((o) => {
            const isSel = o.key === value;
            return (
              <button
                key={o.key}
                type="button"
                role="option"
                aria-selected={isSel}
                onClick={() => {
                  onChange(o.key);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors duration-[180ms] ${
                  isSel
                    ? "bg-[#F6F8F5]/80 font-semibold text-[#161917]"
                    : "font-medium text-[#525652] hover:bg-[#F6F8F5]/60 hover:text-[#161917]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${o.dot}`}
                    aria-hidden="true"
                  />
                  <span>{o.label}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-medium tabular-nums text-[#525652]">
                    {counts[o.key] ?? 0}
                  </span>
                  {isSel && <IkonCheck />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StokBar({
  lot,
  compact = false,
}: {
  lot: BarisLot;
  compact?: boolean;
}) {
  const siap = lot.status === "siap";
  const selesai = lot.status === "selesai";
  const sisa = Math.max(0, lot.volume_kg - lot.dialokasikan);
  const persen = lot.volume_kg > 0 ? (sisa / lot.volume_kg) * 100 : 0;

  return (
    <div
      className={`flex flex-col gap-1.5 tabular-nums ${compact ? "" : "min-w-[180px]"}`}
    >
      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
        <span
          className={`text-[13px] font-bold ${siap ? "text-[#27642A]" : "text-[#525652]"}`}
        >
          {kg(siap ? sisa : 0)}{" "}
          <span className="text-[11px] font-medium text-[#525652]">
            {selesai ? "tersisa" : "siap jual"}
          </span>
        </span>
        <span className="text-[11px] font-semibold text-[#161917]">
          {kg(lot.volume_kg)} {siap || selesai ? "total" : "est."}
        </span>
      </div>
      <div
        className={`flex h-1.5 w-full overflow-hidden rounded-full ${selesai ? "bg-[#161917]/75" : "bg-[#F6F8F5]"}`}
        aria-hidden="true"
      >
        {siap && (
          <>
            <div
              className="h-full bg-[#3D8B40] transition-all duration-300"
              style={{ width: `${persen}%` }}
            />
            <div
              className="h-full bg-[#161917]/80 transition-all duration-300"
              style={{ width: `${100 - persen}%` }}
            />
          </>
        )}
      </div>
      <p className="m-0 text-[11px] text-[#525652]">
        {lot.dialokasikan ? (
          <>
            Dialokasikan:{" "}
            <strong className="font-semibold text-[#161917]">
              {kg(lot.dialokasikan)}
            </strong>{" "}
            · {lot.pembeli.join(", ")}
          </>
        ) : siap || selesai ? (
          "Belum dialokasikan"
        ) : (
          "Estimasi lahan · Belum dipetik"
        )}
      </p>
    </div>
  );
}

function ModalDatePicker({
  value,
  hariIni,
  open,
  onOpenChange,
  onChange,
}: {
  value: string;
  hariIni: string;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onChange: (iso: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const init = parseIso(value || hariIni);
  const [view, setView] = useState({ y: init.y, m: init.m });

  useEffect(() => {
    if (!open) return;
    const p = parseIso(value || hariIni);
    setView({ y: p.y, m: p.m });
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [open, value, hariIni, onOpenChange]);

  const firstWeekdayUtc = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const mondayOffset = (firstWeekdayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();

  const presets = [
    { iso: hariIni, label: "Hari Ini" },
    { iso: geserHari(hariIni, 3), label: "+3 Hari" },
    { iso: geserHari(hariIni, 7), label: "+7 Hari" },
  ];

  const geserBulan = (delta: number) => {
    const dt = new Date(Date.UTC(view.y, view.m - 1 + delta, 1));
    setView({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1 });
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          onOpenChange(!open);
        }}
        className="group inline-flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:ring-[#161917]/35 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]/80 transition-colors group-hover:bg-[#161917] group-hover:text-white group-hover:ring-[#161917]"
            aria-hidden="true"
          >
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
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          <span className="truncate tabular-nums">
            {labelTanggalPendek(value)}
          </span>
        </span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${open ? "rotate-180" : ""}`}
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
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pilih jadwal panen"
          className="dasbor-drawer-enter absolute bottom-full right-0 z-50 mb-2 w-[288px] max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-3 shadow-[0_18px_40px_rgba(22,25,23,0.18),0_2px_8px_rgba(22,25,23,0.05)]"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-2">
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  geserBulan(-1);
                }}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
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
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="truncate px-1 font-rubik text-xs font-bold text-[#161917]">
                {NAMA_BULAN[view.m - 1]}
              </span>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  geserBulan(1);
                }}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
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
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>

            <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#161917] p-0.5 text-white">
              <button
                type="button"
                aria-label="Tahun sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setView((v) => ({ ...v, y: Math.max(2020, v.y - 1) }));
                }}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="px-1.5 text-[11px] leading-none font-bold tabular-nums">
                {view.y}
              </span>
              <button
                type="button"
                aria-label="Tahun berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setView((v) => ({ ...v, y: Math.min(2035, v.y + 1) }));
                }}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-3 gap-1 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] p-1">
            {presets.map((p) => {
              const isMatch = p.iso === value;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(p.iso);
                    onOpenChange(false);
                  }}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[10.5px] font-semibold transition-all ${
                    isMatch
                      ? "bg-[#161917] text-white shadow-sm"
                      : "text-[#525652] hover:text-[#161917]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-[#E5E8E3]/80 bg-[#F6F8F5]/75 p-2">
            <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[9.5px] font-semibold uppercase tracking-wider text-[#525652]">
              {HARI_HEADER.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] tabular-nums">
              {Array.from({ length: mondayOffset }).map((_, i) => (
                <span key={`empty-${i}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const iso = toIso(view.y, view.m, day);
                const isSel = iso === value;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(iso);
                      onOpenChange(false);
                    }}
                    className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[11px] transition-all ${
                      isSel
                        ? "bg-[#3D8B40] font-semibold text-white shadow-[0_2px_6px_rgba(61,139,64,0.32)]"
                        : "font-medium text-[#161917] hover:bg-white hover:text-[#27642A] hover:shadow-sm"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DataPanen({
  lot,
  hariIni,
  lahan,
}: {
  lot: LotTampil[];
  hariIni: string;
  lahan: LahanPilihan[];
}) {
  const [status, setStatus] = useState("all");
  const toast = useToast();
  const [cari, setCari] = useState("");
  const [page, setPage] = useState(1);
  const [buka, setBuka] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");
  const [hapusTarget, setHapusTarget] = useState<BarisLot | null>(null);
  const [panenTarget, setPanenTarget] = useState<{
    lot: BarisLot;
    status: StatusLot;
    jumlah: string;
  } | null>(null);
  const [menuRow, setMenuRow] = useState<MenuRowState | null>(null);

  // State form modal Catat Panen
  const [idLahan, setIdLahan] = useState("");
  const [statusBaru, setStatusBaru] = useState<StatusLot>("perencanaan");
  const [mutuBaru, setMutuBaru] = useState<string>(MUTU[0]);
  const [tanggalBaru, setTanggalBaru] = useState(hariIni);
  const [modalMenu, setModalMenu] = useState<
    "lahan" | "status" | "grade" | "date" | null
  >(null);

  const lahanRef = useRef<HTMLDivElement>(null);
  const statusModalRef = useRef<HTMLDivElement>(null);
  const gradeModalRef = useRef<HTMLDivElement>(null);
  const rowMenuRef = useRef<HTMLDivElement>(null);

  const dipilih = lahan.find((l) => l.id === idLahan);
  const r = ringkasPanen(lot);
  const baris: BarisLot[] = useMemo(
    () =>
      lot.map((l) => ({
        ...l,
        status: statusTampil(l),
        otomatis: statusTampil(l) !== l.status,
      })),
    [lot],
  );

  // Kelompokkan lahan berdasarkan nama + lokasi (mirip optgroup template)
  const grupLahan = useMemo(() => {
    const map = new Map<string, { label: string; items: LahanPilihan[] }>();
    for (const l of lahan) {
      const label = `${l.name} · ${l.location}`;
      const g = map.get(label) ?? { label, items: [] };
      g.items.push(l);
      map.set(label, g);
    }
    return [...map.values()];
  }, [lahan]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
      all: baris.length,
      siap: 0,
      menunggu: 0,
      perencanaan: 0,
      selesai: 0,
    };
    for (const l of baris) c[l.status] = (c[l.status] ?? 0) + 1;
    return c;
  }, [baris]);

  const matching = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return baris.filter(
      (l) =>
        (status === "all" || l.status === status) &&
        `${l.commodity} ${l.location} ${l.grade} ${kodeLot(l)}`
          .toLowerCase()
          .includes(q),
    );
  }, [baris, status, cari]);

  const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paged = matching.slice(startIdx, startIdx + PAGE_SIZE);
  const endIdx = Math.min(startIdx + PAGE_SIZE, matching.length);

  // Tutup floating row status menu saat klik luar, Escape, scroll, atau resize
  useEffect(() => {
    if (!menuRow) return;
    const close = () => setMenuRow(null);
    const onDocClick = (e: MouseEvent) => {
      if (rowMenuRef.current && !rowMenuRef.current.contains(e.target as Node)) {
        setMenuRow(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuRow(null);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menuRow]);

  // Tutup popover dropdown modal saat klik luar
  useEffect(() => {
    if (!modalMenu || modalMenu === "date") return;
    const refMap = {
      lahan: lahanRef,
      status: statusModalRef,
      grade: gradeModalRef,
    };
    const targetRef = refMap[modalMenu];
    const onDocClick = (e: MouseEvent) => {
      if (targetRef.current && !targetRef.current.contains(e.target as Node)) {
        setModalMenu(null);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [modalMenu]);

  // Escape untuk menutup modal
  useEffect(() => {
    if (!buka && !hapusTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modalMenu) {
        setModalMenu(null);
        return;
      }
      if (hapusTarget && !sibuk) setHapusTarget(null);
      if (buka && !sibuk) tutupModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [buka, hapusTarget, modalMenu, sibuk]);

  function bukaModal() {
    setGalat("");
    setModalMenu(null);
    setIdLahan("");
    setStatusBaru("perencanaan");
    setMutuBaru(MUTU[0]);
    setTanggalBaru(hariIni);
    setBuka(true);
  }

  function tutupModal() {
    setModalMenu(null);
    setBuka(false);
  }

  async function kirim(
    kerja: () => Promise<{ ok: boolean; galat?: string }>,
    onOk?: () => void,
    pesanSukses?: string,
  ) {
    setSibuk(true);
    setGalat("");
    try {
      const h = await kerja();
      if (h.ok) {
        setBuka(false);
        setModalMenu(null);
        if (pesanSukses) toast.sukses(pesanSukses);
        onOk?.();
      } else {
        const msg = h.galat ?? "Gagal menyimpan.";
        setGalat(msg);
        toast.galat(msg);
      }
    } catch {
      const msg = "Gagal menyimpan. Periksa koneksi lalu coba lagi.";
      setGalat(msg);
      toast.galat(msg);
    } finally {
      setSibuk(false);
    }
  }

  function bukaMenuStatusBaris(
    e: React.MouseEvent<HTMLButtonElement>,
    item: BarisLot,
  ) {
    e.stopPropagation();
    if (menuRow?.lot.id === item.id) {
      setMenuRow(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuW = 192;
    const menuH = 196;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= menuH + 10
        ? rect.bottom + 6
        : Math.max(8, rect.top - menuH - 6);
    const left = Math.min(
      Math.max(8, rect.left),
      window.innerWidth - menuW - 8,
    );
    setMenuRow({ lot: item, top, left });
  }

  function pilihStatusBaris(item: BarisLot, baru: StatusLot) {
    setMenuRow(null);
    if (baru === item.status) return;
    if (!item.actual_date && (baru === "siap" || baru === "selesai")) {
      setGalat("");
      setPanenTarget({
        lot: item,
        status: baru,
        jumlah: item.volume_kg.toLocaleString("id-ID"),
      });
      return;
    }
    void kirim(
      () => ubahStatus(item.id, baru),
      undefined,
      `Status ${item.commodity} diubah ke ${STATUS_STYLE[baru].label}.`,
    );
  }

  const labelLahanTerpilih = dipilih
    ? `${dipilih.name} · ${dipilih.location} — ${dipilih.commodity}`
    : "Pilih lahan & komoditas...";

  return (
    <>
      <MobileNavDrawer />

      {/* Mobile / Tablet Sticky Top Bar (< lg) — identical to Dashboard */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <KapsulWaktuCuaca compact />
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="@container flex min-w-0 flex-col gap-4 sm:gap-5">
          {/* Mobile / Tablet Title & Primary CTA (Side-by-Side) */}
          <section className="flex items-center justify-between gap-2.5 lg:hidden">
            <div className="min-w-0">
              <h1 className="m-0 font-rubik text-[19px] leading-tight font-bold tracking-tight text-[#161917] sm:text-[22px]">
                Data Panen
              </h1>
              <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#525652] sm:text-[13px]">
                Stok aktual siap jual &amp; jadwal panen
              </p>
            </div>
            <button
              type="button"
              id="open-add-harvest-mobile"
              onClick={bukaModal}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-3 pr-1 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(23,25,24,0.12)] transition-colors hover:bg-[#3D8B40] sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs"
            >
              <span>Catat Panen</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:scale-105"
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
          <header className="hidden flex-wrap items-center justify-between gap-3 border-b border-[#E5E8E3] pb-4 lg:flex">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[26px] leading-[34px] font-bold tracking-normal text-[#161917]">
                Data Panen
              </h1>
              <p className="m-0 text-[14px] leading-5 text-[#525652]">
                Kelola estimasi lahan, stok aktual siap jual, alokasi pembeli,
                dan jadwal panen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <KapsulWaktuCuaca />

              <button
                type="button"
                id="open-add-harvest"
                onClick={bukaModal}
                className="group inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#161917] py-1.5 pl-5 pr-1.5 text-[14px] leading-5 font-semibold text-white shadow-[0_1px_3px_rgba(23,25,24,0.10)] transition-colors duration-200 hover:bg-[#3D8B40]"
              >
                <span>Catat Panen</span>
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform duration-200 group-hover:scale-105"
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

        {/* Row 1: 3 Summary KPI Cards (compact 3-col on mobile matching template) */}
        <section
          aria-label="Ringkasan Stok Panen"
          className="grid grid-cols-3 gap-2 sm:gap-4"
        >
          {/* KPI 1: Stok Siap Dijual */}
          <article className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#E5E8E3] bg-white p-2.5 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all duration-200 hover:border-[#5E9E4E]/50 hover:shadow-[0_2px_8px_rgba(23,25,24,0.06)] sm:gap-3 sm:rounded-[20px] sm:p-4">
            <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
              <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-[#525652] sm:text-xs sm:tracking-wider">
                <span className="sm:hidden">Siap Jual</span>
                <span className="hidden sm:inline">Stok Siap Dijual</span>
              </span>
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white sm:h-8 sm:w-8"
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
              <p className="m-0 min-w-0 truncate font-rubik text-[13px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[14px] sm:text-lg @[860px]:text-[21px]">
                {kg(r.siap)}
              </p>
              <span className="truncate text-[9.5px] font-medium text-[#27642A] sm:hidden">
                {kg(r.bebas)} bebas
              </span>
              <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#EBF5E9] px-2.5 py-0.5 text-xs font-semibold text-[#27642A]">
                  Aktual dipetik
                </span>
                <span className="truncate text-xs text-[#525652]">
                  {kg(r.bebas)} bebas alokasi
                </span>
              </div>
            </div>
          </article>

          {/* KPI 2: Volume Dialokasikan */}
          <article className="group relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#E5E8E3] bg-white p-2.5 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all duration-200 hover:border-[#5E9E4E]/50 hover:shadow-[0_2px_8px_rgba(23,25,24,0.06)] sm:gap-3 sm:rounded-[20px] sm:p-4">
            <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
              <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-[#525652] sm:text-xs sm:tracking-wider">
                <span className="sm:hidden">Dialokasi</span>
                <span className="hidden sm:inline">Volume Dialokasikan</span>
              </span>
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white transition-colors duration-200 group-hover:bg-[#3D8B40] sm:h-8 sm:w-8"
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
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </span>
            </div>
            <div className="relative z-10 flex min-w-0 flex-col gap-0.5 sm:gap-1">
              <p className="m-0 min-w-0 truncate font-rubik text-[13px] leading-tight font-bold tabular-nums text-[#161917] min-[390px]:text-[14px] sm:text-lg @[860px]:text-[21px]">
                {kg(r.dialokasikan)}
              </p>
              <span className="truncate text-[9.5px] text-[#525652] sm:hidden">
                {r.pembeli} pembeli aktif
              </span>
              <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-xs font-semibold text-[#161917] ring-1 ring-inset ring-[#E5E8E3]">
                  {r.pembeli} pembeli aktif
                </span>
                <span className="truncate text-xs text-[#525652]">
                  Dari stok siap jual
                </span>
              </div>
            </div>
          </article>

          {/* KPI 3: Total Terdaftar (Dark Obsidian #161917 Card) */}
          <article className="relative flex min-w-0 flex-col justify-between gap-1.5 overflow-hidden rounded-[16px] border border-[#161917] bg-[#161917] p-2.5 text-white shadow-[0_2px_6px_rgba(23,25,24,0.08)] sm:gap-3 sm:rounded-[20px] sm:p-4">
            <div className="relative z-10 flex min-w-0 items-center justify-between gap-1 sm:gap-2">
              <span className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-normal text-white/80 sm:text-xs sm:tracking-wider">
                <span className="sm:hidden">Total</span>
                <span className="hidden sm:inline">Total Terdaftar</span>
              </span>
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#3D8B40] text-white sm:h-8 sm:w-8"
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
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                </svg>
              </span>
            </div>
            <div className="relative z-10 flex min-w-0 flex-col gap-0.5 sm:gap-1">
              <p className="m-0 min-w-0 truncate font-rubik text-[13px] leading-tight font-bold tabular-nums text-white min-[390px]:text-[14px] sm:text-lg @[860px]:text-[21px]">
                {kg(r.siap + r.estimasi)}
              </p>
              <span className="truncate text-[9.5px] text-white/75 sm:hidden">
                {r.komoditas} komoditas
              </span>
              <div className="hidden flex-wrap items-center justify-between gap-1 sm:flex">
                <span className="inline-flex items-center whitespace-nowrap rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white ring-1 ring-inset ring-white/20">
                  {r.komoditas} komoditas
                </span>
                <span className="truncate text-xs text-white/75">
                  Aktual + Estimasi
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Main Data Panen Table Panel */}
        <section
          id="daftar-panen"
          className="flex flex-col rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
        >
          {/* Clean Panel Header & Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 rounded-t-[20px] border-b border-[#E5E8E3] bg-white p-3.5 sm:px-5 sm:py-4 @[820px]:flex-nowrap @[820px]:gap-2.5">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                <h2 className="m-0 truncate font-rubik text-sm font-bold tracking-normal text-[#161917] sm:text-[16px] sm:leading-[23px]">
                  Daftar Lot Panen
                </h2>
                <span
                  id="harvest-lot-badge"
                  className="shrink-0 text-[11px] font-medium tabular-nums text-[#525652] sm:text-xs"
                >
                  · {baris.length} Lot
                </span>
              </div>
              <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#525652] sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                    aria-hidden="true"
                  />
                  <span>Siap Dijual</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917]"
                    aria-hidden="true"
                  />
                  <span>Menunggu Panen</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A9E99]"
                    aria-hidden="true"
                  />
                  <span>Perencanaan</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5E9E4E]"
                    aria-hidden="true"
                  />
                  <span>Selesai</span>
                </span>
              </div>
            </div>

            <FilterStatusDropdown
              value={status}
              counts={counts}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
                setMenuRow(null);
              }}
            />

            <div className="relative w-full shrink-0 @[820px]:w-60">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525652]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                id="harvest-search"
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setPage(1);
                  setMenuRow(null);
                }}
                aria-label="Cari lot panen"
                placeholder="Cari komoditas atau lokasi..."
                className="w-full rounded-full border border-[#E5E8E3] bg-[#F6F8F5]/50 py-2 pl-9 pr-4 text-xs text-[#161917] placeholder:text-[#525652] transition-all hover:bg-[#F6F8F5]/75 focus:border-[#3D8B40] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/15"
              />
            </div>
          </div>

          {galat && !buka && !hapusTarget && !panenTarget && (
            <div className="border-b border-[#E5E8E3] px-4 py-2.5 sm:px-5">
              <BannerNotif varian="galat" onTutup={() => setGalat("")}>
                {galat}
              </BannerNotif>
            </div>
          )}

          {/* Mobile & Narrow Container Lot Cards List (< 720px, matches template) */}
          <div className="flex flex-col gap-2.5 bg-white p-3 @[720px]:hidden">
            {paged.map((l) => {
              const siap = l.status === "siap";
              const selesai = l.status === "selesai";
              const sisa = Math.max(0, l.volume_kg - l.dialokasikan);
              const persenSisa = l.volume_kg > 0 ? (sisa / l.volume_kg) * 100 : 0;
              const persenAlokasi = l.volume_kg > 0 ? 100 - persenSisa : 0;
              const stM = STATUS_MOBILE_STYLE[l.status];
              const perluKonfirmasi =
                (l.status === "perencanaan" || l.status === "menunggu") &&
                l.harvest_date <= hariIni;
              const tglRingkas = l.actual_date
                ? tglPendek(l.actual_date)
                : `Est. ${tglPendek(l.harvest_date)}`;

              return (
                <article
                  key={l.id}
                  className="flex flex-col gap-2 rounded-2xl bg-[#F6F8F5]/65 p-3 ring-1 ring-inset ring-[#E5E8E3]"
                >
                  {/* Row 1: Name/Code/Grade + Volume */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 text-[13px] leading-snug font-semibold text-[#161917]">
                        {l.commodity}
                      </p>
                      <p className="m-0 text-[11px] tabular-nums text-[#525652]">
                        {kodeLot(l)} · {l.grade}
                      </p>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      {siap ? (
                        <>
                          <p className="m-0 text-xs leading-snug font-bold text-[#27642A]">
                            {kg(sisa)}{" "}
                            <span className="text-[10.5px] font-medium text-[#525652]">
                              / {kg(l.volume_kg)}
                            </span>
                          </p>
                          <p className="m-0 text-[10.5px] text-[#525652]">
                            Siap jual
                          </p>
                        </>
                      ) : selesai ? (
                        <>
                          <p className="m-0 text-xs leading-snug font-semibold text-[#161917]">
                            {kg(l.volume_kg)}{" "}
                            <span className="text-[10.5px] font-normal text-[#525652]">
                              total
                            </span>
                          </p>
                          <p className="m-0 text-[10.5px] text-[#525652]">
                            0 kg tersisa
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="m-0 text-xs leading-snug font-semibold text-[#161917]">
                            {kg(l.volume_kg)}{" "}
                            <span className="text-[10.5px] font-normal text-[#525652]">
                              est.
                            </span>
                          </p>
                          <p className="m-0 text-[10.5px] text-[#525652]">
                            0 kg siap jual
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Honest Status / Allocation Progress Bar */}
                  {selesai ? (
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#161917]"
                      aria-hidden="true"
                    />
                  ) : siap ? (
                    <div
                      className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-white ring-1 ring-inset ring-[#E5E8E3]/80"
                      aria-hidden="true"
                    >
                      {sisa > 0 && (
                        <div
                          className={`h-full bg-[#3D8B40] ${l.dialokasikan > 0 ? "rounded-l-full" : "rounded-full"}`}
                          style={{ width: `${persenSisa}%` }}
                        />
                      )}
                      {l.dialokasikan > 0 && (
                        <div
                          className={`h-full bg-[#161917] ${sisa > 0 ? "rounded-r-full" : "rounded-full"}`}
                          style={{ width: `${persenAlokasi}%` }}
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-inset ring-[#E5E8E3]/80"
                      aria-hidden="true"
                    />
                  )}

                  {perluKonfirmasi && (
                    <p
                      title="Waktunya panen · perlu konfirmasi"
                      className="m-0 inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none text-white"
                      style={{
                        backgroundColor: "#161917",
                        border: "1px solid rgba(242, 164, 19, 0.40)",
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: "#F2A413" }}
                        aria-hidden="true"
                      />
                      Perlu konfirmasi
                    </p>
                  )}

                  {/* Row 3: Meta + Status Pill & Circular Delete Icon */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="min-w-0 leading-tight tabular-nums">
                      <p className="m-0 truncate text-[11px] text-[#525652]">
                        {l.dialokasikan > 0 ? (
                          <>
                            {selesai ? "Terjual · " : "Alokasi: "}
                            <strong className="font-semibold text-[#161917]">
                              {selesai ? l.pembeli.join(", ") : kg(l.dialokasikan)}
                            </strong>
                          </>
                        ) : l.status === "siap" ? (
                          "Belum dialokasikan"
                        ) : l.status === "selesai" ? (
                          "Selesai"
                        ) : l.status === "menunggu" ? (
                          "Belum dipetik"
                        ) : (
                          "Estimasi awal"
                        )}
                      </p>
                      <p className="m-0 mt-0.5 truncate text-[10.5px] text-[#525652]">
                        {l.location} · {tglRingkas}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={sibuk || l.otomatis}
                        aria-haspopup="listbox"
                        aria-expanded={menuRow?.lot.id === l.id}
                        aria-label={`Ubah status ${l.commodity}`}
                        title={
                          l.otomatis
                            ? "Otomatis: seluruh lot sudah dialokasikan"
                            : undefined
                        }
                        onClick={(e) => bukaMenuStatusBaris(e, l)}
                        className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${stM.btn}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${stM.dot}`}
                          aria-hidden="true"
                        />
                        <span className="whitespace-nowrap">
                          {STATUS_STYLE[l.status].label}
                        </span>
                        <svg
                          className={`h-3 w-3 shrink-0 transition-transform duration-150 ${stM.chev} ${menuRow?.lot.id === l.id ? "rotate-180" : ""}`}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>

                      <button
                        type="button"
                        disabled={sibuk}
                        aria-label={`Hapus lot ${l.commodity}`}
                        onClick={() => {
                          setGalat("");
                          setHapusTarget(l);
                        }}
                        className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:bg-[#B3261E]/5 hover:text-[#B3261E] hover:ring-[#B3261E]/40 disabled:opacity-50"
                      >
                        <IkonHapus />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {paged.length === 0 && (
              <div className="px-4 py-10 text-center text-xs text-[#525652]">
                {lot.length === 0
                  ? 'Belum ada data panen. Tekan "Catat Panen" untuk menambah.'
                  : "Tidak ada lot panen yang cocok dengan filter atau pencarian."}
              </div>
            )}
          </div>

          {/* Desktop & Wide Tablet Table (>= 720px) */}
          <div className="hidden overflow-x-auto @[720px]:block">
            <table className="w-full min-w-[780px] border-collapse text-left @[980px]:min-w-0">
              <thead>
                <tr className="border-b border-[#E5E8E3] bg-[#F6F8F5]/40 text-[11px] font-semibold uppercase tracking-wider text-[#525652]">
                  <th className="py-3.5 pl-4 pr-2 font-semibold">Komoditas</th>
                  <th className="px-2 py-3.5 font-semibold">Lokasi</th>
                  <th className="px-2 py-3.5 font-semibold">Jadwal Panen</th>
                  <th className="px-2 py-3.5 font-semibold">Mutu</th>
                  <th className="px-2 py-3.5 font-semibold">
                    Stok &amp; Alokasi
                  </th>
                  <th className="px-2 py-3.5 font-semibold">Status</th>
                  <th className="py-3.5 pl-2 pr-4 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody
                id="harvest-table-body"
                className="divide-y divide-[#E5E8E3]/70 text-xs"
              >
                {paged.map((l) => {
                  const st = STATUS_STYLE[l.status];
                  const perluKonfirmasi =
                    (l.status === "perencanaan" || l.status === "menunggu") &&
                    l.harvest_date <= hariIni;
                  return (
                    <tr
                      key={l.id}
                      className="group transition-colors hover:bg-[#F6F8F5]/45"
                    >
                      <td className="py-4 pl-4 pr-2">
                        <div>
                          <p className="m-0 whitespace-nowrap text-[13px] font-semibold text-[#161917]">
                            {l.commodity}
                          </p>
                          <p className="m-0 mt-0.5 whitespace-nowrap text-[11px] tabular-nums text-[#525652]">
                            {kodeLot(l)}
                          </p>
                        </div>
                      </td>
                      <td className="px-2 py-4 text-[#161917]">
                        <p className="m-0 font-medium">{l.location}</p>
                      </td>
                      <td className="whitespace-nowrap px-2 py-4">
                        <p className="m-0 font-medium text-[#161917]">
                          {l.actual_date
                            ? `Aktual: ${tgl(l.actual_date)}`
                            : `Est: ${tgl(l.harvest_date)}`}
                        </p>
                        <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                          {l.actual_date
                            ? `Est: ${tgl(l.harvest_date)}`
                            : "Aktual: Belum dipetik"}
                        </p>
                        {perluKonfirmasi && (
                          <p
                            title="Waktunya panen · perlu konfirmasi"
                            className="mb-0 mt-1.5 inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none text-white"
                            style={{
                              backgroundColor: "#161917",
                              border: "1px solid rgba(242, 164, 19, 0.40)",
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: "#F2A413" }}
                              aria-hidden="true"
                            />
                            Perlu konfirmasi
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-4">
                        <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#161917]">
                          {l.grade}
                        </span>
                      </td>
                      <td className="px-2 py-4">
                        <StokBar lot={l} />
                      </td>
                      <td className="whitespace-nowrap px-2 py-4">
                        <button
                          type="button"
                          disabled={sibuk || l.otomatis}
                          aria-haspopup="listbox"
                          aria-expanded={menuRow?.lot.id === l.id}
                          aria-label={`Ubah status ${l.commodity}`}
                          title={
                            l.otomatis
                              ? "Otomatis: seluruh lot sudah dialokasikan"
                              : undefined
                          }
                          onClick={(e) => bukaMenuStatusBaris(e, l)}
                          className={`inline-flex h-8 w-[150px] cursor-pointer items-center justify-between gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold shadow-[0_1px_2px_rgba(22,25,23,0.03)] transition-all disabled:cursor-not-allowed disabled:opacity-60 ${st.btn}`}
                        >
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`}
                              aria-hidden="true"
                            />
                            <span>{st.label}</span>
                          </span>
                          <svg
                            className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-150 ${menuRow?.lot.id === l.id ? "rotate-180" : ""}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </td>
                      <td className="whitespace-nowrap py-4 pl-2 pr-4">
                        <button
                          type="button"
                          disabled={sibuk}
                          aria-label={`Hapus lot ${l.commodity}`}
                          onClick={() => {
                            setGalat("");
                            setHapusTarget(l);
                          }}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-2.5 text-[11px] font-semibold text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.03)] transition-all hover:border-[#B3261E]/40 hover:bg-[#B3261E]/5 hover:text-[#B3261E] disabled:opacity-50"
                        >
                          <IkonHapus />
                          <span>Hapus</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {paged.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#525652]">
                      {lot.length === 0
                        ? 'Belum ada data panen. Tekan "Catat Panen" untuk menambah.'
                        : "Tidak ada lot panen yang cocok dengan filter atau pencarian."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Clean Table Footer Summary & Pagination */}
          <div className="flex flex-col gap-2.5 rounded-b-[20px] border-t border-[#E5E8E3] bg-[#F6F8F5]/75 p-3.5 text-[11px] text-[#525652] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:bg-[#F6F8F5]/35 sm:px-5 sm:py-3.5">
            <div className="flex items-center justify-between gap-2 sm:flex-wrap sm:justify-start sm:gap-3">
              <span>
                Menampilkan{" "}
                <strong className="font-semibold tabular-nums text-[#161917]">
                  {matching.length === 0
                    ? "0 lot"
                    : `${startIdx + 1}–${endIdx} dari ${matching.length} lot`}
                </strong>
              </span>

              <div
                className="inline-flex shrink-0 items-center rounded-full bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] sm:hidden"
                role="navigation"
                aria-label="Navigasi halaman lot panen"
              >
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setMenuRow(null);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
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
                    aria-hidden="true"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <span className="border-x border-[#E5E8E3]/70 px-2.5 py-1 text-[11px] leading-none font-semibold tabular-nums text-[#161917]">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setMenuRow(null);
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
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
                    aria-hidden="true"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              <span
                className="hidden h-4 w-px bg-[#E5E8E3] sm:block"
                aria-hidden="true"
              />
              <div className="hidden flex-wrap items-center gap-2 tabular-nums sm:flex">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3D8B40]/20 bg-[#EBF5E9]/70 px-3 py-1 text-[11px] text-[#27642A]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold">{kg(r.siap)}</strong> siap
                    jual
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[11px] text-[#525652]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-[#161917]">
                      {kg(r.dialokasikan)}
                    </strong>{" "}
                    dialokasikan
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[11px] text-[#525652]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A2A8A1]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-[#161917]">
                      {kg(r.estimasi)}
                    </strong>{" "}
                    estimasi
                  </span>
                </span>
              </div>
            </div>

            {/* Mobile 2-column summary tiles */}
            <div className="grid grid-cols-2 gap-2 tabular-nums sm:hidden">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#EBF5E9]/70 px-3 py-2 ring-1 ring-inset ring-[#3D8B40]/20">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#27642A]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                    aria-hidden="true"
                  />
                  <span>Siap Jual</span>
                </span>
                <strong className="text-xs leading-tight font-bold text-[#27642A]">
                  {kg(r.siap)}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-inset ring-[#E5E8E3]">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#525652]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917]"
                    aria-hidden="true"
                  />
                  <span>Dialokasikan</span>
                </span>
                <strong className="text-xs leading-tight font-bold text-[#161917]">
                  {kg(r.dialokasikan)}
                </strong>
              </div>
            </div>

            {/* Desktop pagination pill */}
            <div
              className="hidden items-center rounded-full border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:inline-flex"
              role="navigation"
              aria-label="Navigasi halaman lot panen"
            >
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={safePage <= 1}
                onClick={() => {
                  setMenuRow(null);
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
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
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="border-x border-[#E5E8E3]/70 px-2.5 py-1 text-[11px] leading-none font-semibold tabular-nums text-[#161917]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setMenuRow(null);
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35"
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
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Safeguard Policy Notice: Pemisahan Stok Aktif */}
        <aside
          aria-label="Kebijakan Pemisahan Stok Aktif"
          className="flex flex-col gap-2 rounded-[20px] border border-[#E5E8E3] bg-[#F6F8F5]/80 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5"
        >
          <div className="flex min-w-0 items-start gap-3 sm:items-center">
            <span
              className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white sm:mt-0 sm:h-9 sm:w-9"
              aria-hidden="true"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            </span>
            <div className="flex min-w-0 flex-col gap-1 sm:gap-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="m-0 font-rubik text-xs font-bold tracking-normal text-[#161917]">
                  Pemisahan Stok Aktif
                </h3>
                <span className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#525652]">
                  Kebijakan Penawaran
                </span>
              </div>
              <p className="m-0 text-[11.5px] leading-relaxed text-[#161917] sm:text-xs">
                Hanya panen berstatus{" "}
                <strong className="font-semibold text-[#27642A]">
                  Siap Dijual
                </strong>{" "}
                (sudah dipetik &amp; disortir) yang dihitung sebagai stok
                tersedia. Lot{" "}
                <strong className="font-semibold text-[#161917]">
                  Perencanaan
                </strong>{" "}
                dan{" "}
                <strong className="font-semibold text-[#161917]">
                  Menunggu Panen
                </strong>{" "}
                tidak ditawarkan ke pembeli.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-end whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[10.5px] font-semibold text-[#161917] sm:self-center sm:py-1.5 sm:text-[11px]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
              aria-hidden="true"
            />
            <span>Proteksi Aktif</span>
          </span>
        </aside>
        </div>
      </main>

      {/* Floating Row Status Dropdown Menu */}
      {menuRow && (
        <div
          ref={rowMenuRef}
          role="listbox"
          aria-label="Ubah status lot panen"
          style={{ top: menuRow.top, left: menuRow.left }}
          className="dasbor-drawer-enter fixed z-50 flex w-48 flex-col gap-0.5 rounded-2xl border border-[#E5E8E3] bg-white p-1.5 shadow-[0_12px_32px_rgba(22,25,23,0.12)]"
        >
          <p className="m-0 px-2.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#9A9E99]">
            Ubah Status Lot
          </p>
          <div className="mx-1 mb-0.5 h-px bg-[#E5E8E3]/70" aria-hidden="true" />
          {STATUS_LOT.map((x) => {
            const isSel = menuRow.lot.status === x;
            const st = STATUS_STYLE[x];
            return (
              <button
                key={x}
                type="button"
                role="option"
                aria-selected={isSel}
                onClick={(e) => {
                  e.stopPropagation();
                  pilihStatusBaris(menuRow.lot, x);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors ${
                  isSel
                    ? "bg-[#F6F8F5]/80 font-semibold text-[#161917]"
                    : "font-medium text-[#525652] hover:bg-[#F6F8F5]/60 hover:text-[#161917]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`}
                    aria-hidden="true"
                  />
                  <span>{NAMA[x]}</span>
                </span>
                {isSel && <IkonCheck />}
              </button>
            );
          })}
        </div>
      )}

      {/* Modal: Catat Data Panen Baru */}
      {buka && (
        <div
          id="add-harvest-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-harvest-title"
          onClick={() => {
            if (!sibuk) tutupModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#161917]/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="dasbor-drawer-enter my-auto flex w-full max-w-md flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_24px_56px_rgba(22,25,23,0.24)] sm:max-w-lg sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white shadow-[0_2px_6px_rgba(22,25,23,0.16)]"
                  aria-hidden="true"
                >
                  <svg
                    width="14"
                    height="14"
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
                </span>
                <div className="min-w-0">
                  <h2
                    id="add-harvest-title"
                    className="m-0 font-rubik text-[15px] leading-tight font-bold tracking-normal text-[#161917] sm:text-[16px] sm:leading-[23px]"
                  >
                    Catat Data Panen
                  </h2>
                  <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#525652] sm:text-xs">
                    Pisahkan estimasi lahan dengan hasil panen aktual siap jual.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="close-add-harvest"
                aria-label="Tutup"
                disabled={sibuk}
                onClick={tutupModal}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#525652] ring-1 ring-inset ring-[#E5E8E3] transition-colors hover:bg-[#161917] hover:text-white hover:ring-[#161917] disabled:opacity-50"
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
                if (!dipilih) {
                  toast.peringatan(
                    "Pilih lahan dan komoditas terlebih dahulu.",
                  );
                  return;
                }
                const isi = Object.fromEntries(new FormData(e.currentTarget));
                void kirim(() => simpanLot(isi));
              }}
              className="grid grid-cols-1 gap-3 text-xs"
            >
              {/* Lahan & Komoditas */}
              <div>
                <span className="mb-1.5 block text-[11px] font-semibold text-[#161917]">
                  Pilih Lahan &amp; Komoditas
                </span>
                <div ref={lahanRef} className="relative w-full">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={modalMenu === "lahan"}
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalMenu((m) => (m === "lahan" ? null : "lahan"));
                    }}
                    className="group inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:ring-[#161917]/35 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]/80 transition-colors group-hover:bg-[#161917] group-hover:text-white group-hover:ring-[#161917]"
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
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <span
                        className={`truncate ${dipilih ? "font-semibold text-[#161917]" : "font-medium text-[#525652]"}`}
                      >
                        {labelLahanTerpilih}
                      </span>
                    </span>
                    <svg
                      className={`h-4 w-4 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${modalMenu === "lahan" ? "rotate-180" : ""}`}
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
                  </button>

                  {modalMenu === "lahan" && (
                    <div
                      role="listbox"
                      aria-label="Pilih lahan dan komoditas"
                      className="dasbor-drawer-enter absolute left-0 right-0 top-full z-50 mt-1.5 rounded-[20px] border border-[#E5E8E3] bg-white p-2.5 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-2">
                        <span className="font-rubik text-xs font-bold text-[#161917]">
                          Pilih Lahan &amp; Komoditas
                        </span>
                        <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                          {grupLahan.length} Lahan
                        </span>
                      </div>
                      <div className="stock-scroll flex max-h-[220px] flex-col gap-1.5 overflow-y-auto pr-0.5">
                        {grupLahan.length > 0 ? (
                          grupLahan.map((g, idx) => (
                            <div
                              key={g.label}
                              role="group"
                              aria-label={g.label}
                              className={`flex flex-col gap-0.5 ${idx > 0 ? "mt-1 border-t border-[#E5E8E3]/70 pt-1.5" : ""}`}
                            >
                              <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#161917]/40"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{g.label}</span>
                              </div>
                              {g.items.map((opt) => {
                                const isSel = opt.id === idLahan;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSel}
                                    onClick={() => {
                                      setIdLahan(opt.id);
                                      setGalat("");
                                      setModalMenu(null);
                                    }}
                                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl py-1.5 pl-3 pr-2.5 text-left text-xs transition-colors ${
                                      isSel
                                        ? "bg-[#EBF5E9] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25"
                                        : "text-[#161917] hover:bg-[#F6F8F5]"
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2">
                                      <span
                                        className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#3D8B40]" : "bg-[#161917]/35"}`}
                                        aria-hidden="true"
                                      />
                                      <span className="truncate">
                                        {opt.commodity}
                                      </span>
                                    </span>
                                    {isSel && <IkonCheck />}
                                  </button>
                                );
                              })}
                            </div>
                          ))
                        ) : (
                          <div className="py-5 text-center text-[11px] text-[#525652]">
                            Belum ada komoditas di lahan.{" "}
                            <Link
                              href="/profil"
                              className="font-semibold text-[#27642A] underline"
                            >
                              Tambah di Profil
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {lahan.length === 0 && (
                  <p className="m-0 mt-1.5 text-[11px] text-[#525652]">
                    Belum ada komoditas di lahan.{" "}
                    <Link
                      href="/profil"
                      className="font-semibold text-[#27642A] underline"
                    >
                      Tambah di Profil
                    </Link>
                  </p>
                )}

                <input
                  type="hidden"
                  name="commodity"
                  value={dipilih?.commodity ?? ""}
                />
                <input
                  type="hidden"
                  name="location"
                  value={
                    dipilih
                      ? `${dipilih.name} · ${dipilih.location}`.slice(0, 120)
                      : ""
                  }
                />
              </div>

              {/* Status Panen & Kualitas / Mutu */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#161917]">
                    Status Panen
                  </span>
                  <div ref={statusModalRef} className="relative w-full">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={modalMenu === "status"}
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalMenu((m) => (m === "status" ? null : "status"));
                      }}
                      className="group inline-flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:ring-[#161917]/35 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]/80 transition-colors group-hover:bg-[#161917] group-hover:text-white group-hover:ring-[#161917]"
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
                            <circle cx="12" cy="12" r="9" />
                            <polyline points="9 12 11 14 15 10" />
                          </svg>
                        </span>
                        <span className="truncate">{NAMA[statusBaru]}</span>
                      </span>
                      <svg
                        className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${modalMenu === "status" ? "rotate-180" : ""}`}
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
                    </button>

                    {modalMenu === "status" && (
                      <div
                        role="listbox"
                        aria-label="Pilih status panen"
                        className="dasbor-drawer-enter absolute left-0 top-full z-50 mt-1.5 w-56 max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-1.5">
                          <span className="font-rubik text-[11px] font-bold text-[#161917]">
                            Status Panen
                          </span>
                          <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                            4 Status
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {STATUS_LOT.map((s) => {
                            const isSel = s === statusBaru;
                            const st = STATUS_STYLE[s];
                            return (
                              <button
                                key={s}
                                type="button"
                                role="option"
                                aria-selected={isSel}
                                onClick={() => {
                                  setStatusBaru(s);
                                  setModalMenu(null);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  isSel
                                    ? "bg-[#EBF5E9] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25"
                                    : "text-[#161917] hover:bg-[#F6F8F5]"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${st.dot}`}
                                    aria-hidden="true"
                                  />
                                  <span className="min-w-0">
                                    <span className="block truncate">
                                      {NAMA[s]}
                                    </span>
                                    <span className="block text-[10px] font-normal text-[#525652]">
                                      {STATUS_DESC[s]}
                                    </span>
                                  </span>
                                </span>
                                {isSel && <IkonCheck />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    <input type="hidden" name="status" value={statusBaru} />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#161917]">
                    Kualitas / Mutu
                  </span>
                  <div ref={gradeModalRef} className="relative w-full">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={modalMenu === "grade"}
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalMenu((m) => (m === "grade" ? null : "grade"));
                      }}
                      className="group inline-flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:ring-[#161917]/35 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]/80 transition-colors group-hover:bg-[#161917] group-hover:text-white group-hover:ring-[#161917]"
                          aria-hidden="true"
                        >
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
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        </span>
                        <span className="truncate">{mutuBaru}</span>
                      </span>
                      <svg
                        className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${modalMenu === "grade" ? "rotate-180" : ""}`}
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
                    </button>

                    {modalMenu === "grade" && (
                      <div
                        role="listbox"
                        aria-label="Pilih kualitas mutu"
                        className="dasbor-drawer-enter absolute right-0 top-full z-50 mt-1.5 w-48 max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-1.5">
                          <span className="font-rubik text-[11px] font-bold text-[#161917]">
                            Mutu Panen
                          </span>
                          <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                            Sortir
                          </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          {MUTU.map((m) => {
                            const isSel = m === mutuBaru;
                            return (
                              <button
                                key={m}
                                type="button"
                                role="option"
                                aria-selected={isSel}
                                onClick={() => {
                                  setMutuBaru(m);
                                  setModalMenu(null);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                                  isSel
                                    ? "bg-[#EBF5E9] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25"
                                    : "text-[#161917] hover:bg-[#F6F8F5]"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#3D8B40]" : "bg-[#161917]/35"}`}
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{m}</span>
                                </span>
                                {isSel && <IkonCheck />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    <input type="hidden" name="grade" value={mutuBaru} />
                  </div>
                </div>
              </div>

              {/* Volume & Tanggal Panen */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div>
                  <label
                    htmlFor="add-harvest-volume"
                    className="mb-1.5 block text-[11px] font-semibold text-[#161917]"
                  >
                    Total Volume (kg)
                  </label>
                  <input
                    id="add-harvest-volume"
                    name="volume_kg"
                    type="number"
                    step="any"
                    min="1"
                    required
                    placeholder="250"
                    className="w-full rounded-full bg-white px-3.5 py-1.5 text-xs tabular-nums text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] placeholder:text-[#626662] focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
                  />
                </div>
                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#161917]">
                    Jadwal / Tanggal Panen
                  </span>
                  <ModalDatePicker
                    value={tanggalBaru}
                    hariIni={hariIni}
                    open={modalMenu === "date"}
                    onOpenChange={(next) =>
                      setModalMenu(next ? "date" : null)
                    }
                    onChange={(iso) => {
                      setTanggalBaru(iso);
                      setGalat("");
                    }}
                  />
                  <input
                    type="hidden"
                    name="harvest_date"
                    value={tanggalBaru}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#E5E8E3] pt-3">
                <button
                  type="button"
                  id="cancel-add-harvest"
                  disabled={sibuk}
                  onClick={tutupModal}
                  className="cursor-pointer rounded-full bg-[#F6F8F5] px-4 py-2 text-xs font-semibold text-[#161917] ring-1 ring-inset ring-[#E5E8E3] transition-colors hover:bg-[#E5E8E3]/60 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sibuk}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(22,25,23,0.14)] transition-colors hover:bg-[#3D8B40] disabled:opacity-60"
                >
                  <span>{sibuk ? "Menyimpan..." : "Simpan Data Panen"}</span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:translate-x-0.5"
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
        </div>
      )}

      {/* Modal: Konfirmasi Jumlah Panen (menggantikan window.prompt) */}
      {panenTarget && (
        <div
          id="confirm-harvest-volume-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-harvest-volume-title"
          onClick={() => {
            if (!sibuk) setPanenTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161917]/50 p-4 backdrop-blur-[2px]"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const volume = bacaKg(panenTarget.jumlah);
              if (!(volume > 0)) {
                toast.peringatan(
                  "Masukkan jumlah panen dalam kg yang lebih dari 0.",
                );
                return;
              }
              const target = panenTarget;
              void kirim(
                () => ubahStatus(target.lot.id, target.status, volume),
                () => setPanenTarget(null),
                `${target.lot.commodity} (${volume.toLocaleString("id-ID")} kg) ditandai ${STATUS_STYLE[target.status].label}.`,
              );
            }}
            className="dasbor-drawer-enter flex w-full max-w-md flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-5 shadow-[0_20px_50px_rgba(23,25,24,0.22)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F2A413]/35 bg-[#FCEBC2]/75 text-[#5C3D00]"
                  aria-hidden="true"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </span>
                <div>
                  <h2
                    id="confirm-harvest-volume-title"
                    className="m-0 font-rubik text-[16px] leading-[23px] font-bold tracking-normal text-[#161917]"
                  >
                    Konfirmasi Hasil Panen
                  </h2>
                  <p className="m-0 mt-0.5 text-xs font-medium text-[#525652]">
                    {panenTarget.lot.commodity} ({kodeLot(panenTarget.lot)}) ·{" "}
                    {panenTarget.lot.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                disabled={sibuk}
                onClick={() => setPanenTarget(null)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#E5E8E3] disabled:opacity-50"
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

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#161917]">
              Berapa kg {panenTarget.lot.commodity} yang dipanen?
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  autoFocus
                  required
                  value={panenTarget.jumlah}
                  onChange={(e) => {
                    if (galat) setGalat("");
                    setPanenTarget({ ...panenTarget, jumlah: e.target.value });
                  }}
                  placeholder="cth. 250"
                  className="w-full rounded-xl border border-[#E5E8E3] bg-white py-2.5 pl-3.5 pr-11 text-xs font-semibold tabular-nums text-[#161917] transition-colors focus:border-[#3D8B40] focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/20"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#525652]">
                  kg
                </span>
              </div>
            </label>

            <BannerNotif varian="peringatan" ringkas>
              Status lot akan berubah menjadi{" "}
              <strong>{STATUS_STYLE[panenTarget.status].label}</strong> dengan tanggal
              panen hari ini.
            </BannerNotif>

            <div className="flex items-center justify-end gap-2 border-t border-[#E5E8E3] pt-3">
              <button
                type="button"
                disabled={sibuk}
                onClick={() => setPanenTarget(null)}
                className="cursor-pointer rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#E5E8E3]/60 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={sibuk}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3D8B40] disabled:opacity-60"
              >
                <span>{sibuk ? "Menyimpan..." : "Simpan & Konfirmasi"}</span>
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
                  aria-hidden="true"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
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
      )}

      {/* Modal: Konfirmasi Hapus Lot Panen */}
      {hapusTarget && (
        <div
          id="delete-harvest-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-harvest-title"
          onClick={() => {
            if (!sibuk) setHapusTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161917]/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="dasbor-drawer-enter flex w-full max-w-md flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-5 shadow-[0_20px_50px_rgba(23,25,24,0.22)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B3261E]/20 bg-[#B3261E]/10 text-[#B3261E]"
                  aria-hidden="true"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </span>
                <div>
                  <h2
                    id="delete-harvest-title"
                    className="m-0 font-rubik text-[16px] leading-[23px] font-bold tracking-normal text-[#161917]"
                  >
                    Hapus Lot Panen?
                  </h2>
                  <p className="m-0 mt-0.5 text-xs font-medium text-[#525652]">
                    {hapusTarget.commodity} ({kodeLot(hapusTarget)}) ·{" "}
                    {kg(hapusTarget.volume_kg)} di {hapusTarget.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                disabled={sibuk}
                onClick={() => setHapusTarget(null)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#E5E8E3] disabled:opacity-50"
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

            <p className="m-0 text-xs leading-relaxed text-[#525652]">
              Data lot panen yang dihapus tidak akan lagi ditawarkan ke pembeli
              maupun dihitung pada ringkasan tabel.
            </p>

            <div className="flex items-center justify-end gap-2 border-t border-[#E5E8E3] pt-3">
              <button
                type="button"
                disabled={sibuk}
                onClick={() => setHapusTarget(null)}
                className="cursor-pointer rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#E5E8E3]/60 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={sibuk}
                onClick={() =>
                  void kirim(
                    () => hapus(hapusTarget.id),
                    () => setHapusTarget(null),
                    `Lot ${hapusTarget.commodity} dihapus.`,
                  )
                }
                className="cursor-pointer rounded-full bg-[#B3261E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B3261E]/90 disabled:opacity-60"
              >
                {sibuk ? "Menghapus..." : "Hapus Lot"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
