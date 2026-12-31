"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { huruf, kg, PILL, rp, WARNA, type Persetujuan } from "./sambung";

function DaftarPeringkat({ p }: { p: any }) {
  if (!p) {
    return (
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-[#E5E8E3] bg-[#F7F8F7]/70 px-3 py-5 text-center">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#858585] ring-1 ring-inset ring-[#EFEFEF]"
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
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
        </span>
        <p className="m-0 text-[11px] leading-snug text-[#3F4142]">
          Belum ada hasil. Tanya agen untuk melihat peringkat tujuan jual.
        </p>
      </div>
    );
  }

  const top = p.ranking.slice(0, 3);
  const maks = Math.max(...top.map((r: any) => r.netPerKg), 1);

  return (
    <div className="flex flex-col divide-y divide-[#EFEFEF]">
      {top.map((r: any, i: number) => (
        <div
          key={i}
          className={`${i === 0 ? "pb-2.5" : i === top.length - 1 ? "pt-2.5" : "py-2.5"} flex flex-col gap-1.5`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${WARNA[i] ?? "bg-[#858585]"}`}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold leading-tight text-[#121315]">
                  {huruf(r.admin2)}
                </div>
                <div
                  className={`text-[10.5px] leading-snug ${
                    r.belowMin ? "font-medium text-[#C62828]" : "text-[#858585]"
                  }`}
                >
                  {`Prioritas #${i + 1}${r.belowMin ? " · di bawah harga minimal" : ""}`}
                </div>
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <div
                className={`text-xs font-bold leading-tight ${
                  i === 0 ? "text-[#3F7F20]" : "text-[#121315]"
                }`}
              >
                {`${rp(r.netPerKg)}/kg`}
              </div>
              <div className="text-[10px] font-medium text-[#858585]">
                {`Usulan ${rp(r.suggestedPrice)}`}
              </div>
            </div>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F7F8F7] ring-1 ring-inset ring-[#EFEFEF]">
            <div
              className={`h-full rounded-full ${WARNA[i] ?? "bg-[#858585]"}`}
              style={{ width: `${Math.max(5, (r.netPerKg / maks) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function BarisDraf({ baris }: { baris: Persetujuan["baris"] }) {
  if (!baris) {
    return (
      <p className="m-0 rounded-xl border border-dashed border-white/15 bg-white/[0.04] px-3 py-2.5 text-[11px] leading-snug text-white/75">
        Draf penawaran dari agen akan muncul di sini.
      </p>
    );
  }
  return (
    <div className="flex flex-col divide-y divide-white/10">
      {baris.map(([kiri, kanan], i) => (
        <div
          key={i}
          className={`${i === 0 ? "pb-2" : i === baris.length - 1 ? "pt-2" : "py-2"} flex items-center justify-between gap-2`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                i === 0
                  ? "bg-[#57A530]"
                  : "border border-white/20 bg-white/10"
              }`}
            >
              {i + 1}
            </span>
            <span className="truncate text-[11.5px] font-medium text-white/90">
              {kiri}
            </span>
          </div>
          <span className="shrink-0 text-[11.5px] font-bold tabular-nums text-white">
            {kanan}
          </span>
        </div>
      ))}
    </div>
  );
}

type Props = {
  peringkat: any;
  stok: Record<string, number | null>;
  ditawarkan?: Record<string, number>;
  persetujuan: Persetujuan;
  keluaran: ReactNode;
  bisaPutus: boolean;
  putuskan: (isiBody: object) => void;
  sesuaikan: () => void;
  disematkan: boolean;
  setDisematkan: (v: boolean) => void;
  sibuk?: boolean;
};

export function PanelAnalitik({
  peringkat: p,
  stok,
  ditawarkan = {},
  persetujuan,
  bisaPutus,
  putuskan,
  sesuaikan,
  disematkan,
  setDisematkan,
  keluaran,
  sibuk = false,
}: Props) {
  const stokKg = stok[p?.commodity] ?? null;
  const ditawarkanKg = persetujuan.aktif
    ? (ditawarkan[persetujuan.baris?.[1]?.[0].trim().toLowerCase() ?? ""] ?? 0)
    : 0;
  const top = p?.ranking.slice(0, 3) ?? [];
  const gayaTombol: CSSProperties = {
    opacity: bisaPutus ? 1 : 0.45,
    cursor: bisaPutus ? "pointer" : "not-allowed",
  };
  const maskot = useRef<HTMLButtonElement>(null);
  const mata = useRef<HTMLSpanElement>(null);

  // Mata mengikuti kursor; diubah lewat ref supaya tidak merender ulang tiap gerakan.
  useEffect(() => {
    const gerak = (e: MouseEvent) => {
      const rect = maskot.current?.getBoundingClientRect();
      if (!rect || !mata.current || rect.width === 0 || rect.height === 0)
        return;
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const sudut = Math.atan2(dy, dx);
      const jarak = Math.min(Math.hypot(dx, dy) / 28, 1);
      mata.current.style.transform = `translate(${(Math.cos(sudut) * 5 * jarak).toFixed(2)}px, ${(Math.sin(sudut) * 3 * jarak).toFixed(2)}px)`;
    };
    document.addEventListener("mousemove", gerak);
    return () => document.removeEventListener("mousemove", gerak);
  }, []);

  const adaPerhatian = sibuk || !!persetujuan.aktif;

  return (
    <div
      id="right-dock-wrapper"
      className="group xl:fixed xl:right-5 xl:top-1/2 xl:z-40 xl:flex xl:-translate-y-1/2 xl:items-center"
    >
      <div
        id="right-analytics-drawer"
        className={`flex flex-col gap-3 ${
          disematkan ? "xl:flex" : "xl:hidden"
        } xl:absolute xl:right-full xl:top-1/2 xl:max-h-[84dvh] xl:w-[360px] xl:-translate-y-1/2 xl:overflow-y-auto xl:pr-2.5 xl:group-hover:flex`}
      >
        <section
          id="map-floating-popover"
          className="flex flex-col gap-3.5 rounded-[20px] border border-[#EFEFEF] bg-white/95 p-4 shadow-[0_12px_36px_rgba(18,19,21,0.12)] backdrop-blur-md xl:ring-1 xl:ring-[#121315]/5"
        >
          {/* Header Hasil Analisis */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
                aria-hidden="true"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3v18h18" />
                  <path d="m19 9-5 5-4-4-3 3" />
                </svg>
              </span>
              <span
                id="popover-title"
                className="font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]"
              >
                Hasil Analisis
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                id="popover-badge"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#57A530]/30 bg-[#57A530]/5 px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#3F7F20]"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#57A530]"
                  aria-hidden="true"
                />
                <span>{p ? `Volume ${kg(p.volumeKg)}` : "Siaga"}</span>
              </span>
              {disematkan && (
                <button
                  type="button"
                  onClick={() => setDisematkan(false)}
                  aria-label="Sembunyikan panel analitik"
                  className="hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142] transition-colors hover:bg-[#121315] hover:text-white xl:inline-flex"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Peringkat tujuan */}
          <div id="popover-list">
            <DaftarPeringkat p={p} />
          </div>

          {/* Catatan tanggal / usang / asumsi */}
          {(p?.priceDate || p?.usang || p) && (
            <div className="flex flex-col gap-1.5">
              {p?.priceDate && (
                <p className="m-0 text-[10.5px] leading-snug text-[#858585]">
                  {`Data harga per ${p.oldestPriceDate && p.oldestPriceDate !== p.priceDate ? `${p.oldestPriceDate} s.d. ` : ""}${p.priceDate}`}
                </p>
              )}
              {p?.usang && (
                <p
                  role="alert"
                  className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-2.5 py-1.5 text-[10.5px] font-semibold leading-snug text-[#C62828]"
                >
                  Sebagian kota memakai data harga LAMA (lebih dari 62 hari).
                  Jangan dipakai sebagai harga sekarang.
                </p>
              )}
              {p && (
                <p className="m-0 rounded-xl border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-1.5 text-[10px] leading-snug text-[#3F4142]">
                  INDIKATIF: harga per kg dan usulan memakai ASUMSI susut,
                  faktor grosir, dan ongkos angkut.
                </p>
              )}
            </div>
          )}

          {/* 3 ubin ringkasan harga */}
          <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
            {[
              ["Stok", stokKg != null ? kg(stokKg) : "—"],
              [
                top[0]?.basis === "retail_x_factor"
                  ? "Grosir (ASUMSI)"
                  : "Grosir",
                top[0] ? rp(top[0].referencePrice) : "—",
              ],
              ["Eceran", top[0] ? rp(top[0].retailPrice) : "—"],
            ].map(([label, nilai]) => (
              <div
                key={label}
                className="min-w-0 rounded-xl border border-[#EFEFEF] bg-[#F7F8F7]/75 px-2 py-2"
              >
                <div className="truncate text-[9.5px] font-semibold uppercase tracking-wide text-[#858585]">
                  {label}
                </div>
                <div className="mt-0.5 truncate text-xs font-bold text-[#121315]">
                  {nilai}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
            <span className="truncate text-[#858585]">
              {p
                ? `Grosir & eceran: ${huruf(top[0]?.admin2 ?? "")}`
                : "Bandingkan harga tiap wilayah"}
            </span>
            <Link
              href="/dasbor/analisis-pasar"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#3F7F20] hover:underline"
            >
              <span>Detail harga</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Kartu Persetujuan Draf (Obsidian-to-Forest Signature Card) */}
          <div
            id="persetujuan-card"
            className="relative flex flex-col gap-3 overflow-hidden rounded-[16px] border border-white/10 bg-gradient-to-br from-[#121315] via-[#121315] to-[#252C24] p-3.5 text-white shadow-[0_10px_24px_rgba(18,19,21,0.18)]"
          >
            <div
              className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#57A530]/25 text-[#9BE08A]"
                  aria-hidden="true"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                </span>
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-white">
                  Persetujuan Draf
                </span>
              </div>
              <span id="approval-status-pill" className={PILL[persetujuan.nada]}>
                {persetujuan.label}
              </span>
            </div>

            <div className="relative z-10">
              <BarisDraf baris={persetujuan.baris} />
            </div>

            {ditawarkanKg > 0 && (
              <p
                role="status"
                className="relative z-10 m-0 rounded-xl border border-amber-300/40 bg-amber-400/15 px-2.5 py-1.5 text-[10.5px] font-medium leading-snug text-amber-100"
              >
                Sedang ditawarkan {kg(ditawarkanKg)} ke pembeli lain (stok belum
                dikunci).
              </p>
            )}

            {persetujuan.pesan && (
              <div className="relative z-10 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[11px] text-white">
                <div className="mb-1 text-[9.5px] font-semibold uppercase tracking-wider text-white/60">
                  Isi pesan
                </div>
                <p className="m-0 whitespace-pre-wrap break-words leading-relaxed text-white/90">
                  {persetujuan.pesan}
                </p>
              </div>
            )}

            <div className="relative z-10 flex flex-col gap-2.5 border-t border-white/10 pt-2.5">
              {keluaran}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  data-approval-action="approved"
                  className="approval-action-btn rounded-full bg-[#3F7F20] py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#4A9128]"
                  onClick={() => putuskan({ decision: "approve" })}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Setujui
                </button>
                <button
                  type="button"
                  data-approval-action="revision"
                  className="approval-action-btn rounded-full border border-white/20 bg-white/10 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
                  onClick={sesuaikan}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Sesuaikan
                </button>
                <button
                  type="button"
                  data-approval-action="rejected"
                  className="approval-action-btn rounded-full border border-white/20 bg-transparent py-1.5 text-[11px] font-semibold text-white/85 transition-colors hover:border-[#C62828]/50 hover:bg-[#C62828]/20 hover:text-red-100"
                  onClick={() => putuskan({ decision: "reject" })}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Tolak
                </button>
              </div>
              <p
                id="approval-feedback"
                className="m-0 text-[10px] leading-snug text-white/70"
              >
                {persetujuan.umpan}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Tombol maskot mengambang desktop (xl+) */}
      <button
        id="agent-mascot-trigger"
        type="button"
        title="Panel Analitik Cepat"
        aria-label="Buka Panel Analitik Cepat"
        className="relative hidden h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-white/15 bg-[#121315] shadow-[0_14px_34px_rgba(18,19,21,0.24)] transition-transform duration-150 hover:scale-105 xl:flex"
        ref={maskot}
        aria-expanded={disematkan}
        onClick={() => setDisematkan(!disematkan)}
      >
        {adaPerhatian && (
          <span
            className={`absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full ring-2 ring-white ${
              persetujuan.aktif ? "bg-[#57A530]" : "animate-pulse bg-[#57A530]"
            }`}
            aria-hidden="true"
          />
        )}
        <span
          className="flex h-5 w-8 items-center justify-center overflow-hidden rounded-full bg-white shadow-inner"
          aria-hidden="true"
        >
          <span
            id="mascot-eyes"
            className="flex items-center gap-1.5 transition-transform duration-75 ease-out"
            ref={mata}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#121315]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#121315]" />
          </span>
        </span>
      </button>
    </div>
  );
}
