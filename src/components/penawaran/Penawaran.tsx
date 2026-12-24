"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatRp, PENAWARAN_AWAL, type Offer, type Status, type Tab } from "./data";
import { DetailPenawaran } from "./DetailPenawaran";
import { FormDraf, type DrafBaru } from "./FormDraf";
import { KartuDraf, KartuKesepakatan, KartuNegosiasi, KartuPersetujuan, KartuTerkirim, type Aksi } from "./KartuPenawaran";
import { Ringkasan } from "./Ringkasan";
import { TabKategori } from "./TabKategori";
import { TabelPenawaran } from "./TabelPenawaran";
import {
  IkonAwan, IkonCentangBulat, IkonJam, IkonKirimJudul, IkonMenu,
  IkonPena, IkonPerisai, IkonPesanJudul, IkonTambahKecil,
} from "./ikon";
import "./penawaran.css";

const MENU_HP = [
  ["Dashboard", "/dasbor"],
  ["Data Panen", "/dasbor/data-panen"],
  ["Jaringan Pembeli", "/dasbor/jaringan-pembeli"],
  ["Analisis Pasar", "/dasbor/analisis-pasar"],
  ["AI Agent", "/dasbor/ai-agent"],
];

const PIL = "inline-flex items-center gap-sm rounded-full bg-white border border-line p-1.5 pr-lg shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0";

// Judul untuk tab Persetujuan, Terkirim, Negosiasi, dan Kesepakatan.
function JudulBagian({ ikon, judul, keterangan, lencana }: { ikon: ReactNode; judul: string; keterangan: ReactNode; lencana: string }) {
  return (
    <div className="relative rounded-card bg-gradient-to-r from-white via-white to-light-surface-variant/90 border border-line px-lg py-md flex flex-wrap items-center justify-between gap-sm overflow-hidden shadow-[0_3px_14px_rgba(18,19,21,0.03)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_96%_20%,rgba(87,165,48,0.09),transparent_70%)]" aria-hidden="true" />
      <div className="relative z-10 flex items-center gap-sm min-w-0">
        <span className="w-8 h-8 rounded-full bg-green-primary/10 border border-green-primary/25 text-light-primary inline-flex items-center justify-center shrink-0" aria-hidden="true">{ikon}</span>
        <div className="flex flex-col min-w-0">
          <h2 className="font-headline text-sm sm:text-base font-bold text-light-on-surface m-0 leading-tight">{judul}</h2>
          <p className="text-[11px] text-light-on-surface-variant m-0 leading-snug">{keterangan}</p>
        </div>
      </div>
      <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-green-forest text-white px-3 py-1 text-[10px] font-semibold shrink-0 shadow-[0_3px_10px_rgba(37,44,36,0.14)]">
        <span className="w-1.5 h-1.5 rounded-full bg-green-primary" aria-hidden="true" />
        {lencana}
      </span>
    </div>
  );
}

function Daftar({ items, kolom = "xl:grid-cols-2", lebar = "xl:col-span-2", kosong, children }: {
  items: Offer[]; kolom?: string; lebar?: string; kosong: string; children: (o: Offer) => ReactNode;
}) {
  return (
    <div className={`grid grid-cols-1 ${kolom} gap-md`}>
      {items.length ? (
        items.map(children)
      ) : (
        <div className={`${lebar} rounded-card border border-line bg-white p-xl text-center text-xs text-light-on-surface-variant`}>{kosong}</div>
      )}
    </div>
  );
}

