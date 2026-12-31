"use client";

// Dropdown filter dan kaki tabel dengan gaya yang sama seperti Data Panen.
import { useEffect, useRef, useState } from "react";

const garis = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function FilterDropdown({
  label,
  value,
  opsi,
  onChange,
  align = "right",
}: {
  label: string;
  value: string;
  opsi: { value: string; label: string; count: number }[];
  onChange: (next: string) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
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

  const aktif = opsi.find((o) => o.value === value) ?? opsi[0];

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#161917] transition-colors duration-[180ms] hover:border-[#161917]/30 hover:bg-[#F6F8F5]/40 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" strokeWidth="2" className="shrink-0 text-[#525652]" {...garis}>
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span className="truncate font-semibold">{aktif.label}</span>
        <span className="text-[10.5px] font-medium tabular-nums text-[#525652] sm:text-[11px]">({aktif.count})</span>
        <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth="2" className={`shrink-0 text-[#525652] transition-transform duration-150 ${open ? "rotate-180" : ""}`} {...garis}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className={`dasbor-drawer-enter absolute top-full z-30 mt-1.5 flex max-h-72 w-52 flex-col gap-0.5 overflow-y-auto rounded-2xl border border-[#E5E8E3] bg-white p-1.5 shadow-[0_10px_28px_rgba(22,25,23,0.12)] sm:w-56 ${align === "right" ? "right-0" : "left-0"}`}
        >
          {opsi.map((o) => {
            const isSel = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={isSel}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`flex w-full shrink-0 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors duration-[180ms] ${isSel ? "bg-[#F6F8F5]/80 font-semibold text-[#161917]" : "font-medium text-[#525652] hover:bg-[#F6F8F5]/60 hover:text-[#161917]"}`}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isSel ? "bg-[#3D8B40]" : "bg-[#161917]/45"}`} aria-hidden="true" />
                  <span className="truncate">{o.label}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1.5">
                  <span className="text-[11px] font-medium tabular-nums text-[#525652]">{o.count}</span>
                  {isSel && (
                    <svg width="14" height="14" viewBox="0 0 24 24" strokeWidth="2.4" className="text-[#3D8B40]" {...garis}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function KakiTabel({
  rentang,
  ringkasan,
  ubin = ringkasan.slice(0, 2).map((r) => ({ ...r, teks: String(r.nilai) })),
  halaman,
  total,
  onHalaman,
}: {
  rentang: string;
  ringkasan: { nilai: number; label: string; titik: string; hijau?: boolean }[];
  ubin?: { label: string; teks: string; titik: string; hijau?: boolean }[];
  halaman: number;
  total: number;
  onHalaman: (n: number) => void;
}) {
  return (
    // HP: hitungan dan pager sebaris, ringkasan jadi dua ubin di bawahnya (seperti Data Panen).
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-[20px] border-t border-[#E5E8E3] bg-[#F6F8F5]/75 p-3.5 text-[11px] text-[#525652] sm:gap-3 sm:bg-[#F6F8F5]/35 sm:px-5 sm:py-3.5">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <span>
          Menampilkan <strong className="font-semibold tabular-nums text-[#161917]">{rentang}</strong>
        </span>
        <span className="hidden h-4 w-px bg-[#E5E8E3] sm:block" aria-hidden="true" />
        <div className="hidden flex-wrap items-center gap-2 tabular-nums sm:flex">
          {ringkasan.map((r) => (
            <span
              key={r.label}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${r.hijau ? "border-[#3D8B40]/20 bg-[#EBF5E9]/70 text-[#27642A]" : "border-[#E5E8E3] bg-white"}`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${r.titik}`} aria-hidden="true" />
              <span>
                <strong className={`font-semibold ${r.hijau ? "" : "text-[#161917]"}`}>{r.nilai}</strong> {r.label}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="order-last grid w-full grid-cols-2 gap-2 tabular-nums sm:hidden">
        {ubin.map((u) => (
          <div
            key={u.label}
            className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 ring-1 ring-inset ${u.hijau ? "bg-[#EBF5E9]/70 text-[#27642A] ring-[#3D8B40]/20" : "bg-white ring-[#E5E8E3]"}`}
          >
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${u.titik}`} aria-hidden="true" />
              <span>{u.label}</span>
            </span>
            <strong className={`text-xs font-bold leading-tight ${u.hijau ? "" : "text-[#161917]"}`}>{u.teks}</strong>
          </div>
        ))}
      </div>
      <nav
        aria-label="Navigasi halaman tabel"
        className="inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
      >
        {[
          { ke: halaman - 1, label: "Halaman sebelumnya", titik: "15 18 9 12 15 6" },
          { ke: halaman + 1, label: "Halaman berikutnya", titik: "9 18 15 12 9 6" },
        ].map((t, i) => (
          <button
            key={t.label}
            type="button"
            aria-label={t.label}
            disabled={t.ke < 1 || t.ke > total}
            onClick={() => onHalaman(t.ke)}
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-colors hover:bg-[#F6F8F5] disabled:pointer-events-none disabled:opacity-35 ${i ? "order-3" : "order-1"}`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" strokeWidth="2.2" {...garis}>
              <polyline points={t.titik} />
            </svg>
          </button>
        ))}
        <span className="order-2 border-x border-[#E5E8E3]/70 px-2.5 py-1 text-[11px] font-semibold leading-none tabular-nums text-[#161917]">
          {halaman} / {total}
        </span>
      </nav>
    </div>
  );
}
