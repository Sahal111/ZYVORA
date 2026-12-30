"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { idKesepakatan } from "@/lib/jadwal";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import {
  langkahBerikut,
  riwayatJual,
  type Cocok,
  type Tahap,
} from "@/lib/matching";
import { perKg, rp, tgl } from "./format";
import {
  cariDiInternet,
  drafPenawaran,
  hapusPembeli,
  majukanTahap,
  setujuiPenawaran,
  simpanDrafPenawaran,
  simpanKontak,
  ubahStatus,
} from "@/app/dasbor/jaringan-pembeli/actions";

type OfferProspek = {
  id: number;
  commodity: string;
  volume_kg: number | string | null;
  price_per_kg: number | string | null;
  need_date: string | null;
  message: string;
  status: string;
  approved_at: string | null;
  sent_at: string | null;
  is_current: boolean;
  counter_price: number | string | null;
  created_at?: string | null;
};

export type ItemProspek = {
  tahap: Tahap;
  cocok: Cocok | null;
  jarakKm: number | null;
  created_at?: string | null;
  qualified_at?: string | null;
  qualified_note?: string | null;
  verified_at?: string | null;
  verify_method?: string | null;
  verify_note?: string | null;
  demand_kg: number | null;
  demand_until: string | null;
  demand_note?: string | null;
  lat?: number | null;
  lng?: number | null;
  id: number;
  name: string;
  type: string;
  location: string;
  commodity: string;
  volume_kg: number | null;
  source: string;
  status: string;
  need_date: string | null;
  price_per_kg: number | null;
  offer_id: number | null;
  offer_message: string | null;
  offer_approved_at: string | null;
  offer_sent_at: string | null;
  offer_status: string | null;
  kedaluwarsa: boolean;
  offer_volume_kg: number | null;
  offer_price_per_kg: number | null;
  phone: string | null;
  email: string | null;
  prospect_offers: OfferProspek[];
};

export type OpsiDropdown = {
  value: string;
  label: string;
  dotClass?: string;
  count?: number;
};

const TAHAP_META: Record<
  Tahap,
  {
    label: string;
    aksi: string;
    teksAksi: string;
    badgeClass: string;
    dotClass: string;
    barClass: string;
    stepNum: number;
    defaultHint: string;
  }
> = {
  prospect: {
    label: "Prospect",
    aksi: "kualifikasi",
    teksAksi: "Kualifikasi",
    badgeClass: "bg-amber-50 border border-amber-200 text-amber-800",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
    stepNum: 1,
    defaultHint: "Perlu dikualifikasi",
  },
  qualified: {
    label: "Qualified",
    aksi: "verifikasi",
    teksAksi: "Verifikasi",
    badgeClass: "bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20]",
    dotClass: "bg-[#57A530]",
    barClass: "bg-[#57A530]",
    stepNum: 2,
    defaultHint: "Menunggu verifikasi",
  },
  verified: {
    label: "Verified",
    aksi: "permintaan",
    teksAksi: "Catat Permintaan",
    badgeClass: "bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315]",
    dotClass: "bg-[#121315]",
    barClass: "bg-[#121315]",
    stepNum: 3,
    defaultHint: "Siap catat permintaan",
  },
  active: {
    label: "Active",
    aksi: "permintaan",
    teksAksi: "Ubah Permintaan",
    badgeClass: "bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20]",
    dotClass: "bg-[#57A530]",
    barClass: "bg-[#57A530]",
    stepNum: 4,
    defaultHint: "Siap ditawar",
  },
  tidak_aktif: {
    label: "Inactive",
    aksi: "",
    teksAksi: "",
    badgeClass: "bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142]",
    dotClass: "bg-[#3F4142]",
    barClass: "bg-[#EFEFEF]",
    stepNum: 0,
    defaultHint: "Nonaktif",
  },
};

const STATUS_OFFER: Record<string, [string, string]> = {
  persetujuan: ["Menunggu Persetujuan", "bg-[#121315] text-white"],
  disetujui: [
    "Pesan Belum Dikirim",
    "bg-white border border-[#57A530]/40 text-[#3F7F20]",
  ],
  terkirim: [
    "Menunggu Balasan Pembeli",
    "bg-[#57A530]/10 border border-[#57A530]/30 text-[#3F7F20]",
  ],
  kesepakatan: [
    "Sepakat",
    "bg-[#57A530]/15 border border-[#57A530]/35 text-[#2F6217]",
  ],
  ditolak: ["Ditolak", "bg-[#C62828]/5 border border-[#C62828]/25 text-[#C62828]"],
};

const METODE_VERIFIKASI: Record<string, string> = {
  telepon: "Telepon",
  kunjungan: "Kunjungan",
  website: "Website resmi",
  dokumen: "Dokumen usaha",
};

const OPSI_VERIFIKASI: OpsiDropdown[] = [
  { value: "telepon", label: "Telepon" },
  { value: "kunjungan", label: "Kunjungan" },
  { value: "website", label: "Website resmi" },
  { value: "dokumen", label: "Dokumen usaha" },
];

const formatKg = (n: number | string) =>
  `${Number(n).toLocaleString("id-ID")} kg`;

export const teksProspek = (p: ItemProspek) =>
  `${p.name} ${p.type} ${p.location} ${p.commodity}`.toLowerCase();

const HARI_HEADER = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

function hariIniWib() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

function parseIsoDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

