"use client";

import { useEffect, useRef, useState } from "react";
import { OPSI_KATEGORI, type FilterKategori, type Offer } from "./data";
import { IkonCentangTombol, IkonChevron, IkonDropdownKategori } from "./ikon";

export function DropdownKategori({
  aktif,
  daftar,
  onPilih,
}: {
  aktif: FilterKategori;
  daftar: Offer[];
  onPilih: (k: FilterKategori) => void;
}) {
  const [buka, setBuka] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [buka]);

  const hitung = (k: FilterKategori) =>
    k === "semua"
      ? daftar.length
      : daftar.filter((o) => o.status === k).length;

  const terpilih =
    OPSI_KATEGORI.find((o) => o.value === aktif) ??
    OPSI_KATEGORI[OPSI_KATEGORI.length - 1];

  return (
    <div ref={rootRef} id="category-filter-dropdown" className="relative shrink-0">
      <button
        type="button"
        id="category-filter-btn"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls="category-filter-popover"
        aria-label="Filter kategori penawaran"
        onClick={() => setBuka((v) => !v)}
        className="group inline-flex cursor-pointer items-center justify-between gap-1.5 rounded-full border border-[#EFEFEF] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#121315]/35 sm:gap-2 sm:py-1.5 sm:pl-1.5 sm:pr-3 sm:text-xs"
      >
        <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-[#3F4142] transition-colors sm:h-6 sm:w-6 sm:rounded-full sm:border sm:border-[#EFEFEF]/80 sm:bg-[#F7F8F7] sm:text-[#121315] sm:group-hover:border-[#121315] sm:group-hover:bg-[#121315] sm:group-hover:text-white"
            aria-hidden="true"
          >
            <IkonDropdownKategori />
          </span>
          <span className="max-w-20 truncate sm:max-w-none">{terpilih.label}</span>
          <span className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[#121315]">
            {hitung(aktif)}
          </span>
        </span>
        <IkonChevron
          className={`h-3 w-3 shrink-0 text-[#3F4142] transition-transform duration-200 group-hover:text-[#121315] sm:h-4 sm:w-4 ${buka ? "rotate-180" : ""}`}
        />
      </button>

      {buka && (
        <div
          id="category-filter-popover"
          role="listbox"
          aria-label="Pilih kategori penawaran"
          className="dasbor-drawer-enter absolute right-0 top-full z-40 mt-1.5 w-60 rounded-[20px] border border-[#EFEFEF] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)] sm:left-0 sm:right-auto sm:w-64 xl:left-auto xl:right-0"
        >
          <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#EFEFEF] px-1 pb-1.5">
            <span className="font-rubik text-[11px] font-bold text-[#121315]">
              Kategori Penawaran
            </span>
            <span className="inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#3F4142]">
              {OPSI_KATEGORI.length} Tampilan
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            {OPSI_KATEGORI.map((opsi) => {
              const isSel = opsi.value === aktif;
              const jml = hitung(opsi.value);
              return (
                <button
                  key={opsi.value}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  title={opsi.judul}
                  onClick={() => {
                    onPilih(opsi.value);
                    setBuka(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isSel
                      ? "bg-[#121315] font-semibold text-white"
                      : "font-medium text-[#121315] hover:bg-[#F7F8F7]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#57A530]" : opsi.dot}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{opsi.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                        isSel
                          ? "bg-white/15 text-white"
                          : "border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142]"
                      }`}
                    >
                      {jml}
                    </span>
                    {isSel && (
                      <span className="text-[#57A530]" aria-hidden="true">
                        <IkonCentangTombol />
                      </span>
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
