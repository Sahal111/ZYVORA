"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { keluar } from "@/app/masuk/actions";
import {
  hapusLahan,
  hapusTanaman,
  simpanLahan,
  simpanPengaturan,
  simpanProfil,
  simpanTanaman,
  simpanUsaha,
  ubahAktifKomoditas,
  ubahSandi,
} from "@/app/profil/actions";
import { Inisial } from "@/components/Inisial";
import {
  KapsulWaktuCuaca,
  type CuacaHeader,
} from "@/components/KapsulWaktuCuaca";
import { MenuDasbor } from "@/components/MenuDasbor";
import { BannerNotif, useToast } from "@/components/Notifikasi";
import { DropdownProfil, DropdownTanggalProfil } from "./DropdownProfil";
import { PilihDesa } from "./PilihDesa";
import { UnggahFoto } from "./UnggahFoto";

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
  settings?: { privasi?: { lokasi?: boolean }; ai?: { proaktif?: boolean } } | null;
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

type ModalState =
  | { jenis: "profil" }
  | { jenis: "usaha" }
  | { jenis: "lahan"; id?: string }
  | { jenis: "hapus-lahan"; lahan: Lahan }
  | { jenis: "komoditas" }
  | { jenis: "hapus-komoditas"; name: string; lahan: string; tanamId?: string }
  | { jenis: "sandi" }
  | null;

