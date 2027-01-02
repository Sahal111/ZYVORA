"use client";

import Link from "next/link";
import { useState } from "react";
import type { Analisis } from "@/lib/analisis";
import { kota, perKg, sumberData, tgl, bulan } from "./format";
import { dataUsang } from "@/lib/pricing";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "./DasborShell";
import { KapsulWaktuCuaca } from "./KapsulWaktuCuaca";
import { BannerNotif } from "./Notifikasi";
import { FilterDropdown, KakiTabel } from "./KontrolTabel";

const persen = (n: number | null) =>
  n === null
    ? "Belum ada pembanding"
    : `${n >= 0 ? "+" : ""}${n.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
const PER_HALAMAN = 10;

// Kelas yang sama dengan kartu dan panel di Data Panen.
const KARTU =
  "flex min-w-0 flex-col justify-between gap-1.5 rounded-[16px] border p-2.5 sm:gap-3 sm:rounded-[20px] sm:p-4";
const PANEL =
  "rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]";
const JUDUL_PANEL =
  "m-0 font-rubik text-sm font-bold tracking-normal text-[#161917] sm:text-[16px] sm:leading-[23px]";
const LENCANA =
  "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold";
const LENCANA_NETRAL = "bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]";

function Ikon({ children, className = "h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" }: { children: React.ReactNode; className?: string }) {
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
      {children}
    </svg>
  );
}

export function AnalisisPasar({ data }: { data: Analisis }) {
  const [bawaan] = useState(
    // Buka komoditas pertama yang datanya masih berlaku.
    (
      data.komoditas.find(
        (k) =>
          k.seri.length && !dataUsang(`${k.seri[k.seri.length - 1].bulan}-15`),
      ) ?? data.komoditas[0]
    )?.nama ?? "",
  );
  const [fKomoditas, setFKomoditas] = useState("");
  const [fWilayah, setFWilayah] = useState(data.asal);
  const [halaman, setHalaman] = useState(1);
  const d =
    data.komoditas.find((k) => k.nama === fKomoditas) ??
    data.komoditas.find((k) => k.nama === bawaan) ??
    data.komoditas[0];
  if (!d || !d.seri.length)
    return (
      <main className="mx-auto w-full max-w-[1360px] px-4 py-6">
        <MobileMenuButton />
        <MobileNavDrawer />
        <p>
          Belum ada data harga untuk ditampilkan. Jalankan impor data harga
          terlebih dahulu.
        </p>
      </main>
    );
  const akhir = d.seri[d.seri.length - 1];
  const baris = data.semua.filter(
    (b) => (!fKomoditas || b.komoditas === fKomoditas) && (!fWilayah || b.wilayah === fWilayah),
  );
  const jumlahHalaman = Math.max(1, Math.ceil(baris.length / PER_HALAMAN));
  const awal = (halaman - 1) * PER_HALAMAN;
  const tampil = baris.slice(awal, awal + PER_HALAMAN);
  // Angka tiap pilihan mengikuti filter yang lain, supaya sama dengan jumlah baris yang akan tampil.
  const opsiFilter = (kunci: "komoditas" | "wilayah", semua: string) => {
    const [lain, nilaiLain] = kunci === "komoditas" ? (["wilayah", fWilayah] as const) : (["komoditas", fKomoditas] as const);
    const cocok = data.semua.filter((b) => !nilaiLain || b[lain] === nilaiLain);
    return [
      { value: "", label: semua, count: cocok.length },
      ...[...new Set(data.semua.map((b) => b[kunci]))].sort().map((v) => ({
        value: v,
        label: kunci === "wilayah" ? kota(v) : v,
        count: cocok.filter((b) => b[kunci] === v).length,
      })),
    ];
  };
  const pilihanFilter = [
    { label: "Filter komoditas", nilai: fKomoditas, set: setFKomoditas, opsi: opsiFilter("komoditas", "Semua komoditas"), align: "left" as const },
    { label: "Filter wilayah", nilai: fWilayah, set: setFWilayah, opsi: opsiFilter("wilayah", "Semua wilayah"), align: "right" as const },
  ];
  const nLama = baris.filter((b) => b.usang).length;
  const tanggalKini = d.kini?.date ?? d.tanggal;
  const eceranKini = d.kini?.avgPrice ?? akhir.eceran;
  const ongkosTeks = data.ongkos.length
    ? data.ongkos
        .slice(0, 3)
        .map((o) => `${kota(o.wilayah)} ${perKg(o.perKg)}`)
        .join(" · ")
    : "Belum ada wilayah";

  const tren = (komoditas: string, wilayah: string) => {
    // Tren hanya dihitung untuk wilayah acuan.
    const t = data.komoditas.find((x) => x.nama === komoditas && x.wilayah === wilayah);
    return (
      <span
        className={`${LENCANA} tabular-nums ${!t || t.ubahPct === null ? LENCANA_NETRAL : t.ubahPct < 0 ? "bg-[#B3261E]/5 text-[#B3261E]" : "bg-[#EBF5E9] text-[#27642A]"}`}
      >
        {t ? persen(t.ubahPct) : "–"}
      </span>
    );
  };
  const usang = (
    <span
      className={`${LENCANA} inline-flex items-center gap-1 border border-[#F2A413]/40 bg-[#FCEBC2]/75 text-[#5C3D00]`}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D98E04]"
        aria-hidden="true"
      />
      Data lama
    </span>
  );

  const kpi = [
    {
      id: "kpi-retail",
      judul: "Harga Eceran",
      nilai: perKg(eceranKini),
      lencana: "Bukan harga petani",
      ket: d.kini ? `${sumberData(d.kini.sumber)} · ${tgl(d.kini.date)}` : bulan(akhir.bulan),
      utama: true,
      ikon: (
        <>
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </>
      ),
    },
    {
      id: "kpi-wholesale",
      judul: "Harga Grosir",
      nilai: perKg(d.grosirAsumsi ? eceranKini * data.faktorGrosir : akhir.grosir),
      lencana: d.grosirAsumsi ? "ASUMSI" : "Data grosir",
      asumsi: d.grosirAsumsi,
      ket: d.grosirAsumsi ? `Eceran × ${data.faktorGrosir}` : kota(d.wilayah),
      ikon: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10" />,
    },
    {
      id: "kpi-source",
      judul: "Sumber Data",
      nilai: sumberData(d.kini?.sumber ?? d.sumber),
      lencana: tgl(tanggalKini),
      ket: `Riwayat: ${sumberData(d.sumber)}`,
      gelap: true,
      ikon: (
        <>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </>
      ),
    },
  ];

  return (
    <>
      <MobileNavDrawer />

      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <KapsulWaktuCuaca compact />
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="@container flex min-w-0 flex-col gap-4 sm:gap-5">
          <header
            id="ringkasan-pasar"
            className="flex flex-wrap items-center justify-between gap-3 lg:border-b lg:border-[#E5E8E3] lg:pb-4"
          >
            <div className="flex min-w-0 flex-col gap-0.5 lg:gap-1">
              <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#161917] sm:text-[22px] lg:text-[26px] lg:leading-[34px] lg:tracking-normal">
                Analisis Pasar
              </h1>
              <p className="m-0 text-[11px] leading-snug text-[#525652] sm:text-[13px] lg:text-[14px] lg:leading-5">
                Referensi harga eceran, cuaca, dan biaya distribusi.
                {tanggalKini ? ` · Data: ${tgl(tanggalKini)}` : ""}
              </p>
            </div>
            <div className="hidden lg:inline-flex">
              <KapsulWaktuCuaca />
            </div>
          </header>

          {tanggalKini && dataUsang(tanggalKini) && (
            <BannerNotif
              varian="peringatan"
              judul={`Data ${d.nama} sudah lama`}
            >
              Harga terakhir: {tgl(tanggalKini)}. Jangan dipakai sebagai harga
              saat ini.
            </BannerNotif>
          )}

          <section
            aria-label="Ringkasan Harga Pasar"
            className="grid grid-cols-2 gap-2.5 sm:gap-4 @[640px]:grid-cols-3"
          >
            {kpi.map((k) => (
              <article
                key={k.id}
                className={`${KARTU} group relative overflow-hidden p-3.5 transition-colors ${
                  k.utama ? "col-span-2 @[640px]:col-span-1" : ""
                } ${
                  k.gelap
                    ? "border-[#161917] bg-[#161917] text-white shadow-[0_8px_20px_rgba(22,25,23,0.12)]"
                    : "border-[#E5E8E3] bg-white text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] hover:border-[#3D8B40]/45"
                }`}
              >
                {k.gelap && (
                  <div
                    className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full border border-white/[0.08]"
                    aria-hidden="true"
                  />
                )}
                <div className="relative z-10 flex min-w-0 items-center justify-between gap-2">
                  <span
                    className={`min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider sm:text-xs ${k.gelap ? "text-white/80" : "text-[#525652]"}`}
                  >
                    {k.judul}
                  </span>
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white transition-colors sm:h-8 sm:w-8 ${
                      k.gelap
                        ? "border border-white/15 bg-[#3D8B40]"
                        : "bg-[#161917] group-hover:bg-[#3D8B40]"
                    }`}
                    aria-hidden="true"
                  >
                    <Ikon className="h-3.5 w-3.5">{k.ikon}</Ikon>
                  </span>
                </div>
                <div className="relative z-10 flex min-w-0 flex-col gap-1.5">
                  <p
                    id={k.id}
                    className={`m-0 truncate font-rubik font-bold leading-tight tabular-nums ${
                      k.utama
                        ? "text-[22px] sm:text-[23px] @[860px]:text-[25px]"
                        : "text-[16px] sm:text-[20px] @[860px]:text-[22px]"
                    }`}
                    title={k.nilai}
                  >
                    {k.nilai}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`${LENCANA} max-sm:px-2 max-sm:text-[10px] ${
                        k.gelap
                          ? "bg-white/10 text-[#9BE08A] ring-1 ring-inset ring-white/15"
                          : k.asumsi
                            ? "border border-[#F2A413]/40 bg-[#FCEBC2]/75 text-[#5C3D00]"
                            : LENCANA_NETRAL
                      }`}
                    >
                      {k.lencana}
                    </span>
                    <span
                      className={`truncate text-[10.5px] sm:text-xs ${k.gelap ? "text-white/75" : "text-[#525652]"}`}
                    >
                      {k.ket}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <section
            aria-label="Cuaca dan Biaya Distribusi"
            className="px-1 py-0.5"
          >
            <div className="flex flex-col gap-1.5 @[720px]:flex-row @[720px]:items-center @[720px]:justify-between @[720px]:gap-5">
              <div className="flex min-w-0 items-start gap-2 @[720px]:items-center">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0 text-[#525652] @[720px]:mt-0"
                  aria-hidden="true"
                >
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                </svg>
                <p className="m-0 text-[10.5px] leading-snug text-[#525652] sm:text-[11px] [text-wrap:balance]">
                  <strong className="font-rubik font-semibold text-[#161917]">
                    Cuaca {kota(data.asal)}
                  </strong>
                  {" · "}
                  {data.cuaca ? (
                    <>
                      {data.cuaca.suhu} {data.cuaca.label}.{" "}
                      {data.cuaca.keterangan}.{" "}
                      {data.cuaca.hujan
                        ? "Ada potensi hujan."
                        : "Tidak ada hujan pada prakiraan."}
                      {data.cuaca.basi ? " (data cache)" : ""} Sumber: BMKG.
                    </>
                  ) : (
                    <>
                      Isi kode wilayah BMKG di{" "}
                      <Link
                        href="/profil"
                        className="font-semibold text-[#27642A] underline"
                      >
                        profil
                      </Link>{" "}
                      untuk melihat prakiraan.
                    </>
                  )}
                </p>
              </div>

              <div className="flex min-w-0 items-start gap-2 @[720px]:items-center">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0 text-[#525652] @[720px]:mt-0"
                  aria-hidden="true"
                >
                  <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                <p className="m-0 text-[10.5px] leading-snug tabular-nums text-[#525652] sm:text-[11px] [text-wrap:balance]">
                  <strong className="font-rubik font-semibold text-[#161917]">
                    Biaya Distribusi (ASUMSI)
                  </strong>
                  {" · "}
                  {ongkosTeks}
                </p>
              </div>
            </div>
          </section>

          <section id="tabel-analisis" className={`${PANEL} flex flex-col`}>
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5E8E3] p-3.5 sm:px-5 sm:py-4">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h2 className={JUDUL_PANEL}>Referensi Harga Komoditas</h2>
                <span className="text-[11px] font-medium tabular-nums text-[#525652] sm:text-xs">
                  · {baris.length} harga
                </span>
              </div>
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                {pilihanFilter.map((f) => (
                  <FilterDropdown
                    key={f.label}
                    label={f.label}
                    value={f.nilai}
                    opsi={f.opsi}
                    align={f.align}
                    onChange={(v) => {
                      f.set(v);
                      setHalaman(1);
                    }}
                  />
                ))}
              </div>
            </div>

            {!baris.length && (
              <p className="m-0 py-6 text-center text-xs text-[#525652]">
                Tidak ada data untuk pilihan ini. Ubah filter di atas.
              </p>
            )}

            <div className="flex flex-col gap-2.5 p-3 empty:hidden @[720px]:hidden">
              {tampil.map((k) => (
                <article
                  key={`${k.komoditas}|${k.wilayah}`}
                  className="flex flex-col gap-2 rounded-2xl bg-[#F6F8F5]/65 p-3 ring-1 ring-inset ring-[#E5E8E3]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 text-[13px] font-semibold leading-snug text-[#161917]">
                        {k.komoditas}
                      </p>
                      <p className="m-0 text-[11px] text-[#525652]">
                        {kota(k.wilayah)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="m-0 text-xs font-bold tabular-nums text-[#161917]">
                        {perKg(k.harga)}
                      </p>
                      <p className="m-0 text-[10.5px] text-[#525652]">Eceran</p>
                    </div>
                  </div>
                  <p className="m-0 text-[11px] tabular-nums text-[#525652]">
                    Grosir {perKg(k.harga * data.faktorGrosir)} (ASUMSI) ·
                    Distribusi {perKg(data.ongkosWilayah[k.wilayah])} (ASUMSI)
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525652]">
                    <span>
                      {sumberData(k.sumber)} · {tgl(k.tanggal)}
                    </span>
                    <span className="flex gap-1">
                      {k.usang && usang}
                      {tren(k.komoditas, k.wilayah)}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {baris.length > 0 && (
              <div className="hidden overflow-x-auto @[720px]:block">
                <table className="w-full min-w-[780px] border-collapse text-left @[980px]:min-w-0">
                  <thead>
                    <tr className="border-b border-[#E5E8E3] bg-[#F6F8F5]/40 text-[11px] font-semibold uppercase tracking-wider text-[#525652]">
                      <th className="py-3.5 pl-4 pr-2 font-semibold">
                        Komoditas
                      </th>
                      <th className="px-2 py-3.5 font-semibold">
                        Harga Eceran
                      </th>
                      <th className="px-2 py-3.5 font-semibold">Grosir</th>
                      <th className="px-2 py-3.5 font-semibold">
                        Sumber &amp; Pembaruan
                      </th>
                      <th className="px-2 py-3.5 font-semibold">
                        Biaya Distribusi
                      </th>
                      <th className="py-3.5 pl-2 pr-4 text-right font-semibold">
                        Tren Bulanan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E8E3] text-xs">
                    {tampil.map((k) => (
                      <tr
                        key={`${k.komoditas}|${k.wilayah}`}
                        className="transition-colors hover:bg-[#F6F8F5]/50"
                      >
                        <td className="py-3.5 pl-4 pr-2">
                          <p className="m-0 text-[13px] font-semibold text-[#161917]">
                            {k.komoditas}
                          </p>
                          <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                            {kota(k.wilayah)}
                          </p>
                        </td>
                        <td className="px-2 py-3.5 text-[13px] font-bold tabular-nums text-[#161917]">
                          {perKg(k.harga)}
                        </td>
                        <td className="px-2 py-3.5 tabular-nums">
                          <p className="m-0 font-medium text-[#161917]">
                            {perKg(k.harga * data.faktorGrosir)}
                          </p>
                          <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                            ASUMSI
                          </p>
                        </td>
                        <td className="px-2 py-3.5">
                          <p className="m-0 font-medium text-[#161917]">
                            {sumberData(k.sumber)}
                          </p>
                          <p className="m-0 mt-0.5 flex items-center gap-2 text-[11px] text-[#525652]">
                            {tgl(k.tanggal)}
                            {k.usang && usang}
                          </p>
                        </td>
                        <td className="px-2 py-3.5 tabular-nums">
                          <p className="m-0 font-medium text-[#161917]">
                            {perKg(data.ongkosWilayah[k.wilayah])}
                          </p>
                          <p className="m-0 mt-0.5 text-[11px] text-[#525652]">
                            ASUMSI
                          </p>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pl-2 pr-4 text-right">
                          {tren(k.komoditas, k.wilayah)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <KakiTabel
              rentang={`${baris.length ? awal + 1 : 0}–${Math.min(awal + PER_HALAMAN, baris.length)} dari ${baris.length} harga`}
              ringkasan={[
                {
                  nilai: baris.length - nLama,
                  label: "data terbaru",
                  titik: "bg-[#3D8B40]",
                  hijau: true,
                },
                { nilai: nLama, label: "data lama", titik: "bg-amber-500" },
                {
                  nilai: new Set(baris.map((b) => b.komoditas)).size,
                  label: "komoditas",
                  titik: "bg-[#161917]",
                },
              ]}
              halaman={halaman}
              total={jumlahHalaman}
              onHalaman={setHalaman}
            />
          </section>

          <p className="m-0 rounded-[20px] border border-[#E5E8E3] bg-[#F6F8F5]/80 p-3.5 text-xs leading-relaxed text-[#525652] sm:px-5">
            Kategori harga mengikuti sumber dataset (WFP).{" "}
            <strong className="font-semibold text-[#161917]">
              Harga eceran bukan harga yang diterima petani.
            </strong>
          </p>
        </div>
      </main>
    </>
  );
}
