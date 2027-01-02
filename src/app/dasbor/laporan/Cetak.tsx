"use client";

import type { DealLaporan, KomoditasLaporan } from "@/components/LaporanPanel";
import { buatXlsx } from "@/lib/laporanExcel";

export function UnduhExcel({
  deals,
  perKomoditas,
  ongkos,
  hariIni,
  petani,
  ringkas = false,
}: {
  deals: DealLaporan[];
  perKomoditas?: KomoditasLaporan[];
  ongkos?: number;
  hariIni?: string;
  petani?: { nama: string; daerah: string };
  ringkas?: boolean;
}) {
  const unduh = () => {
    const bytes = buatXlsx({ deals, perKomoditas, ongkos, hariIni, petani });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([bytes.buffer as ArrayBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    a.download = `laporan-zyvoplan-${new Date().toLocaleDateString("en-CA")}.xlsx`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <button
      type="button"
      onClick={unduh}
      disabled={!deals.length}
      className={
        ringkas
          ? "group inline-flex h-7 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white py-0.5 pl-1 pr-3 text-[11px] font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-colors hover:border-[#3D8B40]/45 hover:bg-[#F6F8F5] disabled:cursor-not-allowed disabled:opacity-40 sm:h-auto sm:w-auto sm:gap-2 sm:py-1.5 sm:pl-1.5 sm:pr-4 sm:text-xs print:hidden"
          : "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5E8E3] bg-white py-1.5 pl-1.5 pr-4 text-[14px] font-semibold leading-5 text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-colors hover:border-[#3D8B40]/45 hover:bg-[#F6F8F5] disabled:cursor-not-allowed disabled:opacity-40 print:hidden"
      }
    >
      <span
        className={
          ringkas
            ? "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D8B40]/10 text-[#27642A] transition-colors group-hover:bg-[#3D8B40] group-hover:text-white sm:h-6 sm:w-6"
            : "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40]/10 text-[#27642A] transition-colors group-hover:bg-[#3D8B40] group-hover:text-white"
        }
        aria-hidden="true"
      >
        <svg
          width={ringkas ? 11 : 14}
          height={ringkas ? 11 : 14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="16" y2="17" />
        </svg>
      </span>
      <span>Excel</span>
    </button>
  );
}

export function Cetak({ ringkas = false }: { ringkas?: boolean }) {
  return (
    <button
      type="button"
      onClick={() =>
        (document.getElementById("dialog-cetak") as HTMLDialogElement).showModal()
      }
      className={
        ringkas
          ? "group inline-flex h-7 w-full shrink-0 cursor-pointer items-center justify-between gap-1.5 whitespace-nowrap rounded-full bg-[#161917] py-0.5 pl-3 pr-1 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(22,25,23,0.12)] transition-colors hover:bg-[#1F2E21] sm:h-auto sm:w-auto sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs print:hidden"
          : "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#161917] py-1.5 pl-5 pr-1.5 text-[14px] font-semibold leading-5 text-white shadow-[0_6px_16px_rgba(22,25,23,0.14)] transition-colors hover:bg-[#1F2E21] print:hidden"
      }
    >
      <span>Unduh PDF</span>
      <span
        className={
          ringkas
            ? "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:scale-105 sm:h-6 sm:w-6"
            : "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:scale-105"
        }
        aria-hidden="true"
      >
        <svg
          width={ringkas ? 11 : 14}
          height={ringkas ? 11 : 14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      </span>
    </button>
  );
}
