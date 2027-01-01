"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CuacaHeader = {
  kota: string;
  suhu: string;
  desc: string;
};

const KOSONG: CuacaHeader = { kota: "", suhu: "", desc: "" };

const CuacaHeaderContext = createContext<CuacaHeader>(KOSONG);

export function CuacaHeaderProvider({
  cuaca,
  children,
}: {
  cuaca: CuacaHeader;
  children: React.ReactNode;
}) {
  return (
    <CuacaHeaderContext.Provider value={cuaca}>
      {children}
    </CuacaHeaderContext.Provider>
  );
}

export function useCuacaHeader(): CuacaHeader {
  return useContext(CuacaHeaderContext);
}

function formatWib(d: Date): { tanggal: string; jam: string } {
  const tanggal = d.toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
  });
  const jam = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(d)
    .replaceAll(".", ":");
  return { tanggal, jam };
}

export function useWaktuWib(): { tanggal: string; jam: string } | null {
  const [waktu, setWaktu] = useState<{ tanggal: string; jam: string } | null>(
    null,
  );
  useEffect(() => {
    const tik = () => setWaktu(formatWib(new Date()));
    tik();
    const id = setInterval(tik, 15000);
    return () => clearInterval(id);
  }, []);
  return waktu;
}

export function IkonJam({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  );
}

export function IkonAwan({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

export function KapsulWaktuCuaca({
  cuaca: cuacaProp,
  compact = false,
  className = "",
}: {
  cuaca?: CuacaHeader;
  compact?: boolean;
  className?: string;
}) {
  const cuacaCtx = useCuacaHeader();
  const c = cuacaProp ?? cuacaCtx;
  const waktu = useWaktuWib();

  const adaKota = Boolean(c.kota);
  const adaSuhu = Boolean(c.suhu);
  const adaCuaca = adaKota || adaSuhu;
  const tooltip = [c.kota, c.suhu, c.desc].filter(Boolean).join(" · ");

  if (compact) {
    return (
      <div
        title={tooltip || "Waktu Indonesia Barat"}
        className={`inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(17,21,18,0.03)] ${className}`}
      >
        <div className="inline-flex items-center gap-1 py-0.5 pl-0.5 pr-2 text-[11px] leading-none text-[#161917] sm:gap-1.5 sm:pl-1 sm:pr-2.5 sm:text-xs">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A]"
            aria-hidden="true"
          >
            <IkonJam className="h-3 w-3" />
          </span>
          <span className="whitespace-nowrap font-semibold tabular-nums">
            {waktu?.tanggal ?? "—"}
          </span>
          <span
            className="hidden text-[#525652]/50 min-[460px]:inline"
            aria-hidden="true"
          >
            ·
          </span>
          <span className="hidden whitespace-nowrap font-semibold tabular-nums text-[#525652] min-[460px]:inline">
            {waktu?.jam ?? "--:--"}
          </span>
        </div>

        {(adaSuhu || adaKota) && (
          <div
            className={`${adaSuhu ? "inline-flex" : "hidden sm:inline-flex"} items-center gap-1 rounded-full bg-[#161917] py-0.5 pl-2 pr-0.5 text-[11px] leading-none text-white sm:gap-1.5 sm:pl-2.5 sm:pr-1 sm:text-xs`}
          >
            {adaKota && (
              <span className="hidden max-w-[110px] truncate font-semibold sm:inline">
                {c.kota}
              </span>
            )}
            {adaKota && adaSuhu && (
              <span className="hidden text-white/35 sm:inline" aria-hidden="true">
                ·
              </span>
            )}
            {adaSuhu && (
              <span className="whitespace-nowrap font-semibold tabular-nums text-[#9BE08A]">
                {c.suhu}
              </span>
            )}
            <span
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
              aria-hidden="true"
            >
              <IkonAwan className="h-3 w-3" />
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      title={tooltip || "Waktu Indonesia Barat"}
      className={`inline-flex shrink-0 flex-wrap items-center rounded-2xl border border-[#E5E8E3] bg-white p-0.5 shadow-[0_1px_2px_rgba(17,21,18,0.03)] sm:flex-nowrap sm:rounded-full ${className}`}
    >
      <div className="inline-flex items-center gap-2 py-1 pl-1 pr-2.5 text-[13px] leading-[18px] text-[#161917]">
        <span
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF5E9] text-[#27642A]"
          aria-hidden="true"
        >
          <IkonJam className="h-3.5 w-3.5" />
        </span>
        <span className="whitespace-nowrap font-semibold tabular-nums">
          {waktu?.tanggal ?? "—"}
        </span>
        <span className="text-[#525652]/50" aria-hidden="true">
          ·
        </span>
        <span className="whitespace-nowrap font-semibold tabular-nums text-[#525652]">
          {waktu?.jam ?? "--:--"}
        </span>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full bg-[#161917] py-1 pl-2.5 pr-1 text-[13px] leading-[18px] text-white">
        <span className="max-w-[140px] truncate font-semibold">
          {adaKota ? c.kota : "Lokasi"}
        </span>
        {adaSuhu && (
          <>
            <span className="text-white/35" aria-hidden="true">
              ·
            </span>
            <span className="whitespace-nowrap font-semibold tabular-nums text-[#9BE08A]">
              {c.suhu}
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
    </div>
  );
}
