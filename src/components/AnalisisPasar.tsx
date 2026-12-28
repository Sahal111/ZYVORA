"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { simpan, type SimpanState } from "@/app/dasbor/analisis-pasar/actions";
import type { Analisis, Titik } from "@/lib/analisis";
import { dataUsang } from "@/lib/pricing";

const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
const perKg = (n: number) => rp(n) + "/kg";
const ribu = (n: number) =>
  (n / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "k";
const tgl = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
    : "–";
const bulan = (m: string) =>
  new Date(m + "-15").toLocaleDateString("id-ID", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
const kota = (s: string | null) =>
  s
    ? s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
    : "Semua pasar";
const persen = (n: number | null) =>
  n === null
    ? "Belum ada pembanding"
    : `${n >= 0 ? "+" : ""}${n.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
const inisial = (s: string) =>
  s
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const sumberData = (s: string) => (s === "wfp_hdx" ? "WFP · HDX" : s === "bapanas" ? "Panel Harga Bapanas" : s || "–");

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

export function AnalisisPasar({ data }: { data: Analisis }) {
  const [komoditas, setKomoditas] = useState(
    // Buka komoditas pertama yang datanya masih berlaku.
    (
      data.komoditas.find(
        (k) =>
          k.seri.length && !dataUsang(`${k.seri[k.seri.length - 1].bulan}-15`),
      ) ?? data.komoditas[0]
    )?.nama ?? "",
  );
  const [periode, setPeriode] = useState(6);
  const [panel, setPanel] = useState("referensi");
  const [buka, setBuka] = useState(false);
  const [state, aksi, menyimpan] = useActionState<SimpanState, FormData>(
    simpan,
    {},
  );
  useEffect(() => {
    if (state.ok) setBuka(false);
  }, [state]);
  const d =
    data.komoditas.find((k) => k.nama === komoditas) ?? data.komoditas[0];
  if (!d || !d.seri.length)
    return (
      <main className="mx-auto w-full max-w-[1360px] px-4 py-6">
        <p>
          Belum ada data harga untuk ditampilkan. Jalankan impor data harga
          terlebih dahulu.
        </p>
      </main>
    );
  const akhir = d.seri[d.seri.length - 1];
  const seri = d.seri.slice(-periode);
  const adaProdusen = seri.every((t) => t.produsen !== null);
  const utama = seri.map((t) => (adaProdusen ? t.produsen! : t.grosir));
  const maksBanding = Math.max(1, ...d.banding.map((b) => b.harga));
  const ongkosTeks = data.ongkos.length
    ? data.ongkos
        .slice(0, 3)
        .map((o) => `${kota(o.wilayah)} ${perKg(o.perKg)}`)
        .join(" · ")
    : "Belum ada wilayah";

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header
        id="ringkasan-pasar"
        className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]"
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="[font-family:inherit]  text-[26px] leading-[34px] font-bold text-[#121315] m-0">
              Analisis Pasar
            </h1>
            <p className="text-[14px] leading-5 text-[#3F4142] m-0">
              Referensi harga produsen, perbandingan wilayah, tren periode,
              cuaca, dan biaya distribusi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F8F7]/70 border border-[#EFEFEF] text-[14px] leading-5 text-[#121315]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#3F7F20]"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span className="font-medium">Data: {tgl(d.tanggal)}</span>
          </div>
          <button
            type="button"
            id="open-analysis-modal"
            onClick={() => setBuka(true)}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white text-[14px] leading-5 font-semibold pl-5 pr-1.5 py-1.5 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors"
          >
            <span>Simpan Analisis</span>
            <span
              className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
              aria-hidden="true"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </span>
          </button>
        </div>
      </header>

      {dataUsang(`${akhir.bulan}-15`) && (
        <p
          role="status"
          className="m-0 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-900"
        >
          <strong>Data lama.</strong> Harga bulanan terakhir untuk {d.nama}{" "}
          adalah {bulan(akhir.bulan)}, jangan dipakai sebagai harga saat ini.
        </p>
      )}

      {/* Mobile Navigation Drawer */}

      {/* Commodity Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7] border border-[#EFEFEF]"
          role="tablist"
          aria-label="Pilih komoditas acuan"
        >
          {data.komoditas.map((k) => (
            <button
              key={k.nama}
              type="button"
              aria-pressed={d.nama === k.nama}
              onClick={() => setKomoditas(k.nama)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${d.nama === k.nama ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
            >
              {k.nama}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#3F4142]">
          Acuan aktif:{" "}
          <strong
            id="active-commodity-label"
            className="text-[#121315] font-semibold"
          >
            {d.nama} · {kota(d.wilayah)}
          </strong>
        </span>
      </div>

      {/* Row 1: 4 Market Price & Source KPI Cards */}
      <section
        aria-label="Ringkasan Harga Pasar"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1: Harga Produsen (Petani) */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Harga Produsen
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
              aria-hidden="true"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                <polyline points="17 6 23 6 23 12"></polyline>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p
              id="kpi-producer"
              className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0"
            >
              {akhir.produsen === null
                ? "Belum ada data"
                : perKg(akhir.produsen)}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span
                id="kpi-producer-delta"
                className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
              >
                {akhir.produsen === null
                  ? "Sumber hanya eceran"
                  : bulan(akhir.bulan)}
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                Tingkat petani
              </span>
            </div>
          </div>
        </article>

        {/* KPI 2: Harga Grosir Wilayah */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Harga Grosir
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p
              id="kpi-wholesale"
              className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0"
            >
              {perKg(akhir.grosir)}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                {d.grosirAsumsi ? "ASUMSI" : "Data grosir"}
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                {d.grosirAsumsi
                  ? `Eceran × ${data.faktorGrosir}`
                  : kota(d.wilayah)}
              </span>
            </div>
          </div>
        </article>

        {/* KPI 3: Harga Eceran (Bukan Harga Petani) */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Harga Eceran
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p
              id="kpi-retail"
              className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0"
            >
              {perKg(akhir.eceran)}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                Bukan harga petani
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                Konsumen
              </span>
            </div>
          </div>
        </article>

        {/* KPI 4: Sumber & Tanggal Pembaruan (Dark Forest Card) */}
        <article className="group relative rounded-[20px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_10px_24px_rgba(18,19,21,0.16)]">
          <div
            className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full border border-white/10"
            aria-hidden="true"
          ></div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
              Sumber Data
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.4)]"
              aria-hidden="true"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p className=" font-bold text-lg xl:text-[22px] text-white whitespace-nowrap m-0">
              {sumberData(d.sumber)}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-white/12 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-white whitespace-nowrap">
                {tgl(d.tanggal)}
              </span>
              <span className="text-xs text-white/75 whitespace-nowrap">
                Data bulanan
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Row 2: Refined Editorial Ribbon — Weather, Distribution Cost & Price Category Rule (Non-card) */}
      <section
        aria-label="Cuaca, Biaya Distribusi &amp; Aturan Harga"
        className="rounded-2xl bg-gradient-to-r from-[#F7F8F7]/80 via-[#F7F8F7]/55 to-[#57A530]/[0.05] px-4 sm:px-5 py-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-center">
          {/* Left Zone: Weather & Distribution Cost */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Weather Info */}
            <div className="flex items-start gap-3 sm:pr-4 sm:border-r sm:border-[#EFEFEF]/80">
              <span
                className="w-9 h-9 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 mt-0.5 ring-4 ring-[#121315]/5 shadow-[0_3px_10px_rgba(18,19,21,0.14)]"
                aria-hidden="true"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>
                </svg>
              </span>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F4142]">
                    Cuaca
                  </span>
                  <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">
                    {kota(data.asal)}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#121315]">
                    {data.cuaca
                      ? `${data.cuaca.suhu} · ${data.cuaca.label}`
                      : "Tidak tersedia"}
                  </span>
                </div>
                <p className="text-xs text-[#3F4142] leading-relaxed m-0">
                  {data.cuaca ? (
                    <>
                      {data.cuaca.keterangan}.{" "}
                      {data.cuaca.hujan
                        ? "Ada potensi hujan."
                        : "Tidak ada hujan pada prakiraan."}
                      {data.cuaca.basi ? " (data cache)" : ""} Sumber: BMKG.
                    </>
                  ) : (
                    <>
                      Isi kode wilayah BMKG di{" "}
                      <Link href="/profil" className="underline">
                        profil
                      </Link>{" "}
                      untuk melihat prakiraan.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Distribution Cost Info */}
            <div className="flex items-start gap-3">
              <span
                className="w-9 h-9 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 mt-0.5 ring-4 ring-[#57A530]/12 shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
                aria-hidden="true"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
                </svg>
              </span>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F7F20]">
                    Logistik
                  </span>
                  <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">
                    Biaya Distribusi
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-white/90 border border-[#57A530]/25 text-[#3F7F20] px-2 py-0.5 text-[10px] font-semibold">
                    ASUMSI
                  </span>
                </div>
                <p className="text-xs text-[#3F4142] leading-relaxed m-0 tabular-nums">
                  {ongkosTeks}
                </p>
              </div>
            </div>
          </div>

          {/* Right Zone: Strict Price Category Safeguard */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l-2 border-[#EFEFEF] lg:border-l-[#57A530] pt-3 lg:pt-0 lg:pl-5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <svg
                  className="text-[#3F7F20] shrink-0"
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
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <h2 className="[font-family:inherit]  font-bold text-[11px] uppercase tracking-wider text-[#121315] m-0">
                  Kategori Harga Dataset
                </h2>
              </div>
              <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142]">
                WFP
              </span>
            </div>
            <p className="text-xs text-[#3F4142] leading-relaxed m-0">
              Kategori harga mengikuti sumber dataset.{" "}
              <strong className="text-[#121315] font-semibold">
                Harga eceran bukan harga yang diterima petani.
              </strong>
            </p>
          </div>
        </div>
      </section>

      {/* Row 3: Price Trend Chart (Left 7 cols) + Regional Price Comparison (Right 5 cols) */}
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
                  className={`w-10 rounded-lg ${b.wilayah === data.asal ? "bg-[#57A530]" : "bg-[#858585]"}`}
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
              {sumberData(d.sumber)} · {tgl(d.tanggalBanding)}
            </span>
          </div>
        </article>
      </section>

      {/* Row 4: Commodity Reference & Market Analysis History Panel */}
      <section
        id="tabel-analisis"
        className="rounded-[20px] bg-white border border-[#EFEFEF] shadow-[0_4px_24px_rgba(18,19,21,0.04)] overflow-hidden flex flex-col"
      >
        {/* Panel Header & View Switcher */}
        <div className="px-5 pt-5 pb-4 border-b border-[#EFEFEF] flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-[#F7F8F7]/35 to-white">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7]/80 border border-[#EFEFEF]"
            role="tablist"
            aria-label="Tampilan data analisis pasar"
          >
            <button
              type="button"
              aria-pressed={panel === "referensi"}
              onClick={() => setPanel("referensi")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${panel === "referensi" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
            >
              Referensi Harga Komoditas ({data.komoditas.length})
            </button>
            <button
              type="button"
              aria-pressed={panel === "riwayat"}
              onClick={() => setPanel("riwayat")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${panel === "riwayat" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
            >
              Riwayat Analisis Pasar ({data.riwayat?.length ?? 0})
            </button>
          </div>
          <span className="text-xs text-[#3F4142]">
            Sumber resmi:{" "}
            <strong className="text-[#121315] font-semibold">
              {sumberData(d.sumber)}
            </strong>
          </span>
        </div>

        {/* View 1: Commodity Price Reference Table */}
        <div
          id="view-referensi"
          hidden={panel !== "referensi"}
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[780px] lg:min-w-0 text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] bg-[#F7F8F7]/45">
                <th className="py-3.5 pl-4 pr-2.5">Komoditas</th>
                <th className="py-3.5 px-2.5">Harga Eceran</th>
                <th className="py-3.5 px-2.5">Grosir</th>
                <th className="py-3.5 px-2.5">Sumber &amp; Pembaruan</th>
                <th className="py-3.5 px-2.5">Biaya Distribusi</th>
                <th className="py-3.5 pl-2.5 pr-4 text-right">Tren Bulanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF] text-xs">
              {data.komoditas
                .filter((k) => k.seri.length)
                .map((k) => {
                  const t = k.seri[k.seri.length - 1];
                  return (
                    <tr
                      key={k.nama}
                      className="hover:bg-[#F7F8F7]/45 transition-colors"
                    >
                      <td className="py-4 pl-4 pr-2.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                            aria-hidden="true"
                          >
                            {inisial(k.nama)}
                          </span>
                          <div>
                            <p className="font-semibold text-[13px] text-[#121315] m-0">
                              {k.nama}
                            </p>
                            <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                              {kota(k.wilayah)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-2.5 tabular-nums font-bold text-[13px] text-[#121315]">
                        {perKg(t.eceran)}
                      </td>
                      <td className="py-4 px-2.5 tabular-nums">
                        <p className="font-medium text-[#121315] m-0">
                          {perKg(t.grosir)}
                        </p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                          {k.grosirAsumsi ? "ASUMSI" : "Data grosir"}
                        </p>
                      </td>
                      <td className="py-4 px-2.5">
                        <p className="font-medium text-[#121315] m-0">
                          {sumberData(k.sumber)}
                        </p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                          {tgl(k.tanggal)}
                        </p>
                      </td>
                      <td className="py-4 px-2.5 tabular-nums">
                        <p className="font-medium text-[#121315] m-0">
                          {data.ongkos.length
                            ? `${rp(Math.min(...data.ongkos.map((o) => o.perKg)))}–${perKg(Math.max(...data.ongkos.map((o) => o.perKg)))}`
                            : "–"}
                        </p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                          ASUMSI
                        </p>
                      </td>
                      <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-1 text-[11px] font-semibold tabular-nums ${(k.ubahPct ?? 0) < 0 ? "text-[#C62828]" : "text-[#3F7F20]"}`}
                        >
                          {persen(k.ubahPct)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* View 2: Riwayat Analisis Pasar (Hidden by default, toggled via tab) */}
        <div
          id="view-riwayat"
          hidden={panel !== "riwayat"}
          className="overflow-x-auto"
        >
          <table className="w-full min-w-[760px] lg:min-w-0 text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] bg-[#F7F8F7]/45">
                <th className="py-3.5 pl-4 pr-2.5">Disimpan</th>
                <th className="py-3.5 px-2.5">Komoditas &amp; Wilayah</th>
                <th className="py-3.5 px-2.5">Harga Eceran Saat Itu</th>
                <th className="py-3.5 pl-2.5 pr-4">Catatan Strategi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFEF] text-xs">
              {data.riwayat?.map((r) => (
                <tr key={r.id}>
                  <td className="py-4 pl-4 pr-2.5 whitespace-nowrap font-semibold text-[#121315]">
                    {tgl(r.dibuat)}
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-semibold text-[#121315] m-0">
                      {r.komoditas}
                    </p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                      {kota(r.wilayah)}
                    </p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[#121315] m-0">
                      {perKg(r.harga)}
                    </p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                      Data {tgl(r.tanggalHarga)}
                    </p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4">{r.catatan}</td>
                </tr>
              ))}
              {!data.riwayat?.length && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#3F4142]">
                    {data.riwayat
                      ? "Belum ada analisis tersimpan."
                      : "Riwayat belum aktif: jalankan migrasi 0008 di Supabase."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="px-5 py-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/30 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3F4142]">
          <span>
            Menampilkan{" "}
            <strong className="text-[#121315] font-semibold">
              {data.komoditas.length} komoditas
            </strong>{" "}
            &amp;{" "}
            <strong className="text-[#121315] font-semibold">
              {data.riwayat?.length ?? 0} riwayat analisis
            </strong>
          </span>
          <span>
            Catatan: Harga eceran hanya referensi konsumen akhir, bukan harga
            jual petani.
          </span>
        </div>
      </section>

      {buka && (
        <div
          id="analysis-modal"
          className="fixed inset-0 z-50 bg-[#121315]/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-[20px] bg-white border border-[#EFEFEF] p-6 shadow-[0_24px_48px_rgba(18,19,21,0.18)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFEFEF]">
              <div>
                <h3 className=" font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                  Simpan Snapshot Analisis Pasar
                </h3>
                <p className="text-xs text-[#3F4142] m-0 mt-0.5">
                  Catat kondisi harga produsen &amp; wilayah ke riwayat
                  analisis.
                </p>
              </div>
              <button
                type="button"
                id="close-analysis-modal"
                onClick={() => setBuka(false)}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] inline-flex items-center justify-center text-[#121315]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <form
              action={aksi}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Komoditas
                </label>
                <select
                  name="commodity"
                  defaultValue={d.nama}
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                >
                  {data.komoditas.map((k) => (
                    <option key={k.nama}>{k.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Wilayah Tujuan
                </label>
                <select
                  name="region"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                >
                  {d.banding.map((b) => (
                    <option key={b.wilayah} value={b.wilayah}>
                      {kota(b.wilayah)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#121315] mb-1">
                  Catatan Strategi Penjualan
                </label>
                <input
                  name="note"
                  type="text"
                  required
                  maxLength={300}
                  placeholder="Contoh: tahan dulu, tunggu harga bulan depan"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                />
              </div>
              {state.galat && (
                <p role="alert" className="sm:col-span-2 m-0 text-[#C62828]">
                  {state.galat}
                </p>
              )}
              <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
                <button
                  type="button"
                  id="cancel-analysis-modal"
                  onClick={() => setBuka(false)}
                  className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#121315]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 text-xs font-semibold"
                >
                  {menyimpan ? "Menyimpan…" : "Simpan ke Riwayat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
