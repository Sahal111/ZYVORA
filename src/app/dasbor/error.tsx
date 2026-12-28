"use client";

import { useEffect } from "react";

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
    <main className="mx-auto flex w-full max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
      <div
        role="alert"
        className="w-full max-w-md rounded-[20px] border border-[#EFEFEF] bg-white p-6 shadow-[0_2px_12px_rgba(18,19,21,0.04)] flex flex-col gap-3"
      >
        <h1 className="m-0 text-[18px] font-bold text-[#121315]">
          Terjadi gangguan
        </h1>
        <p className="m-0 text-sm text-[#3F4142]">
          Halaman gagal dimuat. Periksa koneksi lalu coba lagi.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="self-start rounded-full bg-[#121315] hover:bg-[#252C24] px-5 py-2 text-xs font-semibold text-white transition-colors"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}
