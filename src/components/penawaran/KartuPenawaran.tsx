import Link from "next/link";
import type { ReactNode } from "react";
import { formatRp, type Offer, type Status } from "./data";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import { IkonCentangTombol, IkonPanah } from "./ikon";

export type Aksi = {
  onDetail: (id: string) => void;
  onPindah: (o: Offer, status: Status) => void;
  sibuk?: boolean;
};

const KARTU = "relative rounded-card bg-white border border-line p-md flex flex-col justify-between gap-sm overflow-hidden shadow-[0_3px_14px_rgba(18,19,21,0.04)]";
const UTAMA = "rounded-full bg-light-primary hover:bg-green-hover text-white px-3 py-1 text-[11px] font-semibold shadow-[0_3px_10px_rgba(63,127,32,0.20)] transition-colors disabled:opacity-50";
const UTAMA_IKON = `inline-flex items-center gap-1 ${UTAMA}`;
const TOLAK = "rounded-full border border-price-down/40 bg-white text-price-down px-2.5 py-1 text-[11px] font-semibold hover:bg-price-down/5 transition-colors disabled:opacity-50";
const KOTAK4 = "relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-sm rounded-caption bg-light-surface-variant/75 border border-line p-sm text-[11px]";
const KAKI = "relative z-10 flex items-center justify-between gap-xs pt-xs border-t border-line";
const KAKI_LIPAT = "relative z-10 flex flex-wrap items-center justify-between gap-xs pt-xs border-t border-line";

const Hias = () => (
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(140px_circle_at_95%_8%,rgba(87,165,48,0.06),transparent_72%)]" aria-hidden="true" />
);

function Kepala({ id, info, judul, lencana }: { id: string; info: string; judul: string; lencana: ReactNode }) {
  return (
    <div className="relative z-10 flex items-start justify-between gap-sm">
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-green-primary/5 border border-green-primary/25 px-2 py-0.5 text-[10px] font-bold text-light-primary tabular-nums">{id}</span>
          <span className="text-[10px] font-medium text-light-on-surface-variant truncate">{info}</span>
        </div>
        <h3 className="font-headline text-sm font-bold text-light-on-surface m-0 leading-snug">{judul}</h3>
      </div>
      {lencana}
    </div>
  );
}

const Lencana = ({ teks }: { teks: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-green-forest text-white px-2.5 py-0.5 text-[10px] font-semibold shrink-0">
    <span className="w-1.5 h-1.5 rounded-full bg-green-primary" aria-hidden="true" />
    {teks}
  </span>
);

function Nilai({ label, nilai, warna = "text-light-on-surface", kelas = "tabular-nums", judul }: {
  label: string; nilai: string; warna?: string; kelas?: string; judul?: string;
}) {
  return (
    <div>
      <span className="text-[10px] font-medium text-light-on-surface-variant block">{label}</span>
      <strong className={`text-xs font-bold ${warna} ${kelas}`} title={judul}>{nilai}</strong>
    </div>
  );
}

function TombolDetail({ onClick, teks = "Detail" }: { onClick: () => void; teks?: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded-full border border-line bg-white hover:bg-light-on-surface hover:border-light-on-surface hover:text-white px-2.5 py-1 text-[11px] font-semibold text-light-on-surface transition-all">
      <span>{teks}</span>
      <IkonPanah />
    </button>
  );
}

export function TombolKirim({ o }: { o: Offer }) {
  const wa = tautanWa(o.phone, o.pesan);
  const surel = tautanEmail(o.email, o.pesan);
  if (!wa && !surel)
    return <Link href="/dasbor/jaringan-pembeli" className="text-[11px] font-semibold text-light-primary">Isi kontak dulu</Link>;
  return (
    <>
      {wa && <a className={UTAMA} href={wa} target="_blank" rel="noreferrer">WhatsApp</a>}
      {surel && <a className={UTAMA} href={surel} target="_blank" rel="noreferrer">Email</a>}
    </>
  );
}

const Angka = ({ o }: { o: Offer }) => (
  <div className={KOTAK4}>
    <Nilai label="Volume" nilai={`${o.volume} kg`} />
    <Nilai label="Harga" nilai={`${formatRp(o.harga)}/kg`} />
    <Nilai label="Nilai Total" nilai={formatRp(o.harga * o.volume)} warna="text-light-primary" />
    <Nilai label="Dibutuhkan" nilai={o.tanggalButuh} />
  </div>
);

const Pesan = ({ o }: { o: Offer }) => (
  <p className="relative z-10 m-0 truncate text-[11px] text-light-on-surface-variant" title={o.pesan}>{o.pesan}</p>
);

export function KartuPersetujuan({ o, onDetail, onPindah, sibuk }: { o: Offer } & Aksi) {
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={o.komoditas} judul={o.pembeli} lencana={<Lencana teks="Perlu Tindakan" />} />
      <Angka o={o} />
      <Pesan o={o} />
      <div className={KAKI}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={sibuk} onClick={() => onPindah(o, "ditolak")} className={TOLAK}>Tolak</button>
          <button type="button" disabled={sibuk} onClick={() => onPindah(o, "disetujui")} className={UTAMA_IKON}>
            <span>{sibuk ? "Memproses…" : "Setujui"}</span>
            <IkonCentangTombol />
          </button>
        </div>
      </div>
    </article>
  );
}

