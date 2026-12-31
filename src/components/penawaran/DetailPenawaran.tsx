"use client";

import { useEffect } from "react";
import { formatRp, metaPenawaran, TAHAP_NOMOR, type Offer } from "./data";
import {
  IkonDokumen,
  IkonInfo,
  IkonKotak,
  IkonPerisai,
  IkonTelepon,
  IkonTutup,
} from "./ikon";

export function DetailPenawaran({
  o,
  onTutup,
}: {
  o: Offer | undefined;
  onTutup: () => void;
}) {
  useEffect(() => {
    if (!o) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        onTutup();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [o, onTutup]);

  if (!o) return null;

  const st = metaPenawaran(o);
  const currentStep = TAHAP_NOMOR[o.status];

  const steps = [
    {
      num: 1,
      title: "Menunggu Persetujuan",
      desc:
        currentStep === 1
          ? "Tinjauan harga & volume petani"
          : o.disetujui
            ? `Disetujui ${o.disetujui}`
            : "Draf awal",
    },
    {
      num: 2,
      title: "Belum Dikirim",
      desc:
        currentStep === 2
          ? "Siap dikirim via WA atau email"
          : o.dikirim
            ? `Dikirim ${o.dikirim}`
            : "Menunggu persetujuan petani",
    },
    {
      num: 3,
      title: "Menunggu Balasan",
      desc:
        currentStep === 3
          ? o.hargaTawar !== null
            ? `Harga tawar ${formatRp(o.hargaTawar)}/kg`
            : "Menunggu respons pembeli"
          : currentStep > 3
            ? o.hargaTawar !== null
              ? `Harga akhir ${formatRp(o.harga)}/kg`
              : "Pembeli menyetujui"
            : "Menunggu dikirim ke pembeli",
    },
    {
      num: 4,
      title: "Sepakat",
      desc:
        currentStep === 4
          ? o.diterima
            ? `Diterima ${o.diterima}`
            : (o.pengiriman ?? "Siap ke Jadwal & Pengiriman")
          : "Belum disepakati",
    },
  ];

  // Hanya tanggal yang benar-benar tercatat di sistem.
  const jejak: { waktu: string; teks: string }[] = [];
  if (o.disetujui) {
    jejak.push({
      waktu: o.disetujui,
      teks: "Penawaran disetujui oleh petani.",
    });
  }
  if (o.dikirim) {
    jejak.push({
      waktu: o.dikirim,
      teks: "Pesan penawaran ditandai sudah dikirim ke pembeli.",
    });
  }
  if (o.status === "kesepakatan") {
    jejak.push({
      waktu: o.diterima ?? o.tanggalButuh,
      teks: o.pengiriman
        ? `Kesepakatan tercatat · status pengiriman: ${o.pengiriman}.`
        : "Kesepakatan tercatat; siap dilanjutkan di Jadwal & Pengiriman.",
    });
  }
  if (o.diterima) {
    jejak.push({
      waktu: o.diterima,
      teks: "Pengiriman tercatat diterima pembeli.",
    });
  }
  if (o.status === "persetujuan") {
    jejak.push({
      waktu: "Saat ini",
      teks: "Menunggu keputusan persetujuan petani sebelum pesan dapat dikirim.",
    });
  } else if (o.status === "ditolak") {
    jejak.push({
      waktu: "Saat ini",
      teks: "Penawaran berstatus ditolak atau dibatalkan.",
    });
  } else if (o.status === "disetujui" && !o.dikirim) {
    jejak.push({
      waktu: "Saat ini",
      teks: "Belum dikirim. Kirim pesan lewat WhatsApp atau email, lalu tandai sudah dikirim.",
    });
  } else if (o.status === "terkirim") {
    jejak.push({
      waktu: "Saat ini",
      teks: "Menunggu balasan pembeli. Catat hasilnya sebagai Sepakat atau Tolak.",
    });
  }

  return (
    <div
      id="offer-detail-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onTutup();
      }}
      className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-[#121315]/40 p-0 backdrop-blur-sm sm:items-center sm:p-5"
    >
      <aside
        id="offer-detail-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-offer-title"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[20px] border border-[#EFEFEF] bg-white shadow-[0_-12px_40px_rgba(18,19,21,0.18)] sm:my-auto sm:max-h-[90dvh] sm:max-w-4xl sm:rounded-[20px] sm:shadow-[0_24px_60px_rgba(18,19,21,0.16)]"
      >
        {/* Header putih editorial */}
        <div className="flex shrink-0 items-start justify-between gap-2.5 border-b border-[#EFEFEF] bg-white px-4 py-3 sm:gap-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-1.5 sm:mb-1.5 sm:gap-2">
              <span
                id="drawer-offer-id"
                className="inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#121315] sm:px-2.5 sm:text-[11px]"
              >
                {o.id}
              </span>
              <span
                id="drawer-offer-status-badge"
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold sm:gap-1.5 sm:px-2.5 sm:text-[11px] ${st.cls}`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`}
                  aria-hidden="true"
                />
                <span>{st.label}</span>
              </span>
            </div>
            <h2
              id="drawer-offer-title"
              className="m-0 font-rubik text-base font-bold leading-snug text-[#121315] sm:truncate sm:text-xl"
            >
              {`${o.komoditas} — ${o.pembeli}`}
            </h2>
            <p className="m-0 mt-0.5 text-[11px] text-[#3F4142] sm:mt-1 sm:truncate sm:text-xs">
              {`${o.lokasiPembeli} · Dibutuhkan ${o.tanggalButuh}`}
            </p>
          </div>
          <button
            type="button"
            id="drawer-close-btn"
            onClick={onTutup}
            aria-label="Tutup detail penawaran"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white sm:h-9 sm:w-9"
          >
            <IkonTutup />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 divide-y divide-[#EFEFEF] overflow-y-auto bg-white px-4 py-3 sm:px-5 sm:py-4">
          {/* Section 1: Alur & Status Penawaran */}
          <section className="pb-3.5 sm:pb-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 sm:mb-3">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white sm:h-7 sm:w-7"
                  aria-hidden="true"
                >
                  <IkonPerisai />
                </span>
                <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#121315] sm:text-xs">
                  Alur &amp; Status Penawaran
                </h3>
              </div>
              <span
                id="d-stage-pill"
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums sm:px-2.5 sm:text-[11px] ${
                  currentStep > 0
                    ? "bg-[#121315] text-white"
                    : "border border-[#C62828]/25 bg-[#C62828]/10 text-[#C62828]"
                }`}
              >
                {currentStep > 0 ? `Tahap ${currentStep} dari 4` : st.label}
              </span>
            </div>

            <div className="rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/65 p-2">
              <div
                id="d-stages"
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4"
              >
                {steps.map((s) => {
                  const isDone = currentStep > s.num;
                  const isCurrent = currentStep === s.num;
                  const isStopped = currentStep === 0 && s.num === 1;
                  const isFuture = !isDone && !isCurrent && !isStopped;

                  const badge = isCurrent ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#57A530]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3F7F20] ring-1 ring-inset ring-[#57A530]/25 sm:px-2.5">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#57A530]"
                        aria-hidden="true"
                      />
                      {s.num === 4 ? "Final" : "Aktif"}
                    </span>
                  ) : isDone ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#121315] sm:px-2.5">
                      Selesai
                    </span>
                  ) : isStopped ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#C62828]/25 bg-[#C62828]/10 px-2 py-0.5 text-[10px] font-semibold text-[#C62828] sm:px-2.5">
                      {st.label}
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-[#CFD5CE] bg-white/70 px-2 py-0.5 text-[10px] font-medium text-[#858585] sm:px-2.5">
                      Belum
                    </span>
                  );

                  const circleCls = isCurrent
                    ? "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3F7F20] text-[10.5px] font-bold text-white ring-4 ring-[#57A530]/15 sm:h-7 sm:w-7 sm:text-[11px]"
                    : isDone
                      ? "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-[10.5px] font-bold text-white sm:h-7 sm:w-7 sm:text-[11px]"
                      : isStopped
                        ? "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C62828]/10 text-[10.5px] font-bold text-[#C62828] ring-1 ring-inset ring-[#C62828]/25 sm:h-7 sm:w-7 sm:text-[11px]"
                        : "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[10.5px] font-semibold text-[#858585] sm:h-7 sm:w-7 sm:text-[11px]";

                  return (
                    <div
                      key={s.num}
                      className={
                        isCurrent
                          ? "flex flex-row items-center gap-2.5 rounded-xl border border-[#57A530]/35 bg-white p-2.5 shadow-[0_2px_10px_rgba(18,19,21,0.05)] sm:flex-col sm:items-stretch sm:p-3"
                          : "flex flex-row items-center gap-2.5 rounded-xl px-2.5 py-2 sm:flex-col sm:items-stretch sm:p-3"
                      }
                    >
                      {/* Mobile circle (< sm) */}
                      <span className={`${circleCls} sm:hidden`}>{s.num}</span>

                      {/* Desktop top row (sm+) */}
                      <div className="hidden items-center justify-between gap-2 sm:flex">
                        <span className={circleCls}>{s.num}</span>
                        {badge}
                      </div>

                      {/* Desktop progress line (sm+) */}
                      <div
                        className={`hidden h-1 w-full rounded-full sm:block ${
                          isDone
                            ? "bg-[#57A530]"
                            : isCurrent
                              ? "bg-[#57A530]/40"
                              : isStopped
                                ? "bg-[#C62828]/30"
                                : "bg-[#E5E8E3]"
                        }`}
                        aria-hidden="true"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 sm:block">
                          <p
                            className={`m-0 text-xs font-bold leading-snug ${
                              isFuture ? "text-[#636863]" : "text-[#121315]"
                            }`}
                          >
                            {s.title}
                          </p>
                          <div className="sm:hidden">{badge}</div>
                        </div>
                        <p
                          className={`m-0 mt-0.5 line-clamp-2 text-[10.5px] leading-snug sm:text-[11px] ${
                            isFuture ? "text-[#858585]" : "text-[#3F4142]"
                          }`}
                        >
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 2: Informasi Pembeli & Rincian Penawaran */}
          <div className="divide-y divide-[#EFEFEF] md:grid md:grid-cols-2 md:gap-3 md:divide-y-0 md:py-4">
            {/* Informasi Pembeli */}
            <section className="flex flex-col justify-between gap-3 py-3.5 md:gap-4 md:rounded-[16px] md:border md:border-[#EFEFEF] md:bg-white md:p-4 md:shadow-[0_1px_2px_rgba(23,25,24,0.04)]">
              <div className="flex flex-col gap-3 md:gap-3.5">
                <div className="flex items-center gap-2 md:gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white md:h-7 md:w-7"
                    aria-hidden="true"
                  >
                    <IkonTelepon />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#121315] md:text-xs">
                    Informasi Pembeli
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#F7F8F7]/60 px-3 py-2.5 sm:grid-cols-2 md:gap-2.5 md:px-3.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Nama Usaha
                    </span>
                    <span className="text-xs font-bold text-[#121315] md:truncate md:text-[13.5px]">
                      {o.pembeli}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Telepon
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#121315] md:truncate md:text-[13.5px]">
                      {o.phone ?? "-"}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2 px-0.5 md:gap-y-2.5 md:px-1">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Email
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                      {o.email ?? "-"}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Lokasi
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                      {o.lokasiPembeli}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-2 border-t border-[#EFEFEF]/70 pt-2 text-[11px] leading-relaxed text-[#3F4142] md:pt-2.5">
                <span className="shrink-0 text-[#3F4142]" aria-hidden="true">
                  <IkonInfo />
                </span>
                <span>
                  {o.phone || o.email
                    ? "Pesan dikirim langsung oleh petani lewat WhatsApp atau email."
                    : "Kontak belum lengkap. Tambahkan di Jaringan Pembeli untuk mengirim."}
                </span>
              </div>
            </section>

            {/* Rincian Penawaran */}
            <section className="flex flex-col justify-between gap-3 py-3.5 md:gap-4 md:rounded-[16px] md:border md:border-[#EFEFEF] md:bg-white md:p-4 md:shadow-[0_1px_2px_rgba(23,25,24,0.04)]">
              <div className="flex flex-col gap-3 md:gap-3.5">
                <div className="flex items-center gap-2 md:gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white md:h-7 md:w-7"
                    aria-hidden="true"
                  >
                    <IkonKotak />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#121315] md:text-xs">
                    Rincian Penawaran
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#57A530]/20 bg-[#57A530]/5 px-3 py-2.5 md:px-3.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Komoditas &amp; Vol
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#121315] md:truncate md:text-[13.5px]">
                      {`${o.komoditas} · ${o.volume.toLocaleString("id-ID")} kg`}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#374631] md:text-[10.5px]">
                      Nilai Total
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#3F7F20] md:truncate md:text-[13.5px]">
                      {formatRp(o.harga * o.volume)}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2 px-0.5 md:gap-y-2.5 md:px-1">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Harga / kg
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold tabular-nums text-[#121315] md:text-xs">
                      {`${formatRp(o.harga)}/kg`}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Dibutuhkan
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                      {o.tanggalButuh}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Disetujui
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                      {o.disetujui ?? "-"}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                      Pesan Dikirim
                    </dt>
                    <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                      {o.dikirim ?? "-"}
                    </dd>
                  </div>
                  {o.hargaTawar !== null && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                        Harga Tawar
                      </dt>
                      <dd className="m-0 truncate text-[11.5px] font-semibold tabular-nums text-[#121315] md:text-xs">
                        {`${formatRp(o.hargaTawar)}/kg`}
                      </dd>
                    </div>
                  )}
                  {o.diterima && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                        Diterima Pembeli
                      </dt>
                      <dd className="m-0 truncate text-[11.5px] font-semibold text-[#3F7F20] md:text-xs">
                        {o.diterima}
                      </dd>
                    </div>
                  )}
                  {o.pengiriman && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] md:text-[10.5px]">
                        Pengiriman
                      </dt>
                      <dd className="m-0 truncate text-[11.5px] font-semibold text-[#121315] md:text-xs">
                        {o.pengiriman}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </section>
          </div>

          {/* Section 3: Isi Pesan */}
          <section className="flex flex-col gap-2 py-3.5 sm:gap-2.5 sm:py-4">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] sm:h-7 sm:w-7"
                aria-hidden="true"
              >
                <IkonDokumen />
              </span>
              <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#121315] sm:text-xs">
                Isi Pesan Penawaran
              </h3>
            </div>
            <div className="rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/45 px-3 py-2.5 sm:px-4 sm:py-3">
              <p className="m-0 whitespace-pre-wrap text-[11.5px] leading-relaxed text-[#121315] sm:text-[13px]">
                {o.pesan}
              </p>
            </div>
          </section>

          {/* Section 4: Status & Jejak Tanggal (dari data tersimpan) */}
          <section className="flex flex-col gap-2.5 pt-3.5 sm:gap-3 sm:pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] sm:h-7 sm:w-7"
                  aria-hidden="true"
                >
                  <IkonInfo />
                </span>
                <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#121315] sm:text-xs">
                  Status &amp; Jejak Tanggal
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F7F8F7] px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-[#3F4142] ring-1 ring-inset ring-[#EFEFEF] sm:px-2.5 sm:text-[11px]">
                {`${jejak.length} catatan`}
              </span>
            </div>
            <ul className="m-0 list-none divide-y divide-[#EFEFEF] overflow-hidden rounded-[16px] border border-[#EFEFEF] bg-white p-0">
              {jejak.map((item, idx) => (
                <li
                  key={`${item.waktu}-${idx}`}
                  className="flex flex-col justify-between gap-1 px-3 py-2.5 text-[11.5px] sm:flex-row sm:items-start sm:gap-3 sm:px-4 sm:py-3 sm:text-xs"
                >
                  <div className="flex min-w-0 items-start gap-2 sm:gap-2.5">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        o.status === "ditolak" && item.waktu === "Saat ini"
                          ? "bg-[#C62828]"
                          : "bg-[#57A530]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-snug text-[#121315]">
                      {item.teks}
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap pl-3.5 text-[10.5px] font-medium tabular-nums text-[#3F4142] sm:pl-0 sm:text-[11px]">
                    {item.waktu}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Footer baca-saja (aksi dikelola lewat menu Aksi di tabel) */}
        <div className="flex shrink-0 items-center gap-2 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-4 py-3 sm:px-5">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
            aria-hidden="true"
          />
          <span className="text-[11px] text-[#3F4142] sm:truncate sm:text-xs">
            Kontrol Mutlak Petani · Kelola tindakan melalui menu Aksi di tabel
          </span>
        </div>
      </aside>
    </div>
  );
}
