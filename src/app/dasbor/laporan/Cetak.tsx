"use client";

import type { DealLaporan } from "@/components/LaporanPanel";
import { keCsv } from "@/lib/csv";

export function UnduhExcel({ deals }: { deals: DealLaporan[] }) {
  const unduh = () => {
    const isi = keCsv([
      ["ID", "Pembeli", "Komoditas", "Volume (kg)", "Harga/kg (Rp)", "Nilai (Rp)", "Tanggal kirim", "Status"],
      ...deals.map((d) => [d.kode, d.pembeli, d.komoditas, d.volume, d.harga, d.nilai, d.kirim, d.status]),
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
    a.download = "laporan-zyvoplan.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <button
      type="button"
      onClick={unduh}
      disabled={!deals.length}
      className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#121315] bg-white px-4 py-2 text-xs font-semibold text-[#121315] transition-colors hover:bg-[#F7F8F7] disabled:cursor-not-allowed disabled:opacity-40 print:hidden"
    >
      Excel
    </button>
  );
}

export function Cetak({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => (document.getElementById("dialog-cetak") as HTMLDialogElement).showModal()}
      className={
        ringkas
          ? "group inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#121315] py-1 pl-3 pr-1 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(23,25,24,0.12)] transition-colors hover:bg-[#252C24] sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs print:hidden"
          : "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#121315] py-1.5 pl-5 pr-1.5 text-[14px] font-semibold leading-5 text-white shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors hover:bg-[#252C24] print:hidden"
      }
    >
      <span>Unduh PDF</span>
      <span
        className={
          ringkas
            ? "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
            : "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
        }
        aria-hidden="true"
      >
        <svg
          width={ringkas ? 12 : 14}
          height={ringkas ? 12 : 14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
      </span>
    </button>
  );
}
