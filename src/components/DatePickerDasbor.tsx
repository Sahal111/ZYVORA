"use client";

import { useEffect, useRef, useState } from "react";
import {
  IkonAwan,
  IkonJam,
  useCuacaHeader,
  useWaktuWib,
} from "./KapsulWaktuCuaca";

const HARI_HEADER = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

function parseIso(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

function toIso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function geserBulan(y: number, m: number, delta: number) {
  const t = new Date(Date.UTC(y, m - 1 + delta, 1));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1 };
}

function geserHari(iso: string, delta: number) {
  const { y, m, d } = parseIso(iso);
  const t = new Date(Date.UTC(y, m - 1, d + delta));
  return toIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

function labelPendek(iso: string, todayIso?: string) {
  const { y, m, d } = parseIso(iso);
  const samaTahun = todayIso ? y === parseIso(todayIso).y : false;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    ...(samaTahun ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
}

function labelBulanTahun(y: number, m: number) {
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function DatePickerDasbor({
  todayIso,
  selectedIso,
  latestDataIso,
  activeMonths,
  rangeLabel,
  open,
  onOpenChange,
  onSelectDate,
  idSuffix = "",
  compact = false,
}: {
  todayIso: string;
  selectedIso: string;
  latestDataIso?: string | null;
  activeMonths: string[];
  rangeLabel: string;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onSelectDate: (iso: string) => void;
  idSuffix?: string;
  compact?: boolean;
}) {
  const cuaca = useCuacaHeader();
  const waktu = useWaktuWib();
  const isTodaySelected = selectedIso.slice(0, 10) === todayIso.slice(0, 10);
  const adaKota = Boolean(cuaca.kota);
  const adaSuhu = Boolean(cuaca.suhu);
  const adaCuaca = adaKota || adaSuhu;
  const cuacaTitle = [cuaca.kota, cuaca.suhu, cuaca.desc]
    .filter(Boolean)
    .join(" · ");
  const wrapRef = useRef<HTMLDivElement>(null);
  const initView = parseIso(selectedIso);
  const [view, setView] = useState({ y: initView.y, m: initView.m });

  useEffect(() => {
    if (!open) return;
    if (!wrapRef.current || wrapRef.current.getClientRects().length === 0) {
      return;
    }
    const p = parseIso(selectedIso);
    setView({ y: p.y, m: p.m });
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, selectedIso, onOpenChange]);

  const yesterdayIso = geserHari(todayIso, -1);
  const thirdPresetIso =
    latestDataIso && latestDataIso !== todayIso && latestDataIso !== yesterdayIso
      ? latestDataIso.slice(0, 10)
      : geserHari(todayIso, -7);
  const thirdPresetLabel =
    latestDataIso && latestDataIso !== todayIso && latestDataIso !== yesterdayIso
      ? "Terbaru"
      : "7 Hari";

  const firstWeekdayUtc = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const mondayOffset = (firstWeekdayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const activeMonthSet = new Set(activeMonths);

  const viewMonthKey = `${view.y}-${String(view.m).padStart(2, "0")}`;
  const isViewCurrentMonth = viewMonthKey >= todayIso.slice(0, 7);

  const pilih = (iso: string) => {
    onSelectDate(iso);
    onOpenChange(false);
  };

  return (
    <div
      ref={wrapRef}
      id={`dashboard-date-picker${idSuffix}`}
      className="relative"
    >
      <div
        className={`inline-flex shrink-0 items-center border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(17,21,18,0.03)] ${
          compact
            ? "rounded-full"
            : "flex-wrap rounded-2xl sm:flex-nowrap sm:rounded-full"
        }`}
      >
        <button
          type="button"
          id={`date-picker-btn${idSuffix}`}
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls={`date-picker-popover${idSuffix}`}
          title="Pilih tanggal ringkasan dashboard"
          onClick={(e) => {
            e.stopPropagation();
            onOpenChange(!open);
          }}
          className={`group inline-flex cursor-pointer items-center rounded-full text-[#161917] transition-colors duration-200 hover:bg-[#F6F8F5] focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25 ${
            compact
              ? "gap-1 py-0.5 pl-0.5 pr-1.5 text-[11px] leading-none sm:gap-1.5 sm:pl-1 sm:pr-2 sm:text-xs"
              : "gap-2 py-1 pl-1 pr-2.5 text-[13px] leading-[18px]"
          }`}
        >
          <span
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A] transition-colors duration-200 group-hover:bg-[#3D8B40] group-hover:text-white ${
              compact ? "h-6 w-6" : "h-7 w-7"
            }`}
            aria-hidden="true"
          >
            <IkonJam className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
          </span>
          <span
            id={`date-picker-label${idSuffix}`}
            className="whitespace-nowrap font-semibold tabular-nums"
          >
            {labelPendek(selectedIso, todayIso)}
          </span>
          {isTodaySelected && (
            <>
              <span
                className={`text-[#525652]/50 ${compact ? "hidden min-[480px]:inline" : ""}`}
                aria-hidden="true"
              >
                ·
              </span>
              <span
                className={`whitespace-nowrap font-semibold tabular-nums text-[#525652] ${compact ? "hidden min-[480px]:inline" : ""}`}
              >
                {waktu?.jam ?? "--:--"}
              </span>
            </>
          )}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#27642A] ${compact ? "h-2.5 w-2.5 sm:h-3 sm:w-3" : "h-3 w-3"} ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {compact ? (
          (adaSuhu || adaKota) && (
            <div
              title={cuacaTitle || undefined}
              className={`${adaSuhu ? "inline-flex" : "hidden sm:inline-flex"} items-center gap-1 rounded-full bg-[#161917] py-0.5 pl-2 pr-0.5 text-[11px] leading-none text-white sm:gap-1.5 sm:pl-2.5 sm:pr-1 sm:text-xs`}
            >
              {adaKota && (
                <span className="hidden max-w-[110px] truncate font-semibold sm:inline">
                  {cuaca.kota}
                </span>
              )}
              {adaKota && adaSuhu && (
                <span className="hidden text-white/35 sm:inline" aria-hidden="true">
                  ·
                </span>
              )}
              {adaSuhu && (
                <span className="whitespace-nowrap font-semibold tabular-nums text-[#9BE08A]">
                  {cuaca.suhu}
                </span>
              )}
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
                aria-hidden="true"
              >
                <IkonAwan className="h-3 w-3" />
              </span>
            </div>
          )
        ) : (
          <div
            title={cuacaTitle || undefined}
            className="inline-flex items-center gap-2 rounded-full bg-[#161917] py-1 pl-2.5 pr-1 text-[13px] leading-[18px] text-white"
          >
            <span className="max-w-[140px] truncate font-semibold">
              {adaKota ? cuaca.kota : "Lokasi"}
            </span>
            {adaSuhu && (
              <>
                <span className="text-white/35" aria-hidden="true">
                  ·
                </span>
                <span className="whitespace-nowrap font-semibold tabular-nums text-[#9BE08A]">
                  {cuaca.suhu}
                </span>
              </>
            )}
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${adaCuaca ? "bg-[#3D8B40]" : "bg-white/15"}`}
              aria-hidden="true"
            >
              <IkonAwan className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>

      {open && (
        <div
          id={`date-picker-popover${idSuffix}`}
          role="dialog"
          aria-label="Pilih tanggal dashboard"
          className="dasbor-drawer-enter absolute right-0 top-full z-50 mt-2 w-[296px] max-w-[calc(100vw-2rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-3 shadow-[0_16px_36px_rgba(23,25,24,0.14),0_2px_8px_rgba(23,25,24,0.05)] lg:mt-2.5 lg:w-[304px] lg:p-4 lg:shadow-[0_16px_36px_rgba(23,25,24,0.12),0_2px_8px_rgba(23,25,24,0.04)]"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A]"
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
              <div className="min-w-0">
                <p className="m-0 text-[10px] font-semibold leading-tight uppercase tracking-wider text-[#525652]">
                  Tanggal Data
                </p>
                <p className="m-0 mt-0.5 truncate font-rubik text-sm font-bold leading-tight text-[#161917]">
                  {labelBulanTahun(view.y, view.m)}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => setView((v) => geserBulan(v.y, v.m, -1))}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] text-[#525652] transition-colors hover:border-[#3D8B40]/45 hover:text-[#27642A]"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                disabled={isViewCurrentMonth}
                onClick={() => setView((v) => geserBulan(v.y, v.m, 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E8E3] text-[#525652] transition-colors enabled:cursor-pointer enabled:hover:border-[#3D8B40]/45 enabled:hover:text-[#27642A] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Segmented Quick Presets */}
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] p-1">
            {[
              { iso: todayIso, label: "Hari Ini" },
              { iso: yesterdayIso, label: "Kemarin" },
              { iso: thirdPresetIso, label: thirdPresetLabel },
            ].map((p) => {
              const aktif = selectedIso === p.iso;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => pilih(p.iso)}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[11px] font-semibold transition-all duration-200 ${
                    aktif
                      ? "bg-[#161917] text-white shadow-sm"
                      : "text-[#525652] hover:text-[#161917]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Calendar Grid */}
          <div className="rounded-[16px] border border-[#E5E8E3]/80 bg-[#F6F8F5]/70 p-2.5">
            <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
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
                const iso = toIso(view.y, view.m, day);
                const isSelected = iso === selectedIso;
                const isFuture = iso > todayIso;
                const isActiveMonth = activeMonthSet.has(viewMonthKey);
                const base =
                  "inline-flex h-8 w-8 items-center justify-center rounded-full text-xs transition-all ";
                if (isFuture) {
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
                      className={`${base}cursor-pointer bg-[#3D8B40] font-semibold text-white shadow-[0_2px_6px_rgba(61,139,64,0.32)]`}
                    >
                      {day}
                    </button>
                  );
                }
                if (isActiveMonth) {
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => pilih(iso)}
                      className={`${base}cursor-pointer bg-[#EBF5E9]/80 font-semibold text-[#27642A] hover:bg-[#3D8B40]/15`}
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

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5E8E3] pt-3 text-[11px]">
            <span className="truncate text-[#525652]">
              Rentang:{" "}
              <strong className="font-semibold text-[#161917]">
                {rangeLabel || "–"}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => pilih(todayIso)}
              className="shrink-0 cursor-pointer font-semibold text-[#27642A] transition-colors hover:text-[#2E6E31]"
            >
              Hari Ini
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
