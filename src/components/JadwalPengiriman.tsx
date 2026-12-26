"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  NAMA_BULAN,
  buatDetail,
  geserBulan,
  hitungKpi,
  perbaruiTahapanPersiapan,
  tambahJadwalPanen,
  ubahBuktiPengiriman,
  type DataJadwal,
  type JenisKalender,
  type KunciBukti,
} from "@/lib/jadwal";
import { simpanJadwalPetani } from "@/app/dasbor/jadwal-pengiriman/actions";

type Props = {
  awal: DataJadwal;
  profil: {
    admin1: string;
    admin2: string;
    village: string;
    crops: { commodity: string; estVolumeKg?: number }[];
  } | null;
  cuaca: { kota: string; suhu: string; desc: string; aktif: boolean };
};

type TabId = "kalender" | "panen" | "persiapan" | "pengiriman" | "riwayat";
type FilterKalender = "all" | JenisKalender;

const IKON: Record<string, ReactNode> = {
  menu: <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  cloud: <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  box: <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />,
  truck: <><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  alert: <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  info: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>,
  chevron: <polyline points="9 18 15 12 9 6" />,
  pulse: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>,
  checkSquare: <><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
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

function badgeClass(status: string) {
  const dasar = "rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap";
  if (["Siap dipanen", "Siap dikirim", "Diterima pembeli"].includes(status)) {
    return `${dasar} bg-[#57A530]/5 border border-[#57A530]/25 text-[#3F7F20]`;
  }
  if (["Dalam perjalanan", "Sedang dipanen", "Dalam persiapan"].includes(status)) {
    return `${dasar} bg-[#121315] text-white border border-[#121315]`;
  }
  if (["Bermasalah", "Dibatalkan"].includes(status)) {
    return `${dasar} bg-[#C62828]/10 border border-[#C62828]/25 text-[#C62828]`;
  }
  return `${dasar} bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142]`;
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

const TABS: [TabId, string, string][] = [
  ["kalender", "Kalender", "Kalender — Semua jadwal"],
  ["panen", "Jadwal Panen", "Jadwal Panen — Perencanaan panen"],
  ["persiapan", "Persiapan Hasil Panen", "Persiapan Hasil Panen — Kesiapan pesanan"],
  ["pengiriman", "Pengiriman", "Pengiriman — Distribusi pesanan"],
  ["riwayat", "Riwayat Pengiriman", "Riwayat Pengiriman — Catatan pengiriman"],
];

const FILTER_KALENDER: FilterKalender[] = ["all", "Panen", "Kesiapan", "Persiapan", "Pengambilan", "Pengiriman", "Penerimaan"];

const KARTU = "rounded-[20px] bg-white border border-[#EFEFEF] p-4 flex flex-col justify-between gap-3 shadow-[0_2px_12px_rgba(18,19,21,0.04)]";
const PIL_FILTER = "inline-flex items-center gap-1.5 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] pl-3 pr-2 py-1";
const SELECT = "border-0 bg-transparent p-0 pr-6 text-xs font-semibold text-[#121315] focus:ring-0 outline-none cursor-pointer";
const INPUT = "rounded-[16px] bg-white/90 border border-[#EFEFEF]/90 px-3 py-2 text-xs font-normal text-[#121315] focus:border-[#57A530] focus:ring-2 focus:ring-[#57A530]/20 outline-none transition-all";
const TH = "py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]";
const TD = "py-3 px-3 text-xs";

function tanggalJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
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

type BarisDetail = [label: string, nilai: string, hijau?: boolean];

function DaftarDetail({ items }: { items: BarisDetail[] }) {
  return (
    <dl className="flex flex-col gap-1.5 m-0">
      {items.map(([label, nilai, hijau]) => (
        <div key={label} className="flex items-baseline justify-between gap-2">
          <dt className="text-[#3F4142] shrink-0">{label}</dt>
          <dd className={`font-semibold text-right m-0 ${hijau ? "text-[#3F7F20]" : "text-[#121315]"}`}>{nilai}</dd>
        </div>
      ))}
    </dl>
  );
}

function BagianDetail({ judul, ikon, gelap, children }: { judul: string; ikon: string; gelap?: boolean; children: ReactNode }) {
  return (
    <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-3 flex flex-col gap-2">
      <div className="flex items-center gap-2 pb-1 border-b border-[#EFEFEF]/60">
        <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${gelap ? "bg-[#252C24] text-white" : "bg-[#57A530]/15 text-[#3F7F20]"}`} aria-hidden="true">
          <I n={ikon} size={13} />
        </span>
        <h3 className="font-rubik font-bold text-xs text-[#121315] m-0">{judul}</h3>
      </div>
      {children}
    </div>
  );
}

export function JadwalPengiriman({ awal, profil, cuaca }: Props) {
  const [tab, setTab] = useState<TabId>("kalender");
  const [bukaMenu, setBukaMenu] = useState(false);
  const [data, setData] = useState<DataJadwal>(awal);
  const [gagalSimpan, setGagalSimpan] = useState(false);

  const [hariIni] = useState(tanggalJakarta);
  const [bulanTahun, setBulanTahun] = useState(() => hariIni.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState(() => Number(hariIni.slice(8, 10)));
  const [jenisKalender, setJenisKalender] = useState<FilterKalender>("all");
  const [panenCari, setPanenCari] = useState("");
  const [panenStatus, setPanenStatus] = useState("all");
  const [persiapanStatus, setPersiapanStatus] = useState("all");
  const [pengirimanStatus, setPengirimanStatus] = useState("all");
  const [riwayatFilter, setRiwayatFilter] = useState({ periode: "all", komoditas: "all", pembeli: "all", status: "all" });
  const [detailRef, setDetailRef] = useState<string | null>(null);
  const [bukaBuat, setBukaBuat] = useState(false);
  const [formBuat, setFormBuat] = useState({ komoditas: "", lokasi: "", tanggal: hariIni, volume: "350" });

  useEffect(() => {
    if (data === awal) return; // belum ada perubahan dari petani
    simpanJadwalPetani(data).then((r) => setGagalSimpan(!r.ok), () => setGagalSimpan(true));
  }, [data, awal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailRef(null);
        setBukaBuat(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const kpi = hitungKpi(data);
  const detail = detailRef ? buatDetail(data, detailRef) : null;
  const shipmentId = detail?.shipmentId ?? null;
  const lokasi = cuaca.kota ? rapikan(cuaca.kota) : profil?.admin2 ? rapikan(profil.admin2) : profil?.admin1 ? rapikan(profil.admin1) : "Lokasi";

  const jumlahTab: Record<TabId, number> = {
    kalender: data.calendarEvents.length,
    panen: data.harvestSchedules.length,
    persiapan: data.prepOrders.length,
    pengiriman: data.activeShipments.length,
    riwayat: data.historyShipments.length,
  };

  const daftarKpi: {
    label: string;
    nilai: number;
    satuan: string;
    ikon: string;
    radial: string;
    dot?: boolean;
    hijau?: boolean;
    gelap?: boolean;
  }[] = [
    { label: "Panen Mendatang", nilai: kpi.panenMendatang, satuan: "jadwal", ikon: "calendar", radial: "radial-gradient(120px circle at 92% 8%, rgba(87,165,48,0.08), transparent 72%)" },
    { label: "Mendekati Panen", nilai: kpi.mendekatiPanen, satuan: "siap", ikon: "clock", dot: true, radial: "radial-gradient(120px circle at 92% 8%, rgba(37,44,36,0.06), transparent 72%)" },
    { label: "Dalam Persiapan", nilai: kpi.dalamPersiapan, satuan: "sortir", ikon: "box", radial: "radial-gradient(120px circle at 92% 8%, rgba(87,165,48,0.08), transparent 72%)" },
    { label: "Sedang Berjalan", nilai: kpi.sedangBerjalan, satuan: "jalan", ikon: "truck", hijau: true, dot: true, radial: "radial-gradient(120px circle at 92% 8%, rgba(87,165,48,0.12), transparent 72%)" },
    { label: "Tunggu Konfirmasi", nilai: kpi.tungguKonfirmasi, satuan: "bukti", ikon: "check", radial: "radial-gradient(120px circle at 92% 8%, rgba(37,44,36,0.06), transparent 72%)" },
    { label: "Bermasalah", nilai: kpi.bermasalah, satuan: "kendala", ikon: "alert", gelap: true, radial: "radial-gradient(130px circle at 90% 12%, rgba(198,40,40,0.22), transparent 70%)" },
  ];

  const [tahun, bulan] = bulanTahun.split("-").map(Number);
  const namaBulan = `${NAMA_BULAN[bulan - 1]} ${tahun}`;
  const pindahBulan = (langkah: number) => {
    setBulanTahun((b) => geserBulan(b, langkah));
    setSelectedDay(1);
  };
  const hariPertama = (new Date(Date.UTC(tahun, bulan - 1, 1)).getUTCDay() + 6) % 7;
  const jumlahHari = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  const acaraBulanIni = data.calendarEvents.filter(
    (e) => e.dateLabel.endsWith(` ${namaBulan}`) && (jenisKalender === "all" || e.type === jenisKalender),
  );
  const acaraHariIni = acaraBulanIni.filter((e) => e.day === selectedDay);

  const q = panenCari.trim().toLowerCase();
  const panenRows = data.harvestSchedules.filter(
    (r) => (panenStatus === "all" || r.status === panenStatus) && (!q || r.commodity.toLowerCase().includes(q) || r.location.toLowerCase().includes(q)),
  );
  const persiapanItems = data.prepOrders.filter((o) => persiapanStatus === "all" || o.status === persiapanStatus);
  const pengirimanItems = data.activeShipments.filter((s) => pengirimanStatus === "all" || s.status === pengirimanStatus);
  const riwayatRows = data.historyShipments.filter(
    (r) =>
      (riwayatFilter.periode === "all" || r.period === riwayatFilter.periode) &&
      (riwayatFilter.komoditas === "all" || r.commodity === riwayatFilter.komoditas) &&
      (riwayatFilter.pembeli === "all" || r.buyer === riwayatFilter.pembeli) &&
      (riwayatFilter.status === "all" || r.status === riwayatFilter.status),
  );
  const totalBiaya = riwayatRows.reduce((sum, r) => sum + r.cost, 0);

  const bukaForm = () => {
    const komoditas = profil?.crops[0]?.commodity ?? "";
    const lokasiLahan = profil?.village ? `${rapikan(profil.village)} — Blok B` : profil?.admin2 ? `${rapikan(profil.admin2)} — Blok B` : "Garut — Blok B";
    setFormBuat({ komoditas, lokasi: lokasiLahan, tanggal: hariIni, volume: "350" });
    setBukaBuat(true);
  };

  const simpanJadwal = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const komoditas = formBuat.komoditas.trim();
    const lokasiLahan = formBuat.lokasi.trim();
    const volume = Number(formBuat.volume);
    if (!komoditas || !lokasiLahan || !formBuat.tanggal || !Number.isFinite(volume) || volume < 10) return;
    const hasil = tambahJadwalPanen(data, { komoditas, lokasi: lokasiLahan, tanggal: formBuat.tanggal, volume });
    setData(hasil.data);
    setBulanTahun(formBuat.tanggal.slice(0, 7));
    setSelectedDay(hasil.day);
    setBukaBuat(false);
  };

  const ubahFilterRiwayat = (kunci: keyof typeof riwayatFilter, nilai: string) => {
    setRiwayatFilter((f) => ({ ...f, [kunci]: nilai }));
  };

  return (
    <div className="flex-1 min-w-0 bg-white flex flex-col">
      <div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-[1440px] w-full mx-auto">
        <header id="workspace-header" className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]">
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
              <h1 className="font-rubik text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">Jadwal &amp; Pengiriman</h1>
              <p className="text-[14px] leading-5 text-[#3F4142] m-0 text-balance">
                Pusat pengelolaan jadwal panen, kesiapan hasil panen, dan distribusi pesanan kepada pembeli.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
            <Jam />
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
              <span className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <I n="cloud" size={14} className="stroke-[2.1]" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-[#121315] text-xs">{lokasi}</span>
                <span className="font-semibold text-[#3F7F20] tabular-nums text-[11px]">
                  {cuaca.suhu ? `${cuaca.suhu} · ${cuaca.desc}` : cuaca.desc}
                </span>
              </div>
            </div>
          </div>
        </header>

        {bukaMenu && (
          <div id="mobile-nav-drawer" className="lg:hidden rounded-[20px] bg-[#121315] p-4 text-white flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              {MENU_MOBILE.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setBukaMenu(false)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold ${href === "/dasbor/jadwal-pengiriman" ? "bg-[#3F7F20] text-white" : "bg-white/10 text-white"}`}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        )}

        <section id="jadwal-ringkasan" aria-label="Ringkasan Jadwal dan Pengiriman" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {daftarKpi.map((k) => (
            <article
              key={k.label}
              className={
                k.gelap
                  ? "relative rounded-[16px] bg-gradient-to-br from-[#121315] via-[#252C24] to-[#374631] border border-[#121315] text-white px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden shadow-[0_8px_22px_rgba(18,19,21,0.18)] hover:-translate-y-0.5 transition-all"
                  : `group relative rounded-[16px] px-4 py-3.5 flex flex-col justify-between gap-2.5 overflow-hidden hover:-translate-y-0.5 hover:border-[#57A530]/45 hover:shadow-[0_8px_20px_rgba(18,19,21,0.06)] transition-all ${
                      k.hijau
                        ? "bg-gradient-to-b from-white to-[#57A530]/[0.03] border border-[#57A530]/25 shadow-[0_2px_12px_rgba(87,165,48,0.06)] hover:border-[#57A530]/55 hover:shadow-[0_8px_20px_rgba(87,165,48,0.12)]"
                        : "bg-gradient-to-b from-white to-[#F7F8F7]/40 border border-[#EFEFEF] shadow-[0_2px_10px_rgba(18,19,21,0.03)]"
                    }`
              }
            >
              <div className="pointer-events-none absolute inset-0" style={{ background: k.radial }} aria-hidden="true" />
              {k.gelap && <div className="pointer-events-none absolute -bottom-8 -right-8 w-24 h-24 rounded-full border border-white/10" aria-hidden="true" />}
              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className={`text-[11px] font-semibold uppercase tracking-wider ${k.gelap ? "text-white/85" : k.hijau ? "text-[#3F7F20]" : "text-[#3F4142]"}`}>
                  {k.label}
                </span>
                <span
                  className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 ${
                    k.gelap
                      ? "bg-[#C62828] text-white shadow-[0_3px_10px_rgba(198,40,40,0.35)]"
                      : k.hijau
                        ? "bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
                        : "bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] group-hover:bg-[#57A530] group-hover:border-[#57A530] group-hover:text-white transition-colors"
                  }`}
                  aria-hidden="true"
                >
                  <I n={k.ikon} size={13} />
                </span>
              </div>
              <div className="relative z-10 flex items-baseline justify-between gap-1">
                <p className={`font-rubik font-bold text-2xl tabular-nums leading-none m-0 ${k.gelap ? "text-white" : "text-[#121315]"}`}>{k.nilai}</p>
                {k.dot ? (
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${k.gelap ? "text-white/80" : "text-[#3F7F20]"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${k.gelap ? "bg-white/80" : "bg-[#57A530]"}`} aria-hidden="true" />
                    {k.satuan}
                  </span>
                ) : (
                  <span className={`text-[11px] font-medium ${k.gelap ? "text-white/80" : "text-[#3F4142]"}`}>{k.satuan}</span>
                )}
              </div>
            </article>
          ))}
        </section>

        <section aria-label="Kategori Jadwal dan Pengiriman" className="rounded-[20px] xl:rounded-full bg-[#F7F8F7]/90 border border-[#EFEFEF] p-1 shadow-[0_8px_24px_-10px_rgba(37,44,36,0.10)] flex flex-col xl:flex-row xl:items-center justify-between gap-1">
          <div id="sched-tabs" role="tablist" aria-label="Submenu Jadwal dan Pengiriman" className="flex flex-wrap items-center gap-1 flex-1 min-w-0">
            {TABS.map(([id, label, title]) => {
              const aktif = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  title={title}
                  onClick={() => setTab(id)}
                  className={`rounded-full border px-3 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold transition-all ${
                    aktif
                      ? "bg-[linear-gradient(135deg,#121315_0%,#252C24_60%,#374631_100%)] text-white border-transparent shadow-[0_6px_16px_rgba(18,19,21,0.16)]"
                      : "border-transparent text-[#3F4142] hover:bg-white hover:text-[#121315] hover:shadow-[0_2px_8px_rgba(18,19,21,0.05)]"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`rounded-full border px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                      aktif ? "bg-[#3F7F20] border-transparent text-white" : "bg-white border-[#EFEFEF]"
                    }`}
                  >
                    {jumlahTab[id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 pl-1">
            {gagalSimpan && <span role="alert" className="text-[11px] font-semibold text-red-700">Gagal menyimpan. Muat ulang halaman.</span>}
            <button
              type="button"
              id="open-create-schedule-btn"
              onClick={bukaForm}
              className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white pl-3 pr-1.5 py-1 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold shadow-[0_6px_14px_rgba(18,19,21,0.16)] transition-colors shrink-0"
            >
              <span>Buat Jadwal</span>
              <span className="w-5 h-5 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0" aria-hidden="true">
                <I n="plus" size={11} className="stroke-[2.6]" />
              </span>
            </button>
          </div>
        </section>

        <main className="flex flex-col gap-4">
          {tab === "kalender" && (
            <section id="panel-kalender" role="tabpanel" className="flex flex-col gap-4">
              <div className="rounded-[20px] lg:rounded-full bg-white border border-[#EFEFEF] p-1.5 px-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <div className="flex flex-wrap items-center gap-1" id="cal-type-filters">
                  {FILTER_KALENDER.map((jenis) => {
                    const aktif = jenisKalender === jenis;
                    return (
                      <button
                        key={jenis}
                        type="button"
                        onClick={() => setJenisKalender(jenis)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors border ${
                          aktif
                            ? "bg-[#121315] text-white border-transparent"
                            : "bg-[#F7F8F7] hover:bg-white border-[#EFEFEF] text-[#3F4142]"
                        }`}
                      >
                        {jenis === "all" ? "Semua Aktivitas" : jenis}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#121315]">
                  <button type="button" aria-label="Bulan sebelumnya" onClick={() => pindahBulan(-1)} className="w-6 h-6 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] hover:border-[#57A530]">‹</button>
                  <span id="cal-month-label">{namaBulan}</span>
                  <button type="button" aria-label="Bulan berikutnya" onClick={() => pindahBulan(1)} className="w-6 h-6 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] hover:border-[#57A530]">›</button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                <div className="xl:col-span-8 rounded-[20px] bg-white border border-[#EFEFEF] p-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] flex flex-col gap-3">
                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[#3F4142] pb-1 border-b border-[#EFEFEF]">
                    <span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span>
                  </div>
                  <div id="calendar-grid" className="grid grid-cols-7 gap-1">
                    {Array.from({ length: hariPertama }, (_, i) => (
                      <div key={`kosong-${i}`} className="h-14" />
                    ))}
                    {Array.from({ length: jumlahHari }, (_, i) => i + 1).map((d) => {
                      const jumlah = acaraBulanIni.filter((e) => e.day === d).length;
                      const dipilih = d === selectedDay;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setSelectedDay(d)}
                          aria-pressed={dipilih}
                          className={`border rounded-[16px] p-1.5 min-h-[58px] flex flex-col justify-between items-start text-left transition-all ${
                            dipilih
                              ? "bg-[linear-gradient(135deg,#121315_0%,#252C24_65%,#374631_100%)] text-white border-[#121315] shadow-[0_8px_18px_rgba(18,19,21,0.16)]"
                              : "bg-[#F7F8F7]/45 hover:bg-[#F7F8F7] border-[#EFEFEF] text-[#121315]"
                          }`}
                        >
                          <span className="text-xs font-bold tabular-nums">{d}</span>
                          {jumlah > 0 ? (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${dipilih ? "text-white/80" : "text-[#3F7F20]"}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />
                              {jumlah}
                            </span>
                          ) : (
                            <span className="text-[10px] opacity-0">0</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="xl:col-span-4 rounded-[20px] bg-[#F7F8F7]/70 border border-[#EFEFEF] p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EFEFEF]">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F7F20]">Agenda Tanggal Terpilih</span>
                      <h2 id="selected-date-label" className="font-rubik font-bold text-lg text-[#121315] m-0">{selectedDay} {namaBulan}</h2>
                    </div>
                    <span id="selected-date-count" className="rounded-full bg-white border border-[#EFEFEF] px-2.5 py-1 text-xs font-bold text-[#121315] tabular-nums">{acaraHariIni.length} aktivitas</span>
                  </div>

                  {acaraHariIni.length === 0 ? (
                    <div className="rounded-[16px] bg-white border border-[#EFEFEF] p-3 text-xs text-[#3F4142]">Tidak ada aktivitas terjadwal pada tanggal ini.</div>
                  ) : (
                    <div id="selected-date-events" className="flex flex-col gap-2">
                      {acaraHariIni.map((ev) => (
                        <article key={ev.id} className="rounded-[16px] bg-white border border-[#EFEFEF] p-3 flex flex-col gap-2 shadow-[0_2px_8px_rgba(18,19,21,0.03)]">
                          <div className="flex items-start justify-between gap-1">
                            <span className="rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2 py-0.5 text-[10px] font-semibold text-[#3F7F20]">{ev.type}</span>
                            <span className={badgeClass(ev.status)}>{ev.status}</span>
                          </div>
                          <h3 className="font-rubik font-bold text-xs text-[#121315] m-0">{ev.title}</h3>
                          <dl className="grid grid-cols-2 gap-1 text-[11px] m-0">
                            <div><dt className="text-[#3F4142]">Komoditas</dt><dd className="font-semibold text-[#121315] m-0">{ev.commodity}</dd></div>
                            <div><dt className="text-[#3F4142]">Volume</dt><dd className="font-semibold text-[#121315] tabular-nums m-0">{ev.volume}</dd></div>
                            <div className="col-span-2"><dt className="text-[#3F4142]">Lokasi</dt><dd className="font-semibold text-[#121315] m-0">{ev.location}</dd></div>
                          </dl>
                          <div className="pt-1 border-t border-[#EFEFEF] flex justify-end">
                            <button
                              type="button"
                              onClick={() => setDetailRef(`${ev.refType}:${ev.refId}`)}
                              className="text-[11px] font-semibold text-[#3F7F20] hover:underline"
                            >
                              Lihat Detail &gt;
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {tab === "panen" && (
            <section id="panel-panen" role="tabpanel" className="flex flex-col gap-3">
              <div className="rounded-[20px] bg-[#57A530]/5 border border-[#57A530]/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#3F7F20] text-white inline-flex items-center justify-center shrink-0" aria-hidden="true">
                    <I n="info" size={15} />
                  </span>
                  <p className="text-xs text-[#121315] m-0">
                    <strong>Catatan Stok:</strong> Estimasi volume panen tidak langsung menjadi stok tersedia. Setelah panen selesai, masukkan hasil aktual ke <strong>Data Panen</strong>.
                  </p>
                </div>
                <Link
                  href="/dasbor/data-panen"
                  className="rounded-full bg-white border border-[#EFEFEF] hover:border-[#57A530] px-3 py-1.5 text-xs font-semibold text-[#3F7F20] transition-colors shrink-0"
                >
                  Buka Data Panen →
                </Link>
              </div>

              <div className="rounded-[20px] lg:rounded-full bg-white border border-[#EFEFEF] p-1.5 flex flex-col lg:flex-row lg:items-center justify-between gap-1 shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <div className="relative flex-1 min-w-0 flex items-center">
                  <span className="w-4 h-4 text-[#3F4142] absolute left-3.5 pointer-events-none" aria-hidden="true">
                    <I n="search" size={16} />
                  </span>
                  <input
                    id="panen-search"
                    type="search"
                    value={panenCari}
                    onChange={(e) => setPanenCari(e.target.value)}
                    placeholder="Cari komoditas atau lokasi lahan..."
                    className="w-full rounded-full border-0 bg-transparent pl-10 pr-4 py-1.5 text-xs text-[#121315] placeholder:text-[#3F4142] focus:ring-0 outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 px-2 pb-1 lg:pb-0">
                  <div className={PIL_FILTER}>
                    <span className="text-[11px] font-semibold text-[#3F4142]">Status:</span>
                    <select id="panen-status-filter" aria-label="Filter status panen" value={panenStatus} onChange={(e) => setPanenStatus(e.target.value)} className={SELECT}>
                      <option value="all">Semua Status</option>
                      <option value="Direncanakan">Direncanakan</option>
                      <option value="Mendekati jadwal">Mendekati jadwal</option>
                      <option value="Siap dipanen">Siap dipanen</option>
                      <option value="Sedang dipanen">Sedang dipanen</option>
                      <option value="Selesai dipanen">Selesai dipanen</option>
                      <option value="Tertunda">Tertunda</option>
                      <option value="Dibatalkan">Dibatalkan</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="rounded-[20px] bg-white border border-[#EFEFEF] overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[960px]">
                    <thead>
                      <tr className="bg-[#F7F8F7]/70 border-b border-[#EFEFEF] text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                        <th className="py-3 px-4">Komoditas</th>
                        <th className="py-3 px-3">Lokasi Lahan</th>
                        <th className="py-3 px-3">Luas Lahan</th>
                        <th className="py-3 px-3">Perkiraan Panen</th>
                        <th className="py-3 px-3">Estimasi Volume</th>
                        <th className="py-3 px-3">Panen Aktual</th>
                        <th className="py-3 px-3">Volume Aktual</th>
                        <th className="py-3 px-3">Status Panen</th>
                        <th className="py-3 px-4 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody id="panen-tbody" className="divide-y divide-[#EFEFEF] text-xs">
                      {panenRows.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-6 px-4 text-center text-xs text-[#3F4142]">Tidak ada jadwal panen yang cocok.</td>
                        </tr>
                      ) : (
                        panenRows.map((r) => (
                          <tr key={r.id} className="hover:bg-[#F7F8F7]/45 transition-colors">
                            <td className={`${TD} px-4 font-semibold text-[#121315]`}>{r.commodity}</td>
                            <td className={`${TD} text-[#3F4142]`}>{r.location}</td>
                            <td className={`${TD} tabular-nums text-[#121315]`}>{r.area}</td>
                            <td className={`${TD} tabular-nums text-[#121315]`}>{r.estDate}</td>
                            <td className={`${TD} font-semibold tabular-nums text-[#121315]`}>{r.estVol}</td>
                            <td className={`${TD} tabular-nums text-[#3F4142]`}>{r.actDate}</td>
                            <td className={`${TD} tabular-nums text-[#3F4142]`}>{r.actVol}</td>
                            <td className={TD}><span className={badgeClass(r.status)}>{r.status}</span></td>
                            <td className={`${TD} px-4 text-right`}>
                              <button
                                type="button"
                                onClick={() => setDetailRef(`panen:${r.id}`)}
                                className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] hover:border-[#57A530] px-3 py-1 text-[11px] font-semibold text-[#121315] transition-colors"
                              >
                                Detail &gt;
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {tab === "persiapan" && (
            <section id="panel-persiapan" role="tabpanel" className="flex flex-col gap-3">
              <div className="rounded-[20px] lg:rounded-full bg-white border border-[#EFEFEF] p-1.5 px-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <p className="text-xs text-[#3F4142] m-0">Kelola pemeriksaan kualitas, sortir, pengemasan, dan penyimpanan sementara sebelum pesanan dikirim.</p>
                <div className={PIL_FILTER}>
                  <span className="text-[11px] font-semibold text-[#3F4142]">Status:</span>
                  <select id="persiapan-status-filter" aria-label="Filter status persiapan" value={persiapanStatus} onChange={(e) => setPersiapanStatus(e.target.value)} className={SELECT}>
                    <option value="all">Semua Status</option>
                    <option value="Belum dimulai">Belum dimulai</option>
                    <option value="Dalam persiapan">Dalam persiapan</option>
                    <option value="Sebagian siap">Sebagian siap</option>
                    <option value="Siap dikirim">Siap dikirim</option>
                    <option value="Tertunda">Tertunda</option>
                  </select>
                </div>
              </div>

              {persiapanItems.length === 0 ? (
                <div className="rounded-[20px] bg-white border border-[#EFEFEF] p-4 text-xs text-[#3F4142]">Tidak ada pesanan dengan status tersebut.</div>
              ) : (
                <div id="persiapan-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {persiapanItems.map((o) => {
                    const pct = o.totalVol > 0 ? Math.round((o.readyVol / o.totalVol) * 100) : 0;
                    return (
                      <article key={o.id} className={KARTU}>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#3F7F20] tabular-nums">#{o.id}</span>
                            <span className={badgeClass(o.status)}>{o.status}</span>
                          </div>
                          <div>
                            <h3 className="font-rubik font-bold text-base text-[#121315] m-0">{o.commodity}</h3>
                            <p className="text-xs text-[#3F4142] m-0 mt-0.5">{o.buyer} · {o.grade}</p>
                          </div>
                          <div className="grid grid-cols-3 gap-1 rounded-[16px] bg-[#F7F8F7] p-2 text-center">
                            <div><div className="text-[10px] text-[#3F4142]">Pesanan</div><div className="text-xs font-bold tabular-nums">{o.totalVol} kg</div></div>
                            <div><div className="text-[10px] text-[#3F7F20]">Sudah Siap</div><div className="text-xs font-bold text-[#3F7F20] tabular-nums">{o.readyVol} kg</div></div>
                            <div><div className="text-[10px] text-[#3F4142]">Belum</div><div className="text-xs font-bold tabular-nums">{o.pendingVol} kg</div></div>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#F7F8F7] overflow-hidden">
                            <div className="h-full rounded-full bg-[#57A530]" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="flex flex-col gap-1 text-[11px] text-[#3F4142]">
                            <span><strong>Penyimpanan:</strong> {o.storage}</span>
                            <span><strong>Batas Kesiapan:</strong> {o.deadline}</span>
                          </div>
                          <div className="flex flex-col gap-1 pt-1 border-t border-[#EFEFEF]">
                            <span className="text-[11px] font-semibold text-[#121315]">Tahapan Persiapan:</span>
                            {o.steps.map((s, idx) => (
                              <label key={s.label} className="inline-flex items-center gap-2 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={s.done}
                                  onChange={(e) => setData((d) => perbaruiTahapanPersiapan(d, o.id, idx, e.target.checked))}
                                  className="size-3.5 accent-[#57A530]"
                                />
                                <span className={s.done ? "line-through text-[#3F4142]" : "text-[#121315]"}>{s.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="pt-2 border-t border-[#EFEFEF] flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#3F4142]">{o.packing}</span>
                          <button
                            type="button"
                            onClick={() => setDetailRef(`persiapan:${o.id}`)}
                            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] hover:border-[#57A530] px-3 py-1 text-[11px] font-semibold text-[#121315]"
                          >
                            Detail &gt;
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {tab === "pengiriman" && (
            <section id="panel-pengiriman" role="tabpanel" className="flex flex-col gap-3">
              <div className="rounded-[20px] lg:rounded-full bg-white border border-[#EFEFEF] p-1.5 px-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <p className="text-xs text-[#3F4142] m-0">
                  Pengiriman dibuat dari kesepakatan penjualan tercatat. Status <strong>Diterima pembeli</strong> mensyaratkan bukti serah terima &amp; konfirmasi pembeli.
                </p>
                <div className={PIL_FILTER}>
                  <span className="text-[11px] font-semibold text-[#3F4142]">Status:</span>
                  <select id="pengiriman-status-filter" aria-label="Filter status pengiriman" value={pengirimanStatus} onChange={(e) => setPengirimanStatus(e.target.value)} className={SELECT}>
                    <option value="all">Semua Status</option>
                    <option value="Dijadwalkan">Dijadwalkan</option>
                    <option value="Menunggu persiapan">Menunggu persiapan</option>
                    <option value="Siap dikirim">Siap dikirim</option>
                    <option value="Dalam perjalanan">Dalam perjalanan</option>
                    <option value="Tiba di tujuan">Tiba di tujuan</option>
                    <option value="Diterima pembeli">Diterima pembeli</option>
                    <option value="Bermasalah">Bermasalah / Dibatalkan</option>
                  </select>
                </div>
              </div>

              {pengirimanItems.length === 0 ? (
                <div className="rounded-[20px] bg-white border border-[#EFEFEF] p-4 text-xs text-[#3F4142]">Tidak ada pengiriman dengan status tersebut.</div>
              ) : (
                <div id="pengiriman-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {pengirimanItems.map((s) => (
                    <article key={s.id} className={KARTU}>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#3F7F20] tabular-nums">#{s.id}</span>
                          <span className={badgeClass(s.status)}>{s.status}</span>
                        </div>
                        <div>
                          <h3 className="font-rubik font-bold text-base text-[#121315] m-0">{s.commodity} — {s.volume}</h3>
                          <p className="text-xs text-[#3F4142] m-0 mt-0.5">{s.buyer}</p>
                        </div>
                        <dl className="grid grid-cols-2 gap-2 rounded-[16px] bg-[#F7F8F7]/70 p-3 text-xs m-0">
                          <div><dt className="text-[11px] text-[#3F4142]">Lokasi Asal</dt><dd className="font-semibold text-[#121315] m-0">{s.origin}</dd></div>
                          <div><dt className="text-[11px] text-[#3F4142]">Tujuan</dt><dd className="font-semibold text-[#121315] m-0">{s.destination}</dd></div>
                          <div><dt className="text-[11px] text-[#3F4142]">Berangkat</dt><dd className="font-semibold text-[#121315] tabular-nums m-0">{s.departDate}</dd></div>
                          <div><dt className="text-[11px] text-[#3F4142]">Estimasi Tiba</dt><dd className="font-semibold text-[#121315] tabular-nums m-0">{s.etaDate}</dd></div>
                          <div><dt className="text-[11px] text-[#3F4142]">Transportasi</dt><dd className="font-semibold text-[#121315] m-0">{s.transport}</dd></div>
                          <div><dt className="text-[11px] text-[#3F4142]">Biaya Kirim</dt><dd className="font-semibold text-[#121315] tabular-nums m-0">{s.cost}</dd></div>
                        </dl>
                        <div className="flex flex-wrap items-center gap-1 text-[11px]">
                          {(
                            [
                              ["prePhoto", "Foto Panen"],
                              ["loadPhoto", "Foto Muat"],
                              ["handoverProof", "Serah Terima"],
                              ["buyerConfirm", "Konfirmasi Pembeli"],
                            ] as [KunciBukti, string][]
                          ).map(([kunci, label]) => (
                            <span
                              key={kunci}
                              className={`rounded-full px-2 py-0.5 border ${
                                s.docs[kunci]
                                  ? "bg-[#57A530]/5 border-[#57A530]/25 text-[#3F7F20]"
                                  : "bg-[#F7F8F7] border-[#EFEFEF] text-[#3F4142]"
                              }`}
                            >
                              {label} {s.docs[kunci] ? "✓" : "○"}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-[#EFEFEF] flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#3F4142]">Kesepakatan {s.dealId}</span>
                        <button
                          type="button"
                          onClick={() => setDetailRef(`pengiriman:${s.id}`)}
                          className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-3.5 py-1.5 text-[11px] font-semibold transition-colors"
                        >
                          Detail &amp; Bukti &gt;
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "riwayat" && (
            <section id="panel-riwayat" role="tabpanel" className="flex flex-col gap-3">
              <div className="rounded-[20px] bg-white border border-[#EFEFEF] p-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <div className="flex flex-wrap items-center gap-2">
                  <div className={PIL_FILTER}>
                    <span className="text-[11px] font-semibold text-[#3F4142]">Periode:</span>
                    <select aria-label="Filter periode" value={riwayatFilter.periode} onChange={(e) => ubahFilterRiwayat("periode", e.target.value)} className={SELECT}>
                      <option value="all">Semua Periode</option>
                      <option value="Des 2026">Desember 2026</option>
                      <option value="Nov 2026">November 2026</option>
                    </select>
                  </div>
                  <div className={PIL_FILTER}>
                    <span className="text-[11px] font-semibold text-[#3F4142]">Komoditas:</span>
                    <select aria-label="Filter komoditas" value={riwayatFilter.komoditas} onChange={(e) => ubahFilterRiwayat("komoditas", e.target.value)} className={SELECT}>
                      <option value="all">Semua Komoditas</option>
                      <option value="Cabai Rawit Merah">Cabai Rawit Merah</option>
                      <option value="Kentang Granola">Kentang Granola</option>
                      <option value="Tomat Sayur">Tomat Sayur</option>
                      <option value="Bawang Merah">Bawang Merah</option>
                    </select>
                  </div>
                  <div className={PIL_FILTER}>
                    <span className="text-[11px] font-semibold text-[#3F4142]">Pembeli:</span>
                    <select aria-label="Filter pembeli" value={riwayatFilter.pembeli} onChange={(e) => ubahFilterRiwayat("pembeli", e.target.value)} className={SELECT}>
                      <option value="all">Semua Pembeli</option>
                      <option value="PT Segar Nusantara">PT Segar Nusantara</option>
                      <option value="Distributor A · Pasar Induk Caringin">Distributor A</option>
                      <option value="CV Tani Makmur">CV Tani Makmur</option>
                      <option value="UD Berkah Bumi">UD Berkah Bumi</option>
                    </select>
                  </div>
                  <div className={PIL_FILTER}>
                    <span className="text-[11px] font-semibold text-[#3F4142]">Status:</span>
                    <select aria-label="Filter status riwayat" value={riwayatFilter.status} onChange={(e) => ubahFilterRiwayat("status", e.target.value)} className={SELECT}>
                      <option value="all">Semua Status</option>
                      <option value="Diterima pembeli">Diterima pembeli</option>
                      <option value="Dibatalkan">Dibatalkan</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-[#3F4142]">
                    Total Biaya Distribusi: <strong id="riwayat-total-biaya" className="text-[#121315] tabular-nums">Rp{totalBiaya.toLocaleString("id-ID")}</strong>
                  </span>
                </div>
              </div>

              <div className="rounded-[20px] bg-white border border-[#EFEFEF] overflow-hidden shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[940px]">
                    <thead>
                      <tr className="bg-[#F7F8F7]/70 border-b border-[#EFEFEF] text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
                        <th className="py-3 px-4">ID Pengiriman</th>
                        <th className="py-3 px-3">Pembeli</th>
                        <th className="py-3 px-3">Komoditas</th>
                        <th className="py-3 px-3">Volume</th>
                        <th className="py-3 px-3">Tgl Kirim</th>
                        <th className="py-3 px-3">Tgl Terima</th>
                        <th className="py-3 px-3">Biaya Kirim</th>
                        <th className="py-3 px-3">Status Akhir</th>
                        <th className="py-3 px-3">Bukti</th>
                        <th className="py-3 px-4 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody id="riwayat-tbody" className="divide-y divide-[#EFEFEF] text-xs">
                      {riwayatRows.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-6 px-4 text-center text-xs text-[#3F4142]">Tidak ada riwayat pengiriman yang cocok.</td>
                        </tr>
                      ) : (
                        riwayatRows.map((r) => (
                          <tr key={r.id} className="hover:bg-[#F7F8F7]/45 transition-colors">
                            <td className={`${TD} px-4`}><span className="rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#3F7F20] tabular-nums">#{r.id}</span></td>
                            <td className={`${TD} font-semibold text-[#121315]`}>{r.buyer}</td>
                            <td className={`${TD} text-[#121315]`}>{r.commodity}</td>
                            <td className={`${TD} font-semibold tabular-nums`}>{r.volume}</td>
                            <td className={`${TD} tabular-nums text-[#3F4142]`}>{r.shipDate}</td>
                            <td className={`${TD} tabular-nums text-[#3F4142]`}>{r.recvDate}</td>
                            <td className={`${TD} font-semibold tabular-nums`}>Rp{r.cost.toLocaleString("id-ID")}</td>
                            <td className={TD}><span className={badgeClass(r.status)}>{r.status}</span></td>
                            <td className={`${TD} text-[#3F4142]`}>{r.proof}</td>
                            <td className={`${TD} px-4 text-right`}>
                              <button
                                type="button"
                                onClick={() => setDetailRef(`riwayat:${r.id}`)}
                                className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] hover:border-[#57A530] px-3 py-1 text-[11px] font-semibold text-[#121315]"
                              >
                                Detail &gt;
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          <section id="alur-pemenuhan" aria-label="Alur Pemenuhan Hasil Panen" className="relative rounded-[20px] bg-gradient-to-br from-white via-white to-[#F7F8F7]/90 border border-[#EFEFEF] p-4 flex flex-col gap-3 overflow-hidden shadow-[0_4px_18px_rgba(18,19,21,0.04)]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_circle_at_96%_10%,rgba(87,165,48,0.09),transparent_72%)]" aria-hidden="true" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0" aria-hidden="true">
                  <I n="pulse" size={15} className="stroke-[2.1]" />
                </span>
                <div className="flex flex-col min-w-0">
                  <h2 className="font-rubik font-bold text-sm sm:text-base text-[#121315] m-0 leading-tight">Alur Pemenuhan Hasil Panen (Contoh Alokasi Cabai 1.000 kg)</h2>
                  <p className="text-[11px] text-[#3F4142] m-0 leading-snug">Menjaga pemisahan fungsi antar menu agar stok panen, kesepakatan, distribusi, dan laporan tetap sinkron.</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#252C24] text-white px-3 py-1 text-[10px] font-semibold tabular-nums shrink-0 shadow-[0_3px_10px_rgba(37,44,36,0.14)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />
                Sisa belum dialokasikan: 500 kg
              </span>
            </div>
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <Link href="/dasbor/data-panen" className="group rounded-[16px] bg-white border border-[#EFEFEF] p-3 hover:border-[#57A530]/45 hover:shadow-[0_4px_14px_rgba(18,19,21,0.05)] transition-all flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2 py-0.5 text-[10px] font-bold text-[#3F7F20]">01 · Data Panen</span>
                  <span className="w-3.5 h-3.5 text-[#3F4142] group-hover:text-[#3F7F20] transition-colors shrink-0"><I n="chevron" size={14} className="stroke-[2.2]" /></span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-rubik font-bold text-sm text-[#121315]">Total 1.000 kg</span>
                  <span className="text-[11px] text-[#3F4142] leading-snug">Mencatat estimasi &amp; hasil aktual panen.</span>
                </div>
              </Link>
              <Link href="/dasbor/penawaran" className="group rounded-[16px] bg-white border border-[#EFEFEF] p-3 hover:border-[#57A530]/45 hover:shadow-[0_4px_14px_rgba(18,19,21,0.05)] transition-all flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center rounded-full bg-[#57A530]/5 border border-[#57A530]/25 px-2 py-0.5 text-[10px] font-bold text-[#3F7F20]">02 · Penawaran</span>
                  <span className="w-3.5 h-3.5 text-[#3F4142] group-hover:text-[#3F7F20] transition-colors shrink-0"><I n="chevron" size={14} className="stroke-[2.2]" /></span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-rubik font-bold text-sm text-[#121315]">Kesepakatan 500 kg</span>
                  <span className="text-[11px] text-[#3F4142] leading-snug">Menyepakati komoditas, volume &amp; harga.</span>
                </div>
              </Link>
              <div className="relative rounded-[16px] bg-[#252C24] text-white border border-[#252C24] p-3 overflow-hidden shadow-[0_6px_18px_rgba(37,44,36,0.18)] flex flex-col justify-between gap-2">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(140px_circle_at_92%_12%,rgba(87,165,48,0.22),transparent_70%)]" aria-hidden="true" />
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2 py-0.5 text-[10px] font-bold text-white"><span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />03 · Jadwal &amp; Pengiriman</span>
                  <span className="inline-flex items-center rounded-full bg-[#3F7F20] text-white px-2 py-0.5 text-[10px] font-semibold">Aktif</span>
                </div>
                <div className="relative z-10 flex flex-col gap-0.5">
                  <span className="font-rubik font-bold text-sm text-white">Persiapan &amp; Kirim 500 kg</span>
                  <span className="text-[11px] text-white/80 leading-snug">Mengatur sortir, kemas, &amp; serah terima.</span>
                </div>
              </div>
              <div className="rounded-[16px] bg-[#F7F8F7]/75 border border-[#EFEFEF] p-3 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center rounded-full bg-white border border-[#EFEFEF] px-2 py-0.5 text-[10px] font-bold text-[#3F4142]">04 · Laporan</span>
                  <span className="w-3.5 h-3.5 text-[#3F4142] shrink-0"><I n="file" size={14} /></span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-rubik font-bold text-sm text-[#121315]">Rekap &amp; Bukti</span>
                  <span className="text-[11px] text-[#3F4142] leading-snug">Merekap pemenuhan &amp; biaya distribusi.</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {detail && (
        <div
          id="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-label={detail.title}
          className="fixed inset-0 z-50 bg-[#252C24]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailRef(null);
          }}
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] rounded-[20px] bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-[#57A530]/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col my-auto">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(360px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(280px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]" />
            <div className="relative z-10 px-4 sm:px-5 py-3 border-b border-[#EFEFEF]/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-0">
                <span id="modal-eyebrow" className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#252C24] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />
                  {detail.eyebrow}
                </span>
                <h2 id="modal-title" className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0 truncate">{detail.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() => setDetailRef(null)}
                className="w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="x" size={16} className="stroke-[2.2]" />
              </button>
            </div>
            <div id="modal-body" className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <BagianDetail judul="1. Informasi Pesanan" ikon="file">
                  <DaftarDetail
                    items={[
                      ["Kesepakatan", detail.pesanan.kesepakatan],
                      ["Pembeli", detail.pesanan.pembeli],
                      ["Komoditas", detail.pesanan.komoditas],
                      ["Volume", detail.pesanan.volume],
                    ]}
                  />
                </BagianDetail>
                <BagianDetail judul="2. Jadwal" ikon="calendar">
                  <DaftarDetail
                    items={[
                      ["Panen", detail.jadwal.panen],
                      ["Persiapan", detail.jadwal.persiapan],
                      ["Pengambilan", detail.jadwal.pengambilan],
                      ["Pengiriman", detail.jadwal.pengiriman],
                    ]}
                  />
                </BagianDetail>
                <BagianDetail judul="3. Distribusi" ikon="truck">
                  <DaftarDetail
                    items={[
                      ["Asal", detail.distribusi.asal],
                      ["Tujuan", detail.distribusi.tujuan],
                      ["Transportasi", detail.distribusi.transport],
                      ["Biaya", detail.distribusi.biaya, true],
                    ]}
                  />
                </BagianDetail>
                <BagianDetail judul="4. Dokumentasi & Bukti" ikon="checkSquare">
                  <div className="flex flex-col gap-1.5">
                    {(
                      [
                        ["prePhoto", "Foto hasil panen sebelum dikirim"],
                        ["loadPhoto", "Foto barang saat dimuat"],
                        ["handoverProof", "Bukti serah terima"],
                        ["buyerConfirm", "Konfirmasi penerimaan pembeli"],
                      ] as [KunciBukti, string][]
                    ).map(([kunci, label]) => (
                      <label
                        key={kunci}
                        className={`inline-flex items-center gap-2 rounded-lg bg-[#F7F8F7]/65 hover:bg-white/90 border border-[#EFEFEF]/60 px-2.5 py-1.5 text-[#121315] transition-colors ${
                          shipmentId ? "cursor-pointer" : "cursor-default opacity-80"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={detail.docs[kunci]}
                          disabled={!shipmentId}
                          onChange={(e) => {
                            if (shipmentId) setData((d) => ubahBuktiPengiriman(d, shipmentId, kunci, e.target.checked));
                          }}
                          className="size-3.5 accent-[#57A530]"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </BagianDetail>
              </div>
              {detail.timeline && (
                <BagianDetail judul="Riwayat Perubahan Status" ikon="clock" gelap>
                  <ul className="flex flex-col gap-2 m-0 p-0 list-none">
                    {detail.timeline.map((t) => (
                      <li key={t.time} className="flex items-center gap-2 text-xs rounded-lg bg-[#F7F8F7]/55 px-2.5 py-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#57A530] shrink-0" aria-hidden="true" />
                        <span className="text-[#3F4142] tabular-nums font-medium shrink-0">{t.time}</span>
                        <span className="text-[#121315] font-medium">{t.text}</span>
                      </li>
                    ))}
                  </ul>
                </BagianDetail>
              )}
            </div>
            <div className="relative z-10 px-4 sm:px-5 py-2 border-t border-[#EFEFEF]/80 bg-white/70 backdrop-blur-md flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setDetailRef(null)}
                className="rounded-full bg-[#252C24] hover:bg-[#374631] text-white px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {bukaBuat && (
        <div
          id="create-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Buat Jadwal Panen Baru"
          className="fixed inset-0 z-50 bg-[#252C24]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBukaBuat(false);
          }}
        >
          <div className="relative w-full max-w-lg max-h-[90vh] rounded-[20px] bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-[#57A530]/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col my-auto">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(240px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]" />
            <div className="relative z-10 px-4 sm:px-5 py-3 border-b border-[#EFEFEF]/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-3 shrink-0">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#252C24] text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />
                  Jadwal Lahan
                </span>
                <h2 className="font-rubik font-bold text-base sm:text-lg text-[#121315] m-0">Buat Jadwal Panen Baru</h2>
              </div>
              <button
                type="button"
                aria-label="Tutup form"
                onClick={() => setBukaBuat(false)}
                className="w-8 h-8 rounded-full bg-white/90 border border-[#EFEFEF]/90 text-[#121315] inline-flex items-center justify-center hover:bg-[#F7F8F7] transition-colors shrink-0 shadow-sm"
              >
                <I n="x" size={16} className="stroke-[2.2]" />
              </button>
            </div>
            <form id="create-schedule-form" onSubmit={simpanJadwal} className="relative z-10 p-4 sm:p-5 flex flex-col gap-3 text-xs overflow-y-auto">
              <div className="rounded-[16px] bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 font-semibold text-[#121315]">
                  Komoditas
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="cth. Beras, Jagung, Tomat"
                    value={formBuat.komoditas}
                    onChange={(e) => setFormBuat((f) => ({ ...f, komoditas: e.target.value }))}
                    className={INPUT}
                  />
                </label>
                <label className="flex flex-col gap-1 font-semibold text-[#121315]">
                  Lokasi Lahan
                  <input
                    type="text"
                    required
                    value={formBuat.lokasi}
                    onChange={(e) => setFormBuat((f) => ({ ...f, lokasi: e.target.value }))}
                    className={INPUT}
                  />
                </label>
                <label className="flex flex-col gap-1 font-semibold text-[#121315]">
                  Tanggal Perkiraan Panen
                  <input
                    type="date"
                    required
                    value={formBuat.tanggal}
                    onChange={(e) => setFormBuat((f) => ({ ...f, tanggal: e.target.value }))}
                    className={INPUT}
                  />
                </label>
                <label className="flex flex-col gap-1 font-semibold text-[#121315]">
                  Estimasi Volume (kg)
                  <input
                    type="number"
                    required
                    min="10"
                    value={formBuat.volume}
                    onChange={(e) => setFormBuat((f) => ({ ...f, volume: e.target.value }))}
                    className={INPUT}
                  />
                </label>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EFEFEF]/80">
                <button
                  type="button"
                  onClick={() => setBukaBuat(false)}
                  className="rounded-full bg-white/85 hover:bg-[#F7F8F7] border border-[#EFEFEF]/90 px-4 py-2 text-xs font-semibold text-[#121315] transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#57A530] hover:bg-[#4A9128] text-white px-5 py-2 text-xs font-semibold transition-colors shadow-sm"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
