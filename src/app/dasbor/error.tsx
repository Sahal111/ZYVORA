"use client";

import { useEffect } from "react";
import { BannerNotif } from "@/components/Notifikasi";

export default function DasborError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-1 items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-md flex-col gap-4 rounded-[20px] border border-[#E5E8E3] bg-white p-5 shadow-[0_8px_28px_rgba(22,25,23,0.06)] sm:p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B3261E]/10 text-[#B3261E]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <div className="min-w-0">
            <h1 className="m-0 font-rubik text-[17px] font-bold leading-snug text-[#161917]">
              Terjadi gangguan
            </h1>
            <p className="m-0 mt-0.5 text-xs text-[#525652]">
              Halaman belum berhasil ditampilkan.
            </p>
          </div>
        </div>

        <BannerNotif varian="galat" ringkas>
          Periksa koneksi internet Anda lalu coba muat ulang halaman ini.
        </BannerNotif>

        <div className="flex items-center justify-end border-t border-[#E5E8E3] pt-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3D8B40]"
          >
            <span>Coba lagi</span>
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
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
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}
