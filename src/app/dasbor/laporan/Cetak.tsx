"use client";

export function Cetak() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-[#3F7F20] px-4 py-2 text-xs font-semibold text-white print:hidden">
      Cetak
    </button>
  );
}
