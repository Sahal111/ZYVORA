import type { ReactNode } from "react";
import type { Offer, Status } from "./data";
import {
  IkonBerkas,
  IkonCentangKpi,
  IkonJamKpi,
  IkonKirim,
  IkonPesan,
} from "./ikon";

const KARTU_BIASA =
  "group relative flex min-w-0 flex-col justify-between gap-2 rounded-[16px] border border-[#EFEFEF] bg-white p-3 shadow-[0_1px_2px_rgba(23,25,24,0.04)] transition-all hover:border-[#57A530]/50 sm:gap-3 sm:rounded-[20px] sm:p-4";
const BULAT_GELAP =
  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white transition-colors group-hover:bg-[#57A530] sm:h-8 sm:w-8";
const JUDUL =
  "min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-[#3F4142] sm:text-xs";
const ANGKA =
  "m-0 font-rubik text-lg font-bold leading-none tabular-nums text-[#121315] sm:text-[22px]";

function Kartu({
  judul,
  labelHp,
  ikon,
  angka,
  catatan,
}: {
  judul: string;
  labelHp?: string;
  ikon: ReactNode;
  angka: number;
  catatan: ReactNode;
}) {
  return (
    <article className={KARTU_BIASA}>
      <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
        <span className={JUDUL}>
          {labelHp ? (
            <>
              <span className="sm:hidden">{labelHp}</span>
              <span className="hidden sm:inline">{judul}</span>
            </>
          ) : (
            judul
          )}
        </span>
        <span className={BULAT_GELAP} aria-hidden="true">
          <span className="scale-[0.82] sm:scale-100 inline-flex">{ikon}</span>
        </span>
      </div>
      <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
        <p className={ANGKA}>{angka}</p>
        <div className="flex shrink-0 items-center justify-between gap-1 sm:shrink">
          {catatan}
        </div>
      </div>
    </article>
  );
}

export function Ringkasan({ daftar }: { daftar: Offer[] }) {
  const jumlah = (...s: Status[]) =>
    daftar.filter((o) => s.includes(o.status)).length;

  return (
    <section
      id="penawaran-ringkasan"
      aria-label="Ringkasan Penawaran"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5"
    >
      <Kartu
        judul="Total Penawaran"
        labelHp="Total"
        ikon={<IkonBerkas />}
        angka={daftar.length}
        catatan={
          <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142] sm:px-2.5 sm:text-xs">
            <span className="sm:hidden">Arsip</span>
            <span className="hidden sm:inline">Semua Arsip</span>
          </span>
        }
      />

      <Kartu
        judul="Persetujuan"
        ikon={<IkonJamKpi />}
        angka={jumlah("persetujuan")}
        catatan={
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2 py-0.5 text-[10px] font-semibold text-[#121315] sm:gap-1.5 sm:px-2.5 sm:text-xs">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#121315]"
              aria-hidden="true"
            />
            <span className="sm:hidden">Tinjau</span>
            <span className="hidden sm:inline">Perlu Tinjau</span>
          </span>
        }
      />

      <Kartu
        judul="Disetujui"
        ikon={<IkonKirim />}
        angka={jumlah("disetujui", "terkirim")}
        catatan={
          <span className="truncate whitespace-nowrap text-[10px] text-[#3F4142] sm:text-xs">
            <span className="sm:hidden">Petani</span>
            <span className="hidden sm:inline">Disetujui petani</span>
          </span>
        }
      />

      <article className={KARTU_BIASA}>
        <div className="flex min-w-0 items-center justify-between gap-1.5 sm:gap-2">
          <span className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-wider text-[#3F7F20] sm:text-xs">
            <span className="sm:hidden">Balasan</span>
            <span className="hidden sm:inline">Menunggu Balasan</span>
          </span>
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white sm:h-8 sm:w-8"
            aria-hidden="true"
          >
            <span className="scale-[0.82] sm:scale-100 inline-flex">
              <IkonPesan />
            </span>
          </span>
        </div>
        <div className="flex items-end justify-between gap-1 sm:flex-col sm:items-stretch sm:gap-1.5">
          <p className={ANGKA}>{jumlah("terkirim")}</p>
          <div className="flex shrink-0 items-center justify-between gap-1 sm:shrink">
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#57A530]/25 bg-[#57A530]/5 px-2 py-0.5 text-[10px] font-semibold text-[#3F7F20] sm:gap-1.5 sm:px-2.5 sm:text-xs">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#57A530]"
                aria-hidden="true"
              />
              Aktif
            </span>
          </div>
        </div>
      </article>

      {/* Kartu gelap Kesepakatan: horizontal pada mobile (< sm), vertikal pada sm+ */}
      <article className="relative col-span-2 flex min-w-0 flex-row items-center justify-between gap-3 overflow-hidden rounded-[16px] bg-gradient-to-br from-[#121315] via-[#121315] to-[#252C24] p-3.5 shadow-[0_8px_20px_rgba(18,19,21,0.14)] sm:flex-col sm:items-stretch sm:justify-between sm:rounded-[20px] sm:p-4 sm:shadow-[0_10px_24px_rgba(18,19,21,0.16)] xl:col-span-1">
        <div
          className="pointer-events-none absolute -bottom-5 -right-5 h-24 w-24 rounded-full border border-white/10 sm:-bottom-6 sm:-right-6 sm:h-28 sm:w-28"
          aria-hidden="true"
        />

        {/* Mobile horizontal (< sm) */}
        <div className="relative z-10 flex min-w-0 items-center gap-3 sm:hidden">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.4)]"
            aria-hidden="true"
          >
            <IkonCentangKpi />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/75">
              Kesepakatan
            </span>
            <div className="mt-0.5 flex items-center gap-2">
              <p className="m-0 font-rubik text-lg font-bold leading-none tabular-nums text-white">
                {jumlah("kesepakatan")}
              </p>
              <span className="whitespace-nowrap text-[11px] text-white/75">
                Siap kirim
              </span>
            </div>
          </div>
        </div>
        <span className="relative z-10 inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white sm:hidden">
          Disetujui
        </span>

        {/* Tablet & Desktop vertikal (sm+) */}
        <div className="relative z-10 hidden min-w-0 items-center justify-between gap-2 sm:flex">
          <span className="min-w-0 truncate text-xs font-semibold uppercase tracking-wider text-white/75">
            Kesepakatan
          </span>
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.4)]"
            aria-hidden="true"
          >
            <IkonCentangKpi />
          </span>
        </div>
        <div className="relative z-10 hidden flex-col gap-1.5 sm:flex">
          <p className="m-0 font-rubik text-[22px] font-bold leading-none tabular-nums text-white">
            {jumlah("kesepakatan")}
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white">
              Disetujui
            </span>
            <span className="whitespace-nowrap text-xs text-white/70">
              Siap kirim
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