// Tampilan saja: data contoh disimpan di state, hilang saat halaman dimuat ulang.
export function Penawaran() {
  const [daftar, setDaftar] = useState(PENAWARAN_AWAL);
  const [tab, setTab] = useState<Tab>("semua");
  const [idDetail, setIdDetail] = useState<string | null>(null);
  const [formTerbuka, setFormTerbuka] = useState(false);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function beritahu(pesan: string) {
    setToast(pesan);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3000);
  }

  function ubah(id: string, f: (o: Offer) => Offer) {
    setDaftar((d) => d.map((o) => (o.id === id ? f(o) : o)));
  }

  function pindah(id: string, status: Status, pesan: string) {
    ubah(id, (o) => ({ ...o, status, riwayat: [...o.riwayat, { waktu: "23 Des 2026 · Baru saja", teks: pesan }] }));
    beritahu(pesan);
  }

  function balas(id: string) {
    const o = daftar.find((x) => x.id === id);
    if (!o) return;
    const tengah = Math.round((o.harga + (o.hargaBalasan || o.harga)) / 2 / 500) * 500;
    const harga = formatRp(tengah);
    ubah(id, (x) => ({
      ...x,
      hargaBalasan: tengah,
      pesanNegosiasi: [
        ...(x.pesanNegosiasi ?? []),
        { pengirim: "Petani (Budi)", waktu: "23 Des · Baru saja", isi: `Mengajukan harga tengah ${harga}/kg untuk ${x.volume} kg.` },
      ],
      riwayat: [...x.riwayat, { waktu: "23 Des 2026 · Baru saja", teks: `Petani mengajukan balasan harga ${harga}/kg.` }],
    }));
    beritahu(`Balasan harga ${harga}/kg dikirim ke pembeli.`);
  }

  function simpanDraf(baru: DrafBaru) {
    const id = `#OFF-00${15 + daftar.length}`;
    setDaftar((d) => [{ id, ...baru }, ...d]);
    setFormTerbuka(false);
    setTab("draf");
    beritahu(`Draf ${id} berhasil disimpan.`);
  }

  const aksi: Aksi = { onDetail: setIdDetail, onPindah: pindah, onBalas: balas };
  const menurut = (s: Status) => daftar.filter((o) => o.status === s);

  return (
    <div className="tawaran flex min-h-dvh flex-col">
      <div className="flex-1 min-w-0 bg-light-surface flex flex-col">
        <div className="flex-1 px-lg sm:px-2xl py-xl flex flex-col gap-lg max-w-[1440px] w-full mx-auto">
          <header id="workspace-header" className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-lg pb-lg border-b border-line">
            <div className="flex items-center gap-md min-w-0">
              <button type="button" onClick={() => setMenuTerbuka((v) => !v)} aria-label="Buka menu navigasi" className="lg:hidden w-10 h-10 rounded-full bg-light-surface border border-line inline-flex items-center justify-center text-light-on-surface shrink-0">
                <IkonMenu />
              </button>
              <div className="flex flex-col gap-xs min-w-0">
                <div className="flex flex-wrap items-center gap-sm">
                  <h1 className="font-headline text-headline-section-mobile text-light-on-surface m-0 xl:whitespace-nowrap">Penawaran</h1>
                </div>
                <p className="text-label-stat text-light-on-surface-variant m-0">Pusat pengelolaan draf, persetujuan petani, pengiriman, negosiasi, hingga kesepakatan penjualan.</p>
              </div>
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-sm shrink-0">
              <div className={PIL}>
                <span className="w-8 h-8 rounded-full bg-light-surface-variant border border-line text-light-on-surface inline-flex items-center justify-center shrink-0" aria-hidden="true">
                  <IkonJam />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-light-on-surface tabular-nums text-xs">09:15:00</span>
                  <span className="text-[11px] text-light-on-surface-variant">23 Des 2026</span>
                </div>
              </div>
              <div className={PIL}>
                <span className="w-8 h-8 rounded-full bg-green-primary text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                  <IkonAwan />
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-semibold text-light-on-surface text-xs">Garut</span>
                  <span className="font-semibold text-light-primary tabular-nums text-[11px]">24°C · Cerah</span>
                </div>
              </div>
            </div>
          </header>

          <div hidden={!menuTerbuka} className="lg:hidden rounded-card bg-light-on-surface p-lg text-light-on-primary flex flex-col gap-sm">
            <div className="flex flex-wrap gap-sm">
              {MENU_HP.map(([label, href]) => (
                <Link key={href} href={href} className="px-md py-sm rounded-full bg-white/10 text-xs font-semibold text-white">{label}</Link>
              ))}
              <a href="#workspace-header" className="px-md py-sm rounded-full bg-light-primary text-xs font-semibold text-white">Penawaran</a>
            </div>
          </div>

          <Ringkasan daftar={daftar} />
          <TabKategori aktif={tab} daftar={daftar} onPilih={setTab} onBuat={() => setFormTerbuka(true)} />

          <main id="offer-workspace-main" className="flex flex-col gap-lg">
            <section id="view-semua" hidden={tab !== "semua"} className="flex flex-col gap-md">
              <TabelPenawaran daftar={daftar} onDetail={setIdDetail} />
            </section>

            <section id="view-draf" hidden={tab !== "draf"} className="flex flex-col gap-lg">
              <div className="relative rounded-card bg-gradient-to-br from-white via-white to-light-surface-variant/80 border border-line p-lg flex flex-wrap items-center justify-between gap-md overflow-hidden shadow-[0_4px_20px_rgba(18,19,21,0.04)]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_96%_15%,rgba(87,165,48,0.09),transparent_70%)]" aria-hidden="true" />
                <div className="relative z-10 flex items-center gap-md">
                  <span className="w-10 h-10 rounded-full bg-light-surface-variant border border-line text-light-on-surface inline-flex items-center justify-center shrink-0" aria-hidden="true">
                    <IkonPena />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-lg font-bold text-light-on-surface m-0">Draf Penawaran (Belum Dikirim)</h2>
                    <p className="text-xs text-light-on-surface-variant m-0">Penawaran yang masih disiapkan petani atau disusun oleh AI Agent sebelum diajukan ke persetujuan.</p>
                  </div>
                </div>
                <button type="button" onClick={() => setFormTerbuka(true)} className="relative z-10 rounded-full bg-light-on-surface hover:bg-green-forest text-white pl-4 pr-1.5 py-1.5 inline-flex items-center gap-2 text-xs font-semibold shadow-[0_6px_16px_rgba(18,19,21,0.16)] transition-colors shrink-0">
                  <span>Susun Draf Baru</span>
                  <span className="w-6 h-6 rounded-full bg-green-primary text-white inline-flex items-center justify-center shrink-0" aria-hidden="true">
                    <IkonTambahKecil />
                  </span>
                </button>
              </div>
              <Daftar items={menurut("draf")} kolom="md:grid-cols-2 xl:grid-cols-3" lebar="md:col-span-2 xl:col-span-3" kosong={'Belum ada draf penawaran. Klik "Susun Draf Baru" untuk memulai.'}>
                {(o) => <KartuDraf key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>

            <section id="view-persetujuan" hidden={tab !== "persetujuan"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonPerisai />} judul="Menunggu Persetujuan Petani" keterangan="Persetujuan mengikat pada harga, volume, dan pembeli yang tertera." lencana="Kontrol Mutlak Petani" />
              <Daftar items={menurut("persetujuan")} kosong="Semua penawaran sudah ditindaklanjuti. Tidak ada yang menunggu persetujuan.">
                {(o) => <KartuPersetujuan key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>

            <section id="view-terkirim" hidden={tab !== "terkirim"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonKirimJudul />} judul="Penawaran Terkirim" keterangan="Status pengiriman teknis dipisahkan dari respons pembeli." lencana="Menunggu Respons Pembeli" />
              <Daftar items={menurut("terkirim")} kosong="Tidak ada penawaran yang sedang menunggu respons pembeli.">
                {(o) => <KartuTerkirim key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>

            <section id="view-negosiasi" hidden={tab !== "negosiasi"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonPesanJudul />} judul="Negosiasi Penawaran" keterangan="Bandingkan penawaran awal dan balasan pembeli. Keputusan akhir tetap di tangan petani." lencana="Keputusan Akhir Petani" />
              <Daftar items={menurut("negosiasi")} kosong="Tidak ada penawaran dalam tahap negosiasi.">
                {(o) => <KartuNegosiasi key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>

            <section id="view-kesepakatan" hidden={tab !== "kesepakatan"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonCentangBulat />} judul="Kesepakatan Penjualan" keterangan={<>Disetujui kedua pihak. Tahap armada dan pelunasan berlanjut di <strong>Jadwal &amp; Pengiriman</strong>.</>} lencana="Siap ke Jadwal & Pengiriman" />
              <Daftar items={menurut("kesepakatan")} kosong="Belum ada kesepakatan penjualan yang disetujui kedua pihak.">
                {(o) => <KartuKesepakatan key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>
          </main>
        </div>
      </div>

      <DetailPenawaran
        o={daftar.find((o) => o.id === idDetail)}
        onTutup={() => setIdDetail(null)}
        onPindah={pindah}
        onBalas={balas}
      />
      <FormDraf terbuka={formTerbuka} onTutup={() => setFormTerbuka(false)} onSimpan={simpanDraf} />
      <div hidden={!toast} className="fixed top-6 right-6 z-50 rounded-full bg-green-forest text-white px-lg py-sm text-xs font-semibold shadow-xl border border-white/15">{toast}</div>
    </div>
  );
}
