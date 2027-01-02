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
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#161917]/45 p-2.5 backdrop-blur-sm sm:p-4"
    >
      <aside
        id="offer-detail-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-offer-title"
        className="dasbor-drawer-enter flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_24px_60px_rgba(22,25,23,0.18)]"
      >
        {/* Header putih editorial */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E8E3] bg-white px-4 py-3 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span
                id="drawer-offer-id"
                className="inline-flex items-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#161917]"
              >
                {o.id}
              </span>
              <span
                id="drawer-offer-status-badge"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}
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
              className="m-0 truncate font-rubik text-base font-bold leading-snug text-[#161917] sm:text-xl"
            >
              {`${o.komoditas} — ${o.pembeli}`}
            </h2>
            <p className="m-0 mt-1 truncate text-xs text-[#525652]">
              {`${o.lokasiPembeli} · Dibutuhkan ${o.tanggalButuh}`}
            </p>
          </div>
          <button
            type="button"
            id="drawer-close-btn"
            onClick={onTutup}
            aria-label="Tutup detail penawaran"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white sm:h-9 sm:w-9"
          >
            <IkonTutup />
          </button>
        </div>

        {/* Body */}
        <div className="stock-scroll flex-1 divide-y divide-[#E5E8E3] overflow-y-auto bg-white px-4 py-3 sm:px-5">
          {/* Section 1: Alur & Status Penawaran */}
          <section className="pb-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white sm:h-7 sm:w-7"
                  aria-hidden="true"
                >
                  <IkonPerisai />
                </span>
                <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                  Alur &amp; Status Penawaran
                </h3>
              </div>
              <span
                id="d-stage-pill"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  currentStep > 0
                    ? "bg-[#161917] text-white"
                    : "border border-[#B3261E]/25 bg-[#B3261E]/10 text-[#B3261E]"
                }`}
              >
                {currentStep > 0 ? `Tahap ${currentStep} dari 4` : st.label}
              </span>
            </div>

            <div className="rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/60 p-2">
              <ol
                id="d-stages"
                className="m-0 grid list-none grid-cols-2 gap-1.5 p-0 sm:gap-2 lg:grid-cols-4"
              >
                {steps.map((s, idx) => {
                  const isDone = currentStep > s.num;
                  const isCurrent = currentStep === s.num;
                  const isStopped = currentStep === 0 && s.num === 1;
                  const isFuture = !isDone && !isCurrent && !isStopped;

                  const badge = isCurrent ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#3D8B40]/10 px-2 py-0.5 text-[10px] font-semibold text-[#27642A] ring-1 ring-inset ring-[#3D8B40]/25">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                        aria-hidden="true"
                      />
                      {s.num === 4 ? "Final" : "Aktif"}
                    </span>
                  ) : isDone ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#E5E8E3] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#161917]">
                      Selesai
                    </span>
                  ) : isStopped ? (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-[#B3261E]/25 bg-[#B3261E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#B3261E]">
                      {st.label}
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center rounded-full border border-dashed border-[#CFD5CE] bg-white/70 px-2 py-0.5 text-[10px] font-medium text-[#858585]">
                      Belum
                    </span>
                  );

                  const circleCls = isCurrent
                    ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#27642A] text-[11px] font-bold tabular-nums text-white ring-4 ring-[#3D8B40]/15"
                    : isDone
                      ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#161917] text-[11px] font-bold tabular-nums text-white"
                      : isStopped
                        ? "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B3261E]/10 text-[11px] font-bold tabular-nums text-[#B3261E] ring-1 ring-inset ring-[#B3261E]/25"
                        : "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[11px] font-bold tabular-nums text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.04)]";

                  return (
                    <li
                      key={s.num}
                      className={`flex flex-col gap-2 rounded-xl p-2 sm:p-3 ${
                        isCurrent
                          ? "border border-[#3D8B40]/30 bg-white shadow-[0_2px_8px_rgba(22,25,23,0.05)]"
                          : isDone
                            ? "border border-[#E5E8E3] bg-white/80"
                            : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={circleCls}>{s.num}</span>
                        {idx < 3 && (
                          <span
                            aria-hidden="true"
                            className={`hidden h-1 flex-1 rounded-full lg:block ${
                              isDone
                                ? "bg-[#3D8B40]"
                                : isCurrent
                                  ? "bg-[#3D8B40]/35"
                                  : isStopped
                                    ? "bg-[#B3261E]/30"
                                    : "bg-[#E5E8E3]"
                            }`}
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
                          <span
                            className={`text-xs font-bold leading-snug ${
                              isFuture ? "text-[#636863]" : "text-[#161917]"
                            }`}
                          >
                            {s.title}
                          </span>
                          {badge}
                        </div>
                        <p
                          className={`m-0 mt-1 break-words text-[11px] leading-snug ${
                            isFuture ? "text-[#858585]" : "text-[#525652]"
                          }`}
                        >
                          {s.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Section 2: Informasi Pembeli & Rincian Penawaran */}
          <div className="grid grid-cols-1 gap-3 py-4 md:grid-cols-2">
            {/* Informasi Pembeli */}
            <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white sm:h-7 sm:w-7"
                    aria-hidden="true"
                  >
                    <IkonTelepon />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                    Informasi Pembeli
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-1.5 rounded-xl bg-[#F6F8F5]/60 px-2.5 py-2 sm:grid-cols-2 sm:gap-3 sm:px-3.5 sm:py-2.5 max-sm:[&>div]:flex-row max-sm:[&>div]:items-center max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Nama Usaha
                    </span>
                    <span
                      className="min-w-0 truncate text-[13.5px] font-bold text-[#161917] max-sm:text-right"
                      title={o.pembeli}
                    >
                      {o.pembeli}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Telepon
                    </span>
                    <span
                      className="min-w-0 truncate text-[13.5px] font-bold tabular-nums text-[#161917] max-sm:text-right"
                      title={o.phone ?? undefined}
                    >
                      {o.phone ?? "-"}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-1 px-0.5 max-sm:divide-y max-sm:divide-[#E5E8E3] sm:grid-cols-2 sm:gap-x-3 sm:gap-y-2.5 sm:px-1 max-sm:[&>div]:flex-row max-sm:[&>div]:items-center max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3 max-sm:[&>div]:py-1.5 max-sm:[&_dd]:text-right">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Email
                    </dt>
                    <dd
                      className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]"
                      title={o.email ?? undefined}
                    >
                      {o.email ?? "-"}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Lokasi
                    </dt>
                    <dd
                      className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]"
                      title={o.lokasiPembeli}
                    >
                      {o.lokasiPembeli}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex items-center gap-2 border-t border-[#E5E8E3]/70 pt-2.5 text-[11px] leading-relaxed text-[#525652]">
                <span className="shrink-0 text-[#525652]" aria-hidden="true">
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
            <section className="flex flex-col justify-between gap-4 rounded-[16px] border border-[#E5E8E3] bg-white p-3 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-4">
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white sm:h-7 sm:w-7"
                    aria-hidden="true"
                  >
                    <IkonKotak />
                  </span>
                  <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                    Rincian Penawaran
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#3D8B40]/20 bg-[#3D8B40]/5 px-2.5 py-2 max-sm:[&>div:last-child]:text-right sm:px-3.5 sm:py-2.5">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Komoditas &amp; Vol
                    </span>
                    <span className="truncate text-[13.5px] font-bold tabular-nums text-[#161917]">
                      {`${o.komoditas} · ${o.volume.toLocaleString("id-ID")} kg`}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#374631]">
                      Nilai Total
                    </span>
                    <span className="truncate text-[13.5px] font-bold tabular-nums text-[#27642A]">
                      {formatRp(o.harga * o.volume)}
                    </span>
                  </div>
                </div>

                <dl className="m-0 grid grid-cols-1 px-0.5 max-sm:divide-y max-sm:divide-[#E5E8E3] sm:grid-cols-2 sm:gap-x-3 sm:gap-y-2.5 sm:px-1 max-sm:[&>div]:flex-row max-sm:[&>div]:items-center max-sm:[&>div]:justify-between max-sm:[&>div]:gap-3 max-sm:[&>div]:py-1.5 max-sm:[&_dd]:text-right">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Harga / kg
                    </dt>
                    <dd className="m-0 min-w-0 truncate text-xs font-semibold tabular-nums text-[#161917]">
                      {`${formatRp(o.harga)}/kg`}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Dibutuhkan
                    </dt>
                    <dd className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]">
                      {o.tanggalButuh}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Disetujui
                    </dt>
                    <dd className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]">
                      {o.disetujui ?? "-"}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                      Pesan Dikirim
                    </dt>
                    <dd className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]">
                      {o.dikirim ?? "-"}
                    </dd>
                  </div>
                  {o.hargaTawar !== null && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                        Harga Tawar
                      </dt>
                      <dd className="m-0 min-w-0 truncate text-xs font-semibold tabular-nums text-[#161917]">
                        {`${formatRp(o.hargaTawar)}/kg`}
                      </dd>
                    </div>
                  )}
                  {o.diterima && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                        Diterima Pembeli
                      </dt>
                      <dd className="m-0 min-w-0 truncate text-xs font-semibold text-[#27642A]">
                        {o.diterima}
                      </dd>
                    </div>
                  )}
                  {o.pengiriman && (
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <dt className="shrink-0 text-[10.5px] font-semibold uppercase tracking-wider text-[#525652]">
                        Pengiriman
                      </dt>
                      <dd className="m-0 min-w-0 truncate text-xs font-semibold text-[#161917]">
                        {o.pengiriman}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </section>
          </div>

          {/* Section 3: Isi Pesan */}
          <section className="flex flex-col gap-3 py-4">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] sm:h-7 sm:w-7"
                aria-hidden="true"
              >
                <IkonDokumen />
              </span>
              <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                Isi Pesan Penawaran
              </h3>
            </div>
            <div className="rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/45 px-3.5 py-2.5 sm:px-4 sm:py-3">
              <p className="m-0 whitespace-pre-wrap text-xs leading-relaxed text-[#161917] sm:text-[13px]">
                {o.pesan}
              </p>
            </div>
          </section>

          {/* Section 4: Status & Jejak Tanggal (dari data tersimpan) */}
          <section className="flex flex-col gap-3 py-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] sm:h-7 sm:w-7"
                  aria-hidden="true"
                >
                  <IkonInfo />
                </span>
                <h3 className="m-0 font-rubik text-[11px] font-bold uppercase tracking-wider text-[#161917] sm:text-xs">
                  Status &amp; Jejak Tanggal
                </h3>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                {`${jejak.length} catatan`}
              </span>
            </div>
            <ul className="m-0 list-none divide-y divide-[#E5E8E3] overflow-hidden rounded-[16px] border border-[#E5E8E3] bg-white p-0">
              {jejak.map((item, idx) => (
                <li
                  key={`${item.waktu}-${idx}`}
                  className="flex flex-col justify-between gap-1 px-3.5 py-2.5 text-xs sm:flex-row sm:items-start sm:gap-3 sm:px-4 sm:py-3"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        o.status === "ditolak" && item.waktu === "Saat ini"
                          ? "bg-[#B3261E]"
                          : "bg-[#3D8B40]"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-snug text-[#161917]">
                      {item.teks}
                    </span>
                  </div>
                  <span className="shrink-0 whitespace-nowrap pl-4 text-[11px] font-medium tabular-nums text-[#525652] sm:pl-0">
                    {item.waktu}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Footer baca-saja (aksi dikelola lewat menu Aksi di tabel) */}
        <div className="flex shrink-0 items-center gap-2 border-t border-[#E5E8E3] bg-[#F6F8F5]/40 px-4 py-3 sm:px-5">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-[#3D8B40]"
            aria-hidden="true"
          />
          <span className="truncate text-xs text-[#525652]">
            Kontrol Mutlak Petani · Kelola tindakan melalui menu Aksi di tabel
          </span>
        </div>
      </aside>
    </div>
  );
}
