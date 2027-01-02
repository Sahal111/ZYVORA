"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BannerNotif } from "../Notifikasi";
import { huruf, kg, PILL, rp, WARNA, type Persetujuan } from "./sambung";
import { SinarBerpikir } from "./SinarBerpikir";

const PIKIRAN_BERPIKIR = [
  "Mengumpulkan titik peta…",
  "Membaca profil & lahan…",
  "Menarik harga pasar…",
  "Mengecek cuaca wilayah…",
  "Membandingkan kota tujuan…",
  "Menghitung estimasi bersih…",
  "Menyusun rekomendasi…",
];

const BULAN_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function tglSingkat(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!m) return iso;
  return `${Number(m[3])} ${BULAN_ID[Number(m[2]) - 1] ?? m[2]} ${m[1]}`;
}

function DaftarPeringkat({ p, sibuk = false }: { p: any; sibuk?: boolean }) {
  if (!p && sibuk) {
    return (
      <div
        aria-label="Memuat hasil analisis"
        className="flex flex-col gap-2.5"
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-2 rounded-xl border border-[#EFEFEF] bg-white p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="agent-shimmer h-7 w-7 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="agent-shimmer h-3 w-2/3 rounded-full" />
                  <span className="agent-shimmer h-2 w-1/2 rounded-full" />
                </div>
              </div>
              <span className="agent-shimmer h-3.5 w-16 shrink-0 rounded-full" />
            </div>
            <span className="agent-shimmer h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    );
  }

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
    <div className="flex flex-col gap-2">
      {top.map((r: any, i: number) => (
        <div
          key={i}
          className={`flex flex-col gap-2 rounded-xl border p-2.5 transition-colors ${
            i === 0
              ? "border-[#3D8B40]/25 bg-[#EBF5E9]/45"
              : "border-[#E5E8E3] bg-white"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${WARNA[i] ?? "bg-[#858585]"}`}
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold leading-tight text-[#161917]">
                  {huruf(r.admin2)}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <span className="whitespace-nowrap text-[10px] font-medium text-[#525652]">
                    {`Prioritas #${i + 1}`}
                  </span>
                  {r.belowMin && (
                    <span
                      title="Di bawah harga minimal Anda"
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#B3261E]/10 px-1.5 py-0.5 text-[9.5px] font-semibold leading-none text-[#B3261E]"
                    >
                      <span
                        className="h-1 w-1 shrink-0 rounded-full bg-[#E04F47]"
                        aria-hidden="true"
                      />
                      {"< harga min."}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <div
                className={`text-xs font-bold leading-tight ${
                  i === 0 ? "text-[#27642A]" : "text-[#161917]"
                }`}
              >
                {`${rp(r.netPerKg)}/kg`}
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-[#525652]">
                {`Usulan ${rp(r.suggestedPrice)}`}
              </div>
            </div>
          </div>
          <div
            className={`h-1.5 w-full overflow-hidden rounded-full ring-1 ring-inset ${
              i === 0
                ? "bg-white ring-[#3D8B40]/15"
                : "bg-[#F6F8F5] ring-[#E5E8E3]"
            }`}
          >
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
  teksKerja?: string;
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
  teksKerja = "",
}: Props) {
  const [indeksPikir, setIndeksPikir] = useState(0);
  const [detikKerja, setDetikKerja] = useState(0);

  useEffect(() => {
    if (!sibuk) {
      setIndeksPikir(0);
      setDetikKerja(0);
      return;
    }
    const idDetik = window.setInterval(() => setDetikKerja((d) => d + 1), 1000);
    const idPikir = window.setInterval(
      () => setIndeksPikir((i) => (i + 1) % PIKIRAN_BERPIKIR.length),
      2600,
    );
    return () => {
      window.clearInterval(idDetik);
      window.clearInterval(idPikir);
    };
  }, [sibuk]);

  const pikiranKini = teksKerja?.trim() || PIKIRAN_BERPIKIR[indeksPikir];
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

  const adaAnalisis = sibuk || !!p;
  const adaDraf = sibuk || !!persetujuan.aktif || !!persetujuan.baris;
  const adaPerhatian = sibuk || !!persetujuan.aktif;

  return (
    <div id="right-dock-wrapper">
      <div
        id="right-analytics-drawer"
        className={`flex flex-col gap-3 ${
          disematkan ? "xl:flex" : "xl:hidden"
        } agent-panel-in xl:pointer-events-none xl:fixed xl:bottom-[clamp(64px,18dvh,192px)] xl:right-[86px] xl:top-[212px] xl:z-40 xl:w-[348px] xl:justify-center`}
      >
        <section
          id="map-floating-popover"
          className={`pointer-events-auto flex flex-col gap-3 overflow-hidden rounded-[20px] border bg-white/95 p-3 shadow-[0_14px_38px_rgba(18,19,21,0.14)] backdrop-blur-md sm:p-4 xl:max-h-full xl:ring-1 xl:ring-[#161917]/6 ${
            sibuk ? "agent-scan-beam border-[#57A530]/40" : "border-[#E5E8E3]"
          }`}
        >
          {/* Header Panel (tetap terlihat di atas saat isi di-scroll) */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#EFEFEF] pb-2.5">
            <div className="flex items-center gap-2">
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white"
                aria-hidden="true"
              >
                {adaAnalisis ? (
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
                ) : adaDraf ? (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                ) : (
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
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                )}
              </span>
              <span
                id="popover-title"
                className="font-rubik text-xs font-bold uppercase tracking-wider text-[#161917]"
              >
                {adaAnalisis
                  ? "Hasil Analisis"
                  : adaDraf
                    ? "Persetujuan Draf"
                    : "Obrolan AI"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                id="popover-badge"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                  sibuk || persetujuan.aktif
                    ? "text-white"
                    : "border border-[#57A530]/30 bg-[#EBF5E9] text-[#27642A]"
                }`}
                style={
                  sibuk
                    ? {
                        backgroundColor: "#161917",
                        border: "1px solid rgba(87, 165, 48, 0.45)",
                      }
                    : persetujuan.aktif
                      ? {
                          backgroundColor: "#161917",
                          border: "1px solid rgba(242, 164, 19, 0.45)",
                        }
                      : persetujuan.nada === "tolak"
                        ? {
                            backgroundColor: "#161917",
                            border: "1px solid rgba(224, 79, 71, 0.45)",
                            color: "#FFFFFF",
                          }
                        : undefined
                }
              >
                {sibuk ? (
                  <span
                    className="inline-flex h-2.5 items-end gap-[2px]"
                    aria-hidden="true"
                  >
                    <span className="agent-wave-bar" />
                    <span className="agent-wave-bar" />
                    <span className="agent-wave-bar" />
                  </span>
                ) : (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: persetujuan.aktif
                        ? "#F2A413"
                        : persetujuan.nada === "tolak"
                          ? "#E04F47"
                          : "#57A530",
                    }}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {sibuk
                    ? "Menganalisis"
                    : persetujuan.aktif
                      ? "Menunggu"
                      : p
                        ? `Volume ${kg(p.volumeKg)}`
                        : adaDraf
                          ? persetujuan.label
                          : "Siaga"}
                </span>
              </span>
              {disematkan && (
                <button
                  type="button"
                  onClick={() => setDisematkan(false)}
                  aria-label="Sembunyikan panel analitik"
                  className="hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652] transition-colors hover:bg-[#161917] hover:text-white xl:inline-flex"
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

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
            {/* Bagian Hasil Analisis hanya tampil saat AI menganalisis, ada peringkat, atau ada draf aktif */}
            {adaAnalisis && (
              <>
                <div id="popover-list">
                  <DaftarPeringkat p={p} sibuk={sibuk} />
                </div>

                {(p?.priceDate || p?.usang || p) && (
                  <div className="flex flex-col gap-1.5">
                    {p?.usang && (
                      <BannerNotif varian="peringatan" ringkas>
                        Sebagian kota memakai data harga LAMA (lebih dari 62
                        hari). Jangan dipakai sebagai harga sekarang.
                      </BannerNotif>
                    )}
                    {p && (
                      <div className="flex flex-col gap-1 rounded-xl border border-[#E5E8E3] bg-[#F6F8F5]/85 px-3 py-2 text-[10px] leading-snug text-[#525652]">
                        {p.priceDate && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#161917] tabular-nums">
                              {`Data: ${p.oldestPriceDate && p.oldestPriceDate !== p.priceDate ? `${tglSingkat(p.oldestPriceDate)} – ` : ""}${tglSingkat(p.priceDate)}`}
                            </span>
                            <span className="rounded-full border border-[#F2A413]/40 bg-[#FCEBC2]/70 px-1.5 py-0.5 text-[8.5px] font-bold uppercase leading-none tracking-wider text-[#5C3D00]">
                              ASUMSI
                            </span>
                          </div>
                        )}
                        <p className="m-0">
                          Indikatif: memakai asumsi susut, faktor grosir, dan
                          ongkos angkut.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 3 ubin ringkasan harga (sejajar atas agar judul & angka selalu satu garis) */}
                <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
                  {[
                    {
                      label: "Stok",
                      nilai: stokKg != null ? kg(stokKg) : "—",
                      catatan: "",
                    },
                    {
                      label: "Grosir",
                      nilai: top[0] ? rp(top[0].referencePrice) : "—",
                      catatan:
                        top[0]?.basis === "retail_x_factor" ? "ASUMSI" : "",
                    },
                    {
                      label: "Eceran",
                      nilai: top[0] ? rp(top[0].retailPrice) : "—",
                      catatan: "",
                    },
                  ].map((u) => (
                    <div
                      key={u.label}
                      className="flex min-w-0 flex-col items-center justify-start rounded-xl border border-[#E5E8E3] bg-[#F6F8F5]/75 px-1.5 py-2 sm:px-2 sm:py-2.5"
                    >
                      <div className="truncate text-[9.5px] font-semibold uppercase tracking-wide text-[#525652]">
                        {u.label}
                      </div>
                      <div className="mt-1 truncate text-[11px] font-bold text-[#161917] sm:text-xs">
                        {u.nilai}
                      </div>
                      {u.catatan && (
                        <div className="mt-1 rounded-full bg-[#FCEBC2]/80 px-1.5 py-0.5 text-[8.5px] font-bold uppercase leading-none tracking-wider text-[#5C3D00]">
                          {u.catatan}
                        </div>
                      )}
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
                    className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-3 pr-1 text-[10.5px] font-semibold text-white no-underline shadow-[0_3px_10px_rgba(22,25,23,0.14)] transition-colors hover:bg-[#3D8B40]"
                  >
                    <span>Detail harga</span>
                    <span
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <svg
                        width="9"
                        height="9"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </Link>
                </div>
              </>
            )}

            {/* Kartu Persetujuan Draf: hanya muncul saat AI sedang menganalisis atau ada draf/keputusan */}
            {adaDraf && (
              <div
                id="persetujuan-card"
                className="relative flex shrink-0 flex-col gap-2.5 overflow-hidden rounded-[16px] border border-white/10 bg-gradient-to-br from-[#121315] via-[#121315] to-[#252C24] p-3.5 text-white shadow-[0_10px_24px_rgba(18,19,21,0.16)]"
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
                  <span
                    id="approval-status-pill"
                    className={PILL[persetujuan.nada]}
                  >
                    {persetujuan.label}
                  </span>
                </div>

                <div className="relative z-10">
                  <BarisDraf baris={persetujuan.baris} />
                </div>

                {ditawarkanKg > 0 && (
                  <div className="relative z-10">
                    <BannerNotif varian="peringatan" gelap ringkas role="status">
                      Sedang ditawarkan {kg(ditawarkanKg)} ke pembeli lain (stok
                      belum dikunci).
                    </BannerNotif>
                  </div>
                )}

                {persetujuan.pesan && (
                  <div className="relative z-10 max-h-32 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[11px] text-white">
                    <div className="mb-1 text-[9.5px] font-semibold uppercase tracking-wider text-white/60">
                      Isi pesan
                    </div>
                    <p className="m-0 whitespace-pre-wrap break-words leading-relaxed text-white/90">
                      {persetujuan.pesan}
                    </p>
                  </div>
                )}

                {!persetujuan.aktif && (
                  <p
                    id="approval-feedback"
                    className="relative z-10 m-0 border-t border-white/10 pt-2 text-[10.5px] leading-snug text-white/75"
                  >
                    {persetujuan.umpan}
                  </p>
                )}
              </div>
            )}

            {/* Obrolan, tautan kirim WhatsApp/Email, langkah, & riwayat langsung di kartu putih (tanpa tumpuk kotak hitam) */}
            {adaDraf && keluaran && (
              <div className="border-t border-[#EFEFEF] pt-3">{keluaran}</div>
            )}
            {!adaDraf && keluaran}
          </div>

          {/* Footer tombol Setujui/Sesuaikan/Tolak hanya muncul saat memang menunggu keputusan petani */}
          {persetujuan.aktif && (
            <div className="flex shrink-0 flex-col gap-2 rounded-[16px] border border-white/10 bg-[#161917] p-3 text-white shadow-[0_8px_20px_rgba(18,19,21,0.18)]">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  data-approval-action="approved"
                  className="approval-action-btn rounded-full bg-[#3F7F20] py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#57A530] sm:py-1.5"
                  onClick={() => putuskan({ decision: "approve" })}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Setujui
                </button>
                <button
                  type="button"
                  data-approval-action="revision"
                  className="approval-action-btn rounded-full border border-white/20 bg-white/10 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 sm:py-1.5"
                  onClick={sesuaikan}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Sesuaikan
                </button>
                <button
                  type="button"
                  data-approval-action="rejected"
                  className="approval-action-btn rounded-full border border-white/20 bg-transparent py-2 text-[11px] font-semibold text-white/85 transition-colors hover:border-[#E04F47]/60 hover:bg-[#E04F47]/20 hover:text-white sm:py-1.5"
                  onClick={() => putuskan({ decision: "reject" })}
                  disabled={!bisaPutus}
                  style={gayaTombol}
                >
                  Tolak
                </button>
              </div>
              <p
                id="approval-feedback"
                className="m-0 text-[10px] leading-snug text-white/75"
              >
                {persetujuan.umpan}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Sinar data terbang dari titik lokasi peta menuju robot maskot selama agen berpikir */}
      <SinarBerpikir aktif={sibuk && !disematkan} />

      {/* Awan pikiran & ikon satelit di sekitar robot saat sibuk dan panel output masih tertutup */}
      {sibuk && !disematkan && (
        <div
          aria-live="polite"
          role="status"
          className="pointer-events-none fixed right-[90px] top-1/2 z-40 hidden -translate-y-[calc(50%+68px)] flex-col items-end gap-2 xl:flex"
        >
          {/* Gelembung pikiran utama Obsidian */}
          <div
            className="agent-thought-bob relative flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-white shadow-[0_16px_36px_rgba(18,19,21,0.28)]"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(87, 165, 48, 0.45)",
            }}
          >
            <span
              className="inline-flex h-3 shrink-0 items-end gap-[2px]"
              aria-hidden="true"
            >
              <span className="agent-wave-bar" />
              <span className="agent-wave-bar" />
              <span className="agent-wave-bar" />
            </span>
            <span className="max-w-[210px] truncate">{pikiranKini}</span>
            <span
              className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums"
              style={{
                backgroundColor: "rgba(155, 224, 138, 0.16)",
                color: "#9BE08A",
              }}
            >
              {`${detikKerja}d`}
            </span>
          </div>

          {/* 3 butir gelembung penghubung dari kepala robot ke pikiran */}
          <div className="mr-1 flex flex-col items-end gap-1.5" aria-hidden="true">
            <span
              className="agent-thought-orb h-2.5 w-2.5 rounded-full shadow-sm"
              style={{
                backgroundColor: "#161917",
                border: "1px solid rgba(87, 165, 48, 0.45)",
                animationDelay: "0s",
              }}
            />
            <span
              className="agent-thought-orb mr-[-6px] h-2 w-2 rounded-full shadow-sm"
              style={{
                backgroundColor: "#161917",
                border: "1px solid rgba(155, 224, 138, 0.45)",
                animationDelay: "0.25s",
              }}
            />
            <span
              className="agent-thought-orb mr-[-12px] h-1.5 w-1.5 rounded-full shadow-sm"
              style={{
                backgroundColor: "#57A530",
                animationDelay: "0.5s",
              }}
            />
          </div>
        </div>
      )}

      {/* Ikon mikro pikiran mengorbit halus di sekitar robot saat sibuk */}
      {sibuk && !disematkan && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed right-3 top-1/2 z-[38] hidden h-36 w-28 -translate-y-1/2 xl:block"
        >
          <span
            className="agent-sat-1 absolute left-0 top-5 inline-flex h-6 w-6 items-center justify-center rounded-full shadow-md"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(155, 224, 138, 0.40)",
              color: "#9BE08A",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </span>
          <span
            className="agent-sat-2 absolute bottom-3 left-1 inline-flex h-6 w-6 items-center justify-center rounded-full shadow-md"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(242, 164, 19, 0.45)",
              color: "#F2A413",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </span>
          <span
            className="agent-sat-3 absolute bottom-0 right-4 inline-flex h-5 w-5 items-center justify-center rounded-full shadow-md"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(87, 165, 48, 0.45)",
              color: "#9BE08A",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            </svg>
          </span>
        </div>
      )}

      {/* Tombol maskot mengambang desktop (xl+), terpisah dari drawer agar position: fixed tepat di viewport */}
      <button
        id="agent-mascot-trigger"
        type="button"
        title={disematkan ? "Tutup Panel AI" : "Buka Panel AI & Riwayat"}
        aria-label={disematkan ? "Tutup Panel AI" : "Buka Panel AI & Riwayat"}
        className={`relative hidden h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-2xl border bg-[#161917] shadow-[0_14px_34px_rgba(18,19,21,0.24)] transition-transform duration-150 hover:scale-105 xl:fixed xl:right-5 xl:top-1/2 xl:z-40 xl:flex xl:-translate-y-1/2 ${
          sibuk
            ? "agent-mascot-radar border-[#57A530]/60"
            : persetujuan.aktif
              ? "border-[#F2A413]/50"
              : "border-white/15"
        }`}
        ref={maskot}
        aria-expanded={disematkan}
        onClick={() => setDisematkan(!disematkan)}
      >
        {adaPerhatian && (
          <span
            className={`absolute -right-1 -top-1 h-3.5 w-3.5 animate-pulse rounded-full ring-2 ring-white`}
            style={{
              backgroundColor: persetujuan.aktif ? "#F2A413" : "#57A530",
            }}
            aria-hidden="true"
          />
        )}
        <span
          className="flex h-5 w-8 items-center justify-center overflow-hidden rounded-full bg-white shadow-inner"
          aria-hidden="true"
        >
          <span
            id="mascot-eyes"
            className={`flex items-center gap-1.5 transition-transform duration-75 ease-out ${
              sibuk ? "agent-eye-scan" : ""
            }`}
            ref={mata}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: sibuk ? "#3D8B40" : "#161917" }}
            />
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: sibuk ? "#3D8B40" : "#161917" }}
            />
          </span>
        </span>
      </button>
    </div>
  );
}
