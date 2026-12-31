"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Cetak } from "@/app/dasbor/laporan/Cetak";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";

export type DealLaporan = {
  id: number;
  kode: string;
  pembeli: string;
  komoditas: string;
  volume: number;
  harga: number;
  nilai: number;
  kirim: string;
  status: string;
};

export type KomoditasLaporan = {
  k: string;
  nilai: number;
  volume: number;
  jumlah: number;
};

const PAGE_SIZE = 6;

const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

function metaStatusBarang(status: string): {
  label: string;
  cls: string;
  dot: string;
  bar: string;
  hex: string;
} {
  if (status === "Selesai" || status === "Diterima pembeli") {
    return {
      label: status,
      cls: "bg-[#3F7F20] text-white border border-[#3F7F20] shadow-[0_2px_6px_rgba(63,127,32,0.22)]",
      dot: "bg-white ring-2 ring-white/25",
      bar: "bg-[#3F7F20]",
      hex: "#3F7F20",
    };
  }
  if (
    status === "Sedang diantar" ||
    status === "Tiba di tujuan" ||
    status === "Dalam perjalanan"
  ) {
    return {
      label: status,
      cls: "bg-[#57A530]/5 border border-[#57A530]/30 text-[#3F7F20] shadow-[0_1px_2px_rgba(63,127,32,0.06)]",
      dot: "bg-[#57A530] ring-2 ring-[#57A530]/20",
      bar: "bg-[#57A530]",
      hex: "#57A530",
    };
  }
  if (status === "Barang disiapkan") {
    return {
      label: status,
      cls: "bg-white border border-[#121315]/15 text-[#121315] shadow-[0_1px_3px_rgba(18,19,21,0.06)]",
      dot: "bg-[#121315] ring-2 ring-[#121315]/10",
      bar: "bg-[#121315]",
      hex: "#121315",
    };
  }
  return {
    label: status === "-" ? "Belum dijadwalkan" : status,
    cls: "bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142]",
    dot: "bg-[#858585]",
    bar: "bg-[#ACB3AB]",
    hex: "#ACB3AB",
  };
}

function niceStep(range: number, ticks: number) {
  const raw = Math.max(1, range / ticks);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const mult =
    norm <= 1
      ? 1
      : norm <= 2
        ? 2
        : norm <= 2.5
          ? 2.5
          : norm <= 4
            ? 4
            : norm <= 5
              ? 5
              : norm <= 6
                ? 6
                : norm <= 8
                  ? 8
                  : 10;
  return mult * mag;
}

function formatAxisRp(val: number) {
  if (val <= 0) return "Rp0";
  const ringkas = (n: number) =>
    n.toFixed(n >= 10 ? 0 : 1).replace(/\.0$/, "").replace(".", ",");
  if (val >= 1_000_000_000) return `Rp${ringkas(val / 1_000_000_000)}M`;
  if (val >= 1_000_000) return `Rp${ringkas(val / 1_000_000)}jt`;
  if (val >= 1_000) return `Rp${ringkas(val / 1_000)}rb`;
  return `Rp${Math.round(val)}`;
}