const IKON: Record<string, ReactNode> = {
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </>
  ),
  daun: (
    <>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </>
  ),
  tunas: (
    <>
      <path d="M12 22V12" />
      <path d="M12 12C12 7 7 4 3 4c0 5 3 8 9 8z" />
      <path d="M12 12c0-5 5-8 9-8 0 5-3 8-9 8z" />
    </>
  ),
  tanaman: (
    <>
      <path d="M7 20h10" />
      <path d="M10 20c5.5-2.5.8-6.4 3-10" />
      <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
      <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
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
  peta: (
    <>
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" />
      <line x1="16" y1="6" x2="16" y2="22" />
    </>
  ),
  lapis: (
    <>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </>
  ),
  agen: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
    </>
  ),
  lock: (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  mail: (
    <>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </>
  ),
  kunci: (
    <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  hapus: (
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </>
  ),
  panah: (
    <>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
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
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </>
  ),
};

function I({
  n,
  size = 14,
  strokeWidth = 2,
  className = "",
}: {
  n: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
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

const INPUT =
  "rounded-xl bg-white border border-[#E5E8E3] px-3.5 py-2.5 text-xs font-normal text-[#161917] placeholder:text-[#626662]/70 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/20 focus:border-[#3D8B40] transition-colors";
const LABEL = "flex flex-col gap-1.5 text-xs font-semibold text-[#161917]";

const tanggal = (t: string) =>
  new Date(t).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

function TombolSimpan({
  label,
  disabled,
}: {
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_2px_6px_rgba(22,25,23,0.16)] transition-colors hover:bg-[#3D8B40] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span>{label}</span>
      <span
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
        aria-hidden="true"
      >
        <I n="check" size={12} strokeWidth={2.5} />
      </span>
    </button>
  );
}

export function ProfilPetani({
  akun,
  hasPassword,
  profil,
  lokasi,
  komoditas,
  cuaca,
}: Props) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<
    "identitas" | "lahan" | "komoditas" | "akun"
  >("identitas");
  const [bukaMenu, setBukaMenu] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [lahanTerbuka, setLahanTerbuka] = useState<Set<string>>(() => new Set());

  const [mengubah, setMengubah] = useState("");
  const [galatAktif, setGalatAktif] = useState("");
  const [izinLokasi, setIzinLokasi] = useState(
    profil?.settings?.privasi?.lokasi !== false,
  );
  const [simpanLokasi, setSimpanLokasi] = useState<
    "idle" | "menyimpan" | "tersimpan" | "gagal"
  >("idle");
  const [galatLokasi, setGalatLokasi] = useState("");

  const [otomatis, setOtomatis] = useState(
    profil?.settings?.ai?.proaktif !== false,
  );
  const [menyimpanOtomatis, setMenyimpanOtomatis] = useState(false);

  const ubahOtomatis = async (next: boolean) => {
    setOtomatis(next);
    setMenyimpanOtomatis(true);
    try {
      const r = await simpanPengaturan({ ai: { proaktif: next } });
      if (!r.ok) throw new Error(r.errors.join(". "));
      toast.sukses(
        next ? "Agen otomatis diaktifkan." : "Agen otomatis dimatikan.",
      );
      router.refresh();
    } catch {
      setOtomatis(!next);
      toast.galat("Gagal menyimpan pilihan agen otomatis.");
    } finally {
      setMenyimpanOtomatis(false);
    }
  };

  useEffect(() => {
    if (!bukaMenu && !modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modal) setModal(null);
        else setBukaMenu(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [bukaMenu, modal]);

  const nama = profil?.name ?? (akun.name || "Pengguna baru");
  const admin1 = profil?.admin1 ?? "";
  const admin2 = profil?.admin2 ?? "";
  const email = akun.email;
  const telepon = profil?.phone;
  const daerah = profil?.admin2 ? rapikan(profil.admin2) : "Profil belum diisi";
  const cuacaHeader: CuacaHeader = {
    kota: cuaca.kota ? rapikan(cuaca.kota) : "",
    suhu: cuaca.suhu,
    desc: cuaca.desc,
  };

  const totalLuas = (profil?.lands ?? []).reduce(
    (acc, l) => acc + Number(l.area || 0),
    0,
  );
  const jumlahPetak = profil?.lands.length ?? 0;
  const petakBerkoordinat = (profil?.lands ?? []).filter((l) =>
    Boolean(l.coords?.trim()),
  ).length;

  const cropsAktif = (profil?.crops ?? []).filter((c) => c.active).length;
  const totalCrops = profil?.crops.length ?? 0;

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
      variety: t?.variety || "",
      tanam: t?.plantedOn ? tanggal(t.plantedOn) : "—",
      hasil:
        t?.estVolumeKg == null
          ? "—"
          : `${t.estVolumeKg.toLocaleString("id-ID")} kg`,
      harga: `Rp${c.minPriceIdr.toLocaleString("id-ID")}/kg`,
      active: c.active,
      dipanen:
        c.dipanenKg === undefined
          ? ""
          : `Dipanen ${c.dipanenKg.toLocaleString("id-ID")}${c.estVolumeKg == null ? "" : ` dari perkiraan ${c.estVolumeKg.toLocaleString("id-ID")}`} kg${c.dipanenSejak ? ` sejak ${tanggal(c.dipanenSejak)}` : ""}${tanam.length > 1 ? " (semua lahan)" : ""}`,
    }));
  });
  const komoditasUtama = profil?.farm.mainCommodity || "—";

  const ubahIzinLokasi = async (next: boolean) => {
    const sebelum = izinLokasi;
    setIzinLokasi(next);
    setSimpanLokasi("menyimpan");
    setGalatLokasi("");
    try {
      const r = await simpanPengaturan({ privasi: { lokasi: next } });
      if (!r.ok) {
        const msg = r.errors.join(". ");
        setIzinLokasi(sebelum);
        setGalatLokasi(msg);
        setSimpanLokasi("gagal");
        toast.galat(msg);
        return;
      }
      setSimpanLokasi("tersimpan");
      toast.sukses(
        next ? "Izin lokasi diaktifkan." : "Izin lokasi dinonaktifkan.",
      );
      router.refresh();
    } catch {
      setIzinLokasi(sebelum);
      setGalatLokasi("Gagal menyimpan izin lokasi.");
      setSimpanLokasi("gagal");
      toast.galat("Gagal menyimpan izin lokasi.");
    }
  };

  const gantiAktif = async (c: { name: string; active: boolean }) => {
    setMengubah(c.name);
    setGalatAktif("");
    try {
      await ubahAktifKomoditas(c.name, !c.active);
      toast.sukses(
        `${c.name} ${!c.active ? "diaktifkan" : "dinonaktifkan"}.`,
      );
      router.refresh();
    } catch {
      const msg = `Status ${c.name} gagal diubah. Coba lagi.`;
      setGalatAktif(msg);
      toast.galat(msg);
    } finally {
      setMengubah("");
    }
  };

  const toggleLahanKomoditas = (id: string) => {
    setLahanTerbuka((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const bukaProfil = () => setModal({ jenis: "profil" });
  const tutup = () => setModal(null);

  const metaModal = modal
    ? modal.jenis === "profil"
      ? {
          ikon: "user",
          judul: "Edit Profil Petani",
          ket: "Perbarui identitas dasar dan kontak pemilik akun.",
        }
      : modal.jenis === "usaha"
        ? {
            ikon: "daun",
            judul: "Edit Informasi Usaha Tani",
            ket: "Kelola profil operasional usaha pertanian Anda.",
          }
        : modal.jenis === "lahan"
          ? {
              ikon: "pin",
              judul: modal.id ? "Kelola Lahan" : "Tambah Lahan Baru",
              ket: "Catat lokasi, luas, dan status pengelolaan lahan produksi.",
            }
          : modal.jenis === "hapus-lahan"
            ? {
                ikon: "hapus",
                judul: `Hapus ${modal.lahan.name}?`,
                ket: "Data petak lahan ini akan dihapus dari profil dan konteks AI Agent.",
              }
            : modal.jenis === "komoditas"
              ? {
                  ikon: "tunas",
                  judul: "Tambah Komoditas Budidaya",
                  ket: "Tambahkan komoditas aktif untuk referensi AI Agent.",
                }
              : modal.jenis === "hapus-komoditas"
                ? {
                    ikon: "hapus",
                    judul: `Hapus ${modal.name}?`,
                    ket: `Catatan komoditas di ${modal.lahan} akan dihapus dari profil Anda.`,
                  }
                : {
                    ikon: "lock",
                    judul: "Ubah Kata Sandi",
                    ket: "Masukkan kata sandi saat ini lalu buat kata sandi baru.",
                  }
    : null;

  return (
    <div className="flex min-h-dvh flex-col bg-white font-rubik text-[#161917] lg:flex-row">
      {/* Sidebar Desktop — selaras src/app/dasbor/layout.tsx */}
      <aside
        id="dashboard-sidebar"
        className="sidebar-scroll hidden w-[244px] shrink-0 flex-col justify-between overflow-y-auto overflow-x-hidden bg-[#161917] py-5 lg:sticky lg:top-4 lg:my-4 lg:ml-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:rounded-[20px]"
      >
        <div className="flex flex-col gap-5">
          <Link
            href="/"
            className="mx-4 inline-flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white transition-colors duration-[180ms] hover:bg-white/[0.08]"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-[3px] ring-[#3D8B40]/20">
              <Image
                src="/logo.png"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-contain"
              />
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-rubik text-[14px] font-bold leading-tight tracking-wide text-white">
                Zyvoplan
              </span>
              <span className="mt-0.5 truncate text-[11px] font-medium leading-tight tracking-[0.02em] text-white/65">
                by ZYVORA
              </span>
            </span>
          </Link>

          <MenuDasbor />
        </div>

        <div className="mx-4 mt-5 flex flex-col gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <Inisial
                nama={nama}
                className="h-10 w-10 rounded-full ring-1 ring-white/20"
              />
              <span
                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#5E9E4E] ring-2 ring-[#161917]"
                title="Akun Aktif"
                aria-hidden="true"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col leading-none">
              <span className="truncate text-[14px] font-semibold leading-5 text-white">
                {nama}
              </span>
              <span className="mt-1.5 inline-flex items-center gap-1 truncate text-[11px] text-white/70">
                <I n="pin" size={11} strokeWidth={2.2} className="shrink-0 text-[#5E9E4E]" />
                <span className="truncate">{daerah}</span>
              </span>
            </div>
          </div>
          <div className="h-px bg-white/10" aria-hidden="true" />
          <form action={keluar}>
            <button
              type="submit"
              className="group inline-flex w-full cursor-pointer items-center justify-between rounded-full bg-white/10 py-1.5 pl-3 pr-1.5 text-[12px] font-semibold uppercase leading-4 tracking-wider text-white transition-colors duration-200 hover:bg-[#3D8B40]"
            >
              <span>Keluar</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15"
                aria-hidden="true"
              >
                <I
                  n="keluar"
                  size={13}
                  strokeWidth={2.2}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Sticky Mobile / Tablet Top Bar (< lg) */}
        <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              id="mobile-menu-toggle"
              aria-label={bukaMenu ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={bukaMenu}
              aria-controls="mobile-nav-drawer"
              onClick={() => setBukaMenu((b) => !b)}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#161917] transition-colors hover:bg-[#F6F8F5] lg:hidden"
            >
              <I n={bukaMenu ? "tutup" : "menu"} size={17} strokeWidth={2.1} />
            </button>
            <Link
              href="/"
              className="inline-flex min-w-0 items-center gap-2 text-[#161917]"
            >
              <Image
                src="/logo.png"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 rounded-full object-contain"
              />
              <span className="flex min-w-0 flex-col leading-none">
                <span className="truncate font-rubik text-xs font-bold text-[#161917]">
                  Zyvoplan
                </span>
                <span className="mt-0.5 truncate text-[10px] font-medium text-[#525652]">
                  by ZYVORA
                </span>
              </span>
            </Link>
          </div>
          <KapsulWaktuCuaca compact cuaca={cuacaHeader} />
        </header>

        {/* Floating Obsidian Mobile Navigation Drawer */}
        {bukaMenu && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setBukaMenu(false)}
              className="fixed inset-0 z-40 bg-[#161917]/25 backdrop-blur-[1px] lg:hidden"
            />
            <div
              id="mobile-nav-drawer"
              role="dialog"
              aria-label="Menu Navigasi Mobile"
              className="dasbor-drawer-enter sidebar-scroll fixed inset-x-4 top-[68px] z-50 flex max-h-[calc(100dvh-84px)] flex-col gap-3 overflow-y-auto rounded-[20px] border border-white/10 bg-[#161917] p-4 text-white shadow-[0_20px_44px_rgba(22,25,23,0.34)] lg:hidden"
            >
              <MenuDasbor
                variant="drawer"
                onNavigate={() => setBukaMenu(false)}
              />
              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Inisial
                    nama={nama}
                    className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/20"
                  />
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-xs font-semibold text-white">
                      {nama}
                    </span>
                    <span className="truncate text-[10px] text-white/65">
                      {daerah}
                    </span>
                  </span>
                </div>
                <form action={keluar}>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    Keluar
                  </button>
                </form>
              </div>
            </div>
          </>
        )}

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
          {/* Mobile Title (< lg) */}
          <section className="flex flex-col gap-0.5 lg:hidden">
            <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#161917] sm:text-[22px]">
              Profil &amp; Pengaturan
            </h1>
            <p className="m-0 text-[11px] leading-snug text-[#525652] sm:text-[13px]">
              Identitas petani, lahan, komoditas, preferensi akun, dan privasi
              lokasi.
            </p>
          </section>

          {/* Desktop Top Page Header (lg+) */}
          <header
            id="workspace-header"
            className="hidden items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4 lg:flex"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] text-[#161917]">
                Profil &amp; Pengaturan
              </h1>
              <p className="m-0 text-[13px] font-medium leading-[18px] text-[#525652]">
                Pusat identitas petani, lahan, komoditas, akun, dan privasi
                lokasi.
              </p>
            </div>
            <KapsulWaktuCuaca cuaca={cuacaHeader} />
          </header>

          {/* 0. Unified Single-Card Hero + 4-Tile Metric Strip */}
          <section
            id="profil-ringkasan"
            aria-label="Ringkasan Profil dan Pengaturan Sistem"
            className="overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
          >
            {/* Top Tier */}
            <div className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <UnggahFoto nama={nama} />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="hero-name"
                      className="m-0 font-rubik text-lg font-bold tracking-tight text-[#161917] sm:text-xl"
                    >
                      {nama}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF5E9] px-2.5 py-0.5 text-[11px] font-semibold text-[#27642A]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                        aria-hidden="true"
                      />
                      Akun aktif
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525652]">
                    <p
                      id="hero-location"
                      className="m-0 inline-flex items-center gap-1.5"
                    >
                      <I
                        n="pin"
                        size={13}
                        className="shrink-0 text-[#3D8B40]"
                      />
                      <span>
                        {profil ? (
                          <>
                            Petani · {rapikan(admin2)}, {rapikan(admin1)}
                            {profil.farm.name ? (
                              <>
                                {" "}
                                · Usaha Tani{" "}
                                <strong className="font-semibold text-[#161917]">
                                  {profil.farm.name}
                                </strong>
                              </>
                            ) : null}
                          </>
                        ) : (
                          <>
                            Profil belum dilengkapi · Isi data lewat{" "}
                            <strong className="font-semibold text-[#161917]">
                              Edit Profil
                            </strong>
                          </>
                        )}
                      </span>
                    </p>
                    {profil?.farm.since && (
                      <>
                        <span
                          className="hidden h-3 w-px shrink-0 bg-[#E5E8E3] sm:inline-block"
                          aria-hidden="true"
                        />
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[#525652] tabular-nums">
                          <I
                            n="calendar"
                            size={13}
                            className="shrink-0 text-[#626662]"
                          />
                          <span>Sejak {profil.farm.since}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  id="btn-edit-personal-top"
                  onClick={bukaProfil}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#161917] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.12)] transition-colors hover:bg-[#3D8B40] sm:w-auto sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
                >
                  <I n="edit" size={12} strokeWidth={2.1} />
                  <span>Edit Profil</span>
                </button>
              </div>
            </div>

            {/* Bottom Tier: 4-Tile Metric Tray (2x2 compact mobile, 4-col horizontal desktop) */}
            <div className="grid grid-cols-2 gap-2 border-t border-[#E5E8E3]/70 bg-[#F6F8F5]/60 p-2.5 sm:gap-2.5 sm:px-5 sm:py-4 lg:grid-cols-4">
              {/* Tile 1 */}
              <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-[#E5E8E3]/80 bg-white p-2.5 transition-colors hover:border-[#5E9E4E]/50 lg:flex-row lg:items-center lg:gap-3 lg:px-3 lg:py-2.5">
                <div className="flex items-center justify-between gap-1.5 lg:contents">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#525652] lg:hidden">
                    Komoditas
                  </span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] lg:h-10 lg:w-10 lg:rounded-xl"
                    aria-hidden="true"
                  >
                    <I n="tanaman" size={12} className="lg:h-4 lg:w-4" />
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="hidden truncate text-[11px] font-medium text-[#525652] lg:block">
                    Komoditas Terdaftar
                  </span>
                  <div className="flex items-end justify-between gap-1 lg:items-center lg:gap-1.5">
                    <strong
                      id="sum-commodity-count"
                      className="m-0 whitespace-nowrap font-rubik text-[15px] leading-none font-bold text-[#161917] tabular-nums lg:text-base"
                    >
                      {cropsAktif}
                      <span className="hidden lg:inline"> Komoditas</span>
                    </strong>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EBF5E9] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#27642A] lg:px-2 lg:text-[10px]">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                        aria-hidden="true"
                      />
                      {totalCrops > cropsAktif
                        ? `${totalCrops} total`
                        : "Aktif"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tile 2 */}
              <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-[#5E9E4E]/35 bg-white p-2.5 transition-colors hover:border-[#3D8B40]/60 lg:flex-row lg:items-center lg:gap-3 lg:px-3 lg:py-2.5">
                <div className="flex items-center justify-between gap-1.5 lg:contents">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#27642A] lg:hidden">
                    Luas Lahan
                  </span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#5E9E4E]/30 bg-[#EBF5E9] text-[#3D8B40] lg:h-10 lg:w-10 lg:rounded-xl"
                    aria-hidden="true"
                  >
                    <I n="pin" size={12} className="lg:h-4 lg:w-4" />
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="hidden truncate text-[11px] font-medium text-[#27642A] lg:block">
                    Total Luas Lahan
                  </span>
                  <div className="flex items-end justify-between gap-1 lg:items-center lg:gap-1.5">
                    <strong
                      id="sum-land-area"
                      className="m-0 whitespace-nowrap font-rubik text-[15px] leading-none font-bold text-[#161917] tabular-nums lg:text-base"
                    >
                      {String(totalLuas).replace(".", ",")} ha
                    </strong>
                    <span
                      id="sum-land-meta"
                      className="inline-flex shrink-0 items-center rounded-full bg-[#F6F8F5] px-1.5 py-0.5 text-[9.5px] font-medium text-[#525652] ring-1 ring-inset ring-[#E5E8E3] tabular-nums lg:px-2 lg:text-[10px]"
                    >
                      {jumlahPetak} petak
                    </span>
                  </div>
                </div>
              </div>

              {/* Tile 3 */}
              <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-[#E5E8E3]/80 bg-white p-2.5 transition-colors hover:border-[#5E9E4E]/50 lg:flex-row lg:items-center lg:gap-3 lg:px-3 lg:py-2.5">
                <div className="flex items-center justify-between gap-1.5 lg:contents">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-[#525652] lg:hidden">
                    Riwayat Panen
                  </span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] lg:h-10 lg:w-10 lg:rounded-xl"
                    aria-hidden="true"
                  >
                    <I n="calendar" size={12} className="lg:h-4 lg:w-4" />
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="hidden truncate text-[11px] font-medium text-[#525652] lg:block">
                    Riwayat Panen
                  </span>
                  <div className="flex items-end justify-between gap-1 lg:items-center lg:gap-1.5">
                    <strong className="m-0 whitespace-nowrap font-rubik text-[15px] leading-none font-bold text-[#161917] tabular-nums lg:text-base">
                      {profil?.lotDipanen ?? 0} Lot
                    </strong>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-[#F6F8F5] px-1.5 py-0.5 text-[9.5px] font-medium text-[#525652] ring-1 ring-inset ring-[#E5E8E3] lg:px-2 lg:text-[10px]">
                      Dipanen
                    </span>
                  </div>
                </div>
              </div>

              {/* Tile 4 */}
              <div className="flex min-w-0 flex-col justify-between gap-2 rounded-2xl border border-[#161917] bg-[#161917] p-2.5 text-white shadow-[0_4px_12px_rgba(22,25,23,0.12)] transition-colors lg:flex-row lg:items-center lg:gap-3 lg:border-[#E5E8E3]/80 lg:bg-white lg:px-3 lg:py-2.5 lg:text-[#161917] lg:shadow-none lg:hover:border-[#5E9E4E]/50">
                <div className="flex items-center justify-between gap-1.5 lg:contents">
                  <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-white/75 lg:hidden">
                    Kesepakatan
                  </span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white lg:h-10 lg:w-10 lg:rounded-xl lg:bg-[#161917]"
                    aria-hidden="true"
                  >
                    <I n="check" size={12} strokeWidth={2.4} className="lg:h-4 lg:w-4" />
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="hidden truncate text-[11px] font-medium text-[#525652] lg:block">
                    Kesepakatan Jual
                  </span>
                  <div className="flex items-end justify-between gap-1 lg:items-center lg:gap-1.5">
                    <strong className="m-0 whitespace-nowrap font-rubik text-[15px] leading-none font-bold text-white tabular-nums lg:text-base lg:text-[#161917]">
                      {profil?.approvedAgreements ?? 0} Deal
                    </strong>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-white/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#9BE08A] lg:bg-[#EBF5E9] lg:px-2 lg:text-[10px] lg:text-[#27642A]">
                      Disetujui
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4-Column Simple Tab Cards */}
          <div
            role="tablist"
            aria-label="Kategori Profil dan Pengaturan"
            className="grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-4"
          >
            {[
              { id: "identitas" as const, label: "Identitas & Usaha", icon: "user" },
              {
                id: "lahan" as const,
                label: "Data Lahan",
                icon: "pin",
                count: jumlahPetak,
                hijau: false,
              },
              {
                id: "komoditas" as const,
                label: "Komoditas Tani",
                icon: "tanaman",
                count: totalCrops,
                hijau: true,
              },
              { id: "akun" as const, label: "Akun & Pengguna", icon: "shield" },
            ].map((t) => {
              const aktif = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => setTab(t.id)}
                  className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-2xl border px-2.5 py-2.5 text-left transition-all sm:gap-2 sm:px-3.5 sm:py-3 ${
                    aktif
                      ? "border-[#161917] bg-[#161917] text-white shadow-[0_4px_12px_rgba(22,25,23,0.08)]"
                      : "border-[#E5E8E3] bg-white text-[#525652] hover:border-[#5E9E4E]/50 hover:text-[#161917]"
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <I
                      n={t.icon}
                      size={16}
                      className={`shrink-0 ${aktif ? "text-[#9BE08A]" : ""}`}
                    />
                    <span className="truncate text-[11px] font-semibold sm:text-xs">
                      {t.label}
                    </span>
                  </span>
                  {t.count !== undefined && (
                    <span
                      className={`inline-flex shrink-0 items-center justify-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                        aktif
                          ? "border-[#9BE08A]/30 bg-[#9BE08A]/[0.18] text-[#9BE08A]"
                          : t.hijau
                            ? "border-transparent bg-[#EBF5E9] text-[#27642A]"
                            : "border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Identitas & Usaha (8+4 Asymmetric Layout) */}
          {tab === "identitas" && (
            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-8">
                {/* A. Informasi Pribadi */}
                <section
                  id="sec-pribadi"
                  aria-label="Informasi Pribadi"
                  className="flex flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#5E9E4E]/45 hover:shadow-[0_2px_8px_rgba(22,25,23,0.06)] sm:gap-3.5 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2.5 border-b border-[#E5E8E3]/70 pb-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15 sm:h-9 sm:w-9 sm:rounded-2xl"
                        aria-hidden="true"
                      >
                        <I n="user" size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h2 className="m-0 font-rubik text-[14px] font-bold tracking-tight text-[#161917] sm:text-[16px]">
                            Informasi Pribadi
                          </h2>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              profil
                                ? "bg-[#EBF5E9] text-[#27642A]"
                                : "border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${profil ? "bg-[#3D8B40]" : "bg-[#9A9E99]"}`}
                              aria-hidden="true"
                            />
                            {profil ? "Lengkap" : "Belum lengkap"}
                          </span>
                        </div>
                        <p className="m-0 mt-0.5 truncate text-[11px] text-[#525652] sm:text-xs">
                          Identitas dasar pemilik akun.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      id="btn-edit-personal"
                      onClick={bukaProfil}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-1.5 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white sm:px-3.5 sm:text-xs"
                    >
                      <I n="edit" size={11} strokeWidth={2.1} />
                      <span>Edit<span className="hidden sm:inline"> Profil</span></span>
                    </button>
                  </div>

                  <dl
                    id="personal-info-dl"
                    className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs sm:grid-cols-3 sm:gap-x-4 sm:gap-y-3"
                  >
                    <div className="order-1 flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:order-none sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Nama lengkap
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {nama}
                      </dd>
                    </div>
                    <div className="order-3 col-span-2 flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:order-none sm:col-span-1 sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Email
                      </dt>
                      <dd
                        className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]"
                        title={email || undefined}
                      >
                        {email || "—"}
                      </dd>
                    </div>
                    <div className="order-2 flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:order-none sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Nomor telepon
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] tabular-nums sm:text-[13px]">
                        {telepon || "—"}
                      </dd>
                    </div>
                    <div className="order-6 col-span-2 flex min-w-0 flex-col gap-0.5 sm:order-none sm:col-span-1 sm:gap-1">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Alamat domisili (desa)
                      </dt>
                      <dd className="m-0 text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {profil?.village || "—"}
                      </dd>
                    </div>
                    <div className="order-4 flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:order-none sm:gap-1 sm:border-b-0 sm:pb-0">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Kabupaten/Kota
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {admin2 ? rapikan(admin2) : "—"}
                      </dd>
                    </div>
                    <div className="order-5 flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:order-none sm:gap-1 sm:border-b-0 sm:pb-0">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Provinsi
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {admin1 ? rapikan(admin1) : "—"}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-start gap-2 rounded-2xl border border-[#E5E8E3]/80 bg-[#F6F8F5]/80 px-3 py-2 text-[11px] leading-relaxed text-[#525652]">
                    <I
                      n="shield"
                      size={14}
                      className="mt-0.5 shrink-0 text-[#3D8B40]"
                    />
                    <span>
                      <strong className="text-[#161917]">
                        Perlindungan Kontak:
                      </strong>{" "}
                      Nomor telepon dan alamat lengkap tidak ditampilkan
                      otomatis kepada pembeli; hanya dibagikan setelah
                      persetujuan petani.
                    </span>
                  </div>
                </section>

                {/* B. Informasi Usaha Tani */}
                <section
                  id="sec-usaha"
                  aria-label="Informasi Usaha Tani"
                  className="flex flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#5E9E4E]/45 hover:shadow-[0_2px_8px_rgba(22,25,23,0.06)] sm:gap-3.5 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2.5 border-b border-[#E5E8E3]/70 pb-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15 sm:h-9 sm:w-9 sm:rounded-2xl"
                        aria-hidden="true"
                      >
                        <I n="daun" size={15} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h2 className="m-0 font-rubik text-[14px] font-bold tracking-tight text-[#161917] sm:text-[16px]">
                            Informasi Usaha Tani
                          </h2>
                          {profil?.farm.type && (
                            <span className="inline-flex items-center rounded-full bg-[#F6F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#525652] ring-1 ring-inset ring-[#E5E8E3]">
                              {profil.farm.type}
                            </span>
                          )}
                        </div>
                        <p className="m-0 mt-0.5 truncate text-[11px] text-[#525652] sm:text-xs">
                          Profil operasional usaha pertanian.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      id="btn-edit-farm"
                      onClick={() =>
                        setModal(
                          profil ? { jenis: "usaha" } : { jenis: "profil" },
                        )
                      }
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-1.5 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white sm:px-3.5 sm:text-xs"
                    >
                      <I n="edit" size={11} strokeWidth={2.1} />
                      <span>Edit<span className="hidden sm:inline"> Usaha</span></span>
                    </button>
                  </div>

                  <dl
                    id="farm-info-dl"
                    className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs sm:grid-cols-3 sm:gap-x-4 sm:gap-y-3"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Nama usaha
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {profil?.farm.name || "—"}
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Pengelolaan
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {profil?.farm.type || "—"}
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:gap-1 sm:pb-2.5">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Jabatan kelompok
                      </dt>
                      <dd className="m-0 truncate text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {profil?.farm.role || "—"}
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 border-b border-[#E5E8E3]/60 pb-2 sm:gap-1 sm:border-b-0 sm:pb-0">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Mulai bertani
                      </dt>
                      <dd className="m-0 text-[12.5px] font-semibold text-[#161917] tabular-nums sm:text-[13px]">
                        {profil?.farm.since || "—"}
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 sm:gap-1">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Bidang &amp; skala
                      </dt>
                      <dd className="m-0 text-[12.5px] font-semibold text-[#161917] sm:text-[13px]">
                        {profil?.farm.scale || "—"}
                      </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5 sm:gap-1">
                      <dt className="text-[10px] font-medium uppercase tracking-wider text-[#525652] sm:text-[11px]">
                        Komoditas utama
                      </dt>
                      <dd className="m-0 inline-flex w-fit max-w-full items-center gap-1.5 truncate rounded-full bg-[#EBF5E9] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#27642A] sm:text-xs">
                        {komoditasUtama}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-start gap-2 rounded-2xl border border-[#E5E8E3]/80 bg-[#F6F8F5]/80 px-3 py-2 text-[11px] leading-relaxed text-[#525652]">
                    <I
                      n="info"
                      size={14}
                      className="mt-0.5 shrink-0 text-[#3D8B40]"
                    />
                    <span>
                      <strong className="text-[#161917]">Deskripsi:</strong>{" "}
                      <span id="farm-desc-text">
                        {profil?.farm.desc || "—"}
                      </span>
                    </span>
                  </div>
                </section>
              </div>

              {/* Right 4 cols: Konteks Profil untuk AI Agent */}
              <section
                id="sec-konteks-ai"
                aria-label="Bagaimana Profil Ini Membantu AI Agent"
                className="flex flex-col gap-4 rounded-[20px] border border-[#E5E8E3] bg-white p-4 text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#5E9E4E]/45 hover:shadow-[0_2px_8px_rgba(22,25,23,0.06)] sm:p-5 lg:col-span-4"
              >
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <span
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15"
                      aria-hidden="true"
                    >
                      <I n="agen" size={16} />
                    </span>
                    <div className="flex flex-col gap-1">
                      <h2 className="m-0 font-rubik text-[15px] font-bold leading-snug tracking-tight text-[#161917] sm:text-[16px]">
                        Bagaimana Profil Ini Membantu AI Agent
                      </h2>
                      <p className="m-0 text-xs leading-relaxed text-[#525652]">
                        AI Agent memakai profil sebagai konteks awal analisis—dan
                        tetap mengonfirmasi ulang bila ada data yang perlu
                        diperbarui.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 text-xs">
                    {[
                      {
                        ikon: "pin",
                        hijau: true,
                        judul: "Lokasi petani",
                        ket: "Analisis wilayah & estimasi ongkos distribusi",
                      },
                      {
                        ikon: "peta",
                        hijau: false,
                        judul: "Data lahan",
                        ket: "Memahami asal produksi & kapasitas panen",
                      },
                      {
                        ikon: "lapis",
                        hijau: true,
                        judul: "Komoditas & preferensi",
                        ket: "Menyaring harga, pembeli, & alternatif jual",
                      },
                    ].map((item) => (
                      <div
                        key={item.judul}
                        className="flex flex-1 items-center gap-3.5 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5]/60 p-4 transition-colors hover:border-[#3D8B40]/35 hover:bg-[#EBF5E9]/50"
                      >
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            item.hijau
                              ? "bg-[#EBF5E9] text-[#3D8B40]"
                              : "bg-[#161917] text-white"
                          }`}
                          aria-hidden="true"
                        >
                          <I n={item.ikon} size={16} />
                        </span>
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <strong className="text-[13px] font-semibold text-[#161917]">
                            {item.judul}
                          </strong>
                          <p className="m-0 leading-relaxed text-[#525652]">
                            {item.ket}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 border-t border-[#E5E8E3] pt-3">
                  <Link
                    href="/dasbor/ai-agent"
                    className="group inline-flex w-full items-center justify-between gap-2 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors hover:bg-[#3D8B40]"
                  >
                    <span>Buka AI Agent</span>
                    <span
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      <I n="panah" size={13} strokeWidth={2.2} />
                    </span>
                  </Link>
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: Data Lahan */}
          {tab === "lahan" && (
            <section
              id="sec-lahan"
              aria-label="Data Lahan"
              className="flex flex-col gap-4 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#E5E8E3]/70 pb-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15"
                    aria-hidden="true"
                  >
                    <I n="pin" size={16} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="m-0 font-rubik text-[15px] font-bold tracking-tight text-[#161917] sm:text-[16px]">
                        Data Lahan
                      </h2>
                      <span
                        id="land-count-badge"
                        className="inline-flex items-center rounded-full bg-[#EBF5E9] px-2 py-0.5 text-[10px] font-semibold text-[#27642A] tabular-nums"
                      >
                        {jumlahPetak} Petak
                      </span>
                    </div>
                    <p className="m-0 text-xs text-[#525652]">
                      Asal produksi untuk analisis AI Agent. Koordinat lokasi
                      bersifat opsional.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  id="btn-add-land"
                  onClick={() =>
                    setModal(profil ? { jenis: "lahan" } : { jenis: "profil" })
                  }
                  className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors hover:bg-[#3D8B40] sm:w-auto"
                >
                  <span>Tambah Lahan</span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-colors group-hover:bg-white group-hover:text-[#3D8B40]"
                    aria-hidden="true"
                  >
                    <I n="plus" size={12} strokeWidth={2.5} />
                  </span>
                </button>
              </div>

              <div
                id="land-cards-grid"
                className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
              >
                {(profil?.lands ?? []).length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/50 p-6 text-center text-xs text-[#525652]">
                    Belum ada petak lahan terdaftar. Klik{" "}
                    <strong className="text-[#161917]">Tambah Lahan</strong>{" "}
                    untuk menambahkan.
                  </div>
                ) : (
                  (profil?.lands ?? []).map((l) => {
                    const daftarCom = (profil?.plantings ?? [])
                      .filter((t) => t.landId === l.id)
                      .map((t) => t.commodity);
                    const terbuka = lahanTerbuka.has(l.id);
                    const meluap = daftarCom.length > 3;
                    const tampilCom =
                      meluap && !terbuka ? daftarCom.slice(0, 3) : daftarCom;
                    const sisa = daftarCom.length - 3;
                    const adaKoord = Boolean(l.coords?.trim());

                    return (
                      <article
                        key={l.id}
                        className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E8E3] bg-white p-4 transition-all hover:border-[#3D8B40]/40 hover:shadow-[0_8px_24px_rgba(22,25,23,0.06)]"
                      >
                        <div className="flex flex-1 flex-col gap-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15"
                                aria-hidden="true"
                              >
                                <I n="peta" size={16} />
                              </span>
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <h3 className="m-0 truncate font-rubik text-sm font-bold text-[#161917]">
                                  {l.name}
                                </h3>
                                <span className="truncate text-[11px] text-[#525652]">
                                  {l.location}
                                </span>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-[#EBF5E9] px-2.5 py-1 text-[11px] font-bold text-[#27642A] tabular-nums">
                              {String(l.area).replace(".", ",")} ha
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 font-semibold text-[#161917]">
                              {l.ownership}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border border-[#E5E8E3]/70 bg-[#F6F8F5]/60 px-2.5 py-0.5 font-medium text-[#525652] ${adaKoord ? "tabular-nums" : ""}`}
                            >
                              <I n="pin" size={10} />
                              <span className="truncate">
                                {adaKoord ? l.coords : "Koordinat opsional"}
                              </span>
                            </span>
                          </div>

                          <div className="flex flex-1 flex-col gap-1.5 rounded-xl border border-[#E5E8E3]/70 bg-[#F6F8F5]/80 p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                                Komoditas
                              </span>
                              {daftarCom.length > 0 && (
                                <span className="text-[10px] font-medium text-[#525652] tabular-nums">
                                  {daftarCom.length} jenis
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {tampilCom.length > 0 ? (
                                tampilCom.map((c, idx) => (
                                  <span
                                    key={`${l.id}-${c}-${idx}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#3D8B40]/20 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#27642A]"
                                  >
                                    <span
                                      className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                                      aria-hidden="true"
                                    />
                                    {c}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[11px] text-[#525652]">
                                  Belum terhubung ke komoditas
                                </span>
                              )}
                              {meluap && (
                                <button
                                  type="button"
                                  aria-expanded={terbuka}
                                  onClick={() => toggleLahanKomoditas(l.id)}
                                  className="inline-flex cursor-pointer items-center rounded-full border border-[#3D8B40]/25 bg-[#EBF5E9] px-2.5 py-0.5 text-[11px] font-bold text-[#27642A] transition-colors hover:bg-[#3D8B40] hover:text-white"
                                >
                                  {terbuka ? "Ringkas" : `+${sisa} lainnya`}
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="m-0 text-xs leading-relaxed text-[#525652]">
                            {l.notes || "Belum ada catatan kondisi lahan."}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 border-t border-[#E5E8E3]/70 pt-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setModal({ jenis: "lahan", id: l.id })
                            }
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-1.5 text-[11px] font-semibold text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white"
                          >
                            <I n="edit" size={11} strokeWidth={2.1} />
                            <span>Kelola</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${l.name}`}
                            onClick={() =>
                              setModal({ jenis: "hapus-lahan", lahan: l })
                            }
                            className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-[#E5E8E3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#525652] transition-colors hover:border-[#B3261E]/30 hover:bg-[#B3261E]/10 hover:text-[#B3261E]"
                          >
                            <I n="hapus" size={11} strokeWidth={2.1} />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-[#E5E8E3]/80 bg-[#F6F8F5]/80 px-3 py-2 text-[11px] leading-relaxed text-[#525652]">
                <I
                  n="info"
                  size={14}
                  className="mt-0.5 shrink-0 text-[#3D8B40]"
                />
                <span>
                  <strong className="text-[#161917]">Konteks Lahan AI:</strong>{" "}
                  Data luas dan komoditas tiap petak dibaca AI Agent sebagai
                  informasi tambahan. Stok jual tetap diambil dari Data Panen
                  atau perkiraan di profil.
                </span>
              </div>
            </section>
          )}

          {/* TAB 3: Komoditas Pertanian */}
          {tab === "komoditas" && (
            <section
              id="sec-komoditas"
              aria-label="Komoditas Pertanian"
              className="flex flex-col gap-4 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#E5E8E3]/70 pb-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15"
                    aria-hidden="true"
                  >
                    <I n="tunas" size={16} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="m-0 font-rubik text-[15px] font-bold tracking-tight text-[#161917] sm:text-[16px]">
                        Komoditas Pertanian
                      </h2>
                      <span
                        id="commodity-count-badge"
                        className="inline-flex items-center rounded-full bg-[#EBF5E9] px-2 py-0.5 text-[10px] font-semibold text-[#27642A] tabular-nums"
                      >
                        {cropsAktif} Aktif · {totalCrops} Jenis
                      </span>
                    </div>
                    <p className="m-0 text-xs text-[#525652]">
                      Daftar komoditas budidaya pada profil usaha tani (stok
                      panen aktual tetap dikelola di menu Data Panen).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  id="btn-add-commodity"
                  onClick={() =>
                    setModal(
                      !profil
                        ? { jenis: "profil" }
                        : profil.lands.length
                          ? { jenis: "komoditas" }
                          : { jenis: "lahan" },
                    )
                  }
                  className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-full bg-[#161917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.10)] transition-colors hover:bg-[#3D8B40] sm:w-auto"
                >
                  <span>Tambah Komoditas</span>
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-colors group-hover:bg-white group-hover:text-[#3D8B40]"
                    aria-hidden="true"
                  >
                    <I n="plus" size={12} strokeWidth={2.5} />
                  </span>
                </button>
              </div>

              <div
                id="commodity-cards-grid"
                className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
              >
                {barisKomoditas.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-[#E5E8E3] bg-[#F6F8F5]/50 p-6 text-center text-xs text-[#525652]">
                    Belum ada komoditas terdaftar. Klik{" "}
                    <strong className="text-[#161917]">Tambah Komoditas</strong>{" "}
                    untuk menambahkan.
                  </div>
                ) : (
                  barisKomoditas.map((c) => (
                    <article
                      key={c.key}
                      className={`group flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E8E3] p-4 transition-all hover:border-[#3D8B40]/40 hover:shadow-[0_8px_24px_rgba(22,25,23,0.06)] ${
                        c.active
                          ? "bg-white"
                          : "bg-[#F6F8F5]/35 hover:bg-white"
                      }`}
                    >
                      <div className="flex flex-1 flex-col gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ${
                                c.active
                                  ? "bg-[#EBF5E9] text-[#3D8B40] ring-[#3D8B40]/15"
                                  : "bg-[#F6F8F5] text-[#525652] ring-[#E5E8E3]"
                              }`}
                              aria-hidden="true"
                            >
                              <I n="tunas" size={16} />
                            </span>
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <h3 className="m-0 truncate font-rubik text-sm font-bold text-[#161917]">
                                {c.name}
                              </h3>
                              <span className="truncate text-[11px] text-[#525652]">
                                {c.variety
                                  ? `Varietas ${c.variety}`
                                  : `Lahan: ${c.lahan}`}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] ${
                              c.active
                                ? "bg-[#EBF5E9] font-bold text-[#27642A]"
                                : "border border-[#E5E8E3] bg-[#F6F8F5] font-semibold text-[#525652]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${c.active ? "bg-[#3D8B40]" : "bg-[#9A9E99]"}`}
                              aria-hidden="true"
                            />
                            {c.active ? "Aktif" : "Tidak aktif"}
                          </span>
                        </div>

                        <div
                          className={`grid flex-1 grid-cols-2 gap-2.5 rounded-xl border border-[#E5E8E3]/70 p-2.5 ${
                            c.active ? "bg-[#F6F8F5]/80" : "bg-white/80"
                          }`}
                        >
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                              Lahan
                            </span>
                            <span className="truncate text-xs font-bold text-[#161917]">
                              {c.lahan}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                              Harga Minimal
                            </span>
                            <span className="text-xs font-bold text-[#27642A] tabular-nums">
                              {c.harga}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5 border-t border-[#E5E8E3]/60 pt-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                              Tanggal Tanam
                            </span>
                            <span className="text-xs font-medium text-[#161917] tabular-nums">
                              {c.tanam}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5 border-t border-[#E5E8E3]/60 pt-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                              Perkiraan Hasil
                            </span>
                            <span className="text-xs font-medium text-[#161917] tabular-nums">
                              {c.hasil}
                            </span>
                          </div>
                          {c.dipanen && (
                            <div className="col-span-2 border-t border-[#E5E8E3]/60 pt-2">
                              <span className="text-[11px] font-medium leading-snug text-[#525652]">
                                {c.dipanen}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#E5E8E3]/70 pt-2.5">
                        <button
                          type="button"
                          disabled={mengubah === c.name}
                          onClick={() => gantiAktif(c)}
                          className={`inline-flex flex-1 cursor-pointer items-center justify-center rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-60 ${
                            c.active
                              ? "border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] hover:border-[#161917] hover:bg-[#161917] hover:text-white"
                              : "border-[#3D8B40]/25 bg-[#EBF5E9] text-[#27642A] hover:bg-[#3D8B40] hover:text-white"
                          }`}
                        >
                          {c.active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${c.name} di ${c.lahan}`}
                          onClick={() =>
                            setModal({
                              jenis: "hapus-komoditas",
                              name: c.name,
                              lahan: c.lahan,
                              tanamId: c.tanamId,
                            })
                          }
                          className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-[#E5E8E3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#525652] transition-colors hover:border-[#B3261E]/30 hover:bg-[#B3261E]/10 hover:text-[#B3261E]"
                        >
                          <I n="hapus" size={11} strokeWidth={2.1} />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>

              {galatAktif && (
                <BannerNotif varian="galat" onTutup={() => setGalatAktif("")}>
                  {galatAktif}
                </BannerNotif>
              )}
            </section>
          )}

          {/* TAB 4: Akun & Pengguna */}
          {tab === "akun" && (
            <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
              {/* Kata Sandi & Akun (White Card) */}
              <section
                id="sec-keamanan"
                aria-label="Kata Sandi dan Akun"
                className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E5E8E3] bg-white p-4 shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all hover:border-[#5E9E4E]/45 hover:shadow-[0_4px_14px_rgba(22,25,23,0.06)] sm:p-5 xl:col-span-6"
              >
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E8E3]/80 pb-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#EBF5E9] text-[#3D8B40] ring-1 ring-inset ring-[#3D8B40]/15"
                        aria-hidden="true"
                      >
                        <I n="lock" size={16} />
                      </span>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <h2 className="m-0 font-rubik text-[15px] font-bold tracking-tight text-[#161917] sm:text-[16px]">
                          Kata Sandi &amp; Akun
                        </h2>
                        <p className="m-0 text-xs text-[#525652]">
                          Kelola email akun, kata sandi, dan sesi masuk.
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EBF5E9] px-2.5 py-1 text-[11px] font-bold text-[#27642A]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                        aria-hidden="true"
                      />
                      {hasPassword ? "Akun aktif" : "Akun Google"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex flex-1 flex-col divide-y divide-[#E5E8E3]/80 overflow-hidden rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5]/75">
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E8E3] bg-white text-[#525652]"
                          aria-hidden="true"
                        >
                          <I n="mail" size={15} />
                        </span>
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[13px] font-semibold leading-snug text-[#161917]">
                            Email akun
                          </span>
                          <span className="text-[11px] leading-snug text-[#525652]">
                            Email utama masuk akun
                          </span>
                        </div>
                      </div>
                      <strong
                        className="max-w-full truncate text-[13px] font-semibold text-[#161917]"
                        title={email || undefined}
                      >
                        {email || telepon || "—"}
                      </strong>
                    </div>

                      <div className="flex flex-1 flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E8E3] bg-white text-[#525652]"
                            aria-hidden="true"
                          >
                            <I n="kunci" size={15} />
                          </span>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-[13px] font-semibold leading-snug text-[#161917]">
                              Kata sandi
                            </span>
                            <span className="text-[11px] leading-snug text-[#525652]">
                              {hasPassword
                                ? "Masuk dengan email & kata sandi"
                                : "Dikelola oleh akun Google"}
                            </span>
                          </div>
                        </div>
                        {hasPassword ? (
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="text-xs font-semibold tracking-[0.2em] text-[#525652]">
                              ••••••••
                            </span>
                            <button
                              type="button"
                              id="btn-change-password"
                              onClick={() => setModal({ jenis: "sandi" })}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5E8E3] bg-white px-4 py-1.5 text-xs font-semibold text-[#161917] transition-colors hover:border-[#161917] hover:bg-[#161917] hover:text-white"
                            >
                              Ubah
                            </button>
                          </div>
                        ) : (
                          <span className="rounded-full border border-[#E5E8E3] bg-white px-3 py-1 text-[11px] font-semibold text-[#525652]">
                            Google
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5]/75 px-3.5 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EBF5E9] text-[#3D8B40]"
                            aria-hidden="true"
                          >
                            <I n="shield" size={13} />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                            Metode Masuk
                          </span>
                        </div>
                        <span className="truncate text-xs font-semibold leading-snug text-[#161917]">
                          {hasPassword ? "Email & Kata Sandi" : "Akun Google"}
                        </span>
                      </div>

                      <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5]/75 px-3.5 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EBF5E9] text-[#3D8B40]"
                            aria-hidden="true"
                          >
                            <I n="user" size={13} />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                            Pemilik Akun
                          </span>
                        </div>
                        <span
                          className="truncate text-xs font-semibold leading-snug text-[#161917]"
                          title={nama}
                        >
                          {nama}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 border-t border-[#E5E8E3]/80 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#525652]">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                      aria-hidden="true"
                    />
                    Sesi akun aktif
                  </span>
                  <form action={keluar}>
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-4 py-1.5 text-xs font-semibold text-[#161917] transition-colors hover:border-[#B3261E]/30 hover:bg-[#B3261E]/10 hover:text-[#B3261E]"
                    >
                      <I n="keluar" size={12} />
                      <span>Keluar dari Akun</span>
                    </button>
                  </form>
                </div>
              </section>

              {/* Privasi & Lokasi (Dark Obsidian Card matching template) */}
              <section
                id="sec-privasi"
                aria-label="Privasi dan Lokasi"
                className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#161917] bg-[#161917] p-4 text-white shadow-[0_2px_10px_rgba(22,25,23,0.12)] transition-all hover:border-[#3D8B40]/50 sm:p-5 xl:col-span-6"
              >
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#3D8B40] text-white"
                        aria-hidden="true"
                      >
                        <I n="pin" size={16} />
                      </span>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <h2 className="m-0 font-rubik text-[15px] font-bold tracking-tight text-white sm:text-[16px]">
                          Privasi &amp; Lokasi
                        </h2>
                        <p className="m-0 text-xs text-white/65">
                          Atur izin lokasi untuk cuaca dan peta.
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${
                        izinLokasi
                          ? "bg-[#3D8B40]/20 text-[#9BE08A] ring-[#9BE08A]/25"
                          : "bg-white/10 text-white/75 ring-white/15"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${izinLokasi ? "bg-[#9BE08A]" : "bg-white/50"}`}
                        aria-hidden="true"
                      />
                      {simpanLokasi === "menyimpan"
                        ? "Menyimpan…"
                        : izinLokasi
                          ? "Aktif"
                          : "Nonaktif"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                      <label
                        className={`flex items-center justify-between gap-4 px-4 py-3.5 transition-colors ${
                          !profil || simpanLokasi === "menyimpan"
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer hover:bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[13px] font-semibold leading-snug text-white">
                            Izin lokasi untuk cuaca dan peta
                          </span>
                          <span className="text-[11px] leading-relaxed text-white/65">
                            Dipakai untuk prakiraan cuaca BMKG dan titik lahan
                            di peta
                          </span>
                        </div>
                        <span className="relative inline-flex shrink-0 items-center">
                          <input
                            type="checkbox"
                            checked={izinLokasi}
                            disabled={!profil || simpanLokasi === "menyimpan"}
                            onChange={(e) => ubahIzinLokasi(e.target.checked)}
                            className="peer sr-only"
                          />
                          <span className="relative h-6 w-10 rounded-full bg-white/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-[#3D8B40] peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-[#9BE08A]/70" />
                        </span>
                      </label>

                      <label
                        className={`flex items-center justify-between gap-4 px-4 py-3.5 transition-colors ${
                          !profil || menyimpanOtomatis
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer hover:bg-white/[0.03]"
                        }`}
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[13px] font-semibold leading-snug text-white">
                            Agen otomatis harian
                          </span>
                          <span className="text-[11px] leading-relaxed text-white/65">
                            Menyiapkan draf penawaran saat stok siap, lalu
                            mengabari lewat email. Tidak ada yang dikirim ke
                            pembeli tanpa persetujuan Anda.
                          </span>
                        </div>
                        <span className="relative inline-flex shrink-0 items-center">
                          <input
                            type="checkbox"
                            checked={otomatis}
                            disabled={!profil || menyimpanOtomatis}
                            onChange={(e) => ubahOtomatis(e.target.checked)}
                            className="peer sr-only"
                          />
                          <span className="relative h-6 w-10 rounded-full bg-white/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:content-[''] peer-checked:bg-[#3D8B40] peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-[#9BE08A]/70" />
                        </span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#3D8B40]/20 text-[#9BE08A]"
                            aria-hidden="true"
                          >
                            <I n="cloud" size={13} />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                            Cuaca BMKG
                          </span>
                        </div>
                        <span className="text-xs font-semibold leading-snug text-white tabular-nums">
                          {cuaca.suhu
                            ? `${cuaca.kota ? `${rapikan(cuaca.kota)} · ` : ""}${cuaca.suhu} ${cuaca.desc}`
                            : cuaca.desc || "Belum tersedia"}
                        </span>
                      </div>

                      <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#3D8B40]/20 text-[#9BE08A]"
                            aria-hidden="true"
                          >
                            <I n="peta" size={13} />
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                            Titik Lahan Peta
                          </span>
                        </div>
                        <span className="text-xs font-semibold leading-snug text-white tabular-nums">
                          {petakBerkoordinat} dari {jumlahPetak} petak
                        </span>
                      </div>
                    </div>

                    {simpanLokasi === "tersimpan" && (
                      <BannerNotif varian="sukses" gelap ringkas role="status">
                        Izin lokasi tersimpan.
                      </BannerNotif>
                    )}
                    {!profil && (
                      <p className="m-0 text-[11px] text-white/70">
                        Lengkapi Informasi Pribadi terlebih dahulu untuk
                        mengubah izin lokasi.
                      </p>
                    )}
                    {galatLokasi && (
                      <BannerNotif
                        varian="galat"
                        gelap
                        ringkas
                        onTutup={() => setGalatLokasi("")}
                      >
                        {galatLokasi}
                      </BannerNotif>
                    )}
                  </div>
                </div>

                <div className="flex min-h-[44px] items-center gap-2 border-t border-white/10 pt-3.5 text-[11px] text-white/65">
                  <I
                    n="shield"
                    size={13}
                    className="shrink-0 text-[#9BE08A]"
                  />
                  <span>
                    Data lokasi hanya dipakai untuk layanan cuaca &amp; pemetaan
                    kebun.
                  </span>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Shared Clean Modal matching template */}
      {modal && metaModal && (
        <div
          id="profile-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pm-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#161917]/45 p-3 backdrop-blur-sm sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) tutup();
          }}
        >
          <div className="dasbor-drawer-enter relative my-auto flex w-full max-w-lg flex-col rounded-2xl border border-[#E5E8E3] bg-white shadow-[0_24px_64px_rgba(22,25,23,0.22)] sm:rounded-3xl">
            <div className="flex shrink-0 items-center justify-between gap-3 rounded-t-2xl bg-white px-4 pb-3 pt-4 sm:rounded-t-3xl sm:px-5 sm:pt-5">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  id="pm-icon"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white"
                  aria-hidden="true"
                >
                  <I n={metaModal.ikon} size={16} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2
                    id="pm-title"
                    className="m-0 font-rubik text-base font-bold leading-tight text-[#161917] sm:text-lg"
                  >
                    {metaModal.judul}
                  </h2>
                  <p className="m-0 text-xs leading-snug text-[#525652]">
                    {metaModal.ket}
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="pm-close"
                onClick={tutup}
                aria-label="Tutup modal"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#525652] transition-colors hover:bg-[#F6F8F5] hover:text-[#161917]"
              >
                <I n="tutup" size={15} strokeWidth={2.2} />
              </button>
            </div>

            <div className="overflow-visible px-4 pb-4 pt-1 text-xs sm:px-5 sm:pb-5">
              {modal.jenis === "profil" && (
                <FormProfilModal
                  profil={profil}
                  akun={akun}
                  lokasi={lokasi}
                  nama={nama}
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
              {modal.jenis === "hapus-lahan" && (
                <KonfirmasiHapusModal
                  judul={`${modal.lahan.name} · ${String(modal.lahan.area).replace(".", ",")} ha`}
                  ket={modal.lahan.location}
                  labelTombol="Hapus Lahan"
                  onClose={tutup}
                  onConfirm={async () => {
                    const ok = await hapusLahan(modal.lahan.id);
                    if (!ok) throw new Error("Gagal menghapus lahan.");
                    toast.sukses(`Lahan ${modal.lahan.name} dihapus.`);
                    tutup();
                    router.refresh();
                  }}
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
              {modal.jenis === "hapus-komoditas" && (
                <KonfirmasiHapusModal
                  judul={modal.name}
                  ket={`Lahan: ${modal.lahan}`}
                  labelTombol="Hapus Komoditas"
                  onClose={tutup}
                  onConfirm={async () => {
                    const ok = await hapusTanaman(modal.name, modal.tanamId);
                    if (!ok) throw new Error("Gagal menghapus komoditas.");
                    toast.sukses(`${modal.name} dihapus dari profil.`);
                    tutup();
                    router.refresh();
                  }}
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

function KonfirmasiHapusModal({
  judul,
  ket,
  labelTombol,
  onClose,
  onConfirm,
}: {
  judul: string;
  ket: string;
  labelTombol: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const toast = useToast();
  const [sibuk, setSibuk] = useState(false);

  async function jalankan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSibuk(true);
    try {
      await onConfirm();
    } catch (err) {
      toast.galat(
        err instanceof Error ? err.message : "Gagal menghapus data.",
      );
      setSibuk(false);
    }
  }

  return (
    <form onSubmit={jalankan} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 rounded-2xl border border-[#E5E8E3] bg-[#F6F8F5] p-3.5 text-xs">
        <span className="font-bold text-[#161917]">{judul}</span>
        <span className="text-[#525652]">{ket}</span>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={sibuk}
          className="cursor-pointer rounded-full bg-[#B3261E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B3261E]/90 disabled:opacity-60"
        >
          {sibuk ? "Menghapus…" : labelTombol}
        </button>
      </div>
    </form>
  );
}

function FormProfilModal({
  profil,
  akun,
  lokasi,
  nama,
  onClose,
  onDone,
}: {
  profil: ProfilData | null;
  akun: { email: string; name: string };
  lokasi: { admin1: string; admin2: string }[];
  nama: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const toast = useToast();
  const [menunggu, setMenunggu] = useState(false);
  const [provinsi, setProvinsi] = useState(profil?.admin1 ?? "");
  const [kota, setKota] = useState(profil?.admin2 ?? "");

  const opsiProvinsi = [...new Set(lokasi.map((l) => l.admin1))].map((p) => ({
    value: p,
    label: rapikan(p),
  }));
  const opsiKota = lokasi
    .filter((l) => l.admin1 === provinsi)
    .map((l) => ({ value: l.admin2, label: rapikan(l.admin2) }));

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!provinsi || !kota) {
      toast.peringatan("Pilih provinsi dan kabupaten/kota terlebih dahulu.");
      return;
    }
    setMenunggu(true);
    try {
      const hasil = await simpanProfil({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        toast.galat(hasil.galat.join(" · "));
        return;
      }
      toast.sukses("Profil berhasil disimpan.");
      onDone();
    } catch {
      toast.galat("Gagal menyimpan profil. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <UnggahFoto nama={nama} variant="bar" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={LABEL}>
          Nama Lengkap
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            defaultValue={profil?.name ?? akun.name}
            className={INPUT}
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
            className={INPUT}
          />
        </label>
        <DropdownProfil
          label="Provinsi"
          unit="Provinsi"
          value={provinsi}
          options={opsiProvinsi}
          placeholder="Pilih provinsi"
          icon={<I n="globe" size={14} strokeWidth={1.9} />}
          onChange={(p) => {
            setProvinsi(p);
            setKota("");
          }}
        />
        <DropdownProfil
          label="Kabupaten/Kota"
          unit="Wilayah"
          disabled={!provinsi}
          value={kota}
          options={opsiKota}
          placeholder="Pilih kabupaten/kota"
          icon={<I n="pin" size={14} strokeWidth={1.9} />}
          onChange={setKota}
        />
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
          kolom={INPUT}
        />
      </div>

      {!profil && (
        <label className="flex items-start gap-2 rounded-xl border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-2.5 text-xs text-[#161917]">
          <input
            name="consent"
            type="checkbox"
            required
            className="mt-0.5 size-4 accent-[#3D8B40]"
          />
          <span>
            Saya setuju data ini disimpan dan dipakai untuk membantu penjualan
            panen saya.
          </span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <TombolSimpan
          label={menunggu ? "Menyimpan…" : "Simpan Perubahan"}
          disabled={menunggu}
        />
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
  const toast = useToast();
  const [menunggu, setMenunggu] = useState(false);
  const [utama, setUtama] = useState(farm.mainCommodity ?? "");
  const tahunIni = new Date().getFullYear();

  const opsiKom = (
    farm.mainCommodity && !komoditas.includes(farm.mainCommodity)
      ? [farm.mainCommodity, ...komoditas]
      : komoditas
  ).map((k) => ({ value: k, label: k }));

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMenunggu(true);
    try {
      const hasil = await simpanUsaha({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        toast.galat(hasil.galat.join(" · "));
        return;
      }
      toast.sukses("Informasi usaha tani disimpan.");
      onDone();
    } catch {
      toast.galat("Gagal menyimpan Informasi Usaha Tani. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={LABEL}>
          Nama Usaha
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={farm.name}
            className={INPUT}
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
            className={INPUT}
          />
        </label>
        <label className={LABEL}>
          Jabatan Kelompok Tani
          <input
            name="role"
            maxLength={80}
            defaultValue={farm.role}
            className={INPUT}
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
            className={INPUT}
          />
        </label>
        <label className={LABEL}>
          Bidang &amp; Skala Usaha
          <input
            name="scale"
            maxLength={100}
            defaultValue={farm.scale}
            className={INPUT}
          />
        </label>
        <DropdownProfil
          label="Komoditas Utama"
          name="mainCommodity"
          unit="Komoditas"
          value={utama}
          options={opsiKom}
          placeholder="Pilih komoditas"
          icon={<I n="daun" size={14} strokeWidth={1.9} />}
          onChange={setUtama}
        />
        <label className={`${LABEL} sm:col-span-2`}>
          Deskripsi
          <textarea
            name="desc"
            rows={2}
            maxLength={500}
            defaultValue={farm.desc}
            className={`${INPUT} resize-none`}
          />
        </label>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <TombolSimpan
          label={menunggu ? "Menyimpan…" : "Simpan Usaha"}
          disabled={menunggu}
        />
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
  const toast = useToast();
  const [menunggu, setMenunggu] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMenunggu(true);
    try {
      const hasil = await simpanLahan({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        toast.galat(hasil.galat.join(" · "));
        return;
      }
      toast.sukses("Data lahan disimpan.");
      onDone();
    } catch {
      toast.galat("Gagal menyimpan Data Lahan. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <input type="hidden" name="id" defaultValue={lahan?.id ?? ""} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            className={INPUT}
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
            className={INPUT}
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
            className={INPUT}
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
            className={INPUT}
          />
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          Koordinat (Opsional)
          <input
            name="coords"
            type="text"
            defaultValue={lahan?.coords ?? ""}
            placeholder="cth. -7.36, 107.78"
            maxLength={80}
            className={INPUT}
          />
        </label>
        <label className={`${LABEL} sm:col-span-2`}>
          Catatan (Opsional)
          <textarea
            name="notes"
            rows={2}
            defaultValue={lahan?.notes ?? ""}
            placeholder="cth. Irigasi teknis stabil, akses mobil pikap"
            maxLength={300}
            className={`${INPUT} resize-none`}
          />
        </label>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <TombolSimpan
          label={menunggu ? "Menyimpan…" : "Simpan Lahan"}
          disabled={menunggu}
        />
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
  const toast = useToast();
  const [menunggu, setMenunggu] = useState(false);

  const [nama, setNama] = useState("");
  const [idLahan, setIdLahan] = useState(profil.lands[0]?.id ?? "");
  const lama = profil.crops.find((c) => c.commodity === nama);
  const tanam = profil.plantings.find(
    (t) => t.landId === idLahan && t.commodity === nama,
  );
  const kunci = `${idLahan}|${nama}`;
  const [tglTanam, setTglTanam] = useState(tanam?.plantedOn ?? "");

  useEffect(() => {
    setTglTanam(tanam?.plantedOn ?? "");
  }, [kunci, tanam?.plantedOn]);

  const opsiLahan = profil.lands.map((l) => ({
    value: l.id,
    label: l.name,
    meta: `${String(l.area).replace(".", ",")} ha`,
  }));
  const opsiKom = komoditas.map((k) => ({ value: k, label: k }));

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!idLahan || !nama) {
      toast.peringatan("Pilih lahan dan komoditas terlebih dahulu.");
      return;
    }
    setMenunggu(true);
    try {
      const hasil = await simpanTanaman({}, new FormData(e.currentTarget));
      if (hasil.galat) {
        toast.galat(hasil.galat.join(" · "));
        return;
      }
      toast.sukses("Komoditas berhasil disimpan.");
      onDone();
    } catch {
      toast.galat("Gagal menyimpan komoditas. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DropdownProfil
          label="Lahan"
          title="Pilih Lahan"
          name="landId"
          unit="Petak"
          value={idLahan}
          options={opsiLahan}
          placeholder="Pilih lahan"
          icon={<I n="peta" size={14} strokeWidth={1.9} />}
          onChange={setIdLahan}
        />
        <DropdownProfil
          label="Komoditas"
          title="Pilih Komoditas"
          name="commodity"
          unit="Jenis"
          value={nama}
          options={opsiKom}
          placeholder="Pilih komoditas"
          icon={<I n="tunas" size={14} strokeWidth={1.9} />}
          onChange={setNama}
        />
        <label className={LABEL}>
          Varietas (Opsional)
          <input
            key={kunci}
            name="variety"
            defaultValue={tanam?.variety}
            maxLength={60}
            placeholder="cth. Dewata"
            className={INPUT}
          />
        </label>
        <label className={LABEL}>
          Perkiraan Hasil (kg) (Opsional)
          <input
            key={kunci}
            name="volume"
            type="number"
            min="0.1"
            step="any"
            defaultValue={tanam?.estVolumeKg}
            placeholder="cth. 1200"
            className={INPUT}
          />
        </label>
        <label className={LABEL}>
          Harga Minimal (Rp/kg)
          <input
            key={nama}
            name="min"
            type="text"
            inputMode="numeric"
            required
            defaultValue={lama?.minPriceIdr}
            placeholder="cth. 25.000"
            className={INPUT}
          />
        </label>
        <DropdownTanggalProfil
          label="Tanggal Tanam (Opsional)"
          name="plantedOn"
          value={tglTanam}
          placeholder="Pilih tanggal tanam"
          onChange={setTglTanam}
        />
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <TombolSimpan
          label={menunggu ? "Menyimpan…" : "Tambah Komoditas"}
          disabled={menunggu}
        />
      </div>
    </form>
  );
}

function FormSandiModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const [menunggu, setMenunggu] = useState(false);

  async function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const baru = String(fd.get("baru") ?? "");
    const konfirmasi = String(fd.get("konfirmasi") ?? "");
    if (baru.length < 8) {
      toast.peringatan("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (baru !== konfirmasi) {
      toast.peringatan("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setMenunggu(true);
    try {
      const hasil = await ubahSandi({}, fd);
      if (hasil.galat) {
        toast.galat(hasil.galat);
        return;
      }
      form.reset();
      toast.sukses("Kata sandi berhasil diperbarui.");
      onClose();
    } catch {
      toast.galat("Gagal memperbarui kata sandi. Coba lagi nanti.");
    } finally {
      setMenunggu(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3">
        <label className={LABEL}>
          Kata Sandi Saat Ini
          <input
            name="lama"
            type="password"
            autoComplete="current-password"
            required
            className={INPUT}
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
            className={INPUT}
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
            className={INPUT}
          />
        </label>
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-2 text-xs font-semibold text-[#161917] transition-colors hover:bg-[#F6F8F5]"
        >
          Batal
        </button>
        <TombolSimpan
          label={menunggu ? "Memperbarui…" : "Perbarui Sandi"}
          disabled={menunggu}
        />
      </div>
    </form>
  );
}
