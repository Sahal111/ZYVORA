"use client";

import { Inisial } from "@/components/Inisial";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { keluar } from "@/app/masuk/actions";
import { PilihDesa } from "./PilihDesa";
import { PilihKomoditas } from "@/components/PilihKomoditas";
import {
  simpanLahan,
  hapusLahan,
  simpanPengaturan,
  simpanProfil,
  simpanUsaha,
  ubahAktifKomoditas,
  ubahSandi,
  simpanTanaman,
  hapusTanaman,
} from "@/app/profil/actions";
import { MenuDasbor } from "@/components/MenuDasbor";

type ProfilData = {
  name: string;
  phone: string;
  admin1: string;
  admin2: string;
  village: string;
  adm4Code: string;
  farm: {
    name: string;
    type: string;
    role: string;
    since: string;
    scale: string;
    mainCommodity: string;
    desc: string;
  };
  crops: {
    commodity: string;
    estVolumeKg?: number;
    dipanenKg?: number;
    dipanenSejak?: string;
    minPriceIdr: number;
    active: boolean;
    variety: string;
    area: string;
    cycle: string;
    grade: string;
  }[];
  lands: Lahan[];
  plantings: {
    id: string;
    landId: string;
    commodity: string;
    variety: string;
    plantedOn: string;
    estVolumeKg?: number;
  }[];
  approvedAgreements: number;
  lotDipanen: number;
  settings?: { privasi?: { lokasi?: boolean } } | null;
};

type Props = {
  akun: { email: string; name: string };
  hasPassword: boolean;
  profil: ProfilData | null;
  lokasi: { admin1: string; admin2: string }[];
  komoditas: string[];
  cuaca: { kota: string; suhu: string; desc: string };
};

type Lahan = {
  id: string;
  name: string;
  location: string;
  area: number;
  ownership: string;
  coords: string;
  notes: string;
};