function toIsoDate(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function tambahHariIso(iso: string, delta: number) {
  const { y, m, d } = parseIsoDate(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function formatTampilTanggal(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d} / ${m} / ${y}`;
}

function parseInputTanggal(teks: string): string | null {
  const t = teks.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = t.match(/^(\d{1,2})\s*[/\-]\s*(\d{1,2})\s*[/\-]\s*(\d{4})$/);
  if (!m) return null;
  const d = Number(m[1]);
  const b = Number(m[2]);
  const y = Number(m[3]);
  if (b < 1 || b > 12 || d < 1 || d > 31) return null;
  const cek = new Date(Date.UTC(y, b - 1, d));
  if (
    cek.getUTCFullYear() !== y ||
    cek.getUTCMonth() + 1 !== b ||
    cek.getUTCDate() !== d
  ) {
    return null;
  }
  return toIsoDate(y, b, d);
}

function labelBulanTahun(y: number, m: number) {
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function labelTanggalSingkat(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "Belum dipilih";
  const { y, m, d } = parseIsoDate(iso);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function DropdownPil({
  id,
  name,
  ariaLabel,
  popoverTitle,
  badgeText,
  options,
  value,
  onChange,
  placeholder = "Pilih",
  leadingIcon,
  iconBare = false,
  showSelectedCount = false,
  align = "left",
  fullWidth = true,
  popoverWidthClass = "w-full min-w-[208px]",
  triggerClassName = "",
  disabled = false,
}: {
  id: string;
  name?: string;
  ariaLabel: string;
  popoverTitle: string;
  badgeText?: string;
  options: OpsiDropdown[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  leadingIcon?: ReactNode;
  iconBare?: boolean;
  showSelectedCount?: boolean;
  align?: "left" | "right";
  fullWidth?: boolean;
  popoverWidthClass?: string;
  triggerClassName?: string;
  disabled?: boolean;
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
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <div
      ref={wrapRef}
      className={`relative ${fullWidth ? "w-full" : "w-full sm:w-auto"} min-w-0`}
    >
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        id={`${id}-btn`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-popover`}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`group inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#EFEFEF] transition-all hover:ring-[#121315]/35 disabled:cursor-not-allowed disabled:opacity-50 ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {leadingIcon &&
            (iconBare ? (
              <span
                className="inline-flex shrink-0 items-center justify-center text-[#3F4142]"
                aria-hidden="true"
              >
                {leadingIcon}
              </span>
            ) : (
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F7F8F7] text-[#121315] ring-1 ring-inset ring-[#EFEFEF]/80 transition-colors group-hover:bg-[#121315] group-hover:text-white group-hover:ring-[#121315]"
                aria-hidden="true"
              >
                {leadingIcon}
              </span>
            ))}
          <span
            className={`truncate ${current ? "text-[#121315]" : "font-medium text-[#3F4142]"}`}
          >
            {current?.label ?? placeholder}
          </span>
          {showSelectedCount && current?.count !== undefined && (
            <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#3F4142]">
              ({current.count})
            </span>
          )}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 text-[#3F4142] transition-transform duration-200 group-hover:text-[#121315] ${open ? "rotate-180" : ""}`}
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
          id={`${id}-popover`}
          role="listbox"
          aria-label={ariaLabel}
          className={`dasbor-drawer-enter absolute top-full z-50 mt-1.5 ${
            align === "right"
              ? "right-0"
              : "left-0"
          } ${popoverWidthClass} max-w-[calc(100vw-2rem)] rounded-[20px] border border-[#EFEFEF] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]`}
        >
          <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#EFEFEF] pb-1.5">
            <span className="font-rubik text-[11px] font-bold text-[#121315]">
              {popoverTitle}
            </span>
            {badgeText && (
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#3F4142] ring-1 ring-inset ring-[#EFEFEF]">
                {badgeText}
              </span>
            )}
          </div>
          <div className="stock-scroll flex max-h-[240px] flex-col gap-0.5 overflow-y-auto">
            {options.length > 0 ? (
              options.map((opt) => {
                const isSel = opt.value === value;
                return (
                  <button
                    key={opt.value || "__empty"}
                    type="button"
                    role="option"
                    aria-selected={isSel}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                      isSel
                        ? "bg-[#57A530]/10 font-semibold text-[#3F7F20] ring-1 ring-inset ring-[#57A530]/25"
                        : "text-[#121315] hover:bg-[#F7F8F7]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass ?? (isSel ? "bg-[#57A530]" : "bg-[#121315]/35")}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{opt.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {opt.count !== undefined && (
                        <span className="text-[11px] font-medium tabular-nums text-[#3F4142]">
                          {opt.count}
                        </span>
                      )}
                      {isSel && (
                        <svg
                          className="h-3.5 w-3.5 shrink-0 text-[#57A530]"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="px-2.5 py-4 text-center text-[11px] text-[#3F4142]">
                Belum ada pilihan tersedia
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DatePickerPermintaan({
  defaultValue,
}: {
  defaultValue?: string | null;
}) {
  const todayIso = hariIniWib();
  const initialIso =
    defaultValue && /^\d{4}-\d{2}-\d{2}$/.test(defaultValue)
      ? defaultValue
      : tambahHariIso(todayIso, 14);
  const [iso, setIso] = useState(initialIso);
  const [teks, setTeks] = useState(formatTampilTanggal(initialIso));
  const [open, setOpen] = useState(false);
  const initView = parseIsoDate(initialIso);
  const [view, setView] = useState({ y: initView.y, m: initView.m });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pilihIso = (next: string) => {
    setIso(next);
    setTeks(formatTampilTanggal(next));
    const p = parseIsoDate(next);
    setView({ y: p.y, m: p.m });
    setOpen(false);
  };

  const firstWeekdayUtc = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const mondayOffset = (firstWeekdayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const viewMonthKey = `${view.y}-${String(view.m).padStart(2, "0")}`;
  const isPrevDisabled = viewMonthKey <= todayIso.slice(0, 7);

  const geserBulan = (delta: number) => {
    const dt = new Date(Date.UTC(view.y, view.m - 1 + delta, 1));
    setView({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1 });
  };

  return (
    <div ref={wrapRef} className="relative" id="record-demand-date-picker">
      <input type="hidden" name="demand_until" value={iso} />
      <input
        id="record-demand-until"
        type="text"
        inputMode="numeric"
        placeholder="DD / MM / YYYY"
        value={teks}
        onChange={(e) => {
          const val = e.target.value;
          setTeks(val);
          const parsed = parseInputTanggal(val);
          if (parsed) {
            setIso(parsed);
            const p = parseIsoDate(parsed);
            setView({ y: p.y, m: p.m });
          } else if (!val.trim()) {
            setIso("");
          }
        }}
        onBlur={() => {
          if (iso) setTeks(formatTampilTanggal(iso));
        }}
        className="w-full rounded-xl border border-[#EFEFEF] bg-white py-2.5 pl-3.5 pr-10 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
      />
      <button
        type="button"
        id="record-demand-cal-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="record-demand-cal-popover"
        aria-label="Pilih tanggal berlaku sampai"
        onClick={() => setOpen((v) => !v)}
        className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>

      {open && (
        <div
          id="record-demand-cal-popover"
          role="dialog"
          aria-label="Pilih tanggal berlaku sampai"
          className="dasbor-drawer-enter absolute right-0 top-full z-50 mt-2 w-[304px] max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#EFEFEF] bg-white p-4 shadow-[0_16px_36px_rgba(23,25,24,0.14),0_2px_8px_rgba(23,25,24,0.04)]"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#EFEFEF] pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#57A530]/10 text-[#3F7F20]"
                aria-hidden="true"
              >
                <svg
                  width="15"
                  height="15"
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
              <div>
                <p className="m-0 text-[10px] font-semibold uppercase leading-tight tracking-wider text-[#3F4142]">
                  Masa Berlaku
                </p>
                <p className="m-0 mt-0.5 font-rubik text-sm font-bold leading-tight text-[#121315]">
                  {labelBulanTahun(view.y, view.m)}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                disabled={isPrevDisabled}
                onClick={() => geserBulan(-1)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:bg-[#121315] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg
                  width="12"
                  height="12"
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
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => geserBulan(1)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:bg-[#121315] hover:text-white"
              >
                <svg
                  width="12"
                  height="12"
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

          <div className="mb-3 grid grid-cols-3 gap-1 rounded-full border border-[#EFEFEF] bg-[#F7F8F7] p-1">
            {[7, 14, 30].map((hari) => {
              const target = tambahHariIso(todayIso, hari);
              const aktif = iso === target;
              return (
                <button
                  key={hari}
                  type="button"
                  onClick={() => pilihIso(target)}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold transition-all ${
                    aktif
                      ? "bg-[#121315] text-white shadow-sm"
                      : "text-[#3F4142] hover:text-[#121315]"
                  }`}
                >
                  {hari} Hari
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-[#EFEFEF]/80 bg-[#F7F8F7]/60 p-2.5">
            <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-[#3F4142]">
              {HARI_HEADER.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
              {Array.from({ length: mondayOffset }).map((_, i) => (
                <span key={`empty-${i}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const cellIso = toIsoDate(view.y, view.m, day);
                const isPast = cellIso < todayIso;
                const isSelected = cellIso === iso;
                const isToday = cellIso === todayIso;
                return (
                  <button
                    key={cellIso}
                    type="button"
                    disabled={isPast}
                    onClick={() => pilihIso(cellIso)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs transition-all ${
                      isPast
                        ? "cursor-not-allowed text-[#9B9B9B]/55"
                        : isSelected
                          ? "cursor-pointer bg-[#57A530] font-semibold text-white shadow-[0_2px_6px_rgba(87,165,48,0.32)]"
                          : isToday
                            ? "cursor-pointer bg-white font-semibold text-[#3F7F20] ring-1 ring-inset ring-[#57A530]/45 hover:bg-[#57A530]/10"
                            : "cursor-pointer font-medium text-[#121315] hover:bg-white hover:text-[#3F7F20] hover:shadow-sm"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EFEFEF] pt-3 text-[11px]">
            <span className="text-[#3F4142]">
              Dipilih:{" "}
              <strong className="font-semibold tabular-nums text-[#121315]">
                {labelTanggalSingkat(iso)}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => pilihIso(tambahHariIso(todayIso, 14))}
              className="cursor-pointer font-semibold text-[#3F7F20] transition-colors hover:text-[#4A9128]"
            >
              14 Hari
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CariProspek({
  pilihan,
  onToast,
}: {
  pilihan: string[];
  onToast?: (msg: string) => void;
}) {
  const [komoditas, setKomoditas] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();

  const cari = () => {
    if (!komoditas) return;
    mulai(async () => {
      const r = await cariDiInternet(komoditas);
      if (r.ok) {
        setGalat("");
        onToast?.(`Pencarian Google Maps untuk "${komoditas}" selesai.`);
      } else {
        setGalat(r.galat);
      }
    });
  };

  const opsi: OpsiDropdown[] = pilihan.map((k) => ({ value: k, label: k }));

  return (
    <section
      aria-label="Temukan Prospek Baru di Google Maps"
      className="flex flex-col gap-2.5 rounded-[16px] border border-[#EFEFEF]/80 bg-[#F7F8F7]/65 p-3.5 sm:rounded-[20px] sm:px-5 sm:py-3"
    >
      <div className="flex flex-col gap-3 @[780px]:flex-row @[780px]:items-center @[780px]:justify-between">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-white text-[#3F7F20] shadow-[0_1px_3px_rgba(18,19,21,0.04)] sm:h-9 sm:w-9"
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
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="m-0 font-rubik text-xs font-semibold text-[#121315]">
              Temukan Prospek Baru lewat Google Maps
            </p>
            <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] [text-wrap:balance]">
              {pilihan.length > 0
                ? "Pilih komoditas panen untuk mencari grosir, pasar induk, atau distributor potensial di sekitar Anda."
                : "Isi daftar komoditas di halaman Profil terlebih dahulu agar dapat mencari prospek."}
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            cari();
          }}
          className="flex w-full shrink-0 flex-col gap-2 sm:flex-row sm:items-center @[780px]:w-auto @[780px]:min-w-[380px]"
        >
          <div className="min-w-0 flex-1 sm:min-w-[210px]">
            <DropdownPil
              id="prospect-commodity"
              ariaLabel="Pilih komoditas untuk dicari di Google Maps"
              popoverTitle="Komoditas Prospek"
              badgeText={`${pilihan.length} Pilihan`}
              options={opsi}
              value={komoditas}
              onChange={(val) => {
                setKomoditas(val);
                setGalat("");
              }}
              placeholder={
                pilihan.length ? "Pilih komoditas" : "Isi komoditas di Profil"
              }
              disabled={pilihan.length === 0 || sibuk}
              popoverWidthClass="w-full sm:w-60"
              leadingIcon={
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
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
              }
            />
          </div>

          <button
            type="submit"
            id="search-google-maps-btn"
            disabled={sibuk || !komoditas}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#121315] px-4 py-2 text-xs font-semibold text-white shadow-[0_1px_2px_rgba(22,25,23,0.08)] transition-colors hover:bg-[#252C24] disabled:cursor-not-allowed disabled:opacity-50"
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
              className="shrink-0"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>{sibuk ? "Mencari…" : "Cari di Google Maps"}</span>
          </button>
        </form>
      </div>

      {pilihan.length === 0 && (
        <p className="m-0 text-[11px] text-[#3F4142]">
          Belum ada komoditas di akun Anda.{" "}
          <a href="/profil" className="font-semibold text-[#3F7F20] hover:underline">
            Tambah di Profil →
          </a>
        </p>
      )}

      {galat && (
        <p
          role="alert"
          className="m-0 flex items-center gap-2 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-[11px] font-semibold text-[#C62828]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#C62828] text-[10px] font-bold text-white"
          >
            !
          </span>
          <span>{galat}</span>
        </p>
      )}
    </section>
  );
}

export function Modal({
  label,
  kelas = "max-w-lg",
  tutup,
  children,
}: {
  label: string;
  kelas?: string;
  tutup: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={tutup}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-label={label}
      className={`m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.25rem)] sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] ${kelas} overflow-y-auto rounded-[20px] border-0 bg-transparent p-0 text-left whitespace-normal shadow-none backdrop:bg-[#121315]/45 backdrop:backdrop-blur-sm`}
    >
      <div className="rounded-[20px] border border-[#EFEFEF] bg-white shadow-[0_24px_60px_rgba(18,19,21,0.18)]">
        {children}
      </div>
    </dialog>
  );
}

function IkonMenu({ jenis }: { jenis: string }) {
  switch (jenis) {
    case "check":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "shield":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case "plus":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );
    case "edit":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      );
    case "offer":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case "phone":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case "mail":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
          <polyline points="22,6 12,13 2,6" />
        </svg>
      );
    case "refresh":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      );
    case "x":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    case "eye":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "trash":
      return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    default:
      return null;
  }
}

type ItemMenuAksi = {
  key: string;
  label: string;
  icon: string;
  primary?: boolean;
  danger?: boolean;
  href?: string;
  external?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

function MenuAksiBaris({
  labelHeader,
  namaPembeli,
  items,
  dalamDialog = false,
  triggerClassName = "",
}: {
  labelHeader: string;
  namaPembeli: string;
  items: ItemMenuAksi[];
  dalamDialog?: boolean;
  triggerClassName?: string;
}) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const bukaTutup = () => {
    if (pos) {
      setPos(null);
      return;
    }
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lebar = 208;
    const estimasiTinggi = Math.min(340, 48 + items.length * 36);
    const left = Math.max(
      12,
      Math.min(rect.right - lebar, window.innerWidth - lebar - 12),
    );
    const muatDiBawah = rect.bottom + 6 + estimasiTinggi <= window.innerHeight - 12;
    const top = muatDiBawah
      ? rect.bottom + 6
      : Math.max(12, rect.top - estimasiTinggi - 6);
    setPos({ left, top });
  };

  useEffect(() => {
    if (!pos) return;
    const tutup = () => setPos(null);
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      tutup();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        tutup();
      }
    };
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", tutup, true);
    window.addEventListener("resize", tutup);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", tutup, true);
      window.removeEventListener("resize", tutup);
    };
  }, [pos]);

  const primaryItem = items.find((i) => i.primary);
  const restItems = items.filter((i) => !i.primary);

  const isiMenu = pos ? (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Aksi sekunder ${namaPembeli}`}
      style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
      className="dasbor-drawer-enter fixed z-[80] flex w-52 flex-col gap-0.5 rounded-2xl border border-[#EFEFEF] bg-white p-1.5 shadow-[0_12px_32px_rgba(22,25,23,0.14)]"
    >
      <div className="px-2.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#9B9B9B]">
        {labelHeader} · Aksi
      </div>
      <div className="mx-1 mb-0.5 h-px bg-[#EFEFEF]/70" aria-hidden="true" />
      {primaryItem &&
        (primaryItem.href ? (
          <a
            role="menuitem"
            href={primaryItem.href}
            target={primaryItem.external ? "_blank" : undefined}
            rel={primaryItem.external ? "noreferrer" : undefined}
            onClick={() => setPos(null)}
            className="mb-1 flex w-full items-center gap-2 rounded-xl bg-[#121315] px-2.5 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-[#252C24]"
          >
            <IkonMenu jenis={primaryItem.icon} />
            <span>{primaryItem.label}</span>
          </a>
        ) : (
          <button
            type="button"
            role="menuitem"
            disabled={primaryItem.disabled}
            onClick={() => {
              setPos(null);
              primaryItem.onClick?.();
            }}
            className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#121315] px-2.5 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-[#252C24] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IkonMenu jenis={primaryItem.icon} />
            <span>{primaryItem.label}</span>
          </button>
        ))}
      {primaryItem && restItems.length > 0 && (
        <div className="my-0.5 border-t border-[#EFEFEF]" aria-hidden="true" />
      )}
      {restItems.map((it) =>
        it.href ? (
          <a
            key={it.key}
            role="menuitem"
            href={it.href}
            target={it.external ? "_blank" : undefined}
            rel={it.external ? "noreferrer" : undefined}
            onClick={() => setPos(null)}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#121315] transition-colors hover:bg-[#F7F8F7]"
          >
            <IkonMenu jenis={it.icon} />
            <span>{it.label}</span>
          </a>
        ) : (
          <button
            key={it.key}
            type="button"
            role="menuitem"
            disabled={it.disabled}
            onClick={() => {
              setPos(null);
              it.onClick?.();
            }}
            className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
              it.danger
                ? "text-[#C62828] hover:bg-[#C62828]/5"
                : "text-[#121315] hover:bg-[#F7F8F7]"
            }`}
          >
            <IkonMenu jenis={it.icon} />
            <span>{it.label}</span>
          </button>
        ),
      )}
    </div>
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={!!pos}
        aria-label={`Menu aksi untuk ${namaPembeli}`}
        title="Pilih aksi"
        onClick={bukaTutup}
        className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-white text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.03)] transition-all hover:border-[#121315]/35 hover:bg-[#F7F8F7] ${triggerClassName}`}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="1.75" />
          <circle cx="12" cy="12" r="1.75" />
          <circle cx="12" cy="19" r="1.75" />
        </svg>
      </button>
      {isiMenu &&
        (dalamDialog || typeof document === "undefined"
          ? isiMenu
          : createPortal(isiMenu, document.body))}
    </>
  );
}

function useAksiProspek(p: ItemProspek, onToast?: (msg: string) => void) {
  const [sibuk, mulai] = useTransition();
  const [galat, setGalat] = useState("");
  const [detail, setDetail] = useState(false);
  const [tawar, setTawar] = useState(false);
  const [kontak, setKontak] = useState(false);
  const [maju, setMaju] = useState(false);
  const [konfirmHapus, setKonfirmHapus] = useState(false);

  const meta = TAHAP_META[p.tahap];
  const sapaan = `Yth. ${p.name}, apakah saat ini menerima pasokan ${p.commodity}? Terima kasih.`;
  const boleh = p.status !== "tidak_berminat";
  const bisaTanya =
    (p.tahap === "prospect" || p.tahap === "qualified") && p.offer_id == null;
  const wa = bisaTanya ? tautanWa(p.phone, sapaan) : null;
  const surel = bisaTanya ? tautanEmail(p.email, sapaan) : null;
  const riwayat = riwayatJual(p.prospect_offers);
  const langkah = langkahBerikut(p.tahap);
  const perluKontak =
    !p.phone &&
    !p.email &&
    (langkah === "kualifikasi" || langkah === "verifikasi");
  const urlPeriksa = `https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.location}`)}`;

  const setStatus = (status: string) =>
    mulai(async () => {
      const ok = (await ubahStatus(p.id, status)).ok;
      if (ok) {
        setGalat("");
        onToast?.(
          status === "tidak_berminat"
            ? `${p.name} ditandai tidak aktif.`
            : `${p.name} diaktifkan kembali.`,
        );
      } else {
        setGalat("Gagal menyimpan.");
      }
    });

  const konfirmasiHapus = () =>
    mulai(async () => {
      const r = await hapusPembeli(p.id);
      if (r.ok) {
        setGalat("");
        setKonfirmHapus(false);
        setDetail(false);
        onToast?.(`${p.name} dihapus dari daftar.`);
      } else {
        setGalat(r.galat);
      }
    });

  const bukaTawar = () => {
    setGalat("");
    setTawar(true);
  };
  const bukaKontak = () => {
    setGalat("");
    setKontak(true);
  };
  const bukaMaju = () => {
    setGalat("");
    setMaju(true);
  };
  const bukaDetail = () => {
    setGalat("");
    setDetail(true);
  };
  const bukaHapus = () => {
    setGalat("");
    setKonfirmHapus(true);
  };

  const infoRingkas = p.kedaluwarsa
    ? { teks: "Jadwal lewat, catat ulang", cls: "text-[#C62828]" }
    : p.offer_status === "disetujui" || p.offer_status === "terkirim"
      ? {
          teks:
            p.offer_status === "terkirim"
              ? "Menunggu balasan"
              : "Pesan belum dikirim",
          cls: "text-[#3F4142]",
        }
      : p.offer_status === "persetujuan"
        ? { teks: "Draf menunggu setuju", cls: "text-[#3F4142]" }
        : riwayat.kali > 0
          ? {
              teks: `✓ Sepakat ${riwayat.kali}× · ${formatKg(riwayat.kg)}`,
              cls: "text-[#3F7F20]",
            }
          : {
              teks: perluKontak ? "Perlu lengkapi kontak" : meta.defaultHint,
              cls: "text-[#3F4142]",
            };

  const buatItemMenu = (opsi?: { sembunyikanDetail?: boolean }): ItemMenuAksi[] => {
    const items: ItemMenuAksi[] = [];

    if (langkah === "kualifikasi" || langkah === "verifikasi") {
      items.push({
        key: "primary",
        label: perluKontak ? "Isi Kontak" : meta.teksAksi,
        icon: perluKontak
          ? "phone"
          : langkah === "kualifikasi"
            ? "check"
            : "shield",
        primary: true,
        onClick: perluKontak ? bukaKontak : bukaMaju,
      });
    } else if (langkah === "permintaan") {
      items.push({
        key: "primary",
        label: meta.teksAksi,
        icon: "plus",
        primary: true,
        onClick: bukaMaju,
      });
    } else if (langkah === "tawarkan" && p.offer_id == null) {
      items.push({
        key: "primary",
        label: "Buat Penawaran",
        icon: "offer",
        primary: true,
        onClick: bukaTawar,
      });
    } else if (langkah === "tawarkan" && p.offer_id != null) {
      items.push({
        key: "primary",
        label: "Lihat Penawaran",
        icon: "offer",
        primary: true,
        href: `/dasbor/penawaran?lihat=${p.offer_id}`,
      });
    } else if (langkah === "aktifkan") {
      items.push({
        key: "primary",
        label: "Aktifkan Lagi",
        icon: "refresh",
        primary: true,
        disabled: sibuk,
        onClick: () => setStatus("berminat"),
      });
    }

    if (p.tahap === "active") {
      items.push({
        key: "edit-demand",
        label: meta.teksAksi,
        icon: "edit",
        onClick: bukaMaju,
      });
    }

    if (
      boleh &&
      (p.offer_status === "persetujuan" ||
        (p.offer_id == null && langkah !== "tawarkan"))
    ) {
      items.push({
        key: "offer-draft",
        label: p.offer_id == null ? "Buat Penawaran" : "Ubah Draf",
        icon: "offer",
        onClick: bukaTawar,
      });
    }

    if (p.offer_id != null && langkah !== "aktifkan" && langkah !== "tawarkan") {
      items.push({
        key: "view-offer",
        label: "Lihat Penawaran",
        icon: "offer",
        href: `/dasbor/penawaran?lihat=${p.offer_id}`,
      });
    }

    if (!perluKontak && !opsi?.sembunyikanDetail) {
      items.push({
        key: "fill-contact",
        label: "Isi Kontak",
        icon: "phone",
        onClick: bukaKontak,
      });
    }

    if (wa) {
      items.push({
        key: "wa",
        label: "WhatsApp",
        icon: "phone",
        href: wa,
        external: true,
      });
    }
    if (surel) {
      items.push({
        key: "email",
        label: "Email",
        icon: "mail",
        href: surel,
        external: true,
      });
    }

    if (p.status !== "tidak_berminat") {
      items.push({
        key: "inactive",
        label: "Tidak Berminat",
        icon: "x",
        disabled: sibuk,
        onClick: () => setStatus("tidak_berminat"),
      });
    }

    if (!opsi?.sembunyikanDetail) {
      items.push({
        key: "detail",
        label: "Lihat Detail",
        icon: "eye",
        onClick: bukaDetail,
      });
    }

    items.push({
      key: "delete",
      label: "Hapus",
      icon: "trash",
      danger: true,
      disabled: sibuk,
      onClick: bukaHapus,
    });

    return items;
  };

  const renderModals = (ditawarkanKg: number) => (
    <>
      {detail && (
        <DetailProspek
          p={p}
          meta={meta}
          langkah={langkah}
          perluKontak={perluKontak}
          wa={wa}
          surel={surel}
          riwayat={riwayat}
          urlPeriksa={urlPeriksa}
          galat={galat}
          menuItems={buatItemMenu({ sembunyikanDetail: true })}
          tutup={() => setDetail(false)}
          onKontak={bukaKontak}
          onMaju={bukaMaju}
          onTawar={bukaTawar}
          onStatus={setStatus}
          sibuk={sibuk}
        />
      )}
      {maju && (
        <FormTahap
          p={p}
          aksi={meta.aksi}
          judul={meta.teksAksi}
          onToast={onToast}
          tutup={() => setMaju(false)}
        />
      )}
      {tawar && (
        <FormPenawaran
          p={p}
          ditawarkanKg={ditawarkanKg}
          onToast={onToast}
          tutup={() => setTawar(false)}
        />
      )}
      {kontak && (
        <FormKontak
          p={p}
          onToast={onToast}
          tutup={() => setKontak(false)}
        />
      )}
      {konfirmHapus && (
        <ModalHapus
          nama={p.name}
          sibuk={sibuk}
          galat={galat}
          onHapus={konfirmasiHapus}
          tutup={() => {
            setGalat("");
            setKonfirmHapus(false);
          }}
        />
      )}
    </>
  );

  return {
    meta,
    langkah,
    perluKontak,
    wa,
    surel,
    urlPeriksa,
    infoRingkas,
    galat,
    detail,
    sibuk,
    bukaDetail,
    bukaKontak,
    bukaMaju,
    bukaTawar,
    setStatus,
    buatItemMenu,
    renderModals,
  };
}

export function BarisProspek({
  p,
  tampil,
  ditawarkanKg = 0,
  onToast,
}: {
  p: ItemProspek;
  tampil: (p: ItemProspek) => boolean;
  ditawarkanKg?: number;
  onToast?: (msg: string) => void;
}) {
  const aksi = useAksiProspek(p, onToast);
  const { meta, infoRingkas } = aksi;
  const stepFraction = meta.stepNum ? `${meta.stepNum}/4` : "Arsip";
  const komoditasSub = p.cocok
    ? `Cocok ${formatKg(p.cocok.cocokKg)}`
    : p.volume_kg
      ? formatKg(p.volume_kg)
      : "–";

  return (
    <tr
      hidden={!tampil(p)}
      className="group align-top transition-colors hover:bg-[#F7F8F7]/45"
    >
      <td className="py-4 pl-5 pr-3">
        <div className="min-w-0 max-w-[280px] 2xl:max-w-[340px]">
          <button
            type="button"
            onClick={aksi.bukaDetail}
            title={p.name}
            className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[13px] font-semibold leading-snug text-[#121315] transition-colors hover:text-[#3F7F20]"
          >
            {p.name}
          </button>
          <p
            className="m-0 mt-1 truncate text-[11.5px] text-[#3F4142]"
            title={`${p.type} · ${p.location}`}
          >
            {p.type} · {p.location}
          </p>
        </div>
      </td>

      <td className="whitespace-nowrap px-3 py-4">
        <p className="m-0 text-[12.5px] font-semibold leading-snug text-[#121315]">
          {p.commodity}
        </p>
        <p
          className={`m-0 mt-1 text-[11.5px] tabular-nums ${
            p.cocok ? "font-medium text-[#3F7F20]" : "text-[#3F4142]"
          }`}
        >
          {komoditasSub}
        </p>
      </td>

      <td className="whitespace-nowrap px-3 py-4">
        <p
          className="m-0 max-w-[220px] truncate text-[12.5px] font-semibold leading-snug text-[#121315]"
          title={p.source}
        >
          {p.source}
        </p>
        {p.phone || p.email ? (
          <>
            {p.phone && (
              <p
                className="m-0 mt-1 max-w-[220px] truncate text-[12px] font-medium tabular-nums leading-snug text-[#121315]"
                title={p.phone}
              >
                {p.phone}
              </p>
            )}
            {p.email && (
              <p
                className="m-0 mt-0.5 max-w-[220px] truncate text-[11px] leading-snug text-[#3F4142]"
                title={p.email}
              >
                {p.email}
              </p>
            )}
          </>
        ) : (
          <p className="m-0 mt-1 text-[11.5px] leading-snug text-[#3F4142]">
            Kontak belum ada
          </p>
        )}
      </td>

      <td className="whitespace-nowrap px-3 py-4">
        <div className="flex min-w-[132px] flex-col items-start">
          <div className="flex w-full items-center justify-between gap-2">
            <span
              className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold shadow-[0_1px_2px_rgba(22,25,23,0.03)] ${meta.badgeClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                aria-hidden="true"
              />
              <span>{meta.label}</span>
            </span>
            <span
              className={`text-[10.5px] font-semibold tabular-nums ${
                p.tahap === "active" ? "text-[#3F7F20]" : "text-[#3F4142]"
              }`}
            >
              {stepFraction}
            </span>
          </div>
          <div
            className="mt-1.5 grid w-full grid-cols-4 gap-1"
            aria-hidden="true"
          >
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`h-1 rounded-full ${
                  meta.stepNum >= n ? meta.barClass : "bg-[#EFEFEF]"
                }`}
              />
            ))}
          </div>
          <p
            className={`m-0 mt-1 whitespace-nowrap text-[11px] font-medium ${infoRingkas.cls}`}
          >
            {infoRingkas.teks}
          </p>
        </div>
      </td>

      <td className="whitespace-nowrap py-4 pl-3 pr-5 text-right">
        <MenuAksiBaris
          labelHeader={meta.label}
          namaPembeli={p.name}
          items={aksi.buatItemMenu()}
        />
        {aksi.galat && !aksi.detail && (
          <p role="alert" className="m-0 mt-1 text-[11px] text-[#C62828]">
            {aksi.galat}
          </p>
        )}
        {aksi.renderModals(ditawarkanKg)}
      </td>
    </tr>
  );
}

export function KartuProspek({
  p,
  ditawarkanKg = 0,
  onToast,
}: {
  p: ItemProspek;
  ditawarkanKg?: number;
  onToast?: (msg: string) => void;
}) {
  const aksi = useAksiProspek(p, onToast);
  const { meta, langkah, perluKontak, infoRingkas } = aksi;
  const volLabel = p.cocok
    ? `Cocok ${formatKg(p.cocok.cocokKg)}`
    : p.volume_kg
      ? formatKg(p.volume_kg)
      : null;
  const stepFraction = meta.stepNum ? `${meta.stepNum}/4` : "Arsip";

  return (
    <article className="flex flex-col gap-2.5 rounded-2xl bg-[#F6F8F5]/65 p-3 ring-1 ring-inset ring-[#EFEFEF]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <button
            type="button"
            onClick={aksi.bukaDetail}
            className="block max-w-full cursor-pointer break-words border-0 bg-transparent p-0 text-left text-[13px] font-semibold leading-snug text-[#121315] hover:text-[#3F7F20]"
          >
            {p.name}
          </button>
          <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142]">
            {p.type} · {p.location}
          </p>
          <p className="m-0 mt-0.5 text-[10.5px] tabular-nums text-[#3F4142]">
            {p.jarakKm == null
              ? "Jarak belum diketahui"
              : `±${p.jarakKm} km garis lurus`}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span
            className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[10.5px] font-semibold shadow-[0_1px_2px_rgba(22,25,23,0.03)] ${meta.badgeClass}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
              aria-hidden="true"
            />
            <span>{meta.label}</span>
          </span>
          <span
            className={`text-[10px] font-semibold tabular-nums ${
              p.tahap === "active" ? "text-[#3F7F20]" : "text-[#3F4142]"
            }`}
          >
            {stepFraction}
          </span>
        </div>
      </div>

      {/* 4-segment lifecycle progress bar matching table */}
      <div className="grid w-full grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`h-1 rounded-full ${
              meta.stepNum >= n ? meta.barClass : "bg-white ring-1 ring-inset ring-[#EFEFEF]"
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-white p-2.5 text-xs ring-1 ring-inset ring-[#EFEFEF]/80">
        <div className="min-w-0">
          <p className="m-0 text-[10px] font-semibold uppercase tracking-wider text-[#3F4142]">
            Kebutuhan
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="inline-flex max-w-full items-center truncate rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#121315]">
              {p.commodity}
            </span>
            {volLabel && (
              <span className="inline-flex items-center rounded-full border border-[#57A530]/20 bg-[#57A530]/5 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-[#3F7F20]">
                {volLabel}
              </span>
            )}
          </div>
          {p.price_per_kg != null && (
            <p className="m-0 mt-1 text-[10.5px] tabular-nums text-[#3F4142]">
              {perKg(Number(p.price_per_kg))}
            </p>
          )}
        </div>
        <div className="min-w-0">
          <p className="m-0 text-[10px] font-semibold uppercase tracking-wider text-[#3F4142]">
            Status &amp; Detail
          </p>
          <p className={`m-0 mt-1 text-[11px] font-medium leading-snug ${infoRingkas.cls}`}>
            {infoRingkas.teks}
          </p>
          <button
            type="button"
            onClick={aksi.bukaDetail}
            className="mt-1 inline-block cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-[#3F7F20] hover:underline"
          >
            Lihat Detail →
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3F4142]">
        <span className="min-w-0 flex-1 truncate">
          {p.source} · {p.phone || p.email || "Kontak belum ada"}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5">
          <a
            href={aksi.urlPeriksa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#57A530]/20 bg-[#57A530]/5 px-2 py-0.5 text-[10.5px] font-semibold text-[#3F7F20]"
          >
            Periksa ↗
          </a>
          {!p.phone && !p.email && (
            <button
              type="button"
              onClick={aksi.bukaKontak}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EFEFEF] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#3F4142]"
            >
              Isi Kontak
            </button>
          )}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#EFEFEF]/80 pt-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {langkah === "aktifkan" && (
            <button
              type="button"
              disabled={aksi.sibuk}
              onClick={() => aksi.setStatus("berminat")}
              className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#121315] disabled:opacity-50"
            >
              Aktifkan Lagi
            </button>
          )}
          {(langkah === "kualifikasi" ||
            langkah === "verifikasi" ||
            langkah === "permintaan") && (
            <button
              type="button"
              onClick={perluKontak ? aksi.bukaKontak : aksi.bukaMaju}
              className="cursor-pointer rounded-full bg-[#121315] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#252C24]"
            >
              {perluKontak ? "Isi Kontak" : meta.teksAksi}
            </button>
          )}
          {langkah === "tawarkan" && p.offer_id == null && (
            <button
              type="button"
              onClick={aksi.bukaTawar}
              className="cursor-pointer rounded-full bg-[#121315] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#252C24]"
            >
              Buat Penawaran
            </button>
          )}
          {p.offer_id != null && langkah !== "aktifkan" && (
            <a
              href={`/dasbor/penawaran?lihat=${p.offer_id}`}
              className="rounded-full border border-[#EFEFEF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#121315]"
            >
              Lihat Penawaran
            </a>
          )}
        </div>
        <MenuAksiBaris
          labelHeader={meta.label}
          namaPembeli={p.name}
          items={aksi.buatItemMenu()}
        />
      </div>

      {aksi.galat && !aksi.detail && (
        <p role="alert" className="m-0 text-[11px] text-[#C62828]">
          {aksi.galat}
        </p>
      )}
      {aksi.renderModals(ditawarkanKg)}
    </article>
  );
}

function DetailProspek({
  p,
  meta,
  langkah,
  perluKontak,
  wa,
  surel,
  riwayat,
  urlPeriksa,
  galat,
  menuItems,
  tutup,
  onKontak,
  onMaju,
  onTawar,
  onStatus,
  sibuk,
}: {
  p: ItemProspek;
  meta: (typeof TAHAP_META)[Tahap];
  langkah: ReturnType<typeof langkahBerikut>;
  perluKontak: boolean;
  wa: string | null;
  surel: string | null;
  riwayat: { kali: number; kg: number };
  urlPeriksa: string;
  galat: string;
  menuItems: ItemMenuAksi[];
  tutup: () => void;
  onKontak: () => void;
  onMaju: () => void;
  onTawar: () => void;
  onStatus: (status: string) => void;
  sibuk: boolean;
}) {
  const permintaanHabis =
    !!p.verified_at && !!p.demand_kg && !!p.demand_until && p.tahap === "verified";
  const daftarOffer = [...p.prospect_offers].sort((a, b) => b.id - a.id);

  const tahapRail = [
    {
      judul: "Prospect",
      aktif: true,
      tanggal: p.created_at ? tgl(p.created_at) : null,
      ket: p.source,
    },
    {
      judul: "Qualified",
      aktif: !!p.qualified_at,
      tanggal: p.qualified_at ? tgl(p.qualified_at) : null,
      ket: p.qualified_at
        ? p.qualified_note || "Tercatat"
        : "Menunggu peninjauan kecocokan komoditas & volume.",
    },
    {
      judul: "Verified",
      aktif: !!p.verified_at,
      tanggal: p.verified_at ? tgl(p.verified_at) : null,
      ket: p.verified_at
        ? [
            p.verify_method &&
              (METODE_VERIFIKASI[p.verify_method] ?? p.verify_method),
            p.verify_note,
          ]
            .filter(Boolean)
            .join(" · ") || "Terverifikasi"
        : "Belum diverifikasi · Tautan pencarian tersedia untuk diperiksa.",
    },
    {
      judul: "Active",
      aktif: p.tahap === "active",
      tanggal:
        p.tahap === "active" && p.demand_until
          ? `s.d. ${tgl(p.demand_until)}`
          : null,
      ket:
        p.tahap === "active"
          ? [p.demand_kg ? formatKg(p.demand_kg) : null, p.demand_note]
              .filter(Boolean)
              .join(" · ")
          : permintaanHabis
            ? `Berakhir ${tgl(p.demand_until ?? null)} — catat ulang`
            : "Belum ada permintaan aktif",
    },
  ];

  return (
    <Modal label={`Detail ${p.name}`} kelas="max-w-4xl" tutup={tutup}>
      <div className="flex max-h-[88dvh] flex-col overflow-hidden rounded-[20px]">
        {/* Pure White Editorial Header */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                />
                <span>{meta.label}</span>
              </span>
              {p.tahap === "tidak_aktif" && (
                <span className="text-[11px] font-semibold text-[#C62828]">
                  Tidak berminat — permintaan aktif dibatalkan
                </span>
              )}
            </div>
            <h2 className="m-0 truncate font-rubik text-xl font-bold tracking-normal text-[#121315]">
              {p.name}
            </h2>
            <p className="m-0 mt-1 truncate text-xs text-[#3F4142]">
              {p.type} · {p.location}
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup detail pembeli"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
        </header>

        {/* Scrollable Body */}
        <div className="stock-scroll flex-1 divide-y divide-[#EFEFEF] overflow-y-auto bg-white px-5 py-3">
          {/* Section 1: Tahap & Bukti Verifikasi */}
          <section className="pb-4" aria-label="Tahap dan bukti pembeli">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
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
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                </span>
                <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                  Tahap &amp; Bukti Verifikasi
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#121315] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                {meta.stepNum ? `Tahap ${meta.stepNum} dari 4` : "Tidak Aktif"}
              </span>
            </div>

            <div className="rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/60 p-2">
              <ol className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4">
                {tahapRail.map((step, i) => {
                  const isCurrent =
                    p.tahap !== "tidak_aktif" && meta.stepNum === i + 1;
                  const isDone =
                    p.tahap !== "tidak_aktif" && step.aktif && !isCurrent;
                  return (
                    <li
                      key={step.judul}
                      className={`flex flex-col gap-2 rounded-xl p-3 ${
                        isCurrent
                          ? "border border-[#57A530]/30 bg-white shadow-[0_2px_8px_rgba(18,19,21,0.05)]"
                          : isDone
                            ? "border border-[#EFEFEF] bg-white/80"
                            : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                            isCurrent
                              ? "bg-[#3F7F20] text-white ring-4 ring-[#57A530]/15"
                              : isDone
                                ? "bg-[#121315] text-white"
                                : "border border-[#EFEFEF] bg-white text-[#3F4142] shadow-[0_1px_2px_rgba(18,19,21,0.04)]"
                          }`}
                        >
                          {i + 1}
                        </span>
                        {i < 3 && (
                          <span
                            aria-hidden="true"
                            className={`hidden h-1 flex-1 rounded-full lg:block ${
                              isCurrent || isDone
                                ? "bg-[#57A530]/35"
                                : "bg-[#EFEFEF]"
                            }`}
                          />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#121315]">
                            {step.judul}
                          </span>
                          {step.tanggal ? (
                            <span className="inline-flex items-center rounded-full bg-[#57A530]/5 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#374631] ring-1 ring-inset ring-[#57A530]/25">
                              {step.tanggal}
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium tabular-nums text-[#3F4142]">
                              Belum
                            </span>
                          )}
                        </div>
                        <p className="m-0 mt-1 text-[11px] leading-snug text-[#3F4142] break-words">
                          {step.ket}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Section 2: Kontak & Sumber + Kebutuhan & Pencocokan */}
          <div className="grid grid-cols-1 gap-3 py-4 md:grid-cols-2">
            <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#EFEFEF] bg-white p-4 shadow-[0_1px_2px_rgba(23,25,24,0.04)]">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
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
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                    Kontak &amp; Sumber
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F7F8F7]/60 px-3.5 py-2.5 sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Telepon
                    </span>
                    <span
                      className="truncate text-[13.5px] font-bold tabular-nums text-[#121315]"
                      title={p.phone ?? undefined}
                    >
                      {p.phone ?? "Belum diisi"}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Email
                    </span>
                    <span
                      className="truncate text-[13.5px] font-bold text-[#121315]"
                      title={p.email ?? undefined}
                    >
                      {p.email ?? "Belum diisi"}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5 px-1">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Sumber
                    </dt>
                    <dd
                      className="m-0 truncate text-xs font-semibold text-[#121315]"
                      title={p.source}
                    >
                      {p.source}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Tgl Ditambahkan
                    </dt>
                    <dd className="m-0 text-xs font-semibold tabular-nums text-[#121315]">
                      {tgl(p.created_at ?? null)}
                    </dd>
                  </div>
                  <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Jarak
                    </dt>
                    <dd className="m-0 text-xs font-medium tabular-nums text-[#121315]">
                      {p.jarakKm == null
                        ? "Belum diketahui"
                        : `±${p.jarakKm} km garis lurus`}
                    </dd>
                  </div>
                  {p.lat != null && p.lng != null && (
                    <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
                      <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                        Koordinat
                      </dt>
                      <dd className="m-0 text-xs font-medium tabular-nums text-[#3F4142]">
                        {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="flex items-center gap-2 border-t border-[#EFEFEF]/70 pt-2.5 text-[11px] leading-relaxed text-[#3F4142]">
                <svg
                  className="h-3.5 w-3.5 shrink-0 text-[#3F4142]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>
                  Mengubah nomor atau email akan mengatur ulang verifikasi dan
                  permintaan aktif.
                </span>
              </div>
            </section>

            <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#EFEFEF] bg-white p-4 shadow-[0_1px_2px_rgba(23,25,24,0.04)]">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white"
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
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </span>
                  <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                    Kebutuhan &amp; Pencocokan
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#57A530]/20 bg-[#57A530]/5 px-3.5 py-2.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Komoditas
                    </span>
                    <span className="truncate text-[13.5px] font-bold text-[#121315]">
                      {p.commodity}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#374631]">
                      Cocok dengan stok
                    </span>
                    <span className="truncate text-[13.5px] font-bold tabular-nums text-[#3F7F20]">
                      {p.cocok ? formatKg(p.cocok.cocokKg) : "Belum cocok"}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5 px-1">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Permintaan aktif
                    </dt>
                    <dd className="m-0 text-xs font-semibold tabular-nums text-[#121315]">
                      {p.tahap === "active" && p.demand_kg
                        ? `${formatKg(p.demand_kg)} (s.d. ${tgl(p.demand_until)})`
                        : permintaanHabis
                          ? "Sudah berakhir"
                          : "Belum ada"}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Riwayat sepakat
                    </dt>
                    <dd className="m-0 text-xs font-semibold tabular-nums text-[#121315]">
                      {riwayat.kali > 0
                        ? `${riwayat.kali}× · ${formatKg(riwayat.kg)}`
                        : "Belum ada kesepakatan"}
                    </dd>
                  </div>
                  <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      Catatan awal
                    </dt>
                    <dd className="m-0 text-xs font-medium leading-snug text-[#121315] tabular-nums">
                      {p.volume_kg
                        ? `${formatKg(p.volume_kg)} (belum dikonfirmasi)`
                        : "Belum diisi"}
                      {p.price_per_kg != null
                        ? ` · Harga acuan ${perKg(Number(p.price_per_kg))}`
                        : ""}
                    </dd>
                  </div>
                </dl>
              </div>

              {p.kedaluwarsa ? (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
                >
                  <span>
                    Jadwal lama sudah lewat. Catat ulang permintaan bila pembeli
                    masih membutuhkan.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-[#F7F8F7]/60 px-3 py-2 text-xs text-[#121315]">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3F7F20] text-white"
                    aria-hidden="true"
                  >
                    <svg
                      width="11"
                      height="11"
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
                  <div className="min-w-0 leading-relaxed">
                    <span className="font-semibold text-[#121315]">
                      Konfirmasi:{" "}
                    </span>
                    <span className="text-[#3F4142] break-words">
                      {p.demand_note && p.tahap === "active"
                        ? p.demand_note
                        : p.tahap === "qualified"
                          ? "Menunggu verifikasi usaha sebelum mencatat permintaan."
                          : p.tahap === "verified"
                            ? "Usaha terverifikasi; belum ada permintaan aktif tercatat."
                            : p.tahap === "tidak_aktif"
                              ? "Pembeli ditandai tidak aktif."
                              : "Belum ada permintaan tercatat; perlu kualifikasi awal."}
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Section 3: Riwayat Penawaran */}
          <section className="flex flex-col gap-3 py-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315]"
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
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </span>
                <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                  Riwayat Penawaran
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#3F4142] ring-1 ring-inset ring-[#EFEFEF]">
                {daftarOffer.length} catatan
              </span>
            </div>

            <div className="divide-y divide-[#EFEFEF] overflow-hidden rounded-[16px] border border-[#EFEFEF] bg-white">
              {daftarOffer.length === 0 ? (
                <div className="flex items-center gap-2.5 px-4 py-3 text-xs text-[#3F4142]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ACB3AB]"
                    aria-hidden="true"
                  />
                  <span>Belum ada riwayat penawaran untuk entitas ini.</span>
                </div>
              ) : (
                daftarOffer.map((o) => {
                  const [statusLabel, statusCls] = STATUS_OFFER[o.status] ?? [
                    o.status,
                    "bg-[#F7F8F7] text-[#3F4142]",
                  ];
                  const vol = Number(o.volume_kg ?? 0);
                  const harga = Number(o.price_per_kg ?? 0);
                  return (
                    <div
                      key={o.id}
                      className="flex flex-col gap-1.5 px-4 py-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold tabular-nums text-[#121315]">
                            {idKesepakatan(o.id)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusCls}`}
                          >
                            {statusLabel}
                          </span>
                          {!o.is_current && (
                            <span className="rounded-full bg-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142]">
                              Arsip
                            </span>
                          )}
                        </div>
                        <span className="text-[10.5px] tabular-nums text-[#3F4142]">
                          {o.sent_at
                            ? `Dikirim ${tgl(o.sent_at)}`
                            : o.approved_at
                              ? `Disetujui ${tgl(o.approved_at)}`
                              : o.created_at
                                ? tgl(o.created_at)
                                : "—"}
                        </span>
                      </div>
                      <p className="m-0 font-medium tabular-nums text-[#121315]">
                        {o.commodity} · {formatKg(vol)} · {perKg(harga)} (
                        {rp(vol * harga)})
                      </p>
                      {(o.counter_price != null || o.need_date) && (
                        <p className="m-0 text-[11px] tabular-nums text-[#3F4142]">
                          {[
                            o.counter_price != null
                              ? `${o.status === "kesepakatan" ? "Harga akhir" : "Harga tawar"} ${perKg(Number(o.counter_price))}`
                              : null,
                            o.need_date
                              ? `${o.status === "kesepakatan" ? "Tgl kirim" : "Tgl butuh"} ${tgl(o.need_date)}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {o.message && (
                        <details className="text-[11px]">
                          <summary className="cursor-pointer font-semibold text-[#3F7F20]">
                            Lihat isi pesan
                          </summary>
                          <p className="m-0 mt-1.5 whitespace-pre-wrap rounded-lg border border-[#EFEFEF] bg-[#F7F8F7]/60 p-2.5 leading-relaxed text-[#121315]">
                            {o.message}
                          </p>
                        </details>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {galat && (
            <div className="py-3">
              <p
                role="alert"
                className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
              >
                {galat}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-col gap-2.5 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span
              className="truncate text-xs text-[#3F4142]"
              title={`Jalur: ${p.source}`}
            >
              Jalur: {p.source}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
            <a
              href={urlPeriksa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#121315] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3F7F20]"
            >
              Periksa ↗
            </a>
            <button
              type="button"
              onClick={onKontak}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
            >
              Isi Kontak
            </button>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#57A530]/50"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#57A530]"
                  aria-hidden="true"
                />
                <span>WhatsApp</span>
              </a>
            )}
            {surel && (
              <a
                href={surel}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
              >
                Email
              </a>
            )}
            {langkah === "aktifkan" && (
              <button
                type="button"
                disabled={sibuk}
                onClick={() => onStatus("berminat")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#3F7F20] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128] disabled:opacity-50"
              >
                Aktifkan Lagi
              </button>
            )}
            {(langkah === "kualifikasi" ||
              langkah === "verifikasi" ||
              langkah === "permintaan") && (
              <button
                type="button"
                onClick={perluKontak ? onKontak : onMaju}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#3F7F20] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128]"
              >
                {perluKontak ? "Isi Kontak" : meta.teksAksi}
              </button>
            )}
            {langkah === "tawarkan" && p.offer_id == null && (
              <button
                type="button"
                onClick={onTawar}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#3F7F20] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128]"
              >
                Buat Penawaran
              </button>
            )}
            <MenuAksiBaris
              labelHeader={meta.label}
              namaPembeli={p.name}
              items={menuItems}
              dalamDialog
            />
          </div>
        </footer>
      </div>
    </Modal>
  );
}

function ModalHapus({
  nama,
  sibuk,
  galat,
  onHapus,
  tutup,
}: {
  nama: string;
  sibuk: boolean;
  galat: string;
  onHapus: () => void;
  tutup: () => void;
}) {
  return (
    <Modal label="Hapus Entitas Pembeli" kelas="max-w-md" tutup={tutup}>
      <div className="flex flex-col overflow-hidden rounded-[20px]">
        <header className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="m-0 font-rubik text-xl font-bold tracking-normal text-[#121315]">
              Hapus Entitas Pembeli?
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#3F4142]">
              <strong className="font-semibold text-[#121315]">{nama}</strong>{" "}
              akan dihapus dari daftar.
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
        </header>

        <div className="flex flex-col gap-3 bg-white px-5 py-4">
          <div className="flex items-start gap-3 rounded-[16px] border border-[#C62828]/20 bg-[#C62828]/5 px-4 py-3">
            <span
              className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C62828] text-white"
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
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="mb-0.5 font-rubik text-xs font-bold uppercase tracking-wider text-[#C62828]">
                Konfirmasi Penghapusan
              </div>
              <p className="m-0 text-xs leading-relaxed text-[#3F4142]">
                Data prospek atau pembeli yang dihapus tidak akan lagi tampil
                pada daftar maupun pencocokan penawaran.
              </p>
            </div>
          </div>

          {galat && (
            <p
              role="alert"
              className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
            >
              {galat}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#C62828]"
              aria-hidden="true"
            />
            <span
              className="truncate text-xs text-[#3F4142]"
              title="Tindakan ini bersifat permanen"
            >
              Tindakan ini bersifat permanen
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={onHapus}
              className="cursor-pointer rounded-full bg-[#C62828] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#C62828]/90 disabled:opacity-50"
            >
              {sibuk ? "Menghapus…" : "Hapus Entitas"}
            </button>
          </div>
        </footer>
      </div>
    </Modal>
  );
}

function FormPenawaran({
  p,
  ditawarkanKg,
  onToast,
  tutup,
}: {
  p: ItemProspek;
  ditawarkanKg: number;
  onToast?: (msg: string) => void;
  tutup: () => void;
}) {
  const [pesan, setPesan] = useState(p.offer_message ?? "");
  const [nilai, setNilai] = useState({
    volume_kg: String(
      p.offer_volume_kg ??
        (p.cocok ? p.cocok.cocokKg || p.demand_kg : p.volume_kg) ??
        "",
    ),
    price_per_kg: String(p.offer_price_per_kg ?? p.price_per_kg ?? ""),
  });
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();

  return (
    <Modal label="Draf Penawaran" kelas="max-w-xl" tutup={tutup}>
      <form
        className="flex flex-col overflow-hidden rounded-[20px]"
        onSubmit={(e) => {
          e.preventDefault();
          mulai(async () => {
            const r = await setujuiPenawaran(
              p.id,
              pesan,
              nilai,
              p.offer_status === "persetujuan"
                ? (p.offer_id ?? undefined)
                : undefined,
            );
            if (r.ok) {
              onToast?.(`Penawaran untuk ${p.name} disetujui.`);
              tutup();
            } else {
              setGalat(r.galat);
            }
          });
        }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="m-0 font-rubik text-xl font-bold tracking-normal text-[#121315]">
              Draf Penawaran
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#3F4142]">
              {p.name} · setelah disetujui, kirim dan tandai terkirim di halaman
              Penawaran.
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
        </header>

        {ditawarkanKg > 0 && (
          <div
            role="alert"
            className="mx-5 mt-3 flex items-center gap-2.5 rounded-xl border border-amber-200/75 bg-amber-50/65 px-3.5 py-2.5"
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
              className="shrink-0 text-amber-700"
              aria-hidden="true"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span className="text-xs font-medium leading-snug text-amber-950">
              Sedang ditawarkan {ditawarkanKg.toLocaleString("id-ID")} kg{" "}
              {p.commodity} ke pembeli lain (stok belum dikunci).
            </span>
          </div>
        )}

        <div className="divide-y divide-[#EFEFEF] bg-white px-5 py-3">
          <section className="flex flex-col gap-3.5 pb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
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
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
              </span>
              <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                Volume &amp; Harga Penawaran
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {(
                [
                  ["volume_kg", "Volume (kg)", "100"],
                  ["price_per_kg", "Harga per kg (Rp)", "28500"],
                ] as const
              ).map(([k, label, ph]) => (
                <div key={k}>
                  <label
                    htmlFor={`offer-${p.id}-${k}`}
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
                  >
                    {label}
                  </label>
                  <input
                    id={`offer-${p.id}-${k}`}
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder={ph}
                    value={nilai[k]}
                    onChange={(e) => {
                      setNilai({ ...nilai, [k]: e.target.value });
                      setPesan("");
                    }}
                    className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
                  />
                </div>
              ))}
            </div>

            {p.cocok && (
              <p className="m-0 text-[11px] tabular-nums text-[#3F4142]">
                Pembeli meminta {Number(p.demand_kg).toLocaleString("id-ID")} kg,
                stok yang cocok {p.cocok.cocokKg.toLocaleString("id-ID")} kg.
              </p>
            )}
          </section>

          <section className="flex flex-col gap-3 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white"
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
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </span>
                <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                  Isi Pesan Penawaran
                </h3>
              </div>

              <button
                type="button"
                disabled={sibuk || !nilai.volume_kg || !nilai.price_per_kg}
                onClick={() =>
                  mulai(async () => {
                    const r = await drafPenawaran(p.id, nilai);
                    if (r.ok) setPesan(r.draf);
                    setGalat(r.ok ? (r.catatan ?? "") : r.galat);
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:bg-[#57A530]/5 hover:ring-[#57A530]/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#57A530]"
                  aria-hidden="true"
                />
                <span>{sibuk ? "Memproses…" : "Susun Pesan"}</span>
              </button>
            </div>

            <textarea
              value={pesan}
              onChange={(e) => setPesan(e.target.value)}
              aria-label="Isi penawaran"
              required
              maxLength={1000}
              rows={6}
              placeholder="Tulis atau klik Susun Pesan untuk membuat draf penawaran..."
              className="w-full resize-y rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/40 px-4 py-3 text-xs leading-relaxed text-[#121315] transition-colors placeholder:text-[#3F4142]/70 focus:border-[#3F7F20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#57A530]/15 sm:text-sm"
            />

            {galat && (
              <p
                role="alert"
                className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
              >
                {galat}
              </p>
            )}
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span
              className="truncate text-xs text-[#3F4142]"
              title="Kirim via WhatsApp / Email setelah disetujui"
            >
              Kirim via WhatsApp / Email setelah disetujui
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={sibuk}
              onClick={() =>
                mulai(async () => {
                  const r = await simpanDrafPenawaran(
                    p.id,
                    pesan,
                    nilai,
                    p.offer_status === "persetujuan"
                      ? (p.offer_id ?? undefined)
                      : undefined,
                  );
                  if (r.ok) {
                    onToast?.(`Draf penawaran untuk ${p.name} disimpan.`);
                    tutup();
                  } else {
                    setGalat(r.galat);
                  }
                })
              }
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40 disabled:opacity-50"
            >
              Simpan Draf
            </button>
            <button
              type="submit"
              disabled={sibuk}
              className="cursor-pointer rounded-full bg-[#121315] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3F7F20] disabled:opacity-50"
            >
              Setujui
            </button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}

function FormKontak({
  p,
  onToast,
  tutup,
}: {
  p: ItemProspek;
  onToast?: (msg: string) => void;
  tutup: () => void;
}) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();

  return (
    <Modal label="Kontak Usaha" kelas="max-w-lg" tutup={tutup}>
      <form
        className="flex flex-col overflow-hidden rounded-[20px]"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await simpanKontak(p.id, f);
            if (r.ok) {
              onToast?.(`Kontak ${p.name} disimpan.`);
              tutup();
            } else {
              setGalat(r.galat);
            }
          });
        }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="m-0 font-rubik text-xl font-bold tracking-normal text-[#121315]">
              Kontak Usaha
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#3F4142]">
              {p.name} · isi hanya kontak usaha yang dipublikasikan.
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
        </header>

        <div className="flex flex-col gap-3.5 bg-white px-5 py-4">
          <div>
            <label
              htmlFor={`contact-phone-${p.id}`}
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
            >
              Nomor Telepon / WhatsApp
            </label>
            <input
              id={`contact-phone-${p.id}`}
              name="phone"
              type="tel"
              maxLength={30}
              defaultValue={p.phone ?? ""}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
            />
          </div>
          <div>
            <label
              htmlFor={`contact-email-${p.id}`}
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
            >
              Email
            </label>
            <input
              id={`contact-email-${p.id}`}
              name="email"
              type="email"
              maxLength={120}
              defaultValue={p.email ?? ""}
              placeholder="Contoh: pengadaan@usaha.id"
              className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
            />
          </div>
          {p.verified_at && (
            <p className="m-0 rounded-xl bg-[#F7F8F7]/70 px-3 py-2 text-[11px] leading-relaxed text-[#3F4142]">
              Mengubah nomor atau email akan mengatur ulang verifikasi dan
              permintaan aktif.
            </p>
          )}
          {galat && (
            <p
              role="alert"
              className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
            >
              {galat}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span className="truncate text-xs text-[#3F4142]">
              Kontak dipakai untuk sapaan &amp; verifikasi
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sibuk}
              className="cursor-pointer rounded-full bg-[#121315] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3F7F20] disabled:opacity-50"
            >
              {sibuk ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}

function FormTahap({
  p,
  aksi,
  judul,
  onToast,
  tutup,
}: {
  p: ItemProspek;
  aksi: string;
  judul: string;
  onToast?: (msg: string) => void;
  tutup: () => void;
}) {
  const [metode, setMetode] = useState("telepon");
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();

  const footerHint =
    aksi === "kualifikasi"
      ? "Tahap berlanjut ke Qualified setelah disimpan"
      : aksi === "verifikasi"
        ? "Tahap berlanjut ke Verified setelah disimpan"
        : "Tahap berlanjut ke Active setelah disimpan";

  const catatanLabel =
    aksi === "kualifikasi"
      ? "Alasan Relevan"
      : aksi === "verifikasi"
        ? "Bukti yang Diperiksa"
        : "Cara Pembeli Mengonfirmasi";

  const catatanPlaceholder =
    aksi === "kualifikasi"
      ? "Contoh: grosir sayur, menjual bawang merah, lokasinya dekat lahan saya"
      : aksi === "verifikasi"
        ? "Contoh: ditelepon 30 Des, dijawab Pak Budi, benar grosir bawang merah"
        : "Contoh: lewat WhatsApp 30 Des, Pak Budi minta 100 kg untuk minggu depan";

  return (
    <Modal label={judul} kelas="max-w-lg" tutup={tutup}>
      <form
        className="flex flex-col rounded-[20px]"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (aksi === "permintaan" && !String(f.get("demand_until") ?? "").trim()) {
            setGalat("Pilih tanggal berlaku sampai.");
            return;
          }
          mulai(async () => {
            const r = await majukanTahap(p.id, aksi, f);
            if (r.ok) {
              onToast?.(`${judul} untuk ${p.name} tersimpan.`);
              tutup();
            } else {
              setGalat(r.galat);
            }
          });
        }}
      >
        <header className="flex items-start justify-between gap-3 rounded-t-[20px] border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="m-0 font-rubik text-xl font-bold tracking-normal text-[#121315]">
              {judul}
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#3F4142]">
              {p.name} • catat hanya yang benar-benar Anda periksa sendiri.
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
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
        </header>

        <div className="divide-y divide-[#EFEFEF] bg-white px-5 py-4">
          {aksi === "verifikasi" && (
            <section className="flex flex-col gap-3 pb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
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
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                </span>
                <span className="font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                  Cara Memeriksa
                </span>
              </div>
              <DropdownPil
                id={`verify-method-${p.id}`}
                name="metode"
                ariaLabel="Pilih cara memeriksa"
                popoverTitle="Cara Memeriksa"
                badgeText="4 Metode"
                options={OPSI_VERIFIKASI}
                value={metode}
                onChange={setMetode}
                triggerClassName="py-2 pl-2 pr-3.5"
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
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                }
              />
            </section>
          )}

          {aksi === "permintaan" && (
            <section className="flex flex-col gap-3.5 pb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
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
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </span>
                <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
                  Volume &amp; Masa Berlaku
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`demand-kg-${p.id}`}
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
                  >
                    Volume diminta (kg)
                  </label>
                  <input
                    id={`demand-kg-${p.id}`}
                    name="demand_kg"
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="100"
                    defaultValue={p.demand_kg ?? ""}
                    className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="record-demand-until"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
                  >
                    Berlaku sampai
                  </label>
                  <DatePickerPermintaan defaultValue={p.demand_until} />
                </div>
              </div>
            </section>
          )}

          <section
            className={`flex flex-col gap-3 ${aksi === "kualifikasi" ? "" : "pt-4"}`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${
                  aksi === "kualifikasi" ? "bg-[#121315]" : "bg-[#57A530]"
                }`}
                aria-hidden="true"
              >
                {aksi === "kualifikasi" ? (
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
                    <polyline points="9 11 12 14 22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                ) : aksi === "verifikasi" ? (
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
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <polyline points="9 15 11 17 15 13" />
                  </svg>
                ) : (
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
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                )}
              </span>
              <label
                htmlFor={`stage-note-${p.id}`}
                className="m-0 cursor-pointer font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]"
              >
                {catatanLabel}
              </label>
            </div>
            <textarea
              id={`stage-note-${p.id}`}
              name="catatan"
              required
              minLength={5}
              maxLength={500}
              rows={aksi === "kualifikasi" ? 4 : 3}
              placeholder={catatanPlaceholder}
              className="w-full resize-y rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/40 px-4 py-3 text-xs leading-relaxed text-[#121315] transition-colors placeholder:text-[#3F4142]/70 focus:border-[#3F7F20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#57A530]/15 sm:text-sm"
            />
            {galat && (
              <p
                role="alert"
                className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3 py-2 text-xs font-semibold text-[#C62828]"
              >
                {galat}
              </p>
            )}
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-b-[20px] border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span
              className="truncate text-xs text-[#3F4142]"
              title={footerHint}
            >
              {footerHint}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#121315] ring-1 ring-inset ring-[#EFEFEF] transition-colors hover:ring-[#121315]/40"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sibuk}
              className="cursor-pointer rounded-full bg-[#121315] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3F7F20] disabled:opacity-50"
            >
              {sibuk ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}