function BaganKomoditas({
  data,
  totalNilai,
}: {
  data: KomoditasLaporan[];
  totalNilai: number;
}) {
  const [pilih, setPilih] = useState<number | null>(null);

  const items = useMemo(() => {
    if (data.length <= 8) return data;
    const atas = data.slice(0, 7);
    const sisa = data.slice(7);
    return [
      ...atas,
      {
        k: "Lainnya",
        nilai: sisa.reduce((n, x) => n + x.nilai, 0),
        volume: sisa.reduce((n, x) => n + x.volume, 0),
        jumlah: sisa.reduce((n, x) => n + x.jumlah, 0),
      },
    ];
  }, [data]);

  const maxVal = Math.max(1, ...items.map((x) => x.nilai));
  const step = niceStep(maxVal * 1.12, 3);
  const yMax = step * 3;
  const ticks = [yMax, step * 2, step, 0];

  const LEFT = 62;
  const RIGHT = 582;
  const TOP = 30;
  const BASE = 202;
  const WIDTH = RIGHT - LEFT;
  const HEIGHT = BASE - TOP;
  const slotW = WIDTH / Math.max(1, items.length);
  const barW = Math.min(64, Math.max(24, slotW * 0.56));

  const idxAktif = pilih !== null && items[pilih] ? pilih : 0;
  const aktif = items[idxAktif];
  const porsiAktif =
    totalNilai > 0 ? Math.round((aktif.nilai / totalNilai) * 100) : 0;
  const isHover = pilih !== null;

  return (
    <section className="flex flex-col gap-3 rounded-[20px] border border-[#EFEFEF] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-5 lg:col-span-7 print:col-span-7 print:shadow-none">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="m-0 font-rubik text-[14px] font-bold leading-tight text-[#121315] sm:text-[16px]">
            Nilai per komoditas
          </h2>
          <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] sm:text-xs">
            Kontribusi setiap komoditas terhadap nilai kesepakatan
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#3F4142] sm:text-[10.5px]">
          {`${data.length} komoditas`}
        </span>
      </div>

      {/* Ringkasan batang aktif / tersorot (tablet/desktop/print) */}
      <div className="hidden flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFEFEF] bg-[#F7F8F7]/65 px-3 py-2 text-xs tabular-nums sm:flex print:flex">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              idxAktif === 0 ? "bg-[#3F7F20]" : "bg-[#57A530]"
            }`}
            aria-hidden="true"
          />
          <span className="truncate font-bold text-[#121315]">{aktif.k}</span>
          <span className="whitespace-nowrap text-[11px] text-[#858585]">
            {`${aktif.volume.toLocaleString("id-ID")} kg · ${aktif.jumlah} kesepakatan`}
          </span>
        </div>
        <div className="flex shrink-0 items-baseline gap-1.5">
          <span className="font-bold text-[#121315]">{rp(aktif.nilai)}</span>
          <span className="text-[11px] font-semibold text-[#3F7F20]">
            {`${porsiAktif}%`}
          </span>
        </div>
      </div>

      {/* Versi mobile (< sm): bagan batang horizontal agar teks tetap besar & terbaca */}
      <div className="flex flex-col gap-2.5 sm:hidden print:hidden">
        {items.map((item, i) => {
          const porsi =
            totalNilai > 0 ? Math.round((item.nilai / totalNilai) * 100) : 0;
          const lebar = Math.max(
            item.nilai > 0 ? 6 : 0,
            Math.round((item.nilai / Math.max(1, items[0].nilai)) * 100),
          );
          const isAct = pilih === i;
          return (
            <button
              key={item.k}
              type="button"
              onClick={() => setPilih((prev) => (prev === i ? null : i))}
              className={`flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border p-2.5 text-left transition-colors ${
                isAct
                  ? "border-[#57A530]/35 bg-[#57A530]/5"
                  : "border-[#EFEFEF] bg-[#F7F8F7]/50"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <span className="min-w-0 truncate text-xs font-bold text-[#121315]">
                  {item.k}
                </span>
                <span className="shrink-0 text-xs font-bold text-[#121315]">
                  {rp(item.nilai)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-inset ring-[#EFEFEF]">
                <div
                  className={`h-full rounded-full ${
                    i === 0 ? "bg-[#3F7F20]" : "bg-[#57A530]"
                  }`}
                  style={{ width: `${lebar}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[10.5px] tabular-nums text-[#3F4142]">
                <span>{`${item.volume.toLocaleString("id-ID")} kg · ${item.jumlah} kesepakatan`}</span>
                <span
                  className={`font-semibold ${
                    i === 0 ? "text-[#3F7F20]" : "text-[#858585]"
                  }`}
                >
                  {`${porsi}%`}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Grafik batang vertikal SVG (tablet/desktop/print) */}
      <div className="hidden w-full overflow-hidden sm:block print:block">
        <svg
          viewBox="0 0 600 238"
          className="block h-auto w-full select-none"
          role="img"
          aria-label={`Grafik batang nilai kesepakatan per komoditas (${data.length} komoditas)`}
          onMouseLeave={() => setPilih(null)}
        >
          <defs>
            <linearGradient id="lapColGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EBF5E9" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#EBF5E9" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Garis bantu horizontal putus-putus */}
          <g stroke="#EFEFEF" strokeWidth="1" strokeDasharray="4 4">
            <line x1={LEFT} y1={TOP} x2={RIGHT} y2={TOP} />
            <line
              x1={LEFT}
              y1={TOP + HEIGHT / 3}
              x2={RIGHT}
              y2={TOP + HEIGHT / 3}
            />
            <line
              x1={LEFT}
              y1={TOP + (HEIGHT * 2) / 3}
              x2={RIGHT}
              y2={TOP + (HEIGHT * 2) / 3}
            />
          </g>
          <line
            x1={LEFT}
            y1={BASE}
            x2={RIGHT}
            y2={BASE}
            stroke="#E5E8E3"
            strokeWidth="1"
          />

          {/* Sorotan kolom aktif */}
          <rect
            x={LEFT + slotW * idxAktif + (slotW - Math.min(slotW - 4, barW + 22)) / 2}
            y={TOP - 14}
            width={Math.min(slotW - 4, barW + 22)}
            height={HEIGHT + 14}
            rx="10"
            fill="url(#lapColGrad)"
            stroke="#57A530"
            strokeOpacity={isHover ? 0.28 : 0.14}
            strokeWidth="1"
            className="transition-all duration-200"
          />

          {/* Label sumbu Y */}
          <g
            fill="#858585"
            fontSize="11"
            fontWeight="500"
            textAnchor="end"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            <text x={LEFT - 10} y={TOP + 4}>
              {formatAxisRp(ticks[0])}
            </text>
            <text x={LEFT - 10} y={TOP + HEIGHT / 3 + 4}>
              {formatAxisRp(ticks[1])}
            </text>
            <text x={LEFT - 10} y={TOP + (HEIGHT * 2) / 3 + 4}>
              {formatAxisRp(ticks[2])}
            </text>
            <text x={LEFT - 10} y={BASE + 4}>
              {formatAxisRp(ticks[3])}
            </text>
          </g>

          {/* Batang tiap komoditas */}
          {items.map((item, i) => {
            const cx = LEFT + slotW * i + slotW / 2;
            const x = cx - barW / 2;
            const h = Math.max(
              item.nilai > 0 ? 6 : 0,
              (item.nilai / yMax) * HEIGHT,
            );
            const y = BASE - h;
            const isAct = i === idxAktif;
            const porsi =
              totalNilai > 0 ? Math.round((item.nilai / totalNilai) * 100) : 0;
            const labelX =
              item.k.length > 11 ? `${item.k.slice(0, 10)}…` : item.k;

            return (
              <g
                key={item.k}
                tabIndex={0}
                role="button"
                aria-label={`${item.k}: ${rp(item.nilai)} (${porsi}%), ${item.volume.toLocaleString("id-ID")} kg`}
                onMouseEnter={() => setPilih(i)}
                onFocus={() => setPilih(i)}
                onBlur={() => setPilih(null)}
                onClick={() => setPilih((prev) => (prev === i ? null : i))}
                className="cursor-pointer outline-none transition-opacity duration-200"
                style={{ opacity: isHover && !isAct ? 0.38 : 1 }}
              >
                <title>{`${item.k} — ${rp(item.nilai)} (${porsi}%) · ${item.volume.toLocaleString("id-ID")} kg`}</title>
                {/* Area klik lebar */}
                <rect
                  x={LEFT + slotW * i}
                  y={TOP - 14}
                  width={slotW}
                  height={HEIGHT + 44}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx="8"
                  fill={i === 0 ? "#3F7F20" : "#57A530"}
                />
                {/* Potong sudut bawah batang agar rata dengan garis dasar */}
                {h > 10 && (
                  <rect
                    x={x}
                    y={BASE - 8}
                    width={barW}
                    height={8}
                    fill={i === 0 ? "#3F7F20" : "#57A530"}
                  />
                )}
                <text
                  x={cx}
                  y={y - 7}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={isAct ? "700" : "600"}
                  fill={isAct ? "#3F7F20" : "#636863"}
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {`${porsi}%`}
                </text>
                <text
                  x={cx}
                  y={BASE + 20}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isAct ? "700" : "500"}
                  fill={isAct ? "#121315" : "#3F4142"}
                >
                  {labelX}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {data.length > 8 && (
        <p className="m-0 text-[10.5px] text-[#858585]">
          {`Menampilkan 7 komoditas terbesar; ${data.length - 7} komoditas lain digabung ke “Lainnya”.`}
        </p>
      )}
    </section>
  );
}

function BaganStatus({
  ringkasan,
  totalDeals,
}: {
  ringkasan: { status: string; nilai: number; jumlah: number }[];
  totalDeals: number;
}) {
  const [pilih, setPilih] = useState<number | null>(null);

  const R = 66;
  const C = 2 * Math.PI * R;
  const segmen = useMemo(() => {
    let offset = 0;
    return ringkasan.map((s) => {
      const frac = totalDeals > 0 ? s.jumlah / totalDeals : 0;
      const len =
        ringkasan.length === 1 ? C : Math.max(2, frac * C - 3);
      const item = { ...s, frac, len, offset, meta: metaStatusBarang(s.status) };
      offset += frac * C;
      return item;
    });
  }, [ringkasan, totalDeals, C]);

  const aktif = pilih !== null ? segmen[pilih] : null;
  const porsiAktif = aktif ? Math.round(aktif.frac * 100) : 100;

  return (
    <section className="flex flex-col gap-3.5 rounded-[20px] border border-[#EFEFEF] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:gap-4 sm:p-5 lg:col-span-5 print:col-span-5 print:shadow-none">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="m-0 font-rubik text-[14px] font-bold leading-tight text-[#121315] sm:text-[16px]">
            Status barang
          </h2>
          <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] sm:text-xs">
            Sebaran pengiriman dari kesepakatan aktif
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#3F4142] sm:text-[10.5px]">
          {`${totalDeals} total`}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4 lg:flex-col xl:flex-row">
        {/* Bagan donat SVG */}
        <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
          <svg
            viewBox="0 0 180 180"
            className="block h-full w-full select-none"
            role="img"
            aria-label={`Bagan donat sebaran status barang (${totalDeals} kesepakatan)`}
            onMouseLeave={() => setPilih(null)}
          >
            <circle
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke="#F7F8F7"
              strokeWidth="22"
            />
            <g transform="rotate(-90 90 90)">
              {segmen.map((s, i) => {
                const isAct = pilih === i;
                return (
                  <circle
                    key={s.status}
                    cx="90"
                    cy="90"
                    r={R}
                    fill="none"
                    stroke={s.meta.hex}
                    strokeWidth={isAct ? 25 : 22}
                    strokeDasharray={`${s.len} ${C}`}
                    strokeDashoffset={-s.offset}
                    onMouseEnter={() => setPilih(i)}
                    onClick={() => setPilih((prev) => (prev === i ? null : i))}
                    className="cursor-pointer transition-all duration-200"
                    style={{ opacity: pilih !== null && !isAct ? 0.3 : 1 }}
                  >
                    <title>{`${s.meta.label}: ${s.jumlah} kesepakatan (${Math.round(s.frac * 100)}%) · ${rp(s.nilai)}`}</title>
                  </circle>
                );
              })}
            </g>
          </svg>

          {/* Angka tengah donat */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            <span className="font-rubik text-[26px] font-bold leading-none tabular-nums text-[#121315]">
              {aktif ? aktif.jumlah : totalDeals}
            </span>
            <span className="mt-1 max-w-full truncate text-[10.5px] font-semibold text-[#3F4142]">
              {aktif ? `${porsiAktif}%` : "kesepakatan"}
            </span>
            {aktif && (
              <span className="max-w-full truncate text-[9.5px] font-medium text-[#858585]">
                {aktif.meta.label}
              </span>
            )}
          </div>
        </div>

        {/* Legenda interaktif */}
        <ul className="m-0 flex w-full min-w-0 flex-1 list-none flex-col gap-1.5 p-0">
          {segmen.map((s, i) => {
            const isAct = pilih === i;
            const porsi = Math.round(s.frac * 100);
            return (
              <li key={s.status}>
                <button
                  type="button"
                  onMouseEnter={() => setPilih(i)}
                  onMouseLeave={() => setPilih(null)}
                  onFocus={() => setPilih(i)}
                  onBlur={() => setPilih(null)}
                  onClick={() => setPilih((prev) => (prev === i ? null : i))}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                    isAct
                      ? "border-[#121315]/20 bg-[#F7F8F7]"
                      : "border-transparent hover:bg-[#F7F8F7]/70"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: s.meta.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-semibold leading-tight text-[#121315]">
                        {s.meta.label}
                      </span>
                      <span className="block text-[10.5px] tabular-nums text-[#858585]">
                        {`${rp(s.nilai)} · ${porsi}%`}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#EFEFEF] bg-white px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#121315]">
                    {s.jumlah}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function IkonKalender({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function DropdownStatus({
  value,
  opsi,
  onChange,
}: {
  value: string;
  opsi: { value: string; label: string; count: number; dot: string }[];
  onChange: (next: string) => void;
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

  const terpilih = opsi.find((o) => o.value === value) ?? opsi[0];

  return (
    <div ref={rootRef} className="relative w-full shrink-0 sm:w-auto">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-label="Filter status barang"
        onClick={() => setBuka((v) => !v)}
        className="group inline-flex w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-[#EFEFEF] bg-white py-2 pl-2 pr-3 text-xs font-semibold text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#121315]/35 sm:w-auto sm:py-1.5 sm:pl-1.5"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF]/80 bg-[#F7F8F7] text-[#121315] transition-colors group-hover:border-[#121315] group-hover:bg-[#121315] group-hover:text-white sm:h-6 sm:w-6"
            aria-hidden="true"
          >
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
          </span>
          <span className="truncate">{terpilih.label}</span>
          <span className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[#121315]">
            {terpilih.count}
          </span>
        </span>
        <svg
          className={`h-3 w-3 shrink-0 text-[#3F4142] transition-transform duration-200 group-hover:text-[#121315] sm:h-4 sm:w-4 ${buka ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {buka && (
        <div
          role="listbox"
          aria-label="Pilih status barang"
          className="dasbor-drawer-enter absolute left-0 top-full z-40 mt-1.5 w-full rounded-[20px] border border-[#EFEFEF] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)] sm:w-64 xl:left-auto xl:right-0"
        >
          <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#EFEFEF] px-1 pb-1.5">
            <span className="font-rubik text-[11px] font-bold text-[#121315]">
              Status Barang
            </span>
            <span className="inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#3F4142]">
              {opsi.length} Opsi
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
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
                      className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#57A530]" : o.dot}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{o.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                        isSel
                          ? "bg-white/15 text-white"
                          : "border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142]"
                      }`}
                    >
                      {o.count}
                    </span>
                    {isSel && (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-[#57A530]"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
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

export function LaporanPanel({
  deals,
  perKomoditas,
  ongkos,
  hariIni,
}: {
  deals: DealLaporan[];
  perKomoditas: KomoditasLaporan[];
  ongkos: number;
  hariIni: string;
}) {
  const [cari, setCari] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [halaman, setHalaman] = useState(1);

  const totalNilai = useMemo(
    () => deals.reduce((n, d) => n + d.nilai, 0),
    [deals],
  );
  const totalVolume = useMemo(
    () => deals.reduce((n, d) => n + d.volume, 0),
    [deals],
  );

  const ringkasanStatus = useMemo(() => {
    const peta = new Map<string, { nilai: number; jumlah: number }>();
    for (const d of deals) {
      const k = d.status || "-";
      const cur = peta.get(k) ?? { nilai: 0, jumlah: 0 };
      cur.nilai += d.nilai;
      cur.jumlah += 1;
      peta.set(k, cur);
    }
    return [...peta.entries()]
      .map(([status, info]) => ({ status, ...info }))
      .sort((a, b) => b.jumlah - a.jumlah || b.nilai - a.nilai);
  }, [deals]);

  const opsiFilter = useMemo(
    () => [
      {
        value: "all",
        label: "Semua Status",
        count: deals.length,
        dot: "bg-[#121315]",
      },
      ...ringkasanStatus.map((s) => {
        const meta = metaStatusBarang(s.status);
        return {
          value: s.status,
          label: meta.label,
          count: s.jumlah,
          dot: meta.bar,
        };
      }),
    ],
    [deals.length, ringkasanStatus],
  );

  const q = cari.trim().toLowerCase();
  const tampil = useMemo(
    () =>
      deals.filter((d) => {
        if (statusFilter !== "all" && (d.status || "-") !== statusFilter) {
          return false;
        }
        if (q) {
          const hay = `${d.kode} ${d.pembeli} ${d.komoditas}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }),
    [deals, statusFilter, q],
  );

  const volumeTampil = useMemo(
    () => tampil.reduce((n, d) => n + d.volume, 0),
    [tampil],
  );

  const totalHalaman = Math.max(1, Math.ceil(tampil.length / PAGE_SIZE));
  const halamanAman = Math.min(halaman, totalHalaman);
  const awal = (halamanAman - 1) * PAGE_SIZE;
  const barisHalaman = tampil.slice(awal, awal + PAGE_SIZE);
  const adaFilter = statusFilter !== "all" || !!q;

  const rentangTeks =
    tampil.length === 0
      ? "0 dari 0 kesepakatan"
      : `${awal + 1}–${awal + barisHalaman.length} dari ${tampil.length} kesepakatan`;

  const jmlSelesai = deals.filter(
    (d) => d.status === "Selesai" || d.status === "Diterima pembeli",
  ).length;

  return (
    <>
      <div className="print:hidden">
        <MobileNavDrawer />
      </div>

      {/* Header sticky mobile (< lg) — disembunyikan saat cetak */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#EFEFEF] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden print:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 py-1 pl-1.5 pr-2.5 text-xs font-semibold text-[#121315]">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530]/10 text-[#3F7F20]"
            aria-hidden="true"
          >
            <IkonKalender className="h-3 w-3" />
          </span>
          <span className="whitespace-nowrap tabular-nums">{hariIni}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 font-rubik text-[#121315] sm:gap-5 sm:px-6 lg:px-8 lg:py-6 print:max-w-none print:p-0">
        <div className="@container flex min-w-0 flex-col gap-4 sm:gap-5">
          {/* Header khusus cetak */}
          <div className="hidden border-b border-[#121315] pb-3 print:block">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h1 className="m-0 font-rubik text-2xl font-bold text-[#121315]">
                  Laporan Kesepakatan — Zyvoplan by ZYVORA
                </h1>
                <p className="m-0 mt-1 text-xs text-[#3F4142]">
                  Semua kesepakatan yang Anda catat. Nilai kesepakatan belum
                  tentu sudah dibayar.
                </p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[#3F4142]">
                Dicetak: {hariIni}
              </span>
            </div>
          </div>

          {/* Mobile / Tablet Title & Primary CTA */}
          <section className="flex items-start justify-between gap-3 lg:hidden print:hidden">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#121315] sm:text-[22px]">
                Laporan
              </h1>
              <p className="m-0 text-[11px] leading-snug text-[#3F4142] sm:text-[13px]">
                Semua kesepakatan yang Anda catat. Nilai kesepakatan belum tentu
                sudah dibayar.
              </p>
            </div>
            <Cetak ringkas />
          </section>

          {/* Desktop Header (lg+) */}
          <header className="hidden flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-4 lg:flex print:hidden">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] tracking-normal text-[#121315]">
                Laporan
              </h1>
              <p className="m-0 text-[14px] leading-5 text-[#3F4142]">
                Semua kesepakatan yang Anda catat. Nilai kesepakatan belum tentu
                sudah dibayar.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 px-4 py-2 text-[14px] leading-5 text-[#121315]">
                <IkonKalender className="text-[#3F7F20]" />
                <span className="font-medium tabular-nums">{hariIni}</span>
              </div>
              <Cetak />
            </div>
          </header>

          {/* 4 Kartu KPI — selaras template mobile (banner gelap + 2 kartu ringkas + banner biaya kirim) */}
          <section
            aria-label="Ringkasan"
            className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4 print:grid-cols-4 print:gap-3"
          >
            {/* KPI 1: Nilai kesepakatan (Dark Obsidian-Forest Hero Card) */}
            <article className="relative col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2.5 overflow-hidden rounded-[16px] bg-gradient-to-br from-[#121315] via-[#121315] to-[#252C24] p-3.5 shadow-[0_8px_20px_rgba(18,19,21,0.14)] sm:col-span-1 sm:flex-col sm:flex-nowrap sm:items-stretch sm:justify-between sm:rounded-[20px] sm:p-4 sm:shadow-[0_10px_24px_rgba(18,19,21,0.16)] print:col-span-1 print:flex-col print:flex-nowrap print:items-stretch print:border print:border-[#EFEFEF] print:bg-white print:bg-none print:shadow-none">
              <div
                className="pointer-events-none absolute -bottom-5 -right-5 h-24 w-24 rounded-full border border-white/10 sm:-bottom-6 sm:-right-6 sm:h-28 sm:w-28 print:hidden"
                aria-hidden="true"
              />
              <div className="relative z-10 flex min-w-0 items-center gap-3 sm:justify-between sm:gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.4)] sm:order-2 print:hidden">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="1" x2="12" y2="23" />
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                  </svg>
                </span>
                <div className="min-w-0 sm:order-1">
                  <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-white/75 sm:text-xs print:text-[#3F4142]">
                    Nilai kesepakatan
                  </span>
                  <p className="m-0 mt-0.5 font-rubik text-lg font-bold leading-none tabular-nums text-white sm:hidden print:text-[#121315]">
                    {rp(totalNilai)}
                  </p>
                </div>
              </div>
              <div className="relative z-10 hidden flex-col gap-1.5 sm:flex print:flex">
                <p className="m-0 truncate font-rubik text-[22px] font-bold leading-none tabular-nums text-white print:text-[#121315]">
                  {rp(totalNilai)}
                </p>
                <span className="inline-flex w-fit items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white print:border-[#EFEFEF] print:bg-[#F7F8F7] print:text-[#3F4142]">
                  Belum tentu lunas
                </span>
              </div>
              <span className="relative z-10 inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white sm:hidden print:hidden">
                Belum tentu lunas
              </span>
            </article>

            {/* KPI 2: Volume disepakati */}
            <article className="group relative flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#EFEFEF] bg-white p-3 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all hover:border-[#57A530]/50 sm:gap-3 sm:rounded-[20px] sm:p-4 print:shadow-none">
              <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] sm:text-xs">
                  <span className="sm:hidden">Volume</span>
                  <span className="hidden sm:inline">Volume disepakati</span>
                </span>
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white transition-colors group-hover:bg-[#57A530] sm:h-8 sm:w-8 print:hidden"
                  aria-hidden="true"
                >
                  <svg
                    className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </span>
              </div>
              <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
                <p className="m-0 min-w-0 truncate font-rubik text-base font-bold leading-none tabular-nums text-[#121315] sm:text-[22px]">
                  {`${totalVolume.toLocaleString("id-ID")} kg`}
                </p>
                <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142] sm:w-fit sm:px-2.5 sm:text-[11px]">
                  <span className="sm:hidden">Total</span>
                  <span className="hidden sm:inline">Total volume</span>
                </span>
              </div>
            </article>

            {/* KPI 3: Jumlah kesepakatan */}
            <article className="group relative flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#EFEFEF] bg-white p-3 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all hover:border-[#57A530]/50 sm:gap-3 sm:rounded-[20px] sm:p-4 print:shadow-none">
              <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
                <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-[#3F7F20] sm:text-xs">
                  <span className="sm:hidden">Kesepakatan</span>
                  <span className="hidden sm:inline">Jumlah kesepakatan</span>
                </span>
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white sm:h-8 sm:w-8 print:hidden"
                  aria-hidden="true"
                >
                  <svg
                    className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              </div>
              <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
                <p className="m-0 font-rubik text-base font-bold leading-none tabular-nums text-[#121315] sm:text-[22px]">
                  {deals.length}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#57A530]/25 bg-[#57A530]/5 px-2 py-0.5 text-[10px] font-semibold text-[#3F7F20] sm:w-fit sm:gap-1.5 sm:px-2.5 sm:text-[11px]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#57A530]"
                    aria-hidden="true"
                  />
                  {`${jmlSelesai} selesai`}
                </span>
              </div>
            </article>

            {/* KPI 4: Biaya kirim tercatat (horizontal pada mobile, vertikal pada sm+) */}
            <article className="group relative col-span-2 flex min-w-0 flex-wrap items-center justify-between gap-2.5 rounded-[16px] border border-[#EFEFEF] bg-white p-3.5 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all hover:border-[#57A530]/50 sm:col-span-1 sm:flex-col sm:flex-nowrap sm:items-stretch sm:justify-between sm:gap-3 sm:rounded-[20px] sm:p-4 print:col-span-1 print:flex-col print:flex-nowrap print:items-stretch print:shadow-none">
              <div className="flex min-w-0 items-center gap-3 sm:justify-between sm:gap-2">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white transition-colors group-hover:bg-[#57A530] sm:order-2 print:hidden"
                  aria-hidden="true"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="1" y="3" width="15" height="13" />
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                    <circle cx="5.5" cy="18.5" r="2.5" />
                    <circle cx="18.5" cy="18.5" r="2.5" />
                  </svg>
                </span>
                <div className="min-w-0 sm:order-1">
                  <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] sm:text-xs">
                    <span className="sm:hidden">Biaya kirim</span>
                    <span className="hidden sm:inline">Biaya kirim tercatat</span>
                  </span>
                  <p className="m-0 mt-0.5 font-rubik text-lg font-bold leading-none tabular-nums text-[#121315] sm:hidden">
                    {rp(ongkos)}
                  </p>
                </div>
              </div>
              <div className="hidden flex-col gap-1.5 sm:flex print:flex">
                <p className="m-0 truncate font-rubik text-[22px] font-bold leading-none tabular-nums text-[#121315]">
                  {rp(ongkos)}
                </p>
                <span className="inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">
                  Riwayat kirim
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-1 text-[10.5px] font-semibold text-[#3F4142] sm:hidden print:hidden">
                Riwayat kirim
              </span>
            </article>
          </section>

          {!deals.length ? (
            <section className="flex flex-col items-center gap-3 rounded-[20px] border border-[#EFEFEF] bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(22,25,23,0.04)]">
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142]"
                aria-hidden="true"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </span>
              <p className="m-0 max-w-md text-sm font-medium text-[#121315]">
                Belum ada kesepakatan. Tandai penawaran sebagai “Sepakat” di
                menu Penawaran.
              </p>
              <Link
                href="/dasbor/penawaran"
                className="inline-flex items-center gap-2 rounded-full bg-[#121315] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3F7F20] print:hidden"
              >
                <span>Buka Penawaran</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </Link>
            </section>
          ) : (
            <>
              {/* Baris analitik: Grafik batang Nilai per komoditas + Bagan donat Status barang */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 print:grid-cols-12 print:gap-3">
                <BaganKomoditas data={perKomoditas} totalNilai={totalNilai} />
                <BaganStatus
                  ringkasan={ringkasanStatus}
                  totalDeals={deals.length}
                />
              </div>

              {/* Panel Daftar Kesepakatan (layar) */}
              <section className="flex flex-col rounded-[20px] border border-[#EFEFEF] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)] print:hidden">
                <div className="flex flex-col gap-2.5 rounded-t-[20px] border-b border-[#EFEFEF] bg-white p-4 sm:grid sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-x-3 sm:gap-y-2 sm:px-5 sm:py-4 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:gap-x-2.5 xl:gap-y-1">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:col-span-2 sm:row-start-1 xl:col-span-1 xl:col-start-1">
                    <h2 className="m-0 font-rubik text-[15px] font-bold leading-tight text-[#121315] sm:text-[16px] sm:leading-[23px]">
                      Daftar Kesepakatan
                    </h2>
                    <span className="whitespace-nowrap text-[11px] font-medium tabular-nums text-[#858585] sm:text-xs sm:text-[#3F4142]">
                      {`· ${tampil.length} kesepakatan`}
                    </span>
                  </div>

                  <p className="m-0 text-[11px] leading-snug text-[#3F4142] sm:col-span-2 sm:row-start-2 xl:col-span-1 xl:col-start-1">
                    Ketuk ID penawaran untuk melihat rincian di halaman
                    Penawaran.
                  </p>

                  <div className="w-full sm:col-start-1 sm:row-start-3 sm:mt-1 sm:w-auto sm:justify-self-start xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-center">
                    <DropdownStatus
                      value={statusFilter}
                      opsi={opsiFilter}
                      onChange={(next) => {
                        setStatusFilter(next);
                        setHalaman(1);
                      }}
                    />
                  </div>

                  <div className="relative w-full min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-3 sm:mt-1 sm:max-w-xs xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:w-56 xl:self-center">
                    <svg
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3F4142]"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                      type="search"
                      value={cari}
                      onChange={(e) => {
                        setCari(e.target.value);
                        setHalaman(1);
                      }}
                      placeholder="Cari ID, pembeli, atau komoditas..."
                      aria-label="Cari kesepakatan"
                      className="w-full rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 py-2 pl-9 pr-4 text-xs text-[#121315] transition-colors placeholder:text-[#858585] hover:bg-white focus:border-[#3F7F20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#57A530]/15 sm:py-1.5"
                    />
                  </div>
                </div>

                {/* Daftar kartu mobile (< 720px container) */}
                <div className="flex flex-col gap-3 bg-white p-3.5 @[720px]:hidden">
                  {barisHalaman.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                      <p className="m-0 text-xs text-[#3F4142]">
                        Tidak ada kesepakatan yang cocok dengan filter saat ini.
                      </p>
                      {adaFilter && (
                        <button
                          type="button"
                          onClick={() => {
                            setCari("");
                            setStatusFilter("all");
                          }}
                          className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35 hover:bg-[#F7F8F7]"
                        >
                          Reset filter
                        </button>
                      )}
                    </div>
                  ) : (
                    barisHalaman.map((d) => {
                      const meta = metaStatusBarang(d.status);
                      return (
                        <article
                          key={d.id}
                          className="flex flex-col gap-3 rounded-2xl border border-[#EFEFEF] bg-[#F7F8F7]/50 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Link
                              href={`/dasbor/penawaran?lihat=${d.id}`}
                              className="inline-flex shrink-0 items-center rounded-full border border-[#EFEFEF] bg-white px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#121315] transition-colors hover:border-[#57A530]/45 hover:text-[#3F7F20]"
                            >
                              {d.kode}
                            </Link>
                            <span
                              className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${meta.cls}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{meta.label}</span>
                            </span>
                          </div>

                          <p className="m-0 truncate font-rubik text-[14px] font-bold leading-snug text-[#121315]">
                            {d.pembeli}
                          </p>

                          <div className="rounded-xl border border-[#EFEFEF] bg-white px-3 py-2.5 tabular-nums">
                            <div className="grid grid-cols-2 gap-3 pb-2.5">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                                  Komoditas
                                </span>
                                <span className="mt-0.5 block truncate text-[13px] font-bold leading-tight text-[#121315]">
                                  {d.komoditas}
                                </span>
                              </div>
                              <div className="min-w-0 text-right">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                                  Nilai
                                </span>
                                <span className="mt-0.5 block text-[13px] font-bold leading-tight text-[#3F7F20]">
                                  {rp(d.nilai)}
                                </span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 border-t border-[#EFEFEF] pt-2.5">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                                  Volume &amp; Harga
                                </span>
                                <span className="mt-0.5 block text-xs font-semibold leading-tight text-[#121315]">
                                  {`${d.volume.toLocaleString("id-ID")} kg`}
                                  <span className="font-normal text-[#858585]">
                                    {" · "}
                                  </span>
                                  <span className="font-medium text-[#3F4142]">
                                    {`${rp(d.harga)}/kg`}
                                  </span>
                                </span>
                              </div>
                              <div className="min-w-0 text-right">
                                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                                  Tanggal kirim
                                </span>
                                <span className="mt-0.5 block text-xs font-semibold leading-tight text-[#121315]">
                                  {d.kirim}
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                {/* Tabel 8 kolom desktop/tablet (>= 720px container) */}
                <div className="hidden overflow-x-auto @[720px]:block">
                  <table className="w-full min-w-[880px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#EFEFEF] bg-[#F7F8F7]/60 text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                        <th className="px-4 py-3">ID</th>
                        <th className="px-3 py-3">Pembeli</th>
                        <th className="px-3 py-3">Komoditas</th>
                        <th className="px-3 py-3 text-right">Volume</th>
                        <th className="px-3 py-3 text-right">Harga/kg</th>
                        <th className="px-3 py-3 text-right">Nilai</th>
                        <th className="px-3 py-3">Tanggal kirim</th>
                        <th className="px-4 py-3">Status barang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEFEF] text-xs tabular-nums">
                      {barisHalaman.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center">
                            <div className="flex flex-col items-center gap-3">
                              <p className="m-0 text-xs text-[#3F4142]">
                                Tidak ada kesepakatan yang cocok dengan filter
                                saat ini.
                              </p>
                              {adaFilter && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCari("");
                                    setStatusFilter("all");
                                  }}
                                  className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35 hover:bg-[#F7F8F7]"
                                >
                                  Reset filter
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ) : (
                        barisHalaman.map((d) => {
                          const meta = metaStatusBarang(d.status);
                          return (
                            <tr
                              key={d.id}
                              className="transition-colors hover:bg-[#F7F8F7]/75"
                            >
                              <td className="whitespace-nowrap px-4 py-3.5">
                                <Link
                                  href={`/dasbor/penawaran?lihat=${d.id}`}
                                  className="inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-1 text-[11px] font-bold text-[#121315] transition-colors hover:border-[#57A530]/45 hover:text-[#3F7F20]"
                                >
                                  {d.kode}
                                </Link>
                              </td>
                              <td className="px-3 py-3.5 font-semibold text-[#121315]">
                                {d.pembeli}
                              </td>
                              <td className="px-3 py-3.5 font-medium text-[#121315]">
                                {d.komoditas}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium text-[#121315]">
                                {`${d.volume.toLocaleString("id-ID")} kg`}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 text-right text-[#3F4142]">
                                {rp(d.harga)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 text-right font-bold text-[#121315]">
                                {rp(d.nilai)}
                              </td>
                              <td className="whitespace-nowrap px-3 py-3.5 text-[#3F4142]">
                                {d.kirim}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${meta.cls}`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`}
                                    aria-hidden="true"
                                  />
                                  {meta.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer ringkasan volume & paginasi */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-[20px] border-t border-[#EFEFEF] bg-[#F7F8F7]/35 px-3.5 py-3 text-[11px] text-[#3F4142] sm:gap-3 sm:bg-[#F7F8F7]/45 sm:px-5 sm:py-3.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <span>
                      Menampilkan{" "}
                      <strong className="font-semibold tabular-nums text-[#121315]">
                        {rentangTeks}
                      </strong>
                    </span>
                    <span
                      className="hidden h-4 w-px bg-[#EFEFEF] sm:block"
                      aria-hidden="true"
                    />
                    <span className="hidden items-center gap-1.5 rounded-full border border-[#EFEFEF] bg-white px-2.5 py-0.5 tabular-nums sm:inline-flex">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#121315]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#121315]">
                          {`${volumeTampil.toLocaleString("id-ID")} kg`}
                        </strong>{" "}
                        volume
                      </span>
                    </span>
                  </div>

                  <div className="order-last w-full tabular-nums sm:hidden">
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-inset ring-[#EFEFEF]">
                      <span className="text-[10.5px] font-medium">
                        Total volume
                      </span>
                      <strong className="text-xs font-bold text-[#121315]">
                        {`${volumeTampil.toLocaleString("id-ID")} kg`}
                      </strong>
                    </div>
                  </div>

                  <nav
                    aria-label="Navigasi halaman laporan"
                    className="inline-flex shrink-0 items-center rounded-full border border-[#EFEFEF] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
                  >
                    <button
                      type="button"
                      aria-label="Halaman sebelumnya"
                      disabled={tampil.length === 0 || halamanAman <= 1}
                      onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#121315] transition-colors hover:bg-[#F7F8F7] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <span className="border-x border-[#EFEFEF]/70 px-2.5 py-1 text-[11px] font-semibold leading-none tabular-nums text-[#121315]">
                      {`${halamanAman} / ${totalHalaman}`}
                    </span>
                    <button
                      type="button"
                      aria-label="Halaman berikutnya"
                      disabled={
                        tampil.length === 0 || halamanAman >= totalHalaman
                      }
                      onClick={() =>
                        setHalaman((p) => Math.min(totalHalaman, p + 1))
                      }
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#121315] transition-colors hover:bg-[#F7F8F7] disabled:pointer-events-none disabled:opacity-35"
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </section>

              {/* Tabel lengkap khusus cetak (seluruh baris tanpa paginasi) */}
              <section className="hidden rounded-[16px] border border-[#EFEFEF] p-4 print:block">
                <h2 className="m-0 mb-3 font-rubik text-sm font-bold text-[#121315]">
                  {`Daftar Kesepakatan (${deals.length})`}
                </h2>
                <table className="w-full border-collapse text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#121315]/20 text-[10px] font-semibold uppercase tracking-wider text-[#3F4142]">
                      <th className="py-2 pr-2">ID</th>
                      <th className="py-2 pr-2">Pembeli</th>
                      <th className="py-2 pr-2">Komoditas</th>
                      <th className="py-2 pr-2 text-right">Volume</th>
                      <th className="py-2 pr-2 text-right">Harga/kg</th>
                      <th className="py-2 pr-2 text-right">Nilai</th>
                      <th className="py-2 pr-2">Tanggal kirim</th>
                      <th className="py-2">Status barang</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deals.map((d) => (
                      <tr key={d.id} className="border-b border-[#EFEFEF]">
                        <td className="py-2 pr-2 font-semibold">{d.kode}</td>
                        <td className="py-2 pr-2">{d.pembeli}</td>
                        <td className="py-2 pr-2">{d.komoditas}</td>
                        <td className="py-2 pr-2 text-right">
                          {`${d.volume.toLocaleString("id-ID")} kg`}
                        </td>
                        <td className="py-2 pr-2 text-right">{rp(d.harga)}</td>
                        <td className="py-2 pr-2 text-right font-semibold">
                          {rp(d.nilai)}
                        </td>
                        <td className="py-2 pr-2">{d.kirim}</td>
                        <td className="py-2">{metaStatusBarang(d.status).label}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}
        </div>
      </main>
    </>
  );
}
