"use client";

import { useState } from "react";

// Dikonversi dari template Stitch. Tampilan saja: semua angka adalah data contoh.
const KOMODITAS = {
        'cabai-rawit': {
          label: 'Cabai Rawit Merah (Grade A)',
          producer: 'Rp 38.500/kg',
          delta: '+4,2% (7H)',
          wholesale: 'Rp 42.000/kg',
          retail: 'Rp 52.400/kg',
          high: 'Rp 38.500/kg',
          low: 'Rp 35.800/kg',
          spread: 'Rp 13.900/kg'
        },
        'bawang-merah': {
          label: 'Bawang Merah (Grade A)',
          producer: 'Rp 31.200/kg',
          delta: '+1,8% (7H)',
          wholesale: 'Rp 34.500/kg',
          retail: 'Rp 41.800/kg',
          high: 'Rp 31.500/kg',
          low: 'Rp 30.200/kg',
          spread: 'Rp 10.600/kg'
        },
        'tomat-sayur': {
          label: 'Tomat Sayur (Grade B)',
          producer: 'Rp 8.400/kg',
          delta: '-2,4% (7H)',
          wholesale: 'Rp 10.200/kg',
          retail: 'Rp 14.500/kg',
          high: 'Rp 9.100/kg',
          low: 'Rp 8.400/kg',
          spread: 'Rp 6.100/kg'
        },
        'cabai-keriting': {
          label: 'Cabai Keriting (Grade A)',
          producer: 'Rp 34.000/kg',
          delta: '+3,1% (7H)',
          wholesale: 'Rp 37.500/kg',
          retail: 'Rp 46.200/kg',
          high: 'Rp 34.000/kg',
          low: 'Rp 32.500/kg',
          spread: 'Rp 12.200/kg'
        },
        'kentang-dieng': {
          label: 'Kentang Dieng (Grade A)',
          producer: 'Rp 15.800/kg',
          delta: '+0,6% (7H)',
          wholesale: 'Rp 18.200/kg',
          retail: 'Rp 22.000/kg',
          high: 'Rp 16.000/kg',
          low: 'Rp 15.400/kg',
          spread: 'Rp 6.200/kg'
        }
      } as const;
const CATATAN = {
        '7d': '17 Des – 23 Des 2026',
        '30d': '24 Nov – 23 Des 2026',
        '90d': '25 Sep – 23 Des 2026'
      } as const;
const GARIS = {
        '7d': {
          prod: 'M 70 132 L 160 128 L 250 134 L 340 120 L 430 116 L 520 110 L 606 104',
          retail: 'M 70 52 L 160 48 L 250 54 L 340 44 L 430 40 L 520 36 L 606 34'
        },
        '30d': {
          prod: 'M 70 144 L 160 138 L 250 126 L 340 130 L 430 118 L 520 112 L 606 104',
          retail: 'M 70 64 L 160 58 L 250 52 L 340 56 L 430 46 L 520 40 L 606 34'
        },
        '90d': {
          prod: 'M 70 152 L 160 146 L 250 140 L 340 128 L 430 124 L 520 114 L 606 104',
          retail: 'M 70 74 L 160 68 L 250 62 L 340 54 L 430 48 L 520 42 L 606 34'
        }
      } as const;