export function KartuTerkirim({ o, onDetail, onPindah, sibuk }: { o: Offer } & Aksi) {
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={`Disetujui ${o.disetujui ?? "-"}`} judul={`${o.pembeli} — ${o.komoditas}`} lencana={<Lencana teks={o.status === "terkirim" ? "Ditandai Terkirim" : "Belum Dikirim"} />} />
      <Angka o={o} />
      <Pesan o={o} />
      <div className={KAKI_LIPAT}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <div className="flex flex-wrap items-center gap-1.5">
          <TombolKirim o={o} />
          {o.status === "disetujui" && (
            <button type="button" disabled={sibuk} onClick={() => onPindah(o, "terkirim")} className="rounded-full border border-line bg-white text-light-on-surface px-2.5 py-1 text-[11px] font-semibold hover:border-light-on-surface transition-colors disabled:opacity-50">{sibuk ? "Memproses…" : "Tandai Sudah Dikirim"}</button>
          )}
          <button type="button" onClick={() => onPindah(o, "negosiasi")} className="rounded-full border border-line bg-white text-light-on-surface px-2.5 py-1 text-[11px] font-semibold hover:border-light-on-surface transition-colors">Dibalas, Negosiasi</button>
        </div>
      </div>
    </article>
  );
}

export function KartuNegosiasi({ o, onDetail, onPindah, sibuk }: { o: Offer } & Aksi) {
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={`${o.komoditas} · ${o.volume} kg`} judul={o.pembeli} lencana={<Lencana teks="Negosiasi" />} />
      <Angka o={o} />
      {o.balasan && <p className="m-0 text-xs whitespace-pre-wrap"><b>Balasan:</b> {o.balasan}</p>}
      {o.hargaTawar && <p className="m-0 text-xs font-bold">Harga tawar pembeli: {formatRp(o.hargaTawar)}/kg (bisa diubah saat sepakat)</p>}
      <div className={KAKI_LIPAT}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <div className="flex flex-wrap items-center gap-1.5">
          <TombolKirim o={o} />
          <button type="button" onClick={() => onPindah(o, "negosiasi")} className="rounded-full border border-line bg-white text-light-on-surface px-2.5 py-1 text-[11px] font-semibold hover:border-light-on-surface transition-colors">Catat Balasan</button>
          <button type="button" disabled={sibuk} onClick={() => onPindah(o, "ditolak")} className={TOLAK}>Tolak</button>
          <button type="button" onClick={() => onPindah(o, "kesepakatan")} className={UTAMA_IKON}>
            <span>Sepakat</span>
            <IkonCentangTombol />
          </button>
        </div>
      </div>
    </article>
  );
}

export function KartuKesepakatan({ o, onDetail }: { o: Offer } & Aksi) {
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={o.diterima ? `Diterima ${o.diterima}` : "Disepakati"} judul={`${o.pembeli} — ${o.komoditas}`} lencana={<Lencana teks={o.diterima ? "Selesai, Diterima" : "Kesepakatan Final"} />} />
      <Angka o={o} />
      <div className={KAKI_LIPAT}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <Link href="/dasbor/jadwal-pengiriman" className={UTAMA_IKON}>
          <span>Jadwal &amp; Pengiriman</span>
          <IkonPanah />
        </Link>
      </div>
    </article>
  );
}
