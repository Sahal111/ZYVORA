"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { simpanPengaturan } from "@/app/dasbor/pengaturan/actions";
import {
  gabungPengaturan,
  hanyaPerubahan,
} from "@/lib/settings";

type Props = {
  akun: { email: string; phone: string; name: string };
  profil: {
    admin1: string;
    admin2: string;
    crops: { commodity: string; active?: boolean }[];
  } | null;
  cuaca: { kota: string; suhu: string; desc: string; aktif: boolean };
  settings: Tersimpan | null;
};

type Pengaturan = { privasi: { lokasi: boolean } };
type Tersimpan = { [K in keyof Pengaturan]?: Partial<Pengaturan[K]> };

const IKON: Record<string, React.ReactNode> = {
  pulse: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  menu: <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  info: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="8" /></>,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
};

function I({ n, size = 14, className = "" }: { n: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {IKON[n]}
    </svg>
  );
}

function rapikan(s: string) {
  return s.toLowerCase().replace(/(^|\s|\()\S/g, (c) => c.toUpperCase());
}

const MENU_MOBILE = [
  ["Dashboard", "/dasbor"],
  ["Data Panen", "/dasbor/data-panen"],
  ["Jaringan Pembeli", "/dasbor/jaringan-pembeli"],
  ["Analisis Pasar", "/dasbor/analisis-pasar"],
  ["AI Agent", "/dasbor/ai-agent"],
  ["Penawaran", "/dasbor/penawaran"],
  ["Jadwal & Pengiriman", "/dasbor/jadwal-pengiriman"],
  ["Laporan", "/dasbor/laporan"],
  ["Pengaturan", "/dasbor/pengaturan"],
  ["Profil Petani", "/profil"],
];

const KARTU =
  "relative rounded-[20px] bg-gradient-to-b from-white to-[#F7F8F7]/35 border border-[#EFEFEF] p-5 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)] flex flex-col justify-between gap-3";
const KEPALA_KARTU = "w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0";
const BARIS = "rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3";
const KOLOM = "rounded-[16px] bg-white border border-[#EFEFEF] px-3 py-2 text-xs font-normal";
const CENTANG = "rounded border-[#EFEFEF] accent-[#57A530] w-4 h-4 cursor-pointer";
const TOMBOL_UTAMA = "rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold transition-colors shadow-sm";
const TOMBOL_BAWAH = "rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold";

function Jam() {
  const [waktu, setWaktu] = useState<[string, string] | null>(null);
  useEffect(() => {
    const tik = () => {
      const kini = new Date();
      const jam = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
        .format(kini)
        .replaceAll(".", ":");
      const tanggal = kini.toLocaleDateString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      setWaktu([jam, tanggal]);
    };
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
      <span className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0" aria-hidden="true">
        <I n="clock" size={14} className="stroke-[2.1]" />
      </span>
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-[#121315] tabular-nums text-xs">{waktu?.[0] ?? "--:--:--"}</span>
        <span className="text-[11px] text-[#3F4142]">{waktu?.[1] ?? ""}</span>
      </div>
    </div>
  );
}

export function Pengaturan({ akun, profil, cuaca, settings }: Props) {
  const [bukaMenu, setBukaMenu] = useState(false);

  const [demo, setDemo] = useState<Pengaturan>(() => gabungPengaturan({ privasi: { lokasi: true } }, settings));
  const [simpan, setSimpan] = useState<"idle" | "menyimpan" | "tersimpan" | "gagal">("idle");
      const tersimpan = useRef(demo);
      const [galat, setGalat] = useState("");

    useEffect(() => {
      const perubahan = hanyaPerubahan(demo, tersimpan.current);
      if (Object.keys(perubahan).length === 0) {
        setSimpan((s) => (s === "menyimpan" ? "tersimpan" : s));
        return;
      }
      setSimpan("menyimpan");
      // ponytail: debounce 500 ms; ganti antrean bila perlu jaminan urutan tulis.
      const t = setTimeout(async () => {
        const sebelum = tersimpan.current;
        tersimpan.current = demo;
        try {
          const r = await simpanPengaturan(perubahan);
          if (!r.ok) tersimpan.current = sebelum;
          setGalat(r.ok ? "" : r.errors.join(". "));
          setSimpan(r.ok ? "tersimpan" : "gagal");
        } catch {
          tersimpan.current = sebelum;
          setGalat("");
          setSimpan("gagal");
        }
      }, 500);
      return () => clearTimeout(t);
    }, [demo]);

  const email = akun.email || "—";
  const telepon = akun.phone || "—";
  const lokasi = cuaca.kota ? rapikan(cuaca.kota) : profil?.admin2 ? rapikan(profil.admin2) : "Lokasi";

  return (
    <div className="flex-1 min-w-0 bg-white flex flex-col">
      <div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-[1440px] w-full mx-auto">
        <header
          id="workspace-header"
          className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              aria-expanded={bukaMenu}
              onClick={() => setBukaMenu((b) => !b)}
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#EFEFEF] inline-flex items-center justify-center text-[#121315] shrink-0"
            >
              <I n="menu" size={18} />
            </button>
            <div className="flex flex-col gap-1 min-w-0">
              <h1 className="font-rubik text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">
                Pengaturan
              </h1>
              <p className="text-[14px] leading-5 text-[#3F4142] m-0 text-balance">
                Kelola privasi dan keamanan akun.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            {simpan !== "idle" && (
              <span
                role="status"
                className={`text-[11px] font-semibold ${simpan === "gagal" ? "text-red-600" : "text-[#3F7F20]"}`}
              >
                {simpan === "menyimpan"
                  ? "Menyimpan…"
                  : simpan === "tersimpan"
                    ? "Tersimpan"
                    : galat || "Gagal menyimpan"}
              </span>
            )}
            <Jam />
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
              <span
                className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="cloud" size={14} className="stroke-[2.1]" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-[#121315] text-xs">
                  {lokasi}
                </span>
                <span className="font-semibold text-[#3F7F20] tabular-nums text-[11px]">
                  {cuaca.suhu ? `${cuaca.suhu} · ${cuaca.desc}` : cuaca.desc}
                </span>
              </div>
            </div>
          </div>
        </header>

        {bukaMenu && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden rounded-[20px] bg-[#121315] p-4 text-white flex flex-col gap-2"
          >
            <div className="flex flex-wrap gap-2">
              {MENU_MOBILE.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setBukaMenu(false)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold ${href === "/dasbor/pengaturan" ? "bg-[#3F7F20] text-white" : "bg-white/10 text-white"}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {(
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section
                aria-label="Izin Data dan Lokasi"
                className={`${KARTU} xl:col-span-7`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className={KEPALA_KARTU} aria-hidden="true">
                      <I n="shield" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Privasi dan Keamanan
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0 text-balance">
                        Mengatur izin penggunaan data dan lokasi kebun.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Izin lokasi wilayah untuk ongkos kirim
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Dipakai untuk prakiraan cuaca dan titik lahan di peta
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={demo.privasi.lokasi}
                        onChange={(e) =>
                          setDemo((d) => ({
                            ...d,
                            privasi: { ...d.privasi, lokasi: e.target.checked },
                          }))
                        }
                        className={CENTANG}
                      />
                    </label>
                  </div>
                </div>
              </section>

              <section
                aria-label="Keamanan Kata Sandi dan Identitas"
                className={`${KARTU} xl:col-span-5`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className={KEPALA_KARTU} aria-hidden="true">
                      <I n="lock" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Akun &amp; Kata Sandi
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0">
                        Dikelola di halaman Profil Petani.
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#3F4142] leading-relaxed m-0 text-pretty">
                    Pengubahan kata sandi dan data identitas pribadi berada di
                    menu Profil Petani agar terpisah dari preferensi sistem.
                  </p>
                </div>
                <Link
                  href="/profil"
                  className="relative z-10 w-fit inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold text-[#121315] transition-colors"
                >
                  Buka Profil Petani
                </Link>
              </section>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
