"use client";

import Link from "next/link";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import { formatRp, metaPenawaran, type Offer, type Status } from "./data";
import { IkonEmail, IkonTitikTiga, IkonWa } from "./ikon";

export type Aksi = {
  onDetail: (id: string) => void;
  onPindah: (o: Offer, status: Status) => void;
  sibuk?: boolean;
};

export function TombolKirim({
  o,
  ringkas = false,
}: {
  o: Offer;
  ringkas?: boolean;
}) {
  const wa = tautanWa(o.phone, o.pesan);
  const surel = tautanEmail(o.email, o.pesan);

  if (!wa && !surel) {
    return (
      <Link
        href="/dasbor/jaringan-pembeli"
        className="inline-flex items-center gap-1 rounded-full border border-[#3D8B40]/35 bg-[#3D8B40]/5 px-3 py-1.5 text-xs font-semibold text-[#27642A] transition-colors hover:bg-[#3D8B40]/10"
      >
        Isi kontak dulu
      </Link>
    );
  }

  const cls = ringkas
    ? "inline-flex items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917]/35 hover:bg-[#F6F8F5]"
    : "inline-flex items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-white px-3 py-1.5 text-xs font-semibold text-[#161917] transition-colors hover:border-[#161917]/35 hover:bg-[#F6F8F5]";

  return (
    <>
      {wa && (
        <a className={cls} href={wa} target="_blank" rel="noreferrer">
          <IkonWa />
          <span>WhatsApp</span>
        </a>
      )}
      {surel && (
        <a className={cls} href={surel} target="_blank" rel="noreferrer">
          <IkonEmail />
          <span>Email</span>
        </a>
      )}
    </>
  );
}

export function KartuPenawaranMobile({
  o,
  onDetail,
  onBukaMenu,
  menuTerbuka,
}: {
  o: Offer;
  onDetail: (id: string) => void;
  onBukaMenu: (trigger: HTMLButtonElement, o: Offer) => void;
  menuTerbuka: boolean;
}) {
  const st = metaPenawaran(o);
  const jejakRingkas: string[] = [];
  if (o.hargaTawar !== null && o.status !== "kesepakatan") {
    jejakRingkas.push(`Tawar ${formatRp(o.hargaTawar)}/kg`);
  }
  if (o.dikirim) {
    jejakRingkas.push(`Dikirim ${o.dikirim}`);
  } else if (o.disetujui) {
    jejakRingkas.push(`Disetujui ${o.disetujui}`);
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5]/50 p-3.5">
      {/* Baris 1: ID + Status + menu aksi ⋮ */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDetail(o.id)}
            className="inline-flex shrink-0 cursor-pointer items-center rounded-full border border-[#E5E8E3] bg-white px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#161917] transition-colors hover:border-[#3D8B40]/45 hover:text-[#27642A]"
          >
            {o.id}
          </button>
          <span
            className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${st.cls}`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`}
              aria-hidden="true"
            />
            <span className="truncate">{st.label}</span>
          </span>
        </div>

        <button
          type="button"
          data-row-menu-btn=""
          aria-haspopup="menu"
          aria-expanded={menuTerbuka}
          aria-label={`Menu aksi untuk ${o.pembeli}`}
          onClick={(e) => {
            e.stopPropagation();
            onBukaMenu(e.currentTarget, o);
          }}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center self-start rounded-full border border-[#E5E8E3] bg-white text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.03)] transition-colors hover:border-[#161917]/35"
        >
          <IkonTitikTiga />
        </button>
      </div>

      {/* Baris 2: Pembeli & lokasi */}
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => onDetail(o.id)}
          className="m-0 block max-w-full cursor-pointer truncate text-left font-rubik text-[14px] font-bold leading-snug text-[#161917] transition-colors hover:text-[#27642A]"
        >
          {o.pembeli}
        </button>
        <p className="m-0 mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] text-[#525652]">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              o.status === "kesepakatan" || o.status === "terkirim"
                ? "bg-[#3D8B40]"
                : o.status === "ditolak"
                  ? "bg-[#B3261E]"
                  : "bg-[#161917]"
            }`}
            aria-hidden="true"
          />
          <span className="truncate">{o.lokasiPembeli}</span>
        </p>
      </div>

      {/* Baris 3: Kotak putih 2x2 seimbang (tanpa teks terpotong) */}
      <div className="rounded-xl border border-[#E5E8E3] bg-white px-3 py-2.5 tabular-nums">
        <div className="grid grid-cols-2 gap-3 pb-2.5">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
              Komoditas
            </span>
            <span className="mt-0.5 block truncate text-[13px] font-bold leading-tight text-[#161917]">
              {o.komoditas}
            </span>
          </div>
          <div className="min-w-0 text-right">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
              Nilai Total
            </span>
            <span
              className={`mt-0.5 block text-[13px] font-bold leading-tight ${
                o.status === "kesepakatan"
                  ? "text-[#27642A]"
                  : "text-[#161917]"
              }`}
            >
              {formatRp(o.harga * o.volume)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-[#E5E8E3] pt-2.5">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
              Volume &amp; Harga
            </span>
            <span className="mt-0.5 block text-xs font-semibold leading-tight text-[#161917]">
              {`${o.volume.toLocaleString("id-ID")} kg`}
              <span className="font-normal text-[#858585]"> · </span>
              <span className="font-medium text-[#525652]">
                {`${formatRp(o.harga)}/kg`}
              </span>
            </span>
          </div>
          <div className="min-w-0 text-right">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
              {o.diterima ? "Diterima" : "Dibutuhkan"}
            </span>
            <span className="mt-0.5 block text-xs font-semibold leading-tight text-[#161917]">
              {o.diterima ?? o.tanggalButuh}
            </span>
          </div>
        </div>
      </div>

      {/* Baris 4 (opsional): catatan tanggal / harga tawar utuh tanpa terpotong */}
      {jejakRingkas.length > 0 && (
        <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 px-0.5 text-[11px] font-medium tabular-nums text-[#525652]">
          {jejakRingkas.map((teks, i) => (
            <span key={teks} className="inline-flex items-center gap-2">
              {i > 0 && (
                <span className="text-[#ACB3AB]" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{teks}</span>
            </span>
          ))}
        </p>
      )}
    </article>
  );
}
