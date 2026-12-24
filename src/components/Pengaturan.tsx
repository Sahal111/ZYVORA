"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { simpanPengaturan } from "@/app/dasbor/pengaturan/actions";
import {
  DEFAULT_PREF,
  gabungPengaturan,
  hanyaPerubahan,
  parseMinVolumeKg,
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

type Demo = {
  notif: { push: boolean; email: boolean; wa: boolean; quiet: string; alerts: boolean[] };
  pref: {
    regions: string;
    priority: string;
    minVol: string;
    buyer: string;
    handover: string;
    channel: string;
    terms: string;
  };
  integrasi: { id: string; name: string; desc: string; connected: boolean }[];
  privasi: { konfirmasi: boolean; kontak: boolean; lokasi: boolean };
};

type Pengaturan = Omit<Demo, "integrasi">;
type Tersimpan = { [K in keyof Pengaturan]?: Partial<Pengaturan[K]> };

const IKON: Record<string, React.ReactNode> = {
  bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  pulse: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  menu: <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  info: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="8" /></>,
  help: <><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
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

function buatAwal(
  profil: Props["profil"],
  cuaca: Props["cuaca"],
): Demo {
  const lokasi = profil?.admin2 ? rapikan(profil.admin2) : "Garut";
  const crop = profil?.crops.find((c) => c.active !== false);
  return {
    notif: {
      push: true,
      email: true,
      wa: true,
      quiet: "21:00 – 05:30 WIB",
      alerts: [true, true, true, false],
    },
    pref: {
      regions: "",
      priority: crop?.commodity ?? "",
      minVol: "",
      ...DEFAULT_PREF,
    },
    integrasi: [
      {
        id: "wa",
        name: "WhatsApp Business",
        desc: "Pengiriman WhatsApp nyata belum aktif; penawaran berjalan dalam mode simulasi.",
        connected: false,
      },
      {
        id: "bmkg",
        name: "Prakiraan Cuaca BMKG",
        desc: `Data cuaca wilayah ${lokasi} untuk penjadwalan panen & kirim.`,
        connected: cuaca.aktif,
      },
      {
        id: "maps",
        name: "Peta & Rute Armada",
        desc: "Simulasi estimasi jarak tempuh dan ongkos angkut dari titik kebun (dummy).",
        connected: false,
      },
    ],
    privasi: { konfirmasi: true, kontak: true, lokasi: true },
  };
}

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
  const [tab, setTab] = useState("notifikasi");
  const [bukaMenu, setBukaMenu] = useState(false);
  const [modal, setModal] = useState<"pref" | "dukungan" | null>(null);
  const [dukunganTerkirim, setDukunganTerkirim] = useState(false);

  const [demo, setDemo] = useState<Pengaturan>(() => {
    const awal = buatAwal(profil, cuaca);
    return gabungPengaturan(
      { notif: awal.notif, pref: awal.pref, privasi: awal.privasi },
      settings,
    );
  });
  const [integrasi, setIntegrasi] = useState(() => buatAwal(profil, cuaca).integrasi);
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
  const notifAktif = [demo.notif.push, demo.notif.email, demo.notif.wa].filter(Boolean).length;
  // ponytail: status BMKG selalu dari server, bukan dari state lokal.
  const integrasiTampil = integrasi.map((i) =>
    i.id === "bmkg" ? { ...i, connected: cuaca.aktif } : i,
  );
  const intAktif = integrasiTampil.filter((i) => i.connected).length;
  const lokasi = cuaca.kota ? rapikan(cuaca.kota) : profil?.admin2 ? rapikan(profil.admin2) : "Lokasi";

  const tutup = () => setModal(null);

  const simpanPref = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
        const ambil = (k: string) => String(f.get(k) ?? "").trim();
        const kolomVol = e.currentTarget.elements.namedItem(
          "minVol",
        ) as HTMLInputElement;
        if (parseMinVolumeKg(kolomVol.value) === null) {
          kolomVol.setCustomValidity(
            "Contoh yang bisa dibaca: 100 kg, 1 kuintal, 1,5 ton",
          );
          kolomVol.reportValidity();
          return;
        }
    setDemo((d) => ({
      ...d,
      pref: {
        ...d.pref,
        regions: ambil("regions"),
        priority: ambil("priority"),
        minVol: ambil("minVol"),
        buyer: ambil("buyer"),
        handover: ambil("handover"),
        terms: ambil("terms"),
        channel: ambil("channel"),
      },
    }));
    tutup();
  };

  const kirimDukungan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDukunganTerkirim(true);
  };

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
                Kelola notifikasi, preferensi penjualan, privasi sistem, dan
                integrasi.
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

        {/* Ringkasan Status Sistem */}
        <section
          aria-label="Ringkasan Pengaturan Sistem"
          className="grid grid-cols-2 lg:grid-cols-3 gap-2"
        >
          <article className="group relative rounded-[16px] bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 transition-all">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                Kanal Notifikasi
              </span>
              <span
                className="w-7 h-7 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="bell" size={13} />
              </span>
            </div>
            <div className="relative z-10 flex items-baseline justify-between gap-1">
              <strong className="font-rubik font-bold text-2xl text-[#121315] tabular-nums leading-none m-0">
                {notifAktif}
              </strong>
              <span className="text-[11px] font-medium text-[#3F4142]">
                kanal aktif
              </span>
            </div>
          </article>

          <article className="group relative rounded-[16px] bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 transition-all">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(37,44,36,0.06),transparent_72%)]"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                Integrasi
              </span>
              <span
                className="w-7 h-7 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="link" size={13} />
              </span>
            </div>
            <div className="relative z-10 flex items-baseline justify-between gap-1">
              <strong className="font-rubik font-bold text-2xl text-[#121315] tabular-nums leading-none m-0">
                {intAktif}
              </strong>
              <span className="text-[11px] font-medium text-[#3F4142]">
                layanan aktif
              </span>
            </div>
          </article>

          <article className="relative rounded-[16px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] border border-[#121315] text-white px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_8px_22px_rgba(18,19,21,0.18)] hover:-translate-y-0.5 transition-all">
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(130px_circle_at_90%_12%,rgba(87,165,48,0.30),transparent_70%)]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-8 -right-8 w-24 h-24 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-4 -right-4 w-14 h-14 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/85">
                Kontrol Petani
              </span>
              <span
                className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.38)]"
                aria-hidden="true"
              >
                <I n="check" size={13} className="stroke-[2.5]" />
              </span>
            </div>
            <div className="relative z-10 flex items-baseline justify-between gap-1">
              <strong className="font-rubik font-bold text-lg text-white leading-none m-0">
                Wajib
              </strong>
              <span className="text-[11px] font-medium text-white/75">
                izin transaksi
              </span>
            </div>
          </article>
        </section>

        {/* Tab pill dock */}
        <div
          role="tablist"
          aria-label="Submenu Pengaturan"
          className="rounded-[20px] xl:rounded-full bg-[#F7F8F7]/90 border border-[#EFEFEF] p-1 shadow-[0_8px_24px_-10px_rgba(37,44,36,0.10)] flex flex-wrap items-center gap-1 w-fit"
        >
          {[
            ["notifikasi", "Notifikasi"],
            ["preferensi", "Preferensi Penjualan"],
            ["privasi", "Privasi dan Keamanan"],
            ["integrasi", "Integrasi"],
            ["bantuan", "Bantuan dan Informasi"],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                tab === k
                  ? "bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] text-white shadow-[0_6px_16px_rgba(18,19,21,0.16)]"
                  : "text-[#3F4142] hover:text-[#121315]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* SUBMENU 1: Notifikasi */}
        {tab === "notifikasi" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section
                aria-label="Saluran Pemberitahuan"
                className={`${KARTU} xl:col-span-7`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className={KEPALA_KARTU} aria-hidden="true">
                      <I n="bell" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Saluran Pemberitahuan
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0 text-balance">
                        Mengatur pemberitahuan aplikasi, email, dan WhatsApp.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Notifikasi Aplikasi (Push)
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Peringatan langsung di dasbor AgriTrade Agent
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={demo.notif.push}
                        onChange={(e) =>
                          setDemo((d) => ({
                            ...d,
                            notif: { ...d.notif, push: e.target.checked },
                          }))
                        }
                        className={CENTANG}
                      />
                    </label>
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Pemberitahuan Email
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Ringkasan penawaran &amp; laporan ke {email}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={demo.notif.email}
                        onChange={(e) =>
                          setDemo((d) => ({
                            ...d,
                            notif: { ...d.notif, email: e.target.checked },
                          }))
                        }
                        className={CENTANG}
                      />
                    </label>
                    <label className="rounded-[16px] bg-[#F7F8F7] border border-[#57A530]/30 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Pesan WhatsApp
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Notifikasi cepat balasan pembeli ke {telepon}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={demo.notif.wa}
                        onChange={(e) =>
                          setDemo((d) => ({
                            ...d,
                            notif: { ...d.notif, wa: e.target.checked },
                          }))
                        }
                        className={CENTANG}
                      />
                    </label>
                  </div>
                </div>

                <div className="relative z-10 rounded-[16px] bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#3F4142]">
                    Jam hening pemberitahuan
                  </span>
                  <select
                    aria-label="Jam hening pemberitahuan"
                    value={demo.notif.quiet}
                    onChange={(e) =>
                      setDemo((d) => ({
                        ...d,
                        notif: { ...d.notif, quiet: e.target.value },
                      }))
                    }
                    className="rounded-full bg-white border border-[#EFEFEF] px-3 py-1 text-xs font-semibold text-[#121315] focus:ring-[#57A530] focus:border-[#57A530]"
                  >
                    <option>21:00 – 05:30 WIB</option>
                    <option>22:00 – 05:00 WIB</option>
                    <option>Nonaktif (24 jam)</option>
                  </select>
                </div>
              </section>

              <section
                aria-label="Jenis Peringatan"
                className={`${KARTU} xl:col-span-5`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className={KEPALA_KARTU} aria-hidden="true">
                      <I n="pulse" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Jenis Peringatan
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0">
                        Pilih momen penting yang dikirim.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    {[
                      "Penawaran & balasan pembeli",
                      "Lonjakan atau penurunan harga pasar",
                      "Pengingat jadwal panen & kirim",
                      "Ringkasan performa mingguan",
                    ].map((label, i) => (
                      <label
                        key={label}
                        className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-semibold text-[#121315]">
                          {label}
                        </span>
                        <input
                          type="checkbox"
                          checked={demo.notif.alerts[i]}
                          onChange={(e) =>
                            setDemo((d) => ({
                              ...d,
                              notif: {
                                ...d.notif,
                                alerts: d.notif.alerts.map((v, j) =>
                                  j === i ? e.target.checked : v,
                                ),
                              },
                            }))
                          }
                          className={CENTANG}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 rounded-[16px] bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-start gap-2 text-[11px] text-[#3F4142] leading-relaxed text-balance">
                  <I
                    n="info"
                    size={14}
                    className="text-[#3F7F20] shrink-0 mt-0.5"
                  />
                  <span>
                    Perubahan saluran notifikasi tersimpan otomatis di akun
                    Anda.
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* SUBMENU 3: Preferensi Penjualan */}
        {tab === "preferensi" && (
          <div className="flex flex-col gap-4">
            <section
              id="sec-preferensi"
              aria-label="Preferensi Penjualan"
              className={KARTU}
            >
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={KEPALA_KARTU} aria-hidden="true">
                    <I n="tag" size={16} />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                      Preferensi Penjualan
                    </h2>
                    <p className="text-xs text-[#3F4142] m-0 text-balance">
                      Mengatur ketentuan dan kebiasaan penjualan hasil panen
                      sebagai acuan AI Agent.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal("pref")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3.5 py-1.5 text-xs font-semibold text-[#121315] transition-colors shrink-0"
                >
                  <I n="edit" size={12} className="stroke-[2.1]" />
                  <span>Ubah Preferensi</span>
                </button>
              </div>

              <dl className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-2 m-0 text-xs">
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Wilayah tujuan</dt>
                  <dd className="font-semibold text-[#121315] text-right m-0">
                    {demo.pref.regions || "—"}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7] border border-[#57A530]/30 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Komoditas prioritas</dt>
                  <dd className="font-semibold text-[#3F7F20] text-right m-0">
                    {demo.pref.priority || "—"}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Minimum volume</dt>
                  <dd className="font-semibold text-[#121315] text-right tabular-nums m-0">
                    {demo.pref.minVol || "—"}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Preferensi pembeli</dt>
                  <dd className="font-semibold text-[#121315] text-right m-0">
                    {demo.pref.buyer}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Metode penyerahan</dt>
                  <dd className="font-semibold text-[#121315] text-right m-0">
                    {demo.pref.handover || "—"}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Komunikasi</dt>
                  <dd className="font-semibold text-[#121315] text-right m-0">
                    {demo.pref.channel || "—"}
                  </dd>
                </div>
                <div className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 md:col-span-2 flex items-baseline justify-between gap-3">
                  <dt className="text-[#3F4142]">Batasan penjualan</dt>
                  <dd className="font-semibold text-[#121315] text-right m-0">
                    {demo.pref.terms}
                  </dd>
                </div>
              </dl>

              <div className="relative z-10 rounded-[16px] bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-start gap-2 text-[11px] text-[#3F4142] leading-relaxed text-balance">
                <I
                  n="shield"
                  size={14}
                  className="text-[#3F7F20] shrink-0 mt-0.5"
                />
                <span>
                  <strong className="text-[#121315]">Kontrol Petani:</strong>{" "}
                  Preferensi ini bukan instruksi jual otomatis; semua
                  kesepakatan tetap membutuhkan persetujuan petani. Data wilayah
                  &amp; komoditas awal berasal dari{" "}
                  <Link
                    href="/profil"
                    className="font-semibold text-[#3F7F20] hover:underline"
                  >
                    Profil Petani
                  </Link>
                  ; perubahan di sini tersimpan di akun Anda.
                </span>
              </div>
            </section>
          </div>
        )}

        {/* SUBMENU 4: Privasi dan Keamanan */}
        {tab === "privasi" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section
                aria-label="Izin Data, Lokasi dan Persetujuan AI"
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
                        Mengatur izin penggunaan data, lokasi kebun, dan
                        persetujuan tindakan AI.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    <label className="rounded-[16px] bg-[#F7F8F7] border border-[#57A530]/30 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Wajib konfirmasi sebelum tindakan AI
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Setiap penawaran atau pesan ke pembeli menunggu
                          persetujuan manual — ditegakkan di server.
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked
                        readOnly
                        aria-label="Wajib konfirmasi sebelum tindakan AI (ditegakkan server)"
                        className={`${CENTANG} cursor-not-allowed`}
                      />
                    </label>
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Sembunyikan kontak &amp; alamat persis
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Hanya dibagikan ke pembeli setelah kesepakatan
                          disetujui
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={demo.privasi.kontak}
                        onChange={(e) =>
                          setDemo((d) => ({
                            ...d,
                            privasi: { ...d.privasi, kontak: e.target.checked },
                          }))
                        }
                        className={CENTANG}
                      />
                    </label>
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-pointer">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Izin lokasi wilayah untuk ongkos kirim
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Memakai kecamatan lahan untuk estimasi jarak armada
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
                    <label className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 cursor-not-allowed">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          Autentikasi dua langkah (OTP) belum tersedia
                        </span>
                        <span className="text-[11px] text-[#3F4142]">
                          Verifikasi kode saat masuk dari perangkat baru belum
                          didukung
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={false}
                        disabled
                        aria-label="Autentikasi dua langkah (OTP) belum tersedia"
                        className={`${CENTANG} cursor-not-allowed`}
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

        {/* SUBMENU 5: Integrasi */}
        {tab === "integrasi" && (
          <div className="flex flex-col gap-4">
            <section aria-label="Integrasi Layanan Eksternal" className={KARTU}>
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center gap-3">
                <span className={KEPALA_KARTU} aria-hidden="true">
                  <I n="link" size={16} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                    Integrasi Layanan Eksternal{" "}
                    <span className="font-medium text-[11px] text-[#858585]">
                      (dummy)
                    </span>
                  </h2>
                  <p className="text-xs text-[#3F4142] m-0 text-balance">
                    Mengelola koneksi layanan eksternal yang digunakan aplikasi.
                  </p>
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3">
                {integrasiTampil.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[16px] bg-white border border-[#EFEFEF] hover:border-[#57A530]/40 transition-colors p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-rubik text-sm font-bold text-[#121315] m-0">
                          {item.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                            item.connected
                              ? "bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35"
                              : "bg-[#F7F8F7] text-[#3F4142] border border-[#EFEFEF]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${item.connected ? "bg-[#57A530]" : "bg-[#9B9B9B]"}`}
                          />
                          {item.connected ? "Terhubung" : "Nonaktif"}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#3F4142] leading-relaxed m-0 text-balance">
                        {item.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setIntegrasi((xs) =>
                          xs.map((x) =>
                            x.id === item.id
                              ? { ...x, connected: !x.connected }
                              : x,
                          ),
                        )
                      }
                      className="w-full rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] py-1.5 text-xs font-semibold text-[#121315] transition-colors"
                    >
                      {item.connected ? "Putuskan Koneksi" : "Hubungkan"}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* SUBMENU 6: Bantuan */}
        {tab === "bantuan" && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section
                aria-label="Panduan dan FAQ"
                className={`${KARTU} xl:col-span-7`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center gap-3">
                  <span className={KEPALA_KARTU} aria-hidden="true">
                    <I n="help" size={16} />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                      Panduan &amp; FAQ
                    </h2>
                    <p className="text-xs text-[#3F4142] m-0">
                      Pertanyaan umum seputar alur panen dan AI Agent.
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex flex-col gap-2 text-xs">
                  <details
                    open
                    className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2"
                  >
                    <summary className="font-semibold text-[#121315] cursor-pointer">
                      Apakah AI Agent bisa menyetujui penawaran otomatis?
                    </summary>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-1.5 leading-relaxed">
                      Tidak. AI Agent hanya membantu analisis harga, pencarian
                      pembeli, dan penyusunan draf. Keputusan final selalu di
                      tangan petani.
                    </p>
                  </details>
                  <details className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2">
                    <summary className="font-semibold text-[#121315] cursor-pointer">
                      Bagaimana alur dari Data Panen ke Penawaran?
                    </summary>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-1.5 leading-relaxed">
                      Catat stok di Data Panen, jalankan simulasi di AI Agent
                      atau buat penawaran langsung di menu Penawaran, lalu
                      jadwalkan armada di Jadwal &amp; Pengiriman.
                    </p>
                  </details>
                  <details className="rounded-[16px] bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2">
                    <summary className="font-semibold text-[#121315] cursor-pointer">
                      Kapan nomor telepon saya terlihat oleh pembeli?
                    </summary>
                    <p className="text-[11px] text-[#3F4142] m-0 mt-1.5 leading-relaxed">
                      Nomor telepon dan alamat lengkap hanya dibagikan setelah
                      Anda menyetujui kesepakatan penjualan.
                    </p>
                  </details>
                </div>
              </section>

              <section
                aria-label="Dukungan dan Informasi Aplikasi"
                className={`${KARTU} xl:col-span-5`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className={KEPALA_KARTU} aria-hidden="true">
                      <I n="info" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Informasi &amp; Dukungan
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0">
                        Detail versi dan bantuan teknis.
                      </p>
                    </div>
                  </div>

                  <dl className="flex flex-col gap-2 m-0 text-xs">
                    <div className={BARIS}>
                      <dt className="text-[#3F4142]">Versi aplikasi</dt>
                      <dd className="font-semibold text-[#121315] tabular-nums m-0">
                        AgriTrade v2.4.0
                      </dd>
                    </div>
                    <div className={BARIS}>
                      <dt className="text-[#3F4142]">Kebijakan privasi</dt>
                      <dd className="font-semibold text-[#3F7F20] m-0">
                        Diperbarui Des 2026
                      </dd>
                    </div>
                    <div className={BARIS}>
                      <dt className="text-[#3F4142]">Layanan bantuan</dt>
                      <dd className="font-semibold text-[#121315] m-0">
                        dukungan@agritrade.id
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDukunganTerkirim(false);
                    setModal("dukungan");
                  }}
                  className="relative z-10 w-full rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white py-2 text-xs font-semibold transition-colors shadow-sm"
                >
                  Hubungi Tim Dukungan
                </button>
              </section>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div
          id="settings-modal"
          className="fixed inset-0 z-50 bg-[#252C24]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) tutup();
          }}
        >
          <div className="relative w-full max-w-lg max-h-[90vh] rounded-[20px] bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-[#57A530]/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col my-auto">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(240px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]" />
            <div className="relative z-10 px-4 sm:px-5 py-3 border-b border-[#EFEFEF]/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#252C24] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  {modal === "pref" ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                      Preferensi Penjualan
                    </>
                  ) : (
                    "Bantuan & Informasi"
                  )}
                </span>
                <h2 className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0">
                  {modal === "pref"
                    ? "Ubah Preferensi Penjualan"
                    : "Kirim Pesan ke Tim Dukungan"}
                </h2>
              </div>
              <button
                type="button"
                onClick={tutup}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="x" size={16} className="stroke-[2.2]" />
              </button>
            </div>

            {modal === "pref" && (
              <form
                onSubmit={simpanPref}
                className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto"
              >
                <div className="rounded-[16px] bg-white/75 border border-white/90 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 font-semibold sm:col-span-2">
                    Wilayah Tujuan Pemasaran
                    <input
                      name="regions"
                      type="text"
                      defaultValue={demo.pref.regions}
                      required
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold">
                    Komoditas Prioritas
                    <input
                      name="priority"
                      type="text"
                      defaultValue={demo.pref.priority}
                      required
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold">
                    Minimum Volume
                    <input
                      name="minVol"
                      type="text"
                      defaultValue={demo.pref.minVol}
                      required
                      onInput={(e) => e.currentTarget.setCustomValidity("")}
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold">
                    Metode Penyerahan
                    <input
                      name="handover"
                      type="text"
                      defaultValue={demo.pref.handover}
                      required
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold">
                    Komunikasi
                    <input
                      name="channel"
                      type="text"
                      defaultValue={demo.pref.channel}
                      required
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold sm:col-span-2">
                    Preferensi Pembeli
                    <input
                      name="buyer"
                      type="text"
                      defaultValue={demo.pref.buyer}
                      required
                      maxLength={120}
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold sm:col-span-2">
                    Batasan Penjualan
                    <input
                      name="terms"
                      type="text"
                      defaultValue={demo.pref.terms}
                      required
                      maxLength={120}
                      className={KOLOM}
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
                  <button
                    type="button"
                    onClick={tutup}
                    className={TOMBOL_BAWAH}
                  >
                    Batal
                  </button>
                  <button type="submit" className={TOMBOL_UTAMA}>
                    Simpan Preferensi
                  </button>
                </div>
              </form>
            )}

            {modal === "dukungan" && !dukunganTerkirim && (
              <form
                onSubmit={kirimDukungan}
                className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto"
              >
                <div className="rounded-[16px] bg-white/75 border border-white/90 p-3 flex flex-col gap-3">
                  <label className="flex flex-col gap-1 font-semibold">
                    Topik Bantuan
                    <input
                      type="text"
                      placeholder="cth. Kendala notifikasi WhatsApp"
                      required
                      className={KOLOM}
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-semibold">
                    Keterangan
                    <textarea
                      rows={3}
                      placeholder="Jelaskan singkat kendala atau pertanyaan Anda..."
                      required
                      className={KOLOM}
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
                  <button
                    type="button"
                    onClick={tutup}
                    className={TOMBOL_BAWAH}
                  >
                    Batal
                  </button>
                  <button type="submit" className={TOMBOL_UTAMA}>
                    Kirim Pesan
                  </button>
                </div>
              </form>
            )}

            {modal === "dukungan" && dukunganTerkirim && (
              <div className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto">
                <div className="rounded-[16px] bg-[#F7F8F7] border border-[#57A530]/30 p-3 flex items-start gap-2 text-[#3F4142] leading-relaxed">
                  <I
                    n="info"
                    size={14}
                    className="text-[#3F7F20] shrink-0 mt-0.5"
                  />
                  <span>
                    Pesan Anda tercatat di peramban ini (mode demo/dummy).
                    Pengiriman ke tim dukungan belum tersambung, jadi belum ada
                    pesan yang terkirim.
                  </span>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
                  <button
                    type="button"
                    onClick={tutup}
                    className={TOMBOL_UTAMA}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