const IKON: Record<string, ReactNode> = {
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  daun: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </>
  ),
  user: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </>
  ),
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </>
  ),
  check: <polyline points="20 6 9 17 4 12" />,
  pin: (
    <>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  koin: <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
  lock: (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  keluar: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  tutup: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  menu: (
    <>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </>
  ),
};

function I({
  n,
  size = 14,
  className = "",
}: {
  n: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {IKON[n]}
    </svg>
  );
}

function rapikan(s: string) {
  return s.toLowerCase().replace(/(^|\s|\()\S/g, (c) => c.toUpperCase());
}

const KARTU =
  "relative rounded-[20px] bg-gradient-to-b from-white to-[#F7F8F7]/35 border border-[#EFEFEF] p-5 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)] flex flex-col gap-3";
const KOLOM =
  "rounded-2xl bg-white border border-[#EFEFEF] px-3 py-2 text-xs font-normal";
const LABEL = "flex flex-col gap-1 font-semibold";
const KUTIPAN =
  "rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex flex-col gap-0.5";

const MENU_MOBILE = [
  ["Dashboard", "/dasbor"],
  ["Data Panen", "/dasbor/data-panen"],
  ["Jaringan Pembeli", "/dasbor/jaringan-pembeli"],
  ["Analisis Pasar", "/dasbor/analisis-pasar"],
  ["AI Agent", "/dasbor/ai-agent"],
  ["Penawaran", "/dasbor/penawaran"],
  ["Jadwal & Pengiriman", "/dasbor/jadwal-pengiriman"],
  ["Laporan", "/dasbor/laporan"],
  ["Profil & Pengaturan", "/profil"],
];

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
      <span
        className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <I n="clock" size={14} className="stroke-[2.1]" />
      </span>
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-[#121315] tabular-nums text-xs">
          {waktu?.[0] ?? "--:--:--"}
        </span>
        <span className="text-[11px] text-[#3F4142]">{waktu?.[1] ?? ""}</span>
      </div>
    </div>
  );
}

const tanggal = (t: string) =>
  new Date(t).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export function ProfilPetani({
  akun,
  hasPassword,
  profil,
  lokasi,
  komoditas,
  cuaca,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState("identitas");
  const [bukaMenu, setBukaMenu] = useState(false);
  const [modal, setModal] = useState<
    | { jenis: "profil" }
    | { jenis: "usaha" }
    | { jenis: "lahan"; id?: string }
    | { jenis: "komoditas" }
    | { jenis: "sandi" }
    | null
  >(null);

  const nama = profil?.name ?? (akun.name || "Pengguna baru");
  const admin1 = profil?.admin1 ?? "";
  const admin2 = profil?.admin2 ?? "";
  const email = akun.email;
  const telepon = profil?.phone;
  const totalLuas = (profil?.lands ?? []).reduce(
    (acc, l) => acc + Number(l.area || 0),
    0,
  );

  // Satu baris per komoditas per lahan; komoditas lama tanpa lahan tetap tampil agar bisa dihapus.
  const barisKomoditas = (profil?.crops ?? []).flatMap((c) => {
    const tanam = (profil?.plantings ?? []).filter(
      (t) => t.commodity === c.commodity,
    );
    return (tanam.length ? tanam : [undefined]).map((t) => ({
      key: t?.id ?? c.commodity,
      tanamId: t?.id,
      name: c.commodity,
      lahan:
        profil?.lands.find((l) => l.id === t?.landId)?.name ??
        "Belum terhubung",
      variety: t?.variety || "—",
      tanam: t?.plantedOn ? tanggal(t.plantedOn) : "—",
      hasil:
        t?.estVolumeKg == null
          ? "—"
          : `${t.estVolumeKg.toLocaleString("id-ID")} kg`,
      harga: `Rp${c.minPriceIdr.toLocaleString("id-ID")}`,
      active: c.active,
      // Total per komoditas (semua lahan), karena catatan panen tidak terikat ke lahan.
      dipanen:
        c.dipanenKg === undefined
          ? ""
          : `Dipanen ${c.dipanenKg.toLocaleString("id-ID")}${c.estVolumeKg == null ? "" : ` dari perkiraan ${c.estVolumeKg.toLocaleString("id-ID")}`} kg${c.dipanenSejak ? ` sejak ${tanggal(c.dipanenSejak)}` : ""}${tanam.length > 1 ? " (semua lahan)" : ""}`,
    }));
  });
  const komoditasTampil = profil?.crops.length ?? 0;
  const komoditasUtama = profil?.farm.mainCommodity || "—";

  const [mengubah, setMengubah] = useState("");
  const [galatAktif, setGalatAktif] = useState("");
  const [izinLokasi, setIzinLokasi] = useState(
    profil?.settings?.privasi?.lokasi !== false,
  );
  const [simpanLokasi, setSimpanLokasi] = useState<
    "idle" | "menyimpan" | "tersimpan" | "gagal"
  >("idle");
  const [galatLokasi, setGalatLokasi] = useState("");
  const ubahIzinLokasi = async (next: boolean) => {
    const sebelum = izinLokasi;
    setIzinLokasi(next);
    setSimpanLokasi("menyimpan");
    setGalatLokasi("");
    try {
      const r = await simpanPengaturan({ privasi: { lokasi: next } });
      if (!r.ok) {
        setIzinLokasi(sebelum);
        setGalatLokasi(r.errors.join(". "));
        setSimpanLokasi("gagal");
        return;
      }
      setSimpanLokasi("tersimpan");
      router.refresh();
    } catch {
      setIzinLokasi(sebelum);
      setGalatLokasi("Gagal menyimpan izin lokasi.");
      setSimpanLokasi("gagal");
    }
  };
  const gantiAktif = async (c: { name: string; active: boolean }) => {
    setMengubah(c.name);
    setGalatAktif("");
    try {
      await ubahAktifKomoditas(c.name, !c.active);
      router.refresh();
    } catch {
      setGalatAktif(`Status ${c.name} gagal diubah. Coba lagi.`);
    } finally {
      setMengubah("");
    }
  };

  const bukaProfil = () => setModal({ jenis: "profil" });

  const tutup = () => setModal(null);

  return (
    <div className="flex min-h-dvh flex-col bg-white font-rubik text-[#121315] lg:flex-row">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:w-[244px] lg:shrink-0 lg:flex-col lg:justify-between overflow-hidden bg-[#121315] py-5 lg:my-4 lg:ml-4 lg:rounded-[20px] lg:h-[calc(100dvh-2rem)] lg:sticky lg:top-4">
        <div className="flex flex-col gap-5">
          <Link
            href="/"
            className="mx-4 px-3 py-3 rounded-2xl bg-[#252C24]/75 border border-white/10 inline-flex items-center gap-3 text-white hover:bg-[#252C24] transition-colors"
          >
            <span
              className="w-10 h-10 rounded-full bg-[#57A530] text-white ring-4 ring-[#57A530]/20 inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 10V4" />
                <path d="M12 6c2.5-2 5-1.5 5 1-2.5 2-5 1.5-5-1z" />
                <path d="M12 8c-2.5-2-5-1.5-5 1 2.5 2 5 1.5 5-1z" />
                <path d="M4 15c4-2 12-2 16 0" />
                <path d="M6 18.5c3.5-1.5 8.5-1.5 12 0" />
              </svg>
            </span>
            <span className="flex flex-col leading-none min-w-0">
              <span className="font-rubik text-[14px] leading-5 font-bold text-white tracking-wide truncate">
                Zyvoplan
              </span>
              <span className="text-[12px] leading-4 text-white/70 mt-1 truncate">
                by ZYVORA
              </span>
            </span>
          </Link>
          <MenuDasbor />
        </div>

        <div className="mx-4 p-3 rounded-2xl bg-[#252C24]/75 border border-white/10 flex flex-col gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Inisial nama={nama} className="w-10 h-10 rounded-full shrink-0 ring-2 ring-[#57A530]/70" />
            <div className="min-w-0 flex flex-col leading-none">
              <span className="text-[14px] leading-5 font-semibold text-white truncate">
                {nama}
              </span>
              <span className="text-[12px] leading-4 text-white/70 mt-1 truncate">
                {profil
                  ? `${rapikan(admin2)}, ${rapikan(admin1)}`
                  : "Profil belum diisi"}
              </span>
            </div>
          </div>
          <div className="h-px bg-white/10" aria-hidden="true" />
          <form action={keluar}>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-between pl-3 pr-1.5 py-1.5 rounded-full bg-white/10 hover:bg-[#57A530] text-white text-[12px] leading-4 font-semibold tracking-wider uppercase transition-colors"
            >
              <span>Keluar</span>
              <span
                className="w-6 h-6 rounded-full bg-white/15 inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <I n="keluar" size={13} />
              </span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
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
                <I n={bukaMenu ? "tutup" : "menu"} size={18} />
              </button>
              <div className="flex flex-col gap-1 min-w-0">
                <h1 className="font-rubik text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">
                  Profil &amp; Pengaturan
                </h1>
                <p className="text-[14px] leading-5 text-[#3F4142] m-0 text-balance">
                  Identitas petani, usaha tani, lahan, komoditas, akun, dan
                  privasi lokasi.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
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
                    {cuaca.kota ? rapikan(cuaca.kota) : "Lokasi"}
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
                    className={`px-3 py-2 rounded-full text-xs font-semibold ${href === "/profil" ? "bg-[#3F7F20] text-white" : "bg-white/10 text-white"}`}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Ringkasan */}
          <section
            id="profil-ringkasan"
            aria-label="Ringkasan Profil dan Usaha Tani"
            className="flex flex-col gap-3"
          >
            <div className="relative rounded-[20px] bg-white border border-[#EFEFEF] px-4 sm:px-5 py-4 overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.03)] flex flex-wrap items-center justify-between gap-3">
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(200px_circle_at_94%_8%,rgba(87,165,48,0.08),transparent_72%)]"
                aria-hidden="true"
              />
              <div className="relative z-10 flex items-center gap-3 sm:gap-4 min-w-0">
                <Inisial nama={nama} className="w-14 h-14 rounded-full ring-2 ring-[#57A530]/35 shrink-0" />
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="hero-name"
                      className="font-rubik text-lg sm:text-xl font-bold text-[#121315] m-0"
                    >
                      {nama}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35 px-2.5 py-0.5 text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                      Akun aktif
                    </span>
                  </div>
                  <p className="text-xs text-[#3F4142] m-0">
                    {profil ? (
                      <>
                        Petani · {rapikan(admin2)}, {rapikan(admin1)} · Usaha
                        Tani{" "}
                        <strong className="text-[#121315]">
                          {profil.farm.name || "—"}
                        </strong>
                      </>
                    ) : (
                      <>
                        Profil belum dilengkapi · Isi data lewat{" "}
                        <strong className="text-[#121315]">Edit Profil</strong>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={bukaProfil}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-4 py-2 text-xs font-semibold transition-colors shadow-sm"
                >
                  <I n="edit" size={13} className="stroke-[2.1]" />
                  <span>Edit Profil</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <article className="group relative rounded-2xl bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                    Komoditas Terdaftar
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                    aria-hidden="true"
                  >
                    <I n="daun" size={13} />
                  </span>
                </div>
                <div className="relative z-10 flex items-baseline justify-between gap-1">
                  <strong
                    id="sum-commodities"
                    className="font-rubik font-bold text-2xl text-[#121315] tabular-nums leading-none m-0"
                  >
                    {komoditasTampil}
                  </strong>
                  <span className="text-[11px] font-medium text-[#3F4142]">
                    komoditas
                  </span>
                </div>
              </article>

              <article className="group relative rounded-2xl bg-gradient-to-b from-white to-[#57A530]/[0.03] border border-[#57A530]/25 px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_12px_rgba(87,165,48,0.06)] hover:-translate-y-0.5 hover:border-[#57A530]/55 hover:shadow-[0_8px_20px_rgba(87,165,48,0.12)] transition-all">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(87,165,48,0.12),transparent_72%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F7F20]">
                    Total Luas Lahan
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
                    aria-hidden="true"
                  >
                    <I n="pin" size={13} />
                  </span>
                </div>
                <div className="relative z-10 flex items-baseline justify-between gap-1">
                  <strong
                    id="sum-land-area"
                    className="font-rubik font-bold text-2xl text-[#121315] tabular-nums leading-none m-0"
                  >
                    {String(totalLuas).replace(".", ",")} ha
                  </strong>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3F7F20]">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#57A530]"
                      aria-hidden="true"
                    />
                    {profil?.lands.length ?? 0} petak
                  </span>
                </div>
              </article>

              <article className="group relative rounded-2xl bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_2px_10px_rgba(18,19,21,0.03)] hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_92%_8%,rgba(37,44,36,0.06),transparent_72%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                    Riwayat Panen
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0 group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                    aria-hidden="true"
                  >
                    <I n="calendar" size={13} />
                  </span>
                </div>
                <div className="relative z-10 flex items-baseline justify-between gap-1">
                  <strong className="font-rubik font-bold text-2xl text-[#121315] tabular-nums leading-none m-0">
                    {profil?.lotDipanen ?? 0}
                  </strong>
                  <span className="text-[11px] font-medium text-[#3F4142]">
                    lot dipanen
                  </span>
                </div>
              </article>

              <article className="relative rounded-2xl bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] border border-[#121315] text-white px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_8px_22px_rgba(18,19,21,0.18)] hover:-translate-y-0.5 transition-all">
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
                    Kesepakatan Penjualan
                  </span>
                  <span
                    className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.38)]"
                    aria-hidden="true"
                  >
                    <I n="check" size={13} className="stroke-[2.5]" />
                  </span>
                </div>
                <div className="relative z-10 flex items-baseline justify-between gap-1">
                  <strong className="font-rubik font-bold text-2xl text-white tabular-nums leading-none m-0">
                    {profil?.approvedAgreements ?? 0}
                  </strong>
                  <span className="text-[11px] font-medium text-white/75">
                    sepakat
                  </span>
                </div>
              </article>
            </div>
          </section>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Kategori Profil Petani"
            className="rounded-[20px] xl:rounded-full bg-[#F7F8F7]/90 border border-[#EFEFEF] p-1 shadow-[0_8px_24px_-10px_rgba(37,44,36,0.10)] flex flex-wrap items-center gap-1 w-fit"
          >
            {[
              ["identitas", "Identitas & Usaha"],
              ["lahan", "Data Lahan"],
              ["komoditas", "Komoditas Pertanian"],
              ["keamanan", "Akun & Pengaturan"],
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

          {/* TAB 1: Identitas & Usaha */}
          {tab === "identitas" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <section
                  id="sec-pribadi"
                  aria-label="Informasi Pribadi"
                  className={`${KARTU} xl:col-span-6 justify-between`}
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <I n="user" size={16} />
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                            Informasi Pribadi
                          </h2>
                          <p className="text-xs text-[#3F4142] m-0">
                            Identitas dasar pemilik akun.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={bukaProfil}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3.5 py-1.5 text-xs font-semibold text-[#121315] transition-colors shrink-0"
                      >
                        <I n="edit" size={12} className="stroke-[2.1]" />
                        <span>Edit Profil</span>
                      </button>
                    </div>
                    <dl
                      id="personal-info-dl"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2 m-0 text-xs"
                    >
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Nama lengkap
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {nama}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">Email</dt>
                        <dd className="font-semibold text-[#121315] m-0 truncate">
                          {email || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Nomor telepon
                        </dt>
                        <dd className="font-semibold text-[#121315] tabular-nums m-0">
                          {telepon || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Alamat domisili (desa)
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {profil?.village || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Kabupaten/Kota
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {admin2 ? rapikan(admin2) : "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">Provinsi</dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {admin1 ? rapikan(admin1) : "—"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="relative z-10 rounded-2xl bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-start gap-2 text-[11px] text-[#3F4142] leading-relaxed">
                    <I
                      n="shield"
                      size={14}
                      className="text-[#3F7F20] shrink-0 mt-0.5"
                    />
                    <span>
                      <strong className="text-[#121315]">
                        Perlindungan Kontak:
                      </strong>{" "}
                      Nomor telepon dan alamat lengkap tidak ditampilkan
                      otomatis kepada pembeli.
                    </span>
                  </div>
                </section>

                <section
                  id="sec-usaha"
                  aria-label="Informasi Usaha Tani"
                  className={`${KARTU} xl:col-span-6 justify-between`}
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <I n="daun" size={16} />
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                            Informasi Usaha Tani
                          </h2>
                          <p className="text-xs text-[#3F4142] m-0">
                            Gambaran usaha pertanian yang dikelola.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setModal(
                            profil ? { jenis: "usaha" } : { jenis: "profil" },
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3.5 py-1.5 text-xs font-semibold text-[#121315] transition-colors shrink-0"
                      >
                        <I n="edit" size={12} className="stroke-[2.1]" />
                        <span>Edit Usaha</span>
                      </button>
                    </div>
                    <dl
                      id="farm-info-dl"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2 m-0 text-xs"
                    >
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Nama usaha
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {profil?.farm.name || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Pengelolaan
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {profil?.farm.type || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Jabatan kelompok tani
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {profil?.farm.role || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Tahun mulai bertani
                        </dt>
                        <dd className="font-semibold text-[#121315] tabular-nums m-0">
                          {profil?.farm.since || "—"}
                        </dd>
                      </div>
                      <div className={KUTIPAN}>
                        <dt className="text-[11px] text-[#3F4142]">
                          Bidang &amp; skala usaha
                        </dt>
                        <dd className="font-semibold text-[#121315] m-0">
                          {profil?.farm.scale || "—"}
                        </dd>
                      </div>
                      <div className="rounded-2xl bg-[#F7F8F7] border border-[#57A530]/30 px-3 py-2 flex flex-col gap-0.5">
                        <dt className="text-[11px] text-[#3F4142]">
                          Komoditas utama
                        </dt>
                        <dd className="font-semibold text-[#3F7F20] m-0">
                          {komoditasUtama}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="relative z-10 rounded-2xl bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-start gap-2 text-[11px] text-[#3F4142] leading-relaxed">
                    <I
                      n="info"
                      size={14}
                      className="text-[#3F7F20] shrink-0 mt-0.5"
                    />
                    <span>
                      <strong className="text-[#121315]">Deskripsi:</strong>{" "}
                      <span id="farm-desc-text">
                        {profil?.farm.desc || "—"}
                      </span>
                    </span>
                  </div>
                </section>
              </div>

              <section
                id="sec-konteks-ai"
                aria-label="Hubungan Profil dengan Zyvoplan"
                className="relative rounded-[20px] bg-gradient-to-br from-[#252C24] via-[#252C24] to-[#374631] text-white p-4 sm:p-5 overflow-hidden shadow-[0_10px_28px_rgba(37,44,36,0.16)] flex flex-col gap-3"
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_94%_10%,rgba(87,165,48,0.22),transparent_68%),radial-gradient(200px_circle_at_6%_92%,rgba(87,165,48,0.12),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-white m-0">
                      Bagaimana Profil Ini Membantu AI Agent
                    </h2>
                    <p className="text-xs text-white/80 m-0 text-balance">
                      AI Agent memakai profil sebagai konteks awal analisis—dan
                      tetap mengonfirmasi ulang bila ada data yang perlu
                      diperbarui.
                    </p>
                  </div>
                  <Link
                    href="/dasbor/ai-agent"
                    className="rounded-full bg-white text-[#252C24] hover:bg-[#F7F8F7] px-4 py-2 text-xs font-semibold transition-colors shrink-0 shadow-sm"
                  >
                    Buka AI Agent
                  </Link>
                </div>
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-3">
                    <strong className="text-white">Lokasi petani</strong>
                    <p className="text-white/75 m-0 mt-1">
                      Analisis wilayah &amp; estimasi ongkos distribusi
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-3">
                    <strong className="text-white">
                      Data lahan &amp; skala
                    </strong>
                    <p className="text-white/75 m-0 mt-1">
                      Memahami asal produksi &amp; kapasitas panen
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm p-3">
                    <strong className="text-white">
                      Komoditas &amp; preferensi
                    </strong>
                    <p className="text-white/75 m-0 mt-1">
                      Menyaring harga, pembeli, &amp; alternatif jual
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Data Lahan */}
          {tab === "lahan" && (
            <div className="flex flex-col gap-4">
              <section id="sec-lahan" aria-label="Data Lahan" className={KARTU}>
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <I n="pin" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Data Lahan
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0 text-balance">
                        Asal produksi untuk analisis AI Agent. Koordinat lokasi
                        bersifat opsional.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModal(
                        profil ? { jenis: "lahan" } : { jenis: "profil" },
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-4 py-1.5 text-xs font-semibold transition-colors shrink-0"
                  >
                    <I n="plus" size={12} className="stroke-[2.4]" />
                    <span>Tambah Lahan</span>
                  </button>
                </div>

                <div
                  id="land-cards-grid"
                  className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-3"
                >
                  {(profil?.lands ?? []).length === 0 && (
                    <p className="col-span-full m-0 rounded-2xl border border-dashed border-[#EFEFEF] p-4 text-center text-xs text-[#3F4142]">
                      Belum ada lahan. Tambah Lahan untuk mengisi data lahan.
                    </p>
                  )}
                  {(profil?.lands ?? []).map((l) => (
                    <article
                      key={l.id}
                      className="rounded-2xl bg-white border border-[#EFEFEF] hover:border-[#57A530]/40 transition-colors p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <h3 className="font-rubik text-sm font-bold text-[#121315] m-0">
                              {l.name}
                            </h3>
                            <span className="text-[11px] text-[#3F4142]">
                              {l.location}
                            </span>
                          </div>
                          <span className="rounded-full bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums shrink-0">
                            {String(l.area).replace(".", ",")} ha
                          </span>
                        </div>
                        <dl className="grid grid-cols-2 gap-2 m-0 text-xs">
                          <div className="rounded-2xl bg-[#F7F8F7] border border-[#57A530]/30 px-3 py-2 flex flex-col gap-0.5">
                            <dt className="text-[11px] text-[#3F4142]">
                              Komoditas
                            </dt>
                            <dd className="font-semibold text-[#3F7F20] m-0">
                              {(profil?.plantings ?? [])
                                .filter((t) => t.landId === l.id)
                                .map((t) => t.commodity)
                                .join(", ") || "Belum ada"}
                            </dd>
                          </div>
                          <div className={KUTIPAN}>
                            <dt className="text-[11px] text-[#3F4142]">
                              Pengelolaan
                            </dt>
                            <dd className="font-semibold text-[#121315] m-0">
                              {l.ownership}
                            </dd>
                          </div>
                          <div className="col-span-2 rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-2">
                            <dt className="text-[11px] text-[#3F4142]">
                              Koordinat
                            </dt>
                            <dd className="text-[11px] font-medium text-[#3F4142] tabular-nums m-0">
                              {l.coords || "Belum diisi (opsional)"}
                            </dd>
                          </div>
                        </dl>
                        <p className="text-[11px] text-[#3F4142] leading-relaxed m-0 text-balance">
                          {l.notes || "—"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setModal({ jenis: "lahan", id: l.id })}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] py-1.5 text-xs font-semibold text-[#121315] transition-colors"
                      >
                        <I n="edit" size={12} className="stroke-[2.1]" />
                        <span>Kelola Lahan</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Hapus ${l.name}?`)) return;
                          const ok = await hapusLahan(l.id).catch(() => false);
                          if (!ok) window.alert("Gagal menghapus lahan.");
                        }}
                        className="self-center text-xs font-semibold text-red-700 hover:underline"
                      >
                        Hapus Lahan
                      </button>
                    </article>
                  ))}
                </div>

                <div className="relative z-10 rounded-2xl bg-[#F7F8F7]/85 border border-[#EFEFEF] px-3 py-2 flex items-start gap-2 text-[11px] text-[#3F4142] leading-relaxed text-balance">
                  <I
                    n="info"
                    size={14}
                    className="text-[#3F7F20] shrink-0 mt-0.5"
                  />
                  <span>
                    <strong className="text-[#121315]">
                      Konteks Lahan AI:
                    </strong>{" "}
                    Data luas dan komoditas tiap petak dibaca AI Agent sebagai
                    informasi tambahan. Stok jual tetap diambil dari Data Panen
                    atau perkiraan di profil.
                  </span>
                </div>
              </section>
            </div>
          )}

          {/* TAB 3: Komoditas */}
          {tab === "komoditas" && (
            <div className="flex flex-col gap-4">
              <section
                id="sec-komoditas"
                aria-label="Komoditas Pertanian"
                className={KARTU}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(220px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <I n="koin" size={16} />
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                        Komoditas Pertanian
                      </h2>
                      <p className="text-xs text-[#3F4142] m-0 text-balance">
                        Daftar komoditas budidaya pada profil usaha tani (stok
                        panen aktual tetap dikelola di menu Data Panen).
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModal(
                        !profil
                          ? { jenis: "profil" }
                          : profil.lands.length
                            ? { jenis: "komoditas" }
                            : { jenis: "lahan" },
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-4 py-1.5 text-xs font-semibold transition-colors shrink-0"
                  >
                    <I n="plus" size={12} className="stroke-[2.4]" />
                    <span>Tambah Komoditas</span>
                  </button>
                </div>

                <div className="relative z-10 rounded-2xl bg-white border border-[#EFEFEF] overflow-x-auto px-3 py-1">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#EFEFEF] text-[#3F4142]">
                        <th className="py-2 pr-3 font-semibold">Komoditas</th>
                        <th className="py-2 pr-3 font-semibold">Lahan</th>
                        <th className="py-2 pr-3 font-semibold">Varietas</th>
                        <th className="py-2 pr-3 font-semibold">
                          Tanggal Tanam
                        </th>
                        <th className="py-2 pr-3 font-semibold">
                          Perkiraan Hasil
                        </th>
                        <th className="py-2 pr-3 font-semibold">
                          Harga Minimal
                        </th>
                        <th className="py-2 pr-3 font-semibold">Status</th>
                        <th className="py-2 font-semibold text-right">
                          Kelola
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      id="commodity-tbody"
                      className="divide-y divide-[#EFEFEF]"
                    >
                      {barisKomoditas.length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-4 text-center text-[#3F4142]"
                          >
                            Belum ada komoditas. Tambah Komoditas untuk mengisi
                            daftar.
                          </td>
                        </tr>
                      )}
                      {barisKomoditas.map((c) => (
                        <tr
                          key={c.key}
                          className="hover:bg-[#F7F8F7]/55 transition-colors"
                        >
                          <td className="py-3 pr-3 font-bold text-[#121315]">
                            {c.name}
                            {c.dipanen && (
                              <span className="block text-[11px] font-normal text-[#3F4142]">
                                {c.dipanen}
                              </span>
                            )}
                          </td>
                          {[c.lahan, c.variety, c.tanam, c.hasil, c.harga].map(
                            (v, i) => (
                              <td key={i} className="py-3 pr-3 text-[#121315]">
                                {v}
                              </td>
                            ),
                          )}
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${c.active ? "bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35" : "bg-[#F7F8F7] text-[#3F4142] border border-[#EFEFEF]"}`}
                            >
                              {c.active ? "Aktif" : "Tidak aktif"}
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => gantiAktif(c)}
                              disabled={mengubah === c.name}
                              className="rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] transition-colors"
                            >
                              {c.active ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (
                                  !window.confirm(
                                    `Hapus ${c.name} (${c.lahan})?`,
                                  )
                                )
                                  return;
                                const ok = await hapusTanaman(
                                  c.name,
                                  c.tanamId,
                                ).catch(() => false);
                                if (ok) router.refresh();
                                else window.alert("Gagal menghapus komoditas.");
                              }}
                              className="ml-2 text-[11px] font-semibold text-red-700 hover:underline"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {galatAktif && (
                  <p
                    role="alert"
                    className="relative z-10 text-xs text-red-700 m-0"
                  >
                    {galatAktif}
                  </p>
                )}
              </section>
            </div>
          )}

          {/* TAB 4: Akun & Pengaturan */}
          {tab === "keamanan" && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <section
                id="sec-keamanan"
                aria-label="Keamanan dan Akun"
                className={`${KARTU} xl:col-span-7 justify-between`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <I n="lock" size={16} />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                          Kata Sandi &amp; Akun
                        </h2>
                        <p className="text-xs text-[#3F4142] m-0">
                          Kelola email akun dan kata sandi.
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] text-[#252C24] border border-[#57A530]/35 px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" />
                      Akun aktif
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 text-xs">
                    <div className="rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3">
                      <span className="text-[#3F4142]">Email akun</span>
                      <strong className="text-[#121315] truncate">
                        {email || telepon || "—"}
                      </strong>
                    </div>
                    <div className="rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3">
                      <span className="text-[#3F4142]">Kata sandi</span>
                      {hasPassword ? (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#121315] tracking-widest">
                            ••••••••••••
                          </span>
                          <button
                            type="button"
                            onClick={() => setModal({ jenis: "sandi" })}
                            className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] transition-colors"
                          >
                            Ubah
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#3F4142]">
                          Dikelola oleh akun Google
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFEFEF]/80">
                  <form action={keluar}>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] hover:bg-[#252C24] hover:text-white border border-[#EFEFEF] px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors"
                    >
                      <I n="keluar" size={12} />
                      <span>Keluar dari Akun</span>
                    </button>
                  </form>
                </div>
              </section>

              <section
                id="sec-privasi"
                aria-label="Izin Data dan Lokasi"
                className={`${KARTU} xl:col-span-5`}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(180px_circle_at_94%_6%,rgba(87,165,48,0.07),transparent_70%)]"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-full bg-[#F7F8F7] border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <I n="shield" size={16} />
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <h2 className="font-rubik text-[16px] leading-[23px] font-bold text-[#121315] m-0">
                          Privasi &amp; Lokasi
                        </h2>
                        <p className="text-xs text-[#3F4142] m-0 text-balance">
                          Atur izin lokasi untuk cuaca dan peta.
                        </p>
                      </div>
                    </div>
                    {(simpanLokasi === "menyimpan" ||
                      simpanLokasi === "tersimpan") && (
                      <span
                        role="status"
                        className="text-[11px] font-semibold text-[#3F7F20] shrink-0"
                      >
                        {simpanLokasi === "menyimpan"
                          ? "Menyimpan…"
                          : "Tersimpan"}
                      </span>
                    )}
                  </div>

                  <label className="rounded-2xl bg-[#F7F8F7]/65 border border-[#EFEFEF]/80 px-3 py-2 flex items-center justify-between gap-3 text-xs cursor-pointer">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-[#121315]">
                        Izin lokasi untuk cuaca dan peta
                      </span>
                      <span className="text-[11px] text-[#3F4142]">
                        Dipakai untuk prakiraan cuaca BMKG dan titik lahan di
                        peta
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={izinLokasi}
                      disabled={!profil || simpanLokasi === "menyimpan"}
                      onChange={(e) => ubahIzinLokasi(e.target.checked)}
                      className="rounded border-[#EFEFEF] accent-[#57A530] w-4 h-4 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </label>

                  {!profil && (
                    <p className="m-0 text-[11px] text-[#3F4142]">
                      Lengkapi Informasi Pribadi terlebih dahulu untuk mengubah
                      izin lokasi.
                    </p>
                  )}
                  {galatLokasi && (
                    <p role="alert" className="m-0 text-[11px] text-red-700">
                      {galatLokasi}
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div
          id="profile-modal"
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
                  {modal.jenis === "profil"
                    ? "Informasi Pribadi"
                    : modal.jenis === "usaha"
                      ? "Informasi Usaha Tani"
                      : modal.jenis === "lahan"
                        ? "Data Lahan"
                        : modal.jenis === "komoditas"
                          ? "Komoditas Pertanian"
                          : "Kata Sandi & Akun"}
                </span>
                <h2 className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0">
                  {modal.jenis === "profil"
                    ? "Edit Profil Petani"
                    : modal.jenis === "usaha"
                      ? "Edit Informasi Usaha"
                      : modal.jenis === "lahan"
                        ? modal.id
                          ? "Kelola Lahan"
                          : "Tambah Lahan Baru"
                        : modal.jenis === "komoditas"
                          ? "Tambah Komoditas Budidaya"
                          : "Ubah Kata Sandi"}
                </h2>
              </div>
              <button
                type="button"
                onClick={tutup}
                aria-label="Tutup modal"
                className="w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="tutup" size={16} className="stroke-[2.2]" />
              </button>
            </div>
            <div className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto">
              {modal.jenis === "profil" && (
                <FormProfilModal
                  profil={profil}
                  akun={akun}
                  lokasi={lokasi}
                  onClose={tutup}
                  onDone={() => {
                    tutup();
                    router.refresh();
                  }}
                />
              )}
              {modal.jenis === "usaha" && profil && (
                <FormUsahaModal
                  farm={profil.farm}
                  komoditas={komoditas}
                  onDone={() => {
                    tutup();
                    router.refresh();
                  }}
                  onClose={tutup}
                />
              )}
              {modal.jenis === "lahan" && profil && (
                <FormLahanModal
                  lahan={
                    modal.id
                      ? profil.lands.find((l) => l.id === modal.id)
                      : undefined
                  }
                  defaultLokasi={profil.admin2 ? rapikan(profil.admin2) : ""}
                  onDone={() => {
                    tutup();
                    router.refresh();
                  }}
                  onClose={tutup}
                />
              )}
              {modal.jenis === "komoditas" && profil && (
                <FormKomoditasModal
                  profil={profil}
                  komoditas={komoditas}
                  onDone={() => {
                    tutup();
                    router.refresh();
                  }}
                  onClose={tutup}
                />
              )}
              {modal.jenis === "sandi" && <FormSandiModal onClose={tutup} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormProfilModal({
  profil,
  akun,
  lokasi,
  onClose,
  onDone,
}: {
  profil: ProfilData | null;
  akun: { email: string; name: string };
  lokasi: { admin1: string; admin2: string }[];
  onClose: () => void;
  onDone: () => void;
}) {
  const [galat, setGalat] = useState<string[]>([]);
  const [menunggu, setMenunggu] = useState(false);
  const [provinsi, setProvinsi] = useState(profil?.admin1 ?? "");
  const [kota, setKota] = useState(profil?.admin2 ?? "");
  const daftarProvinsi = [...new Set(lokasi.map((l) => l.admin1))];

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat([]);
    setMenunggu(true);
    try {
      const hasil = await simpanProfil({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        setGalat(hasil.galat);
        return;
      }
      onDone();
    } catch {
      setGalat(["Gagal menyimpan profil. Coba lagi nanti."]);
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white/75 border border-white/90 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={LABEL}>
          Nama Lengkap
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            defaultValue={profil?.name ?? akun.name}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Nomor Telepon
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            defaultValue={profil?.phone}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Provinsi
          <select
            required
            value={provinsi}
            onChange={(e) => {
              setProvinsi(e.target.value);
              setKota("");
            }}
            className={KOLOM}
          >
            <option value="" disabled>
              Pilih provinsi
            </option>
            {daftarProvinsi.map((p) => (
              <option key={p} value={p}>
                {rapikan(p)}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Kabupaten/Kota
          <select
            required
            value={kota}
            onChange={(e) => setKota(e.target.value)}
            className={KOLOM}
            disabled={!provinsi}
          >
            <option value="" disabled>
              Pilih kabupaten/kota
            </option>
            {lokasi
              .filter((l) => l.admin1 === provinsi)
              .map((l) => (
                <option key={l.admin2} value={l.admin2}>
                  {rapikan(l.admin2)}
                </option>
              ))}
          </select>
        </label>
        <input
          type="hidden"
          name="lokasi"
          value={provinsi && kota ? `${provinsi}|${kota}` : ""}
        />
        <PilihDesa
          key={kota}
          kota={kota}
          desa={profil?.village ?? ""}
          kode={profil?.adm4Code ?? ""}
          label={LABEL}
          kolom={KOLOM}
        />
      </div>

      {!profil && (
        <label className="flex items-start gap-2 text-xs">
          <input
            name="consent"
            type="checkbox"
            required
            className="mt-1 size-4"
          />
          Saya setuju data ini disimpan dan dipakai untuk membantu penjualan
          panen saya.
        </label>
      )}

      {galat.length > 0 && (
        <ul
          role="alert"
          className="m-0 rounded-2xl bg-[#FCEBC2] px-4 py-3 text-xs"
        >
          {galat.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}

      <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={menunggu}
          className="rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {menunggu ? "Menyimpan…" : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}

function FormUsahaModal({
  farm,
  komoditas,
  onDone,
  onClose,
}: {
  farm: ProfilData["farm"];
  komoditas: string[];
  onDone: () => void;
  onClose: () => void;
}) {
  const [galat, setGalat] = useState<string[]>([]);
  const [menunggu, setMenunggu] = useState(false);
  const tahunIni = new Date().getFullYear();

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat([]);
    setMenunggu(true);
    try {
      const hasil = await simpanUsaha({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        setGalat(hasil.galat);
        return;
      }
      onDone();
    } catch {
      setGalat(["Gagal menyimpan Informasi Usaha Tani. Coba lagi nanti."]);
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white/75 border border-white/90 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={LABEL}>
          Nama Usaha
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={farm.name}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Pengelolaan
          <input
            name="type"
            required
            minLength={2}
            maxLength={60}
            defaultValue={farm.type}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Jabatan Kelompok Tani
          <input
            name="role"
            maxLength={80}
            defaultValue={farm.role}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Tahun Mulai Bertani
          <input
            name="since"
            type="number"
            min="1900"
            max={tahunIni}
            step="1"
            inputMode="numeric"
            defaultValue={farm.since}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Bidang &amp; Skala Usaha
          <input
            name="scale"
            maxLength={100}
            defaultValue={farm.scale}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Komoditas Utama
          <PilihKomoditas
            name="mainCommodity"
            daftar={komoditas}
            nilai={farm.mainCommodity}
            className={KOLOM}
          />
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          Deskripsi
          <textarea
            name="desc"
            rows={2}
            maxLength={500}
            defaultValue={farm.desc}
            className={KOLOM}
          />
        </label>
      </div>
      {galat.length > 0 && (
        <ul
          role="alert"
          className="m-0 rounded-2xl bg-[#FCEBC2] px-4 py-3 text-xs"
        >
          {galat.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={menunggu}
          className="rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {menunggu ? "Menyimpan…" : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}

function FormLahanModal({
  lahan,
  defaultLokasi,
  onDone,
  onClose,
}: {
  lahan?: Lahan;
  defaultLokasi: string;
  onDone: () => void;
  onClose: () => void;
}) {
  const [galat, setGalat] = useState<string[]>([]);
  const [menunggu, setMenunggu] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat([]);
    setMenunggu(true);
    try {
      const hasil = await simpanLahan({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        setGalat(hasil.galat);
        return;
      }
      onDone();
    } catch {
      setGalat(["Gagal menyimpan Data Lahan. Coba lagi nanti."]);
    } finally {
      setMenunggu(false);
    }
  }
  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <input type="hidden" name="id" defaultValue={lahan?.id ?? ""} />
      <div className="rounded-2xl bg-white/75 border border-white/90 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={LABEL}>
          Nama Lahan
          <input
            name="name"
            type="text"
            defaultValue={lahan?.name ?? ""}
            placeholder="cth. Lahan Keempat"
            required
            minLength={2}
            maxLength={80}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Lokasi Lahan
          <input
            name="location"
            type="text"
            defaultValue={lahan?.location ?? defaultLokasi}
            required
            minLength={2}
            maxLength={100}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Luas Lahan (ha)
          <input
            name="area"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={lahan?.area ?? 0.5}
            required
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Status Pengelolaan
          <input
            name="ownership"
            type="text"
            defaultValue={lahan?.ownership ?? "Milik Sendiri"}
            required
            minLength={2}
            maxLength={60}
            className={KOLOM}
          />
        </label>
        <details
          className="sm:col-span-2"
          open={Boolean(lahan?.coords || lahan?.notes)}
        >
          <summary className="cursor-pointer font-semibold">
            Koordinat dan catatan (opsional)
          </summary>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className={LABEL}>
              Koordinat (Opsional)
              <input
                name="coords"
                type="text"
                defaultValue={lahan?.coords ?? ""}
                placeholder="cth. -7.36, 107.78"
                maxLength={80}
                className={KOLOM}
              />
            </label>
            <label className={`${LABEL} sm:col-span-2`}>
              Catatan
              <input
                name="notes"
                type="text"
                defaultValue={lahan?.notes ?? ""}
                placeholder="cth. Irigasi teknis stabil"
                maxLength={300}
                className={KOLOM}
              />
            </label>
          </div>
        </details>
      </div>
      {galat.length > 0 && (
        <ul
          role="alert"
          className="m-0 rounded-2xl bg-[#FCEBC2] px-4 py-3 text-xs"
        >
          {galat.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={menunggu}
          className="rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {menunggu ? "Menyimpan…" : "Simpan Lahan"}
        </button>
      </div>
    </form>
  );
}

function FormKomoditasModal({
  profil,
  komoditas,
  onDone,
  onClose,
}: {
  profil: ProfilData;
  komoditas: string[];
  onDone: () => void;
  onClose: () => void;
}) {
  const [galat, setGalat] = useState<string[]>([]);
  const [menunggu, setMenunggu] = useState(false);

  const [nama, setNama] = useState("");
  // Harga minimal berlaku per komoditas: isi otomatis bila sudah pernah diisi.
  const lama = profil.crops.find((c) => c.commodity === nama);
  // Isi data lama lahan + komoditas ini, supaya menyimpan ulang tidak mengosongkannya.
  const [idLahan, setIdLahan] = useState(profil.lands[0]?.id ?? "");
  const tanam = profil.plantings.find(
    (t) => t.landId === idLahan && t.commodity === nama,
  );
  const kunci = `${idLahan}|${nama}`;

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat([]);
    setMenunggu(true);
    try {
      const hasil = await simpanTanaman({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        setGalat(hasil.galat);
        return;
      }
      onDone();
    } catch {
      setGalat(["Gagal menyimpan komoditas. Coba lagi nanti."]);
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white/75 border border-white/90 p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className={LABEL}>
          Lahan
          <select
            name="landId"
            required
            value={idLahan}
            onChange={(e) => setIdLahan(e.target.value)}
            className={KOLOM}
          >
            {profil.lands.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} · {l.location}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Komoditas
          <PilihKomoditas
            daftar={komoditas}
            required
            onChange={(e) => setNama(e.target.value)}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Varietas (opsional)
          <input
            key={kunci}
            name="variety"
            defaultValue={tanam?.variety}
            maxLength={60}
            placeholder="cth. Dewata"
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Tanggal tanam (opsional)
          <input
            key={kunci}
            name="plantedOn"
            type="date"
            defaultValue={tanam?.plantedOn}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Perkiraan hasil (kg, opsional)
          <input
            key={kunci}
            name="volume"
            type="number"
            min="0.1"
            step="any"
            defaultValue={tanam?.estVolumeKg}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Harga minimal (Rp/kg)
          <input
            key={nama}
            name="min"
            type="number"
            required
            min="1"
            step="1"
            defaultValue={lama?.minPriceIdr}
            placeholder="cth. 25000"
            className={KOLOM}
          />
        </label>
      </div>
      {galat.length > 0 && (
        <ul
          role="alert"
          className="m-0 rounded-2xl bg-[#FCEBC2] px-4 py-3 text-xs"
        >
          {galat.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={menunggu}
          className="rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {menunggu ? "Menyimpan…" : "Tambah Komoditas"}
        </button>
      </div>
    </form>
  );
}

function FormSandiModal({ onClose }: { onClose: () => void }) {
  const [galat, setGalat] = useState("");
  const [info, setInfo] = useState("");
  const [menunggu, setMenunggu] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const baru = String(fd.get("baru") ?? "");
    const konfirmasi = String(fd.get("konfirmasi") ?? "");
    setInfo("");
    if (baru.length < 8) {
      setGalat("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (baru !== konfirmasi) {
      setGalat("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setGalat("");
    setMenunggu(true);
    try {
      const hasil = await ubahSandi({}, fd);
      if (hasil.galat) {
        setGalat(hasil.galat);
        return;
      }
      form.reset();
      setInfo("Kata sandi berhasil diperbarui.");
    } catch {
      setGalat("Gagal memperbarui kata sandi. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white/75 border border-white/90 p-3 flex flex-col gap-3">
        <label className={LABEL}>
          Kata Sandi Saat Ini
          <input
            name="lama"
            type="password"
            autoComplete="current-password"
            required
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Kata Sandi Baru
          <input
            name="baru"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={KOLOM}
          />
        </label>
        <label className={LABEL}>
          Konfirmasi Kata Sandi Baru
          <input
            name="konfirmasi"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={KOLOM}
          />
        </label>
      </div>
      {galat && (
        <p
          role="alert"
          className="m-0 rounded-2xl bg-[#FCEBC2] px-4 py-3 text-xs"
        >
          {galat}
        </p>
      )}
      {info && (
        <p
          role="status"
          className="m-0 rounded-2xl bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-3 text-xs"
        >
          {info}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs font-semibold"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={menunggu}
          className="rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold disabled:opacity-60"
        >
          {menunggu ? "Memperbarui…" : "Perbarui Sandi"}
        </button>
      </div>
    </form>
  );
}