export function AnalisisPasar() {
  const [komoditas, setKomoditas] = useState<string>("cabai-rawit");
  const [periode, setPeriode] = useState<string>("7d") as [keyof typeof GARIS, (p: string) => void];
  const [panel, setPanel] = useState("referensi");
  const [buka, setBuka] = useState(false);
  const d = KOMODITAS[komoditas as keyof typeof KOMODITAS];

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
<header id="ringkasan-pasar" className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="[font-family:inherit]  text-[26px] leading-[34px] font-bold text-[#121315] m-0">Analisis Pasar</h1>
              <p className="text-[14px] leading-5 text-[#3F4142] m-0">Referensi harga produsen, perbandingan wilayah, tren periode, cuaca, dan biaya distribusi.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F8F7]/70 border border-[#EFEFEF] text-[14px] leading-5 text-[#121315]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#3F7F20]" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span className="font-medium">Update: 23 Des 2026</span>
            </div>
            <button type="button" id="open-analysis-modal" onClick={() => setBuka(true)} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white text-[14px] leading-5 font-semibold pl-5 pr-1.5 py-1.5 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors">
              <span>Simpan Analisis</span>
              <span className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        

        {/* Commodity Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7] border border-[#EFEFEF]" role="tablist" aria-label="Pilih komoditas acuan">
            <button type="button" aria-pressed={komoditas === "cabai-rawit"} onClick={() => setKomoditas("cabai-rawit")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${komoditas === "cabai-rawit" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Cabai Rawit Merah</button>
            <button type="button" aria-pressed={komoditas === "bawang-merah"} onClick={() => setKomoditas("bawang-merah")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${komoditas === "bawang-merah" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Bawang Merah</button>
            <button type="button" aria-pressed={komoditas === "tomat-sayur"} onClick={() => setKomoditas("tomat-sayur")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${komoditas === "tomat-sayur" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Tomat Sayur</button>
            <button type="button" aria-pressed={komoditas === "cabai-keriting"} onClick={() => setKomoditas("cabai-keriting")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${komoditas === "cabai-keriting" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Cabai Keriting</button>
            <button type="button" aria-pressed={komoditas === "kentang-dieng"} onClick={() => setKomoditas("kentang-dieng")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${komoditas === "kentang-dieng" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Kentang Dieng</button>
          </div>
          <span className="text-xs text-[#3F4142]">Acuan aktif: <strong id="active-commodity-label" className="text-[#121315] font-semibold">{d.label}</strong></span>
        </div>

        {/* Row 1: 4 Market Price & Source KPI Cards */}
        <section aria-label="Ringkasan Harga Pasar" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Harga Produsen (Petani) */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Harga Produsen</span>
              <span className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p id="kpi-producer" className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">{d.producer}</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span id="kpi-producer-delta" className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">{d.delta}</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">Tingkat petani</span>
              </div>
            </div>
          </article>

          {/* KPI 2: Harga Grosir Wilayah */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Harga Grosir</span>
              <span className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p id="kpi-wholesale" className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">{d.wholesale}</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">Pasar Induk</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">Jawa Barat</span>
              </div>
            </div>
          </article>

          {/* KPI 3: Harga Eceran (Bukan Harga Petani) */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)]">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Harga Eceran</span>
              <span className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p id="kpi-retail" className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">{d.retail}</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">Bukan harga petani</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">Konsumen</span>
              </div>
            </div>
          </article>

          {/* KPI 4: Sumber & Tanggal Pembaruan (Dark Forest Card) */}
          <article className="group relative rounded-[20px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_10px_24px_rgba(18,19,21,0.16)]">
            <div className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full border border-white/10" aria-hidden="true"></div>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75">Sumber Data</span>
              <span className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.4)]" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p className=" font-bold text-lg xl:text-[22px] text-white whitespace-nowrap m-0">Bapanas · PIHPS</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-white/12 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-white whitespace-nowrap">23 Des 2026</span>
                <span className="text-xs text-white/75 whitespace-nowrap">08:00 WIB</span>
              </div>
            </div>
          </article>
        </section>

        {/* Row 2: Refined Editorial Ribbon — Weather, Distribution Cost & Price Category Rule (Non-card) */}
        <section aria-label="Cuaca, Biaya Distribusi &amp; Aturan Harga" className="rounded-2xl bg-gradient-to-r from-[#F7F8F7]/80 via-[#F7F8F7]/55 to-[#57A530]/[0.05] px-4 sm:px-5 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-center">
            {/* Left Zone: Weather & Distribution Cost */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Weather Info */}
              <div className="flex items-start gap-3 sm:pr-4 sm:border-r sm:border-[#EFEFEF]/80">
                <span className="w-9 h-9 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 mt-0.5 ring-4 ring-[#121315]/5 shadow-[0_3px_10px_rgba(18,19,21,0.14)]" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>
                </span>
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F4142]">Cuaca</span>
                    <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">Garut &amp; Jalur Panen</h2>
                    <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#121315]">24°C · Cerah Berawan</span>
                  </div>
                  <p className="text-xs text-[#3F4142] leading-relaxed m-0">Kelembapan 72%, hujan ringan sore hari. Aman untuk petik &amp; muat pagi.</p>
                </div>
              </div>

              {/* Distribution Cost Info */}
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 mt-0.5 ring-4 ring-[#57A530]/12 shadow-[0_3px_10px_rgba(87,165,48,0.28)]" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                </span>
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F7F20]">Logistik</span>
                    <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">Biaya Distribusi</h2>
                    <span className="inline-flex items-center rounded-full bg-white/90 border border-[#57A530]/25 text-[#3F7F20] px-2 py-0.5 text-[10px] font-semibold">Tersedia</span>
                  </div>
                  <p className="text-xs text-[#3F4142] leading-relaxed m-0 tabular-nums">Garut → Bandung <strong className="text-[#121315]">Rp 650/kg</strong> · Jakarta <strong className="text-[#121315]">Rp 1.250/kg</strong>.</p>
                </div>
              </div>
            </div>

            {/* Right Zone: Strict Price Category Safeguard */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l-2 border-[#EFEFEF] lg:border-l-[#57A530] pt-3 lg:pt-0 lg:pl-5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <svg className="text-[#3F7F20] shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <h2 className="[font-family:inherit]  font-bold text-[11px] uppercase tracking-wider text-[#121315] m-0">Kategori Harga Dataset</h2>
                </div>
                <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142]">DATA DEMO</span>
              </div>
              <p className="text-xs text-[#3F4142] leading-relaxed m-0">Kategori harga mengikuti sumber dataset. <strong className="text-[#121315] font-semibold">Harga eceran bukan harga yang diterima petani.</strong></p>
            </div>
          </div>
        </section>

        {/* Row 3: Price Trend Chart (Left 7 cols) + Regional Price Comparison (Right 5 cols) */}
        <section aria-label="Tren &amp; Perbandingan Wilayah" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Price Trend Chart Card */}
          <article className="lg:col-span-7 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">Tren Harga Berdasarkan Periode</h2>
                <p className="text-xs text-[#3F4142] m-0 mt-1">Perbandingan pergerakan harga <strong className="text-[#121315]">Produsen</strong> vs <strong className="text-[#121315]">Eceran</strong> (Rp/kg)</p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F7F8F7] border border-[#EFEFEF]" role="tablist" aria-label="Periode tren harga">
                <button type="button" aria-pressed={periode === "7d"} onClick={() => setPeriode("7d")} className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${periode === "7d" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>7 Hari</button>
                <button type="button" aria-pressed={periode === "30d"} onClick={() => setPeriode("30d")} className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${periode === "30d" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>30 Hari</button>
                <button type="button" aria-pressed={periode === "90d"} onClick={() => setPeriode("90d")} className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${periode === "90d" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>90 Hari</button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-2 text-[#121315] font-medium">
                  <span className="w-3 h-1 rounded-full bg-[#57A530]" aria-hidden="true"></span>
                  <span>Harga Produsen (Petani)</span>
                </span>
                <span className="inline-flex items-center gap-2 text-[#3F4142]">
                  <span className="w-3 h-0.5 border-t-2 border-dashed border-[#858585]" aria-hidden="true"></span>
                  <span>Harga Eceran (Referensi Konsumen)</span>
                </span>
              </div>
              <span id="chart-period-note" className="text-[11px] text-[#3F4142] tabular-nums">{CATATAN[periode]}</span>
            </div>

            {/* Clean Responsive SVG Chart */}
            <div className="w-full overflow-hidden">
              <svg id="price-trend-svg" viewBox="0 0 640 210" className="w-full h-[210px] block" role="img" aria-label="Grafik tren harga produsen dan eceran">
                <defs>
                  <linearGradient id="producerAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#57A530" stopOpacity="0.18"></stop>
                    <stop offset="100%" stopColor="#57A530" stopOpacity="0.01"></stop>
                  </linearGradient>
                </defs>
                {/* Horizontal Gridlines */}
                <line x1="56" y1="24" x2="620" y2="24" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="56" y1="68" x2="620" y2="68" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="56" y1="112" x2="620" y2="112" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="56" y1="156" x2="620" y2="156" stroke="#EFEFEF" strokeWidth="1"></line>
                {/* Y-Axis Labels */}
                <text x="46" y="28" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">55k</text>
                <text x="46" y="72" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">48k</text>
                <text x="46" y="116" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">40k</text>
                <text x="46" y="160" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">32k</text>
                {/* Retail Reference Dashed Line */}
                <path id="retail-line-path" d={GARIS[periode].retail} fill="none" stroke="#858585" strokeWidth="2" strokeDasharray="5 5"></path>
                {/* Producer Area + Solid Line */}
                <path id="producer-area-path" d={`${GARIS[periode].prod} L 606 168 L 70 168 Z`} fill="url(#producerAreaGrad)"></path>
                <path id="producer-line-path" d={GARIS[periode].prod} fill="none" stroke="#57A530" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
                {/* Data Points */}
                <g id="producer-dots" fill="#57A530" stroke="#FFFFFF" strokeWidth="2">
                  <circle cx="70" cy="132" r="4"></circle>
                  <circle cx="160" cy="128" r="4"></circle>
                  <circle cx="250" cy="134" r="4"></circle>
                  <circle cx="340" cy="120" r="4"></circle>
                  <circle cx="430" cy="116" r="4"></circle>
                  <circle cx="520" cy="110" r="4"></circle>
                  <circle cx="606" cy="104" r="5"></circle>
                </g>
                {/* X-Axis Labels */}
                <g id="chart-x-labels" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif" textAnchor="middle">
                  <text x="70" y="192">17 Des</text>
                  <text x="160" y="192">18 Des</text>
                  <text x="250" y="192">19 Des</text>
                  <text x="340" y="192">20 Des</text>
                  <text x="430" y="192">21 Des</text>
                  <text x="520" y="192">22 Des</text>
                  <text x="606" y="192" fill="#121315" fontWeight="600">23 Des</text>
                </g>
              </svg>
            </div>

            {/* Chart Footer Metrics */}
            <div className="pt-3 border-t border-[#EFEFEF] grid grid-cols-3 gap-3 text-xs tabular-nums">
              <div>
                <span className="text-[#3F4142] block">Produsen Tertinggi</span>
                <strong id="metric-high" className="text-[#121315] font-bold text-sm">{d.high}</strong>
              </div>
              <div>
                <span className="text-[#3F4142] block">Produsen Terendah</span>
                <strong id="metric-low" className="text-[#121315] font-bold text-sm">{d.low}</strong>
              </div>
              <div>
                <span className="text-[#3F4142] block">Selisih ke Eceran</span>
                <strong id="metric-spread" className="text-[#3F7F20] font-bold text-sm">{d.spread}</strong>
              </div>
            </div>
          </article>

          {/* Regional Price Comparison Chart Card (Bagan) */}
          <article className="lg:col-span-5 rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_4px_24px_rgba(18,19,21,0.04)] flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">Perbandingan Antarwilayah</h2>
                <p className="text-xs text-[#3F4142] m-0 mt-1">Bagan harga per kategori pasar (Rp/kg)</p>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] shrink-0">5 Wilayah</span>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#121315]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#57A530]" aria-hidden="true"></span>
                <span>Produsen</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#121315]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#121315]" aria-hidden="true"></span>
                <span>Grosir</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#3F4142]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#858585]" aria-hidden="true"></span>
                <span>Eceran</span>
              </span>
            </div>

            {/* SVG Column Bar Chart */}
            <div className="w-full overflow-hidden">
              <svg viewBox="0 0 440 215" className="w-full h-[215px] block" role="img" aria-label="Bagan perbandingan harga antarwilayah">
                <defs>
                  <linearGradient id="barGreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#57A530"></stop>
                    <stop offset="100%" stopColor="#3F7F20"></stop>
                  </linearGradient>
                  <linearGradient id="barDarkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#252C24"></stop>
                    <stop offset="100%" stopColor="#121315"></stop>
                  </linearGradient>
                </defs>
                {/* Gridlines */}
                <line x1="42" y1="24" x2="428" y2="24" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="42" y1="62" x2="428" y2="62" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="42" y1="100" x2="428" y2="100" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="42" y1="138" x2="428" y2="138" stroke="#EFEFEF" strokeWidth="1"></line>
                <line x1="42" y1="176" x2="428" y2="176" stroke="#EFEFEF" strokeWidth="1"></line>

                {/* Y-Axis Labels */}
                <text x="34" y="28" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">60k</text>
                <text x="34" y="66" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">48k</text>
                <text x="34" y="104" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">36k</text>
                <text x="34" y="142" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">24k</text>
                <text x="34" y="180" textAnchor="end" fill="#858585" fontSize="10" fontFamily="Rubik, sans-serif">12k</text>

                {/* Bar 1: Garut (Produsen 38.5k) */}
                <rect x="60" y="92" width="42" height="84" rx="8" fill="url(#barGreenGrad)"></rect>
                <text x="81" y="84" textAnchor="middle" fill="#3F7F20" fontSize="11" fontWeight="700" fontFamily="Rubik, sans-serif">38,5k</text>
                <text x="81" y="194" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="600" fontFamily="Rubik, sans-serif">Garut</text>
                <text x="81" y="207" textAnchor="middle" fill="#3F7F20" fontSize="9" fontWeight="600" fontFamily="Rubik, sans-serif">Produsen</text>

                {/* Bar 2: Cirebon (Grosir 40.5k) */}
                <rect x="136" y="86" width="42" height="90" rx="8" fill="url(#barDarkGrad)"></rect>
                <text x="157" y="78" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="700" fontFamily="Rubik, sans-serif">40,5k</text>
                <text x="157" y="194" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="600" fontFamily="Rubik, sans-serif">Cirebon</text>
                <text x="157" y="207" textAnchor="middle" fill="#3F4142" fontSize="9" fontWeight="500" fontFamily="Rubik, sans-serif">Grosir</text>

                {/* Bar 3: Bandung (Grosir 41.2k) */}
                <rect x="212" y="83" width="42" height="93" rx="8" fill="url(#barDarkGrad)"></rect>
                <text x="233" y="75" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="700" fontFamily="Rubik, sans-serif">41,2k</text>
                <text x="233" y="194" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="600" fontFamily="Rubik, sans-serif">Bandung</text>
                <text x="233" y="207" textAnchor="middle" fill="#3F4142" fontSize="9" fontWeight="500" fontFamily="Rubik, sans-serif">Grosir</text>

                {/* Bar 4: Jakarta (Grosir 43.8k) */}
                <rect x="288" y="75" width="42" height="101" rx="8" fill="url(#barDarkGrad)"></rect>
                <text x="309" y="67" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="700" fontFamily="Rubik, sans-serif">43,8k</text>
                <text x="309" y="194" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="600" fontFamily="Rubik, sans-serif">Jakarta</text>
                <text x="309" y="207" textAnchor="middle" fill="#3F4142" fontSize="9" fontWeight="500" fontFamily="Rubik, sans-serif">Grosir</text>

                {/* Bar 5: Bogor (Eceran 52.4k) */}
                <rect x="364" y="48" width="42" height="128" rx="8" fill="#858585"></rect>
                <text x="385" y="40" textAnchor="middle" fill="#3F4142" fontSize="11" fontWeight="700" fontFamily="Rubik, sans-serif">52,4k</text>
                <text x="385" y="194" textAnchor="middle" fill="#121315" fontSize="11" fontWeight="600" fontFamily="Rubik, sans-serif">Bogor</text>
                <text x="385" y="207" textAnchor="middle" fill="#3F4142" fontSize="9" fontWeight="500" fontFamily="Rubik, sans-serif">Eceran</text>
              </svg>
            </div>

            <div className="pt-3 border-t border-[#EFEFEF] flex items-center justify-between gap-2 text-[11px] text-[#3F4142]">
              <span>Estimasi ongkir Garut → Jakarta: <strong className="text-[#121315]">Rp 1.250/kg</strong></span>
              <span className="text-[#3F7F20] font-semibold">PIHPS · 23 Des 2026</span>
            </div>
          </article>
        </section>

        {/* Row 4: Commodity Reference & Market Analysis History Panel */}
        <section id="tabel-analisis" className="rounded-[20px] bg-white border border-[#EFEFEF] shadow-[0_4px_24px_rgba(18,19,21,0.04)] overflow-hidden flex flex-col">
          {/* Panel Header & View Switcher */}
          <div className="px-5 pt-5 pb-4 border-b border-[#EFEFEF] flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-[#F7F8F7]/35 to-white">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7]/80 border border-[#EFEFEF]" role="tablist" aria-label="Tampilan data analisis pasar">
              <button type="button" aria-pressed={panel === "referensi"} onClick={() => setPanel("referensi")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${panel === "referensi" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Referensi Harga Komoditas (5)</button>
              <button type="button" aria-pressed={panel === "riwayat"} onClick={() => setPanel("riwayat")} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${panel === "riwayat" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Riwayat Analisis Pasar (4)</button>
            </div>
            <span className="text-xs text-[#3F4142]">Sumber resmi: <strong className="text-[#121315] font-semibold">Panel Harga Bapanas &amp; PIHPS BI</strong></span>
          </div>

          {/* View 1: Commodity Price Reference Table */}
          <div id="view-referensi" hidden={panel !== "referensi"} className="overflow-x-auto">
            <table className="w-full min-w-[780px] lg:min-w-0 text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] bg-[#F7F8F7]/45">
                  <th className="py-3.5 pl-4 pr-2.5">Komoditas</th>
                  <th className="py-3.5 px-2.5">Harga Produsen (Petani)</th>
                  <th className="py-3.5 px-2.5">Grosir &amp; Eceran</th>
                  <th className="py-3.5 px-2.5">Sumber &amp; Pembaruan</th>
                  <th className="py-3.5 px-2.5">Biaya Distribusi</th>
                  <th className="py-3.5 pl-2.5 pr-4 text-right">Tren 7 Hari</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF] text-xs">
                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">CR</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Cabai Rawit Merah</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Grade A · Garut</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[13px] text-[#121315] m-0">Rp 38.500/kg</p>
                    <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">Diterima petani</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Grosir: Rp 42.000/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 52.400/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">Panel Harga Bapanas</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">23 Des 2026 · 08:00</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Rp 650–1.250/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Bandung / Jakarta</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold tabular-nums">+4,2% Naik</span>
                  </td>
                </tr>

                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">BM</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Bawang Merah</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Grade A · Cisurupan</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[13px] text-[#121315] m-0">Rp 31.200/kg</p>
                    <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">Diterima petani</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Grosir: Rp 34.500/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 41.800/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">PIHPS Bank Indonesia</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">23 Des 2026 · 07:45</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Rp 550–1.100/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Bandung / Jakarta</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold tabular-nums">+1,8% Stabil</span>
                  </td>
                </tr>

                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">TS</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Tomat Sayur</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Grade B · Samarang</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[13px] text-[#121315] m-0">Rp 8.400/kg</p>
                    <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">Diterima petani</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Grosir: Rp 10.200/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 14.500/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">Dinas Pertanian Jabar</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">22 Des 2026 · 16:30</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Rp 500–950/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Krat plastik</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#C62828] px-2.5 py-1 text-[11px] font-semibold tabular-nums">-2,4% Turun</span>
                  </td>
                </tr>

                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">CK</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Cabai Keriting</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Grade A · Cikajang</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[13px] text-[#121315] m-0">Rp 34.000/kg</p>
                    <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">Diterima petani</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Grosir: Rp 37.500/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 46.200/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">Panel Harga Bapanas</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">23 Des 2026 · 08:00</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Rp 650–1.250/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Bandung / Jakarta</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold tabular-nums">+3,1% Naik</span>
                  </td>
                </tr>

                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">KD</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Kentang Dieng</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Grade A · Cisurupan</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[13px] text-[#121315] m-0">Rp 15.800/kg</p>
                    <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">Diterima petani</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Grosir: Rp 18.200/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 22.000/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">PIHPS Bank Indonesia</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">22 Des 2026 · 15:00</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-medium text-[#121315] m-0">Rp 500–900/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Karung 50 kg</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold tabular-nums">+0,6% Stabil</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* View 2: Riwayat Analisis Pasar (Hidden by default, toggled via tab) */}
          <div id="view-riwayat" hidden={panel !== "riwayat"} className="overflow-x-auto">
            <table className="w-full min-w-[760px] lg:min-w-0 text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] bg-[#F7F8F7]/45">
                  <th className="py-3.5 pl-4 pr-2.5">Tanggal &amp; ID</th>
                  <th className="py-3.5 px-2.5">Komoditas &amp; Wilayah</th>
                  <th className="py-3.5 px-2.5">Acuan Harga Produsen</th>
                  <th className="py-3.5 px-2.5">Cuaca &amp; Logistik</th>
                  <th className="py-3.5 pl-2.5 pr-4 text-right">Rekomendasi Strategi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF] text-xs">
                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5 whitespace-nowrap">
                    <p className="font-semibold text-[#121315] m-0">23 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">#AN-2612-09</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-semibold text-[#121315] m-0">Cabai Rawit Merah</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Garut → Bandung &amp; Jakarta</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[#121315] m-0">Rp 38.500/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 52.400/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">24°C Cerah · Ongkir Rp 650/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Bapanas &amp; PIHPS</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right">
                    <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">Lepas Stok Bertahap</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5 whitespace-nowrap">
                    <p className="font-semibold text-[#121315] m-0">20 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">#AN-2612-08</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-semibold text-[#121315] m-0">Bawang Merah</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Cisurupan → Caringin</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[#121315] m-0">Rp 31.000/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 41.200/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">23°C Mendung · Ongkir Rp 550/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">PIHPS BI</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold">Kontrak Grosir</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5 whitespace-nowrap">
                    <p className="font-semibold text-[#121315] m-0">16 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">#AN-2612-07</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-semibold text-[#121315] m-0">Tomat Sayur</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Samarang → Bogor</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[#121315] m-0">Rp 8.600/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 14.800/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">Hujan Sore · Ongkir Rp 750/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Dinas Pertanian Jabar</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">Prioritas Pasar Terdekat</span>
                  </td>
                </tr>
                <tr className="hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5 whitespace-nowrap">
                    <p className="font-semibold text-[#121315] m-0">12 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">#AN-2612-06</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-semibold text-[#121315] m-0">Cabai Keriting</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Cikajang → Kramat Jati</p>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <p className="font-bold text-[#121315] m-0">Rp 32.900/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Eceran: Rp 44.900/kg</p>
                  </td>
                  <td className="py-4 px-2.5">
                    <p className="font-medium text-[#121315] m-0">25°C Cerah · Ongkir Rp 1.250/kg</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Panel Harga Bapanas</p>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right">
                    <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">Tahan 3 Hari (Tunggu Naik)</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Footer Summary */}
          <div className="px-5 py-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/30 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3F4142]">
            <span>Menampilkan <strong className="text-[#121315] font-semibold">5 komoditas utama</strong> &amp; <strong className="text-[#121315] font-semibold">4 riwayat analisis</strong></span>
            <span>Catatan: Harga eceran hanya referensi konsumen akhir, bukan harga jual petani.</span>
          </div>
        </section>

      {buka && (
<div id="analysis-modal" className="fixed inset-0 z-50 bg-[#121315]/50 flex items-center justify-center p-4">
    <div className="w-full max-w-lg rounded-[20px] bg-white border border-[#EFEFEF] p-6 shadow-[0_24px_48px_rgba(18,19,21,0.18)] flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFEFEF]">
        <div>
          <h3 className=" font-bold text-[16px] leading-[23px] text-[#121315] m-0">Simpan Snapshot Analisis Pasar</h3>
          <p className="text-xs text-[#3F4142] m-0 mt-0.5">Catat kondisi harga produsen &amp; wilayah ke riwayat analisis.</p>
        </div>
        <button type="button" id="close-analysis-modal" onClick={() => setBuka(false)} aria-label="Tutup modal" className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] inline-flex items-center justify-center text-[#121315]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setBuka(false); }} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Komoditas</label>
          <select className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
            <option>Cabai Rawit Merah</option>
            <option>Bawang Merah</option>
            <option>Tomat Sayur</option>
            <option>Cabai Keriting</option>
            <option>Kentang Dieng</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Wilayah Tujuan</label>
          <select className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
            <option>Kota Bandung (Caringin)</option>
            <option>DKI Jakarta (Kramat Jati)</option>
            <option>Kab. Cirebon</option>
            <option>Kota Bogor</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold text-[#121315] mb-1">Catatan Strategi Penjualan</label>
          <input type="text" required placeholder="Contoh: Lepas 250 kg ke Koperasi Tani karena tren produsen naik +4,2%" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs" />
        </div>
        <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" id="cancel-analysis-modal" onClick={() => setBuka(false)} className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#121315]">Batal</button>
          <button type="submit" className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 text-xs font-semibold">Simpan ke Riwayat</button>
        </div>
      </form>
    </div>
  </div>
      )}
    </main>
  );
}
