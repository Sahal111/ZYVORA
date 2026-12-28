"use client";

import { useState } from "react";
import type { Analisis, Titik } from "@/lib/analisis";
import { bulan, kota, perKg, ribu, sumberData, tgl } from "./format";

function GrafikTren({ seri }: { seri: Titik[] }) {
  const adaProdusen = seri.every((t) => t.produsen !== null);
  const utama = seri.map((t) => (adaProdusen ? t.produsen! : t.grosir));
  const semua = [...utama, ...seri.map((t) => t.eceran)];
  const min = Math.min(...semua) * 0.9;
  const max = Math.max(...semua) * 1.05;
  const x = (i: number) =>
    seri.length === 1 ? 338 : 70 + (i * 536) / (seri.length - 1);
  const y = (v: number) => 156 - ((v - min) / (max - min || 1)) * 132;
  const garis = (v: number[]) =>
    v.map((n, i) => `${i ? "L" : "M"} ${x(i)} ${y(n)}`).join(" ");
  const lompat = Math.ceil(seri.length / 7);
  return (
    <svg
      id="price-trend-svg"
      viewBox="0 0 640 210"
      className="w-full h-[210px] block"
      role="img"
      aria-label="Grafik tren harga"
    >
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line
            x1="56"
            y1={24 + i * 44}
            x2="620"
            y2={24 + i * 44}
            stroke="#EFEFEF"
          />
          <text
            x="46"
            y={28 + i * 44}
            textAnchor="end"
            fill="#858585"
            fontSize="10"
          >
            {ribu(max - (i * (max - min)) / 3)}
          </text>
        </g>
      ))}
      <path
        d={garis(seri.map((t) => t.eceran))}
        fill="none"
        stroke="#858585"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <path
        d={`${garis(utama)} L ${x(seri.length - 1)} 168 L ${x(0)} 168 Z`}
        fill="#57A530"
        fillOpacity="0.08"
      />
      <path
        d={garis(utama)}
        fill="none"
        stroke="#57A530"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {seri.map((t, i) => (
        <g key={t.bulan}>
          <circle
            cx={x(i)}
            cy={y(utama[i])}
            r="4"
            fill="#57A530"
            stroke="#FFFFFF"
            strokeWidth="2"
          >
            <title>{`${bulan(t.bulan)}: eceran ${perKg(t.eceran)}`}</title>
          </circle>
          {(seri.length - 1 - i) % lompat === 0 && (
            <text
              x={x(i)}
              y="192"
              textAnchor="middle"
              fill="#858585"
              fontSize="10"
            >
              {bulan(t.bulan)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function GrafikPasar({ d, asal }: { d: Analisis["komoditas"][number]; asal: string }) {
  const [periode, setPeriode] = useState(6);
  const akhir = d.seri[d.seri.length - 1];
  const seri = d.seri.slice(-periode);
  const adaProdusen = seri.every((t) => t.produsen !== null);
  const utama = seri.map((t) => (adaProdusen ? t.produsen! : t.grosir));
  const maksBanding = Math.max(1, ...d.banding.map((b) => b.harga));

  return (
      <section
        aria-label="Tren &amp; Perbandingan Wilayah"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Price Trend Chart Card */}
        <article className="lg:col-span-7 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                Tren Harga Berdasarkan Periode
              </h2>
              <p className="text-xs text-[#3F4142] m-0 mt-1">
                Perbandingan pergerakan harga{" "}
                <strong className="text-[#121315]">
                  {adaProdusen ? "Produsen" : "Grosir"}
                </strong>{" "}
                vs <strong className="text-[#121315]">Eceran</strong> (Rp/kg)
              </p>
            </div>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F7F8F7] border border-[#EFEFEF]"
              role="tablist"
              aria-label="Periode tren harga"
            >
              {[3, 6, 12].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={periode === n}
                  onClick={() => setPeriode(n)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${periode === n ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
                >
                  {n} Bulan
                </button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 text-[#121315] font-medium">
                <span
                  className="w-3 h-1 rounded-full bg-[#57A530]"
                  aria-hidden="true"
                ></span>
                <span>
                  {adaProdusen
                    ? "Harga Produsen (Petani)"
                    : d.grosirAsumsi
                      ? "Perkiraan Grosir (ASUMSI)"
                      : "Harga Grosir"}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-[#3F4142]">
                <span
                  className="w-3 h-0.5 border-t-2 border-dashed border-[#858585]"
                  aria-hidden="true"
                ></span>
                <span>Harga Eceran (Referensi Konsumen)</span>
              </span>
            </div>
            <span
              id="chart-period-note"
              className="text-[11px] text-[#3F4142] tabular-nums"
            >
              {bulan(seri[0].bulan)} – {bulan(akhir.bulan)}
            </span>
          </div>

          {/* Clean Responsive SVG Chart */}
          <div className="w-full overflow-hidden">
            <GrafikTren seri={seri} />
          </div>

          {/* Chart Footer Metrics */}
          <div className="pt-3 border-t border-[#EFEFEF] grid grid-cols-3 gap-3 text-xs tabular-nums">
            <div>
              <span className="text-[#3F4142] block">
                {adaProdusen ? "Produsen" : "Grosir"} Tertinggi
              </span>
              <strong
                id="metric-high"
                className="text-[#121315] font-bold text-sm"
              >
                {perKg(Math.max(...utama))}
              </strong>
            </div>
            <div>
              <span className="text-[#3F4142] block">
                {adaProdusen ? "Produsen" : "Grosir"} Terendah
              </span>
              <strong
                id="metric-low"
                className="text-[#121315] font-bold text-sm"
              >
                {perKg(Math.min(...utama))}
              </strong>
            </div>
            <div>
              <span className="text-[#3F4142] block">Selisih ke Eceran</span>
              <strong
                id="metric-spread"
                className="text-[#3F7F20] font-bold text-sm"
              >
                {perKg(akhir.eceran - utama[utama.length - 1])}
              </strong>
            </div>
          </div>
        </article>

        {/* Regional Price Comparison Chart Card (Bagan) */}
        <article className="lg:col-span-5 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                Perbandingan Antarwilayah
              </h2>
              <p className="text-xs text-[#3F4142] m-0 mt-1">
                Harga eceran {d.nama} (Rp/kg)
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] shrink-0">
              {d.banding.length} Wilayah
            </span>
          </div>

          <div className="flex h-[240px] items-end justify-around gap-2">
            {d.banding.map((b) => (
              <div
                key={b.wilayah}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              >
                <span className="text-[11px] font-bold text-[#121315] tabular-nums">
                  {ribu(b.harga)}
                </span>
                <div
                  className={`w-10 rounded-lg ${b.wilayah === asal ? "bg-[#57A530]" : "bg-[#858585]"}`}
                  style={{ height: `${(b.harga / maksBanding) * 70}%` }}
                />
                <span
                  className="w-full truncate text-center text-[11px] font-semibold text-[#121315]"
                  title={kota(b.wilayah)}
                >
                  {kota(b.wilayah)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EFEFEF] flex items-center justify-between gap-2 text-[11px] text-[#3F4142]">
            <span>Hijau: wilayah Anda</span>
            <span className="text-[#3F7F20] font-semibold">
              {d.sumberBanding.map(sumberData).join(" + ") || "–"} · {tgl(d.tanggalBanding)}
            </span>
          </div>
        </article>
      </section>
  );
}
