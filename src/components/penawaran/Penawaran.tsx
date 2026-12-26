"use client";

import Link from "next/link";
import { useState, type ReactNode, useTransition } from "react";
import { setujuiPenawaran, tandaiTerkirim, ubahPenawaran } from "@/app/dasbor/jaringan-pembeli/actions";
import { type Offer, type Status, type Tab } from "./data";
import { DetailPenawaran } from "./DetailPenawaran";
import { KartuKesepakatan, KartuNegosiasi, KartuPersetujuan, KartuTerkirim, type Aksi } from "./KartuPenawaran";
import { Ringkasan } from "./Ringkasan";
import { TabKategori } from "./TabKategori";
import { TabelPenawaran } from "./TabelPenawaran";
import { IkonCentangBulat, IkonJam, IkonKirimJudul, IkonMenu, IkonPerisai, IkonPesanJudul } from "./ikon";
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

// <dialog> bawaan: fokus terkunci di dalam dan Esc menutup.
function FormBalasan({ o, tutup }: { o: Offer; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const isian = "w-full rounded-2xl border border-line px-3 py-2 text-xs";
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={tutup} aria-label="Balasan Pembeli"
      className="balasan w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-line bg-white p-5 text-light-on-surface backdrop:bg-green-forest/45">
      <form className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await ubahPenawaran(o.nomor, "negosiasi", f);
            if (r.ok) tutup();
            else setGalat(("galat" in r && r.galat) || "Gagal menyimpan.");
          });
        }}>
        <h2 className="m-0 text-[16px] font-bold">Balasan {o.pembeli}</h2>
        <label className="flex flex-col gap-1.5 font-semibold">Isi balasan
          <textarea name="reply_message" required maxLength={1000} rows={4} defaultValue={o.balasan ?? ""} className={isian} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold">Harga tawar per kg (Rp, kosongkan jika tidak menawar)
          <input name="counter_price" type="number" min="1" step="any" defaultValue={o.hargaTawar ?? ""} className={isian} />
        </label>
        {galat && <p role="alert" className="m-0 text-price-down">{galat}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={tutup} className="rounded-full border border-line px-4 py-2 font-semibold">Batal</button>
          <button type="submit" disabled={sibuk} className="rounded-full bg-light-on-surface text-white px-5 py-2 font-semibold disabled:opacity-50">Simpan</button>
        </div>
      </form>
    </dialog>
  );
}

function FormSepakat({ o, tutup }: { o: Offer; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={tutup} aria-label="Tandai Sepakat"
      className="balasan w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-line bg-white p-5 text-light-on-surface backdrop:bg-green-forest/45">
      <form className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await ubahPenawaran(o.nomor, "kesepakatan", f);
            if (r.ok) tutup();
            else setGalat(("galat" in r && r.galat) || "Gagal menyimpan.");
          });
        }}>
        <h2 className="m-0 text-[16px] font-bold">Sepakat dengan {o.pembeli}</h2>
        <p className="m-0">{o.komoditas}</p>
        <label className="flex flex-col gap-1.5 font-semibold">Tanggal kirim
          <input name="need_date" type="date" required min={hariIni} defaultValue={hariIni} className="w-full rounded-2xl border border-line px-3 py-2 text-xs" />
        </label>
        {galat && <p role="alert" className="m-0 text-price-down">{galat}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={tutup} className="rounded-full border border-line px-4 py-2 font-semibold">Batal</button>
          <button type="submit" disabled={sibuk} className="rounded-full bg-light-on-surface text-white px-5 py-2 font-semibold disabled:opacity-50">Simpan</button>
        </div>
      </form>
    </dialog>
  );
}

export function Penawaran({ daftar, hariIni }: { daftar: Offer[]; hariIni: string }) {
  const [tab, setTab] = useState<Tab>("semua");
  const [idDetail, setIdDetail] = useState<string | null>(null);
  const [menuTerbuka, setMenuTerbuka] = useState(false);
  const [galat, setGalat] = useState("");
  const [dibalas, setDibalas] = useState<Offer | null>(null);
  const [disepakati, setDisepakati] = useState<Offer | null>(null);

  async function pindah(o: Offer, status: Status) {
    if (status === "negosiasi") return setDibalas(o);
    if (status === "kesepakatan") return setDisepakati(o);
    if (status === "ditolak" && !window.confirm(`Tolak penawaran ${o.komoditas} untuk ${o.pembeli}?`)) return;
    const r =
      status === "disetujui" ? await setujuiPenawaran(o.prospek, o.pesan, undefined, o.nomor)
      : status === "terkirim" ? await tandaiTerkirim(o.nomor)
      : await ubahPenawaran(o.nomor, status);
    setGalat(r.ok ? "" : ("galat" in r && typeof r.galat === "string" ? r.galat : "Gagal menyimpan perubahan."));
  }

  const aksi: Aksi = { onDetail: setIdDetail, onPindah: pindah };
  const menurut = (s: Status) => daftar.filter((o) => o.status === s);
  const disetujui = daftar.filter((o) => o.status === "disetujui" || o.status === "terkirim");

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
                  <span className="font-bold text-light-on-surface tabular-nums text-xs">{hariIni}</span>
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
          <TabKategori aktif={tab} daftar={daftar} onPilih={setTab} />
          {galat && <p role="alert" className="m-0 text-xs text-price-down">{galat}</p>}

          <main id="offer-workspace-main" className="flex flex-col gap-lg">
            <section id="view-semua" hidden={tab !== "semua"} className="flex flex-col gap-md">
              <TabelPenawaran daftar={daftar} onDetail={setIdDetail} />
            </section>

            <section id="view-persetujuan" hidden={tab !== "persetujuan"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonPerisai />} judul="Menunggu Persetujuan Petani" keterangan="Persetujuan mengikat pada harga, volume, dan pembeli yang tertera." lencana="Kontrol Mutlak Petani" />
              <Daftar items={menurut("persetujuan")} kosong="Semua penawaran sudah ditindaklanjuti. Tidak ada yang menunggu persetujuan.">
                {(o) => <KartuPersetujuan key={o.id} o={o} {...aksi} />}
              </Daftar>
            </section>

            <section id="view-disetujui" hidden={tab !== "disetujui"} className="flex flex-col gap-md">
              <JudulBagian ikon={<IkonKirimJudul />} judul="Penawaran Disetujui" keterangan="Disetujui belum berarti terkirim. Kirim lewat WhatsApp atau email, lalu tandai sudah dikirim atau catat balasan pembeli." lencana="Menunggu Dikirim" />
              <Daftar items={disetujui} kosong="Belum ada penawaran yang disetujui.">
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

      {dibalas && <FormBalasan o={dibalas} tutup={() => setDibalas(null)} />}

      {disepakati && <FormSepakat o={disepakati} tutup={() => setDisepakati(null)} />}
      <DetailPenawaran o={daftar.find((o) => o.id === idDetail)} onTutup={() => setIdDetail(null)} onPindah={pindah} />
    </div>
  );
}
