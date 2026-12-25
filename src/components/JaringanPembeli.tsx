"use client";

import { useState } from "react";
import { simpanProspek } from "@/app/dasbor/jaringan-pembeli/actions";
import { ProspekTersimpan, type ItemProspek } from "./ProspekTersimpan";

// Dikonversi dari template Stitch. Tampilan saja: tidak ada data yang disimpan.
export function JaringanPembeli({ prospek }: { prospek: ItemProspek[] }) {
  const [status, setStatus] = useState("all");
  const [cari, setCari] = useState("");
  const [buka, setBuka] = useState(false);
  const tampil = (s: string, teks: string) =>
    (status === "all" || s === status) &&
    teks.includes(cari.trim().toLowerCase());

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="[font-family:inherit]  text-[26px] leading-[34px] font-bold text-[#121315] m-0">
              Jaringan Pembeli
            </h1>
            <p className="text-[14px] leading-5 text-[#3F4142] m-0">
              Kelola prospek temuan internet, verifikasi bukti usaha, dan
              pembeli aktif terkonfirmasi.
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
            <span className="font-medium">23 Des 2026</span>
          </div>
          <button
            type="button"
            id="open-add-buyer"
            onClick={() => setBuka(true)}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white text-[14px] leading-5 font-semibold pl-5 pr-1.5 py-1.5 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors"
          >
            <span>Tambah Prospek</span>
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

      {/* Row 1: 4 Summary KPI Cards */}
      <section
        aria-label="Ringkasan Jaringan Pembeli"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1: Pembeli Aktif */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(87,165,48,0.09),transparent_72%)]"
            aria-hidden="true"
          ></div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Pembeli Aktif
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
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">
              3 Mitra
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                Terkonfirmasi
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                Masih berlaku
              </span>
            </div>
          </div>
        </article>

        {/* KPI 2: Terverifikasi */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(18,19,21,0.04),transparent_72%)]"
            aria-hidden="true"
          ></div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Terverifikasi
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] transition-colors"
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
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">
              2 Mitra
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                Bukti valid
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                Siap diundang
              </span>
            </div>
          </div>
        </article>

        {/* KPI 3: Perlu Ditinjau */}
        <article className="group relative rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)] hover:border-[#57A530]/50 transition-all">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(150px_circle_at_92%_8%,rgba(18,19,21,0.04),transparent_72%)]"
            aria-hidden="true"
          ></div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3F4142]">
              Perlu Ditinjau
            </span>
            <span
              className="w-8 h-8 rounded-full bg-[#121315] text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] transition-colors"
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
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p className=" font-bold text-lg xl:text-[22px] text-[#121315] tabular-nums whitespace-nowrap m-0">
              2 Prospek
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap">
                Temuan web
              </span>
              <span className="text-xs text-[#3F4142] whitespace-nowrap">
                Belum dinilai
              </span>
            </div>
          </div>
        </article>

        {/* KPI 4: Total Jaringan (Dark Forest Card) */}
        <article className="group relative rounded-[20px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] p-4 flex flex-col justify-between gap-3 overflow-hidden shadow-[0_10px_24px_rgba(18,19,21,0.16)]">
          <div
            className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full border border-white/10"
            aria-hidden="true"
          ></div>
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
              Semua Prospek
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
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </span>
          </div>
          <div className="relative z-10 flex flex-col gap-1">
            <p className=" font-bold text-lg xl:text-[22px] text-white tabular-nums whitespace-nowrap m-0">
              9 Entitas
            </p>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="inline-flex items-center rounded-full bg-white/12 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-white whitespace-nowrap">
                2 Tidak Aktif
              </span>
              <span className="text-xs text-white/75 whitespace-nowrap">
                Web &amp; Registrasi
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* Row 2: Refined Editorial Pathway & Safeguard Ribbon (Non-card layout) */}
      <section
        aria-label="Jalur Koneksi &amp; Aturan Verifikasi"
        className="rounded-2xl bg-gradient-to-r from-[#F7F8F7]/80 via-[#F7F8F7]/55 to-[#57A530]/[0.05] px-4 sm:px-5 py-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-center">
          {/* Left Zone: Two Connected Pathways */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Pathway 01: Direct Outreach */}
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
                  <path d="M22 2 11 13"></path>
                  <path d="m22 2-7 20-4-9-9-4 20-7z"></path>
                </svg>
              </span>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F4142] tabular-nums">
                    01
                  </span>
                  <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">
                    Direct Outreach
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#121315]">
                    Setelah Setuju Penawaran
                  </span>
                </div>
                <p className="text-xs text-[#3F4142] leading-relaxed m-0">
                  Hubungi calon pembeli langsung setelah penawaran jual
                  disetujui petani.
                </p>
              </div>
            </div>

            {/* Pathway 02: Buyer Invitation */}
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="8.5" cy="7" r="4"></circle>
                  <line x1="20" y1="8" x2="20" y2="14"></line>
                  <line x1="23" y1="11" x2="17" y2="11"></line>
                </svg>
              </span>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#3F7F20] tabular-nums">
                    02
                  </span>
                  <h2 className="[font-family:inherit]  font-bold text-[13px] text-[#121315] m-0">
                    Buyer Invitation
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-white/90 border border-[#57A530]/25 text-[#3F7F20] px-2 py-0.5 text-[10px] font-semibold">
                    Konfirmasi Kebutuhan
                  </span>
                </div>
                <p className="text-xs text-[#3F4142] leading-relaxed m-0">
                  Undang pembeli bergabung ke platform untuk konfirmasi
                  kebutuhan beli.
                </p>
              </div>
            </div>
          </div>

          {/* Right Zone: Left-Accented Safeguard Callout */}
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
                  Aturan Prospek
                </h2>
              </div>
              <span className="inline-flex items-center rounded-full bg-white/90 border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142]">
                DATA DEMO
              </span>
            </div>
            <p className="text-xs text-[#3F4142] leading-relaxed m-0">
              Prospek temuan internet{" "}
              <strong className="text-[#121315] font-semibold">
                tidak otomatis menjadi pembeli aktif
              </strong>{" "}
              sebelum terverifikasi dan mengonfirmasi kebutuhan.
            </p>
          </div>
        </div>
      </section>

      <ProspekTersimpan data={prospek} />

      {/* Row 3: Modern Buyer Network Table Panel */}
      <section
        id="daftar-pembeli"
        className="rounded-[20px] bg-white border border-[#EFEFEF] shadow-[0_4px_24px_rgba(18,19,21,0.04)] overflow-hidden flex flex-col"
      >
        {/* Panel Header & Segmented Filter Toolbar */}
        <div className="px-5 pt-5 pb-4 border-b border-[#EFEFEF] flex flex-col gap-4 bg-gradient-to-b from-[#F7F8F7]/35 to-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                Daftar Prospek &amp; Pembeli
              </h2>
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142] tabular-nums">
                9 Entitas
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#3F4142]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full bg-[#57A530]"
                  aria-hidden="true"
                ></span>
                <span>Aktif Terkonfirmasi</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full bg-[#121315]/40"
                  aria-hidden="true"
                ></span>
                <span>Prospek / Belum Aktif</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-[#F7F8F7]/80 border border-[#EFEFEF]"
              role="tablist"
              aria-label="Filter kategori pembeli"
            >
              <button
                type="button"
                role="tab"
                aria-selected={status === "all"}
                onClick={() => setStatus("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "all" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
              >
                Semua Prospek (9)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={status === "ditinjau"}
                onClick={() => setStatus("ditinjau")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "ditinjau" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
              >
                Perlu Ditinjau (2)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={status === "terverifikasi"}
                onClick={() => setStatus("terverifikasi")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "terverifikasi" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
              >
                Terverifikasi (2)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={status === "aktif"}
                onClick={() => setStatus("aktif")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "aktif" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
              >
                Aktif (3)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={status === "nonaktif"}
                onClick={() => setStatus("nonaktif")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${status === "nonaktif" ? "bg-[#121315] text-white shadow-xs" : "text-[#3F4142] hover:text-[#121315]"}`}
              >
                Tidak Aktif (2)
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3F4142]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                id="buyer-search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                aria-label="Cari pembeli"
                type="search"
                placeholder="Cari usaha, lokasi, komoditas..."
                className="w-full rounded-full bg-white border border-[#EFEFEF] pl-9 pr-4 py-2 text-xs text-[#121315] placeholder:text-[#3F4142] focus:border-[#57A530] focus:ring-[#57A530]/20"
              />
            </div>
          </div>
        </div>

        {/* Responsive Table (5 Clean Columns covering all 10 Buyer Fields) */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] lg:min-w-0 text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFEFEF] bg-[#F7F8F7]/40 text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                <th className="py-3.5 pl-4 pr-2.5 font-semibold">
                  Usaha &amp; Lokasi
                </th>
                <th className="py-3.5 px-2.5 font-semibold">
                  Kebutuhan &amp; Harga
                </th>
                <th className="py-3.5 px-2.5 font-semibold">
                  Jadwal Kebutuhan
                </th>
                <th className="py-3.5 px-2.5 font-semibold">
                  Sumber &amp; Bukti
                </th>
                <th className="py-3.5 pl-2.5 pr-4 font-semibold text-right">
                  Status &amp; Jalur
                </th>
              </tr>
            </thead>
            <tbody
              id="buyer-table-body"
              className="divide-y divide-[#EFEFEF]/70 text-xs"
            >
              {/* Row 1: Aktif (Registrasi Platform, Terkonfirmasi) */}
              <tr
                hidden={
                  !tampil(
                    "aktif",
                    "koperasi tani sejahtera koperasi bandung cabai rawit merah",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      KT
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        Koperasi Tani Sejahtera
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Koperasi · Bandung, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Cabai Rawit Merah · 250 kg
                  </p>
                  <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">
                    Rentang: Rp 38.000–41.000/kg
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">25 Des 2026</p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rutin mingguan
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Registrasi Platform
                  </p>
                  <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">
                    NIB &amp; Akun Terverifikasi
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#57A530]"
                        aria-hidden="true"
                      ></span>
                      <span>Aktif</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Direct Outreach
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 2: Aktif (Grosir Caringin) */}
              <tr
                hidden={
                  !tampil(
                    "aktif",
                    "pd grosir caringin jaya grosir bandung bawang merah",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      GC
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        PD Grosir Caringin Jaya
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Grosir · Bandung, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Bawang Merah · 300 kg
                  </p>
                  <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">
                    Rentang: Rp 31.000–34.000/kg
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">26 Des 2026</p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Pengiriman bertahap
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Registrasi Platform
                  </p>
                  <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">
                    SIUP &amp; Lapak Pasar Valid
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#57A530]"
                        aria-hidden="true"
                      ></span>
                      <span>Aktif</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Direct Outreach
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 3: Aktif (Pasar Induk Kramat Jati) */}
              <tr
                hidden={
                  !tampil(
                    "aktif",
                    "cv mitra pasar induk kramat jati jakarta tomat sayur cabai",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      PI
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        CV Mitra Pasar Induk
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Pasar Induk · Jakarta Timur
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Tomat &amp; Cabai Rawit · 450 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Mengikuti pasar
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">27 Des 2026</p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Kontrak 2 minggu
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Undangan Terkonfirmasi
                  </p>
                  <p className="text-[11px] text-[#3F7F20] font-medium m-0 mt-0.5">
                    NPWP &amp; Rekening Valid
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#57A530]"
                        aria-hidden="true"
                      ></span>
                      <span>Aktif</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Direct Outreach
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 4: Terverifikasi (Temuan Internet yang sudah diperiksa bukti, belum konfirmasi kebutuhan aktif) */}
              <tr
                hidden={
                  !tampil(
                    "terverifikasi",
                    "pt segar nusantara distributor bekasi kentang dieng cabai keriting",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      SN
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        PT Segar Nusantara
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Distributor · Bekasi, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Kentang &amp; Cabai · 200 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Rp 18.000–21.000/kg
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">
                    Est: Awal Jan 2027
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Menunggu konfirmasi
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Direktori Kementan
                  </p>
                  <p className="text-[11px] text-[#121315] font-medium m-0 mt-0.5">
                    Akta &amp; Gudang Terverifikasi
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#121315]"
                        aria-hidden="true"
                      ></span>
                      <span>Terverifikasi</span>
                    </span>
                    <span className="text-[10px] text-[#3F7F20] font-medium">
                      Buyer Invitation
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 5: Terverifikasi */}
              <tr
                hidden={
                  !tampil(
                    "terverifikasi",
                    "dapur pangan hotelia horeka bogor tomat sayur bawang merah",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      DP
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        Dapur Pangan Hotelia
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Horeka · Bogor, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Tomat &amp; Bawang · 120 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Belum diberikan
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">
                    Est: 30 Des 2026
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Undangan terkirim
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Portal Pengadaan B2B
                  </p>
                  <p className="text-[11px] text-[#121315] font-medium m-0 mt-0.5">
                    Kontak PIC &amp; NIB Valid
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#121315]"
                        aria-hidden="true"
                      ></span>
                      <span>Terverifikasi</span>
                    </span>
                    <span className="text-[10px] text-[#3F7F20] font-medium">
                      Buyer Invitation
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 6: Perlu Ditinjau (Temuan Internet, belum selesai dinilai) */}
              <tr
                hidden={
                  !tampil(
                    "ditinjau",
                    "ud berkah sayur garut cabai keriting internet",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      BS
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        UD Berkah Sayur
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Pengepul · Garut, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Cabai Keriting · ~150 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Belum diberikan
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">
                    Est: Akhir Des 2026
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Belum terkonfirmasi
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Temuan Internet (Maps)
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Bukti usaha belum dicek
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#ACB3AB]"
                        aria-hidden="true"
                      ></span>
                      <span>Perlu Ditinjau</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Menunggu verifikasi
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 7: Perlu Ditinjau (Temuan Internet) */}
              <tr
                hidden={
                  !tampil(
                    "ditinjau",
                    "lapak tani maju tasikmalaya cabai rawit bawang merah",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      TM
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#121315] m-0">
                        Lapak Tani Maju
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Pedagang Besar · Tasikmalaya
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#121315] m-0">
                    Cabai Rawit · ~100 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Belum diberikan
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#121315] m-0">Tidak tentu</p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Perlu evaluasi PIC
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#121315] m-0">
                    Temuan Internet (Web)
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Menunggu dokumen izin
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#ACB3AB]"
                        aria-hidden="true"
                      ></span>
                      <span>Perlu Ditinjau</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Menunggu verifikasi
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 8: Tidak Aktif (Kebutuhan kedaluwarsa) */}
              <tr
                hidden={
                  !tampil(
                    "nonaktif",
                    "cv pangan lestari cirebon bawang merah tidak aktif",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      PL
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#3F4142] m-0">
                        CV Pangan Lestari
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Distributor · Cirebon, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#3F4142] m-0">
                    Bawang Merah · 150 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Rp 29.000/kg
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#3F4142] m-0">10 Des 2026</p>
                  <p className="text-[11px] text-[#C62828] m-0 mt-0.5">
                    Kebutuhan kedaluwarsa
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#3F4142] m-0">
                    Registrasi Platform
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    NIB Valid · Tidak diperpanjang
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">
                      <span>Tidak Aktif</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Kedaluwarsa
                    </span>
                  </div>
                </td>
              </tr>

              {/* Row 9: Tidak Aktif (Tidak relevan lagi) */}
              <tr
                hidden={
                  !tampil(
                    "nonaktif",
                    "toko sayur mandiri cimahi tomat tidak aktif",
                  )
                }
                className="group hover:bg-[#F7F8F7]/45 transition-colors"
              >
                <td className="py-4 pl-4 pr-2.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] inline-flex items-center justify-center shrink-0 font-bold text-xs"
                      aria-hidden="true"
                    >
                      SM
                    </span>
                    <div>
                      <p className="font-semibold text-[13px] text-[#3F4142] m-0">
                        Toko Sayur Mandiri
                      </p>
                      <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                        Ritel · Cimahi, Jabar
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-2.5 tabular-nums">
                  <p className="font-semibold text-[13px] text-[#3F4142] m-0">
                    Tomat Sayur · 80 kg
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Rentang: Belum diberikan
                  </p>
                </td>
                <td className="py-4 px-2.5 whitespace-nowrap">
                  <p className="font-medium text-[#3F4142] m-0">04 Des 2026</p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Stok sudah terpenuhi
                  </p>
                </td>
                <td className="py-4 px-2.5">
                  <p className="font-medium text-[#3F4142] m-0">
                    Temuan Internet (Maps)
                  </p>
                  <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
                    Tidak merespons undangan
                  </p>
                </td>
                <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
                  <div className="inline-flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] px-2.5 py-1 text-[11px] font-semibold">
                      <span>Tidak Aktif</span>
                    </span>
                    <span className="text-[10px] text-[#3F4142]">
                      Tidak relevan
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Clean Table Footer Summary */}
        <div className="px-5 py-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/30 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3F4142]">
          <span>
            Menampilkan{" "}
            <strong className="text-[#121315] font-semibold">
              9 prospek &amp; pembeli
            </strong>{" "}
            dari temuan internet &amp; registrasi platform
          </span>
          <span className="tabular-nums">
            <strong className="text-[#3F7F20] font-semibold">3 Aktif</strong> ·{" "}
            <strong className="text-[#121315] font-semibold">
              2 Terverifikasi
            </strong>{" "}
            ·{" "}
            <strong className="text-[#121315] font-semibold">
              2 Perlu Ditinjau
            </strong>{" "}
            ·{" "}
            <strong className="text-[#3F4142] font-semibold">
              2 Tidak Aktif
            </strong>
          </span>
        </div>
      </section>

      {buka && (
        <div
          id="add-buyer-modal"
          className="fixed inset-0 z-50 bg-[#121315]/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-[20px] bg-white border border-[#EFEFEF] p-5 shadow-[0_20px_50px_rgba(18,19,21,0.22)] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFEFEF]">
              <div>
                <h2 className="[font-family:inherit]  font-bold text-[16px] leading-[23px] text-[#121315] m-0">
                  Tambah Prospek Pembeli
                </h2>
                <p className="text-xs text-[#3F4142] m-0 mt-0.5">
                  Prospek baru masuk ke status Perlu Ditinjau hingga bukti
                  diverifikasi.
                </p>
              </div>
              <button
                type="button"
                id="close-add-buyer"
                onClick={() => setBuka(false)}
                aria-label="Tutup"
                className="w-8 h-8 rounded-full bg-[#F7F8F7] text-[#121315] inline-flex items-center justify-center hover:bg-[#EFEFEF] transition-colors"
              >
                ×
              </button>
            </div>

            <form
              action={async (f) => {
                const r = await simpanProspek(f);
                if (r.ok) setBuka(false);
                else alert(r.galat);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
            >
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Nama Usaha
                </label>
                <input
                name="name"
                  type="text"
                  required
                  placeholder="Contoh: Koperasi Tani Makmur"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Jenis Usaha
                </label>
                <select name="type" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
                  <option>Koperasi</option>
                  <option>Grosir</option>
                  <option>Pasar Induk</option>
                  <option>Distributor</option>
                  <option>Horeka / Restoran</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Lokasi
                </label>
                <input
                name="location"
                  type="text"
                  required
                  placeholder="Contoh: Bandung, Jawa Barat"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Komoditas Dibutuhkan
                </label>
                <input
                  name="commodity"
                  type="text"
                  required
                  placeholder="Contoh: Cabai Rawit Merah"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Volume Kebutuhan (kg)
                </label>
                <input
                  name="volume_kg"
                  type="number"
                  min="1"
                  required
                  placeholder="250"
                  className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#121315] mb-1">
                  Sumber Informasi
                </label>
                <select  name="source" className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs">
                  <option>Temuan Internet (Maps / Web)</option>
                  <option>Direktori Kementan</option>
                  <option>Portal B2B</option>
                  <option>Rekomendasi Mitra</option>
                </select>
              </div>
              <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
                <button
                  type="button"
                  id="cancel-add-buyer"
                  onClick={() => setBuka(false)}
                  className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#121315]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 text-xs font-semibold"
                >
                  Simpan sebagai Prospek
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
