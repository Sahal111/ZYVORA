"use client";

import { useState } from "react";

// Dikonversi dari template Stitch. Tampilan saja: tidak ada data yang disimpan.
export function DataPanen() {
  const [status, setStatus] = useState("all");
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(false);
  const tampil = (s: string, teks: string) =>
    (status === "all" || s === status) && teks.includes(cari.trim().toLowerCase());

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
<header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="[font-family:inherit]  text-[26px] leading-[34px] font-bold text-[#121315] m-0">Data Panen</h1>
              <p className="text-[14px] leading-5 text-[#3F4142] m-0">Kelola estimasi lahan, stok aktual siap jual, alokasi pembeli, dan jadwal panen.</p>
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
              <span className="font-medium">23 Des 2026</span>
            </div>
            <button type="button" id="open-add-harvest" onClick={() => setBuka(true)} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white text-[14px] leading-5 font-semibold pl-5 pr-1.5 py-1.5 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors">
              <span>Catat Panen</span>
              <span className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </span>
            </button>
          </div>
        </header>

        {/* Row 1: 4 Summary KPI Cards (Strict Separation: Aktual Siap Jual vs Estimasi Belum Dipetik) */}
        <section aria-label="Ringkasan Stok &amp; Estimasi Panen" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Volume Tersedia (Aktual Siap Dijual) */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(87,165,48,0.09),transparent_72%)]" aria-hidden="true"></div>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Stok Siap Dijual</span>
              <span className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">850 kg</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">Aktual dipetik</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">620 kg bebas alokasi</span>
              </div>
            </div>
          </article>

          {/* KPI 2: Volume Dialokasikan */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(18,19,21,0.04),transparent_72%)]" aria-hidden="true"></div>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Volume Dialokasikan</span>
              <span className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] transition-colors" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">230 kg</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">2 pembeli aktif</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">Dari stok siap jual</span>
              </div>
            </div>
          </article>

          {/* KPI 3: Estimasi Belum Dipetik (Dipisah dari Stok Jual) */}
          <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(55,70,49,0.06),transparent_72%)]" aria-hidden="true"></div>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">Estimasi Lahan</span>
              <span className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] transition-colors" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">600 kg</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">Belum dipetik</span>
                <span className="text-xs text-[#3F4142] whitespace-nowrap">Bukan stok siap jual</span>
              </div>
            </div>
          </article>

          {/* KPI 4: Total Volume Terdaftar (Sidebar-Matched Dark Highlight) */}
          <article className="relative rounded-[20px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] border border-[#121315] text-white p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_10px_28px_rgba(18,19,21,0.20)]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_90%_10%,rgba(87,165,48,0.26),transparent_70%)]" aria-hidden="true"></div>
            <div className="pointer-events-none absolute -bottom-10 -right-10 w-32 h-32 rounded-full border border-white/10" aria-hidden="true"></div>
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Total Terdaftar</span>
              <span className="w-8 h-8 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.35)]" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path></svg>
              </span>
            </div>
            <div className="relative z-10 flex flex-col gap-1">
              <p className=" font-bold text-lg xl:text-[22px] text-white tabular-nums whitespace-nowrap m-0">1.450 kg</p>
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="inline-flex items-center rounded-full bg-white/15 border border-white/20 text-white px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">5 komoditas</span>
                <span className="text-xs text-white/75 whitespace-nowrap">Aktual + Estimasi</span>
              </div>
            </div>
          </article>
        </section>

        {/* Safeguard Banner: Pemisahan Estimasi vs Stok Siap Jual */}
        <div className="rounded-2xl bg-[#F7F8F7]/80 border border-[#EFEFEF] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            </span>
            <p className="text-xs sm:text-[13px] sm:leading-[21px] text-[#121315] m-0">
              <strong className="font-semibold">Pemisahan Stok Aktif:</strong> Hanya panen berstatus <span className="font-semibold text-[#3F7F20]">Siap Dijual</span> (sudah dipetik &amp; disortir) yang dihitung sebagai stok tersedia. Lot <span className="font-semibold">Perencanaan</span> dan <span className="font-semibold">Menunggu Panen</span> tidak ditawarkan ke pembeli.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-white border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] whitespace-nowrap">DATA DEMO</span>
        </div>

        {/* Main Data Panen Table Panel */}
        <section id="daftar-panen" className="rounded-[20px] bg-white border border-[#EFEFEF] shadow-[0_4px_24px_rgba(18,19,21,0.04)] overflow-hidden flex flex-col">
          {/* Panel Header & Segmented Filter Toolbar */}
          <div className="px-5 pt-5 pb-4 border-b border-[#EFEFEF] flex flex-col gap-4 bg-gradient-to-b from-[#F7F8F7]/35 to-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">Daftar Lot Panen</h2>
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] tabular-nums">6 Lot</span>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-[#3F4142]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#57A530]" aria-hidden="true"></span>
                  <span>Stok Aktual Siap Jual</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#121315]/40" aria-hidden="true"></span>
                  <span>Estimasi (Belum Dipetik)</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7]/80 border border-[#EFEFEF]" role="tablist" aria-label="Filter status panen">
                <button type="button" role="tab" aria-selected={status === "all"} onClick={() => setStatus("all")} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "all" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Semua (6)</button>
                <button type="button" role="tab" aria-selected={status === "siap"} onClick={() => setStatus("siap")} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "siap" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Siap Dijual (2)</button>
                <button type="button" role="tab" aria-selected={status === "menunggu"} onClick={() => setStatus("menunggu")} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "menunggu" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Menunggu Panen (2)</button>
                <button type="button" role="tab" aria-selected={status === "perencanaan"} onClick={() => setStatus("perencanaan")} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "perencanaan" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Perencanaan (1)</button>
                <button type="button" role="tab" aria-selected={status === "selesai"} onClick={() => setStatus("selesai")} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "selesai" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}>Selesai (1)</button>
              </div>

              <div className="relative w-full sm:w-64">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3F4142]" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input id="harvest-search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari lot panen" type="search" placeholder="Cari komoditas atau lokasi..." className="w-full rounded-full bg-white border border-[#EFEFEF] pl-9 pr-4 py-2 text-xs text-[#121315] placeholder:text-[#3F4142] focus:border-[#57A530] focus:ring-[#57A530]/20" />
              </div>
            </div>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] lg:min-w-0 text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] bg-[#F7F8F7]/40 text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                  <th className="py-3.5 pl-4 pr-2.5 font-semibold">Komoditas</th>
                  <th className="py-3.5 px-2.5 font-semibold">Lokasi</th>
                  <th className="py-3.5 px-2.5 font-semibold">Jadwal Panen</th>
                  <th className="py-3.5 px-2.5 font-semibold">Mutu</th>
                  <th className="py-3.5 px-2.5 font-semibold">Stok &amp; Alokasi</th>
                  <th className="py-3.5 pl-2.5 pr-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody id="harvest-table-body" className="divide-y divide-[#EFEFEF]/70 text-xs">
                {/* Row 1: Siap Dijual (Aktual) */}
                <tr hidden={!tampil("siap", "cabai rawit merah blok a cikajang grade a")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">CR</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Cabai Rawit Merah</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#PN-2612-A</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Blok A · Cikajang</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Gudang Sortir 1</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Aktual: 21 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Est: 20 Des 2026</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#121315]">Grade A</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-bold text-[13px] text-[#3F7F20]">430 kg <span className="font-medium text-[11px] text-[#3F4142]">siap jual</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">610 kg total</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden flex" aria-hidden="true">
                        <div className="h-full bg-[#57A530]" style={{ width: "70%" }}></div>
                        <div className="h-full bg-[#121315]/80" style={{ width: "30%" }}></div>
                      </div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Dialokasikan: <strong className="font-semibold text-[#121315]">180 kg</strong> · Koperasi Tani</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true"></span>
                      <span>Siap Dijual</span>
                    </span>
                  </td>
                </tr>

                {/* Row 2: Siap Dijual (Aktual) */}
                <tr hidden={!tampil("siap", "bawang merah blok b cisurupan grade a")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">BM</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Bawang Merah</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#PN-2612-B</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Blok B · Cisurupan</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Gudang Kering</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Aktual: 22 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Est: 22 Des 2026</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#121315]">Grade A/B</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-bold text-[13px] text-[#3F7F20]">190 kg <span className="font-medium text-[11px] text-[#3F4142]">siap jual</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">240 kg total</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden flex" aria-hidden="true">
                        <div className="h-full bg-[#57A530]" style={{ width: "79%" }}></div>
                        <div className="h-full bg-[#121315]/80" style={{ width: "21%" }}></div>
                      </div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Dialokasikan: <strong className="font-semibold text-[#121315]">50 kg</strong> · Grosir Caringin</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true"></span>
                      <span>Siap Dijual</span>
                    </span>
                  </td>
                </tr>

                {/* Row 3: Menunggu Panen (Estimasi, 0 kg Siap Jual) */}
                <tr hidden={!tampil("menunggu", "tomat sayur blok c cikajang grade b")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">TS</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Tomat Sayur</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#EST-2612-C</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Blok C · Cikajang</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Lahan Terbuka</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Est: 26 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Aktual: Belum dipetik</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">Est. Grade A</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-semibold text-[13px] text-[#3F4142]">0 kg <span className="font-normal text-[11px]">siap jual</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">260 kg est.</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden" aria-hidden="true"></div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Estimasi lahan · Belum dipetik</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#121315]" aria-hidden="true"></span>
                      <span>Menunggu Panen</span>
                    </span>
                  </td>
                </tr>

                {/* Row 4: Menunggu Panen (Estimasi, 0 kg Siap Jual) */}
                <tr hidden={!tampil("menunggu", "cabai keriting lahan timur bayongbong")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">CK</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Cabai Keriting</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#EST-2612-D</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Lahan Timur · Bayongbong</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Lahan Terbuka</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Est: 28 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Aktual: Belum dipetik</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">Est. Grade B</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-semibold text-[13px] text-[#3F4142]">0 kg <span className="font-normal text-[11px]">siap jual</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">145 kg est.</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden" aria-hidden="true"></div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Estimasi lahan · Belum dipetik</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#121315]" aria-hidden="true"></span>
                      <span>Menunggu Panen</span>
                    </span>
                  </td>
                </tr>

                {/* Row 5: Perencanaan (Estimasi Awal) */}
                <tr hidden={!tampil("perencanaan", "kentang dieng blok d samarang")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">KD</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Kentang Dieng</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#PLN-2701-E</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Blok D · Samarang</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Lahan Dataran Tinggi</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Est: 08 Jan 2027</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Aktual: —</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">Est. Grade A</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-semibold text-[13px] text-[#3F4142]">0 kg <span className="font-normal text-[11px]">siap jual</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">195 kg est.</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden" aria-hidden="true"></div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Estimasi awal · Belum dipetik</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ACB3AB]" aria-hidden="true"></span>
                      <span>Perencanaan</span>
                    </span>
                  </td>
                </tr>

                {/* Row 6: Selesai (Terjual & Terkirim) */}
                <tr hidden={!tampil("selesai", "bawang merah blok b cisurupan selesai")} className="group hover:bg-[#F7F8F7]/45 transition-colors">
                  <td className="py-4 pl-4 pr-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#374631]/10 border border-[#374631]/25 text-[#252C24] inline-flex items-center justify-center shrink-0 font-bold text-xs" aria-hidden="true">BM</span>
                      <div>
                        <p className="font-semibold text-[13px] text-[#121315] m-0">Bawang Merah</p>
                        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 tabular-nums">#PN-2612-S1</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-2.5 text-[#121315]">
                    <p className="font-medium m-0">Blok B · Cisurupan</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Terkirim</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <p className="font-medium text-[#121315] m-0">Aktual: 15 Des 2026</p>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">Est: 15 Des 2026</p>
                  </td>
                  <td className="py-4 px-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#121315]">Grade A</span>
                  </td>
                  <td className="py-4 px-2.5 tabular-nums">
                    <div className="flex flex-col gap-1.5 max-w-[240px]">
                      <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
                        <span className="font-semibold text-[13px] text-[#3F4142]">0 kg <span className="font-normal text-[11px]">tersisa</span></span>
                        <span className="text-[11px] font-semibold text-[#121315]">110 kg total</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#121315]/75 overflow-hidden" aria-hidden="true"></div>
                      <p className="text-[11px] text-[#3F4142] m-0 whitespace-nowrap">Dialokasikan: <strong className="font-semibold text-[#121315]">110 kg</strong> · Pasar Induk</p>
                    </div>
                  </td>
                  <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#374631]/10 border border-[#374631]/25 text-[#252C24] px-2.5 py-1 text-[11px] font-semibold">
                      <span>Selesai</span>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Clean Table Footer Summary */}
          <div className="px-5 py-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/30 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3F4142]">
            <span>Menampilkan <strong className="text-[#121315] font-semibold">6 lot</strong> hasil panen &amp; rencana lahan</span>
            <span className="tabular-nums"><strong className="text-[#3F7F20] font-semibold">850 kg</strong> siap jual · <strong className="text-[#121315] font-semibold">230 kg</strong> dialokasikan · <strong className="text-[#121315] font-semibold">600 kg</strong> estimasi lahan</span>
          </div>
        </section>

      {buka && (
<div id="add-harvest-modal" className="fixed inset-0 z-50 bg-[#121315]/50 backdrop-blur-xs flex items-center justify-center p-4">
    <div className="w-full max-w-lg rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_20px_50px_rgba(18,19,21,0.22)] flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFEFEF]">
        <div>
          <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">Catat Data Panen</h2>
          <p className="text-xs text-[#3F4142] m-0 mt-0.5">Pisahkan estimasi lahan dengan hasil panen aktual siap jual.</p>
        </div>
        <button type="button" id="close-add-harvest" onClick={() => setBuka(false)} aria-label="Tutup" className="w-8 h-8 rounded-full bg-[#F7F8F7] text-[#121315] inline-flex items-center justify-center hover:bg-[#EFEFEF] transition-colors">×</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setBuka(false); }} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Komoditas</label>
          <input type="text" required placeholder="Contoh: Beras, Jagung, Tomat" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Lokasi Lahan / Titik Panen</label>
          <input type="text" required placeholder="Contoh: Blok A · Cikajang" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Status Panen</label>
          <select className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
            <option value="perencanaan">Perencanaan (Estimasi)</option>
            <option value="menunggu">Menunggu Panen (Estimasi)</option>
            <option value="siap">Siap Dijual (Aktual Dipetik)</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Kualitas / Mutu</label>
          <select className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
            <option>Grade A</option>
            <option>Grade A/B</option>
            <option>Grade B</option>
            <option>Estimasi Mutu</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Total Volume (kg)</label>
          <input type="number" min="1" required placeholder="250" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block font-semibold text-[#121315] mb-1">Jadwal / Tanggal Panen</label>
          <input type="date" defaultValue="2026-12-28" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs" />
        </div>
        <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" id="cancel-add-harvest" onClick={() => setBuka(false)} className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#121315]">Batal</button>
          <button type="submit" className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 text-xs font-semibold">Simpan Data Panen</button>
        </div>
      </form>
    </div>
  </div>
      )}
    </main>
  );
}
