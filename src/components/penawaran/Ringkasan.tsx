import type { ReactNode } from "react";
import type { Offer, Status } from "./data";
import { IkonBerkas, IkonCentangKpi, IkonJamKpi, IkonKirim, IkonPesan } from "./ikon";

const KARTU =
  "group relative rounded-caption bg-gradient-to-b from-white to-light-surface-variant/40 border border-line px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-green-primary/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all";
const BULAT =
  "w-7 h-7 rounded-full bg-light-surface-variant border border-line text-light-on-surface inline-flex items-center justify-center shrink-0 group-hover:bg-green-primary group-hover:border-green-primary group-hover:text-white transition-colors";
const JUDUL = "text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant";
const ANGKA = "font-headline font-bold text-2xl text-light-on-surface tabular-nums leading-none m-0";
const CATATAN = "text-[11px] font-medium text-light-on-surface-variant";
const HIAS = "pointer-events-none absolute inset-0";

type Props = {
  kelas: string; hias: ReactNode; judul: string; kelasJudul: string; kelasBulat: string;
  ikon: ReactNode; angka: number; kelasAngka: string; catatan: ReactNode;
};

function Kartu({ kelas, hias, judul, kelasJudul, kelasBulat, ikon, angka, kelasAngka, catatan }: Props) {
  return (
    <article className={kelas}>
      {hias}
      <div className="relative z-10 flex items-center justify-between gap-xs">
        <span className={kelasJudul}>{judul}</span>
        <span className={kelasBulat} aria-hidden="true">{ikon}</span>
      </div>
      <div className="relative z-10 flex items-baseline justify-between gap-xs">
        <p className={kelasAngka}>{angka}</p>
        {catatan}
      </div>
    </article>
  );
}

export function Ringkasan({ daftar }: { daftar: Offer[] }) {
  const jumlah = (...s: Status[]) => daftar.filter((o) => s.includes(o.status)).length;
  const biasa = { kelas: KARTU, kelasJudul: JUDUL, kelasBulat: BULAT, kelasAngka: ANGKA };
  return (
    <section id="penawaran-ringkasan" aria-label="Ringkasan Penawaran" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-sm">
      <Kartu
        {...biasa}
        judul="Total Penawaran"
        ikon={<IkonBerkas />}
        angka={daftar.length}
        hias={<div className={`${HIAS} bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]`} aria-hidden="true" />}
        catatan={<span className={CATATAN}>arsip</span>}
      />
      <Kartu
        {...biasa}
        judul="Perlu Persetujuan"
        ikon={<IkonJamKpi />}
        angka={jumlah("persetujuan")}
        hias={<div className={`${HIAS} bg-[radial-gradient(120px_circle_at_92%_8%,rgba(37,44,36,0.06),transparent_72%)]`} aria-hidden="true" />}
        catatan={
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-light-on-surface-variant">
            <span className="w-1.5 h-1.5 rounded-full bg-light-on-surface" aria-hidden="true" />tinjau
          </span>
        }
      />
      <Kartu
        {...biasa}
        judul="Disetujui"
        ikon={<IkonKirim />}
        angka={jumlah("disetujui", "terkirim")}
        hias={<div className={`${HIAS} bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]`} aria-hidden="true" />}
        catatan={<span className={CATATAN}>disetujui petani</span>}
      />
      <Kartu
        kelas="group relative rounded-caption bg-gradient-to-b from-white to-green-primary/[0.03] border border-green-primary/25 px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_12px_rgba(87,165,48,0.06)] hover:-translate-y-0.5 hover:border-green-primary/55 hover:shadow-[0_8px_20px_rgba(87,165,48,0.12)] transition-all"
        judul="Menunggu Balasan"
        kelasJudul="text-[11px] font-semibold uppercase tracking-wider text-light-primary"
        kelasBulat="w-7 h-7 rounded-full bg-green-primary text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
        ikon={<IkonPesan />}
        angka={jumlah("terkirim")}
        kelasAngka={ANGKA}
        hias={<div className={`${HIAS} bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.12),transparent_72%)]`} aria-hidden="true" />}
        catatan={
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-light-primary">
            <span className="w-1.5 h-1.5 rounded-full bg-green-primary" aria-hidden="true" />aktif
          </span>
        }
      />
      <Kartu
        kelas="col-span-2 sm:col-span-1 relative rounded-caption bg-gradient-to-br from-light-on-surface via-green-forest to-green-olive border border-light-on-surface text-light-on-primary px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_8px_22px_rgba(18,19,21,0.18)] hover:-translate-y-0.5 transition-all"
        judul="Kesepakatan"
        kelasJudul="text-[11px] font-semibold uppercase tracking-wider text-light-on-primary/85"
        kelasBulat="w-7 h-7 rounded-full bg-green-primary text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.38)]"
        ikon={<IkonCentangKpi />}
        angka={jumlah("kesepakatan")}
        kelasAngka="font-headline font-bold text-2xl text-light-on-primary tabular-nums leading-none m-0"
        hias={
          <>
            <div className={`${HIAS} bg-[radial-gradient(130px_circle_at_90%_12%,rgba(87,165,48,0.30),transparent_70%)]`} aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-8 -right-8 w-24 h-24 rounded-full border border-white/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-4 -right-4 w-14 h-14 rounded-full border border-white/10" aria-hidden="true" />
          </>
        }
        catatan={<span className="text-[11px] font-medium text-light-on-primary/75">disetujui</span>}
      />
    </section>
  );
}
