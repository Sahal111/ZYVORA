"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { susunLaporan } from "@/lib/laporan";
import { namaStatus } from "@/lib/laporanPdf";
import type { DealLaporan } from "./LaporanPanel";

const HARI_HEADER = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];
const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const BULAN_PENDEK = [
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

function parseIso(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

function toIso(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function geserHari(iso: string, delta: number) {
  const { y, m, d } = parseIso(iso);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return toIso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function labelTanggalPendek(iso: string) {
  const { y, m, d } = parseIso(iso);
  return `${d} ${BULAN_PENDEK[m - 1] ?? ""} ${y}`;
}

const tgl = (t: string) =>
  new Date(`${t}T00:00:00Z`).toLocaleDateString("id-ID", {
    dateStyle: "long",
    timeZone: "UTC",
  });
const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

const JENIS = [
  { id: "lengkap", nama: "Lengkap", sub: "Ringkasan & tabel" },
  { id: "ringkasan", nama: "Ringkasan", sub: "KPI & rekap" },
  { id: "transaksi", nama: "Transaksi", sub: "Tabel detail" },
] as const;

type JenisId = (typeof JENIS)[number]["id"];

function dotStatus(s: string) {
  if (s === "Selesai" || s === "Diterima pembeli") return "bg-[#3F7F20]";
  if (
    s === "Sedang diantar" ||
    s === "Tiba di tujuan" ||
    s === "Dalam perjalanan"
  ) {
    return "bg-[#57A530]";
  }
  if (s === "Barang disiapkan") return "bg-[#121315]";
  return "bg-[#858585]";
}

// Diselaraskan 1:1 dengan dropdown tanggal pada DataPanen.tsx
function DropdownTanggalPanen({
  id,
  value,
  todayIso,
  placeholder,
  align = "left",
  dataDates,
  open,
  onOpenChange,
  onChange,
}: {
  id: string;
  value: string;
  todayIso: string;
  placeholder: string;
  align?: "left" | "right";
  dataDates: Set<string>;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onChange: (iso: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const init = parseIso(value || todayIso);
  const [view, setView] = useState({ y: init.y, m: init.m });

  useEffect(() => {
    if (!open) return;
    const p = parseIso(value || todayIso);
    setView({ y: p.y, m: p.m });
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        onOpenChange(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onOpenChange(false);
      }
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, value, todayIso, onOpenChange]);

  const firstWeekdayUtc = new Date(Date.UTC(view.y, view.m - 1, 1)).getUTCDay();
  const mondayOffset = (firstWeekdayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();

  const presets = [
    { iso: todayIso, label: "Hari Ini" },
    { iso: geserHari(todayIso, -7), label: "-7 Hari" },
    { iso: geserHari(todayIso, -30), label: "-30 Hari" },
  ];

  const geserBulan = (delta: number) => {
    const dt = new Date(Date.UTC(view.y, view.m - 1 + delta, 1));
    setView({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1 });
  };

  return (
    <div ref={wrapRef} className={`relative w-full ${open ? "z-50" : ""}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          onOpenChange(!open);
        }}
        className="group inline-flex h-10 w-full cursor-pointer items-center justify-between gap-1.5 rounded-full bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-[#161917] shadow-[0_1px_2px_rgba(22,25,23,0.04)] ring-1 ring-inset ring-[#E5E8E3] transition-all hover:ring-[#161917]/35 focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/25"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] ring-1 ring-inset ring-[#E5E8E3]/80 transition-colors group-hover:bg-[#161917] group-hover:text-white group-hover:ring-[#161917]"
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
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          <span
            className={`truncate tabular-nums ${
              value ? "text-[#161917]" : "font-medium text-[#858585]"
            }`}
          >
            {value ? labelTanggalPendek(value) : placeholder}
          </span>
        </span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 text-[#525652] transition-transform duration-200 group-hover:text-[#161917] ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={placeholder}
          className={`dasbor-drawer-enter absolute top-full z-50 mt-2 w-[288px] max-w-[calc(100vw-3rem)] rounded-[20px] border border-[#E5E8E3] bg-white p-3 shadow-[0_18px_40px_rgba(22,25,23,0.18),0_2px_8px_rgba(22,25,23,0.05)] ${
            align === "right" ? "left-0 sm:left-auto sm:right-0" : "left-0"
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E5E8E3] pb-2">
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  geserBulan(-1);
                }}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="truncate px-1 font-rubik text-xs font-bold text-[#161917]">
                {NAMA_BULAN[view.m - 1]}
              </span>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  geserBulan(1);
                }}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>

            <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#161917] p-0.5 text-white">
              <button
                type="button"
                aria-label="Tahun sebelumnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setView((v) => ({ ...v, y: Math.max(2020, v.y - 1) }));
                }}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <span className="px-1.5 text-[11px] leading-none font-bold tabular-nums">
                {view.y}
              </span>
              <button
                type="button"
                aria-label="Tahun berikutnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setView((v) => ({ ...v, y: Math.min(2035, v.y + 1) }));
                }}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-3 gap-1 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] p-1">
            {presets.map((p) => {
              const isMatch = p.iso === value;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(p.iso);
                    onOpenChange(false);
                  }}
                  className={`cursor-pointer rounded-full px-2 py-1 text-[10.5px] font-semibold transition-all ${
                    isMatch
                      ? "bg-[#161917] text-white shadow-sm"
                      : "text-[#525652] hover:text-[#161917]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[16px] border border-[#E5E8E3]/80 bg-[#F6F8F5]/75 p-2">
            <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[9.5px] font-semibold uppercase tracking-wider text-[#525652]">
              {HARI_HEADER.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] tabular-nums">
              {Array.from({ length: mondayOffset }).map((_, i) => (
                <span key={`empty-${i}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const iso = toIso(view.y, view.m, day);
                const isSel = iso === value;
                const hasData = dataDates.has(iso);
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(iso);
                      onOpenChange(false);
                    }}
                    className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[11px] transition-all ${
                      isSel
                        ? "bg-[#3D8B40] font-semibold text-white shadow-[0_2px_6px_rgba(61,139,64,0.32)]"
                        : hasData
                          ? "bg-[#EBF5E9] font-semibold text-[#27642A] hover:bg-[#3D8B40]/15"
                          : "font-medium text-[#161917] hover:bg-white hover:text-[#27642A] hover:shadow-sm"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {value && (
            <div className="mt-2 flex items-center justify-end border-t border-[#E5E8E3] pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                  onOpenChange(false);
                }}
                className="cursor-pointer text-[11px] font-semibold text-[#C62828] hover:underline"
              >
                Hapus tanggal
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusCetakDropdown({
  value,
  opsi,
  onChange,
}: {
  value: string;
  opsi: { value: string; label: string; count: number; dot: string }[];
  onChange: (v: string) => void;
}) {
  const [buka, setBuka] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setBuka(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [buka]);

  const terpilih = opsi.find((o) => o.value === value) ?? opsi[0];

  return (
    <div ref={rootRef} className={`relative w-full ${buka ? "z-40" : ""}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={buka}
        onClick={() => setBuka((v) => !v)}
        className={`group inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border bg-white pl-2.5 pr-3.5 text-xs font-semibold text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all ${
          buka
            ? "border-[#121315]/40"
            : "border-[#EFEFEF] hover:border-[#121315]/35"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${terpilih.dot}`}
            aria-hidden="true"
          />
          <span className="truncate">{terpilih.label}</span>
          <span className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[#121315]">
            {terpilih.count}
          </span>
        </span>
        <svg
          className={`h-4 w-4 shrink-0 text-[#3F4142] transition-transform duration-200 ${buka ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {buka && (
        <div
          role="listbox"
          aria-label="Filter status barang laporan"
          className="dasbor-drawer-enter absolute bottom-full left-0 z-50 mb-1.5 w-full rounded-[20px] border border-[#EFEFEF] bg-white p-2 shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
        >
          <div className="mb-1 flex items-center justify-between gap-2 border-b border-[#EFEFEF] px-1 pb-1.5">
            <span className="font-rubik text-[11px] font-bold text-[#121315]">
              Status Barang
            </span>
            <span className="inline-flex items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#3F4142]">
              {`${opsi.length} Opsi`}
            </span>
          </div>
          <div className="stock-scroll flex max-h-52 flex-col gap-0.5 overflow-y-auto">
            {opsi.map((o) => {
              const isSel = o.value === value;
              return (
                <button
                  key={o.value || "all"}
                  type="button"
                  role="option"
                  aria-selected={isSel}
                  onClick={() => {
                    onChange(o.value);
                    setBuka(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isSel
                      ? "bg-[#121315] font-semibold text-white"
                      : "font-medium text-[#121315] hover:bg-[#F7F8F7]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${isSel ? "bg-[#57A530]" : o.dot}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{o.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                        isSel
                          ? "bg-white/15 text-white"
                          : "border border-[#EFEFEF] bg-[#F7F8F7] text-[#3F4142]"
                      }`}
                    >
                      {o.count}
                    </span>
                    {isSel && (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 text-[#57A530]"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function LaporanCetak({
  deals: semua,
  petani,
  hariIni,
}: {
  deals: DealLaporan[];
  petani: { nama: string; daerah: string };
  hariIni: string;
}) {
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [bukaTgl, setBukaTgl] = useState<"dari" | "sampai" | null>(null);
  const [jenis, setJenis] = useState<JenisId>("lengkap");
  const [status, setStatus] = useState("");
  const [grafik, setGrafik] = useState(true);
  const [memuat, setMemuat] = useState(false);

  const todayIso = useMemo(
    () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
    [],
  );

  const dataDates = useMemo(
    () => new Set(semua.map((d) => d.tanggal.slice(0, 10))),
    [semua],
  );

  const opsiStatus = useMemo(() => {
    const hitung = new Map<string, number>();
    for (const d of semua) {
      const k = d.status || "-";
      hitung.set(k, (hitung.get(k) ?? 0) + 1);
    }
    return [
      {
        value: "",
        label: "Semua status",
        count: semua.length,
        dot: "bg-[#121315]",
      },
      ...[...hitung.entries()].map(([s, count]) => ({
        value: s,
        label: namaStatus(s),
        count,
        dot: dotStatus(s),
      })),
    ];
  }, [semua]);

  const r = susunLaporan(semua, dari, sampai, status);
  const periode =
    dari || sampai
      ? `${dari ? tgl(dari) : "Awal"} – ${sampai ? tgl(sampai) : "Sekarang"}`
      : "Semua periode";
  const terbalik = !!dari && !!sampai && dari > sampai;
  const labelJenis = JENIS.find((j) => j.id === jenis)?.nama ?? "Lengkap";

  const tutup = () => {
    setBukaTgl(null);
    (document.getElementById("dialog-cetak") as HTMLDialogElement | null)?.close();
  };

  const unduh = async () => {
    if (terbalik || !r.deals.length || memuat) return;
    setMemuat(true);
    try {
      const { buatPdf } = await import("@/lib/laporanPdf");
      const info = [
        `Petani: ${petani.nama} (${petani.daerah})`,
        `Periode: ${periode}`,
        `Jenis: Laporan ${labelJenis}; status barang: ${status ? namaStatus(status) : "semua"}`,
        `Tanggal laporan: ${hariIni}`,
      ];
      // Logo gagal dimuat tidak boleh menggagalkan unduhan.
      const logo = await fetch("/logo.png")
        .then(async (res) =>
          res.ok ? new Uint8Array(await res.arrayBuffer()) : undefined,
        )
        .catch(() => undefined);
      buatPdf(r, {
        logo,
        info,
        ringkasan: jenis !== "transaksi",
        detail: jenis !== "ringkasan",
        grafik: jenis !== "transaksi" && grafik,
      }).save(`laporan-zyvoplan-${todayIso}.pdf`);
      tutup();
    } finally {
      setMemuat(false);
    }
  };

  return (
    <dialog
      id="dialog-cetak"
      aria-labelledby="judul-cetak"
      onClick={(e) => {
        if (e.target === e.currentTarget) tutup();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.25rem)] max-w-lg overflow-visible rounded-[20px] border-0 bg-transparent p-0 font-rubik text-[#121315] shadow-none backdrop:bg-[#121315]/45 backdrop:backdrop-blur-sm print:hidden"
    >
      <div className="flex max-h-[88dvh] flex-col overflow-visible rounded-[20px] border border-[#EFEFEF] bg-white shadow-[0_24px_60px_rgba(18,19,21,0.18)]">
        {/* Header editorial */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EFEFEF] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
              aria-hidden="true"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <polyline points="9 15 12 18 15 15" />
              </svg>
            </span>
            <div className="min-w-0">
              <h2
                id="judul-cetak"
                className="m-0 font-rubik text-base font-bold leading-tight text-[#121315] sm:text-lg"
              >
                Unduh Laporan PDF
              </h2>
              <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#3F4142] sm:text-xs">
                Atur periode, jenis laporan, dan status barang.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup dialog unduh laporan"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white sm:h-9 sm:w-9"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        {/* Body */}
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            unduh();
          }}
          className="stock-scroll flex flex-col gap-3.5 overflow-y-auto px-4 py-4 sm:gap-4 sm:px-5"
        >
          {/* Rentang tanggal (dropdown tanggal selaras Data Panen) */}
          <div className="flex flex-col gap-2.5 rounded-[16px] border border-[#EFEFEF] bg-[#F7F8F7]/55 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
                Rentang Tanggal
              </span>
              {(dari || sampai) && (
                <button
                  type="button"
                  onClick={() => {
                    setDari("");
                    setSampai("");
                  }}
                  className="cursor-pointer text-[11px] font-semibold text-[#C62828] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="laporan-tgl-dari"
                  className="text-[11px] font-medium text-[#3F4142]"
                >
                  Dari tanggal
                </label>
                <DropdownTanggalPanen
                  id="laporan-tgl-dari"
                  value={dari}
                  todayIso={todayIso}
                  placeholder="Pilih tanggal awal"
                  align="left"
                  dataDates={dataDates}
                  open={bukaTgl === "dari"}
                  onOpenChange={(next) => setBukaTgl(next ? "dari" : null)}
                  onChange={setDari}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="laporan-tgl-sampai"
                  className="text-[11px] font-medium text-[#3F4142]"
                >
                  Sampai tanggal
                </label>
                <DropdownTanggalPanen
                  id="laporan-tgl-sampai"
                  value={sampai}
                  todayIso={todayIso}
                  placeholder="Pilih tanggal akhir"
                  align="right"
                  dataDates={dataDates}
                  open={bukaTgl === "sampai"}
                  onOpenChange={(next) => setBukaTgl(next ? "sampai" : null)}
                  onChange={setSampai}
                />
              </div>
            </div>
          </div>

          {/* Jenis laporan */}
          <div className="flex flex-col gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
              Jenis Laporan
            </span>
            <div
              role="radiogroup"
              aria-label="Jenis laporan"
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              {JENIS.map((item) => {
                const aktif = jenis === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={aktif}
                    onClick={() => setJenis(item.id)}
                    className={`flex cursor-pointer flex-col items-start gap-0.5 rounded-[14px] border px-3 py-2.5 text-left transition-all ${
                      aktif
                        ? "border-[#121315] bg-[#121315] text-white shadow-[0_4px_12px_rgba(18,19,21,0.14)]"
                        : "border-[#EFEFEF] bg-white text-[#121315] hover:border-[#57A530]/45 hover:bg-[#F7F8F7]/60"
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1.5 text-xs font-bold">
                      <span>{item.nama}</span>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${aktif ? "bg-[#57A530]" : "bg-[#EFEFEF]"}`}
                        aria-hidden="true"
                      />
                    </span>
                    <span
                      className={`text-[10.5px] ${aktif ? "text-white/75" : "text-[#858585]"}`}
                    >
                      {item.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status barang */}
          <div className="flex flex-col gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#3F4142]">
              Status Barang
            </span>
            <StatusCetakDropdown
              value={status}
              opsi={opsiStatus}
              onChange={setStatus}
            />
          </div>

          {/* Opsi sertakan grafik */}
          {jenis !== "transaksi" && (
            <label
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-3.5 py-2.5 transition-colors ${
                grafik
                  ? "border-[#57A530]/35 bg-[#57A530]/5"
                  : "border-[#EFEFEF] bg-white hover:bg-[#F7F8F7]/60"
              }`}
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold text-[#121315]">
                  Sertakan grafik batang komoditas
                </span>
                <span className="text-[10.5px] text-[#3F4142]">
                  Tampilkan perbandingan nilai komoditas di dalam PDF.
                </span>
              </span>
              <input
                type="checkbox"
                checked={grafik}
                onChange={(e) => setGrafik(e.target.checked)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors ${
                  grafik ? "bg-[#3F7F20]" : "bg-[#E5E8E3]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    grafik ? "translate-x-5" : "translate-x-1"
                  }`}
                />
              </span>
            </label>
          )}

          {/* Ringkasan pratinjau live */}
          <div
            role="status"
            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs ${
              terbalik
                ? "border-[#B3261E]/25 bg-[#B3261E]/[0.06] font-semibold text-[#B3261E]"
                : "border-[#E5E8E3] bg-[#F6F8F5]/75 text-[#525652]"
            }`}
          >
            {terbalik ? (
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B3261E] text-white"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="8" x2="12" y2="13" />
                    <line x1="12" y1="16.5" x2="12.01" y2="16.5" />
                  </svg>
                </span>
                Tanggal awal melewati tanggal akhir.
              </span>
            ) : (
              <>
                <span>
                  <strong className="font-bold tabular-nums text-[#161917]">
                    {`${r.deals.length} kesepakatan`}
                  </strong>{" "}
                  masuk laporan
                </span>
                <span className="font-bold tabular-nums text-[#27642A]">
                  {`${rp(r.nilai)} · ${r.volume.toLocaleString("id-ID")} kg`}
                </span>
              </>
            )}
          </div>

          {/* Footer tombol */}
          <footer className="flex items-center justify-end gap-2 border-t border-[#EFEFEF] pt-3.5">
            <button
              type="button"
              onClick={tutup}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-white px-4 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35 hover:bg-[#F7F8F7] sm:h-10 sm:px-5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={terbalik || !r.deals.length || memuat}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#121315] py-1 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors hover:bg-[#252C24] disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:pl-5"
            >
              <span>{memuat ? "Menyiapkan…" : "Unduh PDF"}</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white sm:h-7 sm:w-7"
                aria-hidden="true"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </span>
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
