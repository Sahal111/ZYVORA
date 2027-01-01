"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type OpsiProfil = {
  value: string;
  label: string;
  meta?: string;
};

export function DropdownProfil({
  label,
  title,
  unit,
  icon,
  options,
  value,
  placeholder,
  disabled = false,
  name,
  onChange,
  dropUp = false,
}: {
  label: string;
  title?: string;
  unit?: string;
  icon?: ReactNode;
  options: OpsiProfil[];
  value: string;
  placeholder: string;
  disabled?: boolean;
  name?: string;
  onChange: (value: string) => void;
  dropUp?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const terpilih = options.find((o) => o.value === value);

  return (
    <div ref={wrapRef} className="relative flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-[#161917]">{label}</span>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:bg-[#F6F8F5] disabled:text-[#525652]/70 ${
          open
            ? "border-[#161917] ring-2 ring-[#161917]/10"
            : "border-[#E5E8E3] hover:border-[#9A9E99]"
        } ${terpilih ? "text-[#161917]" : "text-[#626662]"}`}
      >
        <span className="inline-flex min-w-0 items-center gap-2 truncate">
          {icon && (
            <span className="shrink-0 text-[#525652]" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className="truncate">{terpilih?.label ?? placeholder}</span>
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-[#525652] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          aria-label={title ?? label}
          className={`dasbor-drawer-enter absolute left-0 right-0 z-40 overflow-hidden rounded-2xl border border-[#E5E8E3] bg-white shadow-[0_14px_34px_rgba(22,25,23,0.14)] ${
            dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E5E8E3]/70 bg-white px-3.5 py-2.5">
            <span className="truncate text-[11px] font-bold text-[#161917]">
              {title ?? label}
            </span>
            <span className="shrink-0 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] tabular-nums">
              {options.length}
              {unit ? ` ${unit}` : ""}
            </span>
          </div>
          <div className="stock-scroll flex max-h-52 flex-col gap-0.5 overflow-y-auto p-1.5">
            {options.length === 0 ? (
              <p className="m-0 px-3 py-2 text-center text-[11px] text-[#525652]">
                Tidak ada pilihan
              </p>
            ) : (
              options.map((opt) => {
                const selected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                      selected
                        ? "bg-[#EBF5E9] text-[#161917]"
                        : "text-[#161917] hover:bg-[#F6F8F5]"
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${selected ? "bg-[#3D8B40]" : "bg-[#161917]/80"}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`truncate text-xs ${selected ? "font-semibold" : "font-medium"}`}
                      >
                        {opt.label}
                      </span>
                      {opt.meta && (
                        <span className="shrink-0 text-[10px] text-[#525652] tabular-nums">
                          ({opt.meta})
                        </span>
                      )}
                    </span>
                    {selected && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 text-[#3D8B40]"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const BULAN_PENUH = [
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
const HARI_LABEL = ["SN", "SL", "RB", "KM", "JM", "SB", "MG"];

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

export function DropdownTanggalProfil({
  label,
  name,
  value,
  placeholder = "Pilih tanggal",
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  placeholder?: string;
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const todayIso = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  const refAwal = parseIso(value || todayIso);
  const [view, setView] = useState({ y: refAwal.y, m: refAwal.m });
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const p = parseIso(value || todayIso);
    setView({ y: p.y, m: p.m });
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, value, todayIso]);

  const firstDay = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const blanks = (firstDay + 6) % 7;
  const days = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();

  const labelTampil = value
    ? (() => {
        const { y, m, d } = parseIso(value);
        return `${d} ${BULAN_PENDEK[m - 1]} ${y}`;
      })()
    : placeholder;

  const geserBulan = (delta: number) => {
    const dt = new Date(Date.UTC(view.y, view.m - 1 + delta, 1));
    setView({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1 });
  };

  return (
    <div ref={wrapRef} className="relative flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-[#161917]">{label}</span>
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
          open
            ? "border-[#161917] ring-2 ring-[#161917]/10"
            : "border-[#E5E8E3] hover:border-[#9A9E99]"
        } ${value ? "text-[#161917]" : "text-[#626662]"}`}
      >
        <span className="inline-flex min-w-0 items-center gap-2 truncate">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-[#525652]"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="truncate tabular-nums">{labelTampil}</span>
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 text-[#525652] transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="dasbor-drawer-enter absolute bottom-full right-0 z-40 mb-1.5 w-[284px] max-w-[calc(100vw-3rem)] rounded-2xl border border-[#E5E8E3] bg-white p-3.5 shadow-[0_14px_34px_rgba(22,25,23,0.16)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => geserBulan(-1)}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#525652] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="min-w-16 text-center text-xs font-bold text-[#161917]">
                {BULAN_PENUH[view.m - 1]}
              </span>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => geserBulan(1)}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#525652] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#161917] px-2 py-1 text-white">
              <button
                type="button"
                aria-label="Tahun sebelumnya"
                onClick={() => setView((v) => ({ ...v, y: v.y - 1 }))}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="text-[11px] font-bold tabular-nums">{view.y}</span>
              <button
                type="button"
                aria-label="Tahun berikutnya"
                onClick={() => setView((v) => ({ ...v, y: v.y + 1 }))}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[#E5E8E3]/70 pt-2.5">
            {[
              { iso: todayIso, teks: "Hari Ini" },
              { iso: geserHari(todayIso, -7), teks: "-7 Hari" },
              { iso: geserHari(todayIso, -30), teks: "-30 Hari" },
            ].map((p) => (
              <button
                key={p.teks}
                type="button"
                onClick={() => {
                  onChange(p.iso);
                  setOpen(false);
                }}
                className={`cursor-pointer rounded-full px-2 py-1 text-[10px] font-bold transition-colors ${
                  value === p.iso
                    ? "bg-[#161917] text-white"
                    : "bg-[#F6F8F5] text-[#161917] hover:bg-[#E5E8E3]/70"
                }`}
              >
                {p.teks}
              </button>
            ))}
          </div>

          <div className="mt-2.5 grid grid-cols-7 text-center text-[10px] font-bold text-[#626662]">
            {HARI_LABEL.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-y-0.5 text-center">
            {Array.from({ length: blanks }).map((_, i) => (
              <span key={`b-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: days }).map((_, i) => {
              const d = i + 1;
              const iso = toIso(view.y, view.m, d);
              const aktif = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`mx-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                    aktif
                      ? "bg-[#3D8B40] text-white shadow-sm"
                      : "text-[#161917] hover:bg-[#F6F8F5]"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          {value && (
            <div className="mt-2.5 flex justify-end border-t border-[#E5E8E3]/70 pt-2">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="cursor-pointer text-[11px] font-semibold text-[#525652] hover:text-[#B3261E]"
              >
                Hapus tanggal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
