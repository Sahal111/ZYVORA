"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  ["Dashboard", "/dasbor", "M3 11l9-8 9 8v10h-6v-6H9v6H3z"],
  [
    "Data Panen",
    "/dasbor/data-panen",
    "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.500-4.800 10-10 10zM2 21c0-3 1.800-5.400 5-6 2.500-.5 5-2 6-3",
  ],
  [
    "Jaringan Pembeli",
    "/dasbor/jaringan-pembeli",
    "M3 21v-2a5 5 0 0 1 10 0v2M4 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 4a4 4 0 0 1 0 7M21 21v-2a5 5 0 0 0-3-4.500",
  ],
  ["Analisis Pasar", "/dasbor/analisis-pasar", "M3 3v18h18M19 9l-5 5-4-4-3 3"],
  [
    "AI Agent",
    "/dasbor/ai-agent",
    "M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v4M12 18v4M5 5l3 3M16 16l3 3M2 12h4M18 12h4",
  ],
  ["Penawaran", "/dasbor/penawaran", "M3 3h8l10 10-8 8L3 11zM7.500 7.500h.01"],
  [
    "Jadwal & Pengiriman",
    "/dasbor/jadwal-pengiriman",
    "M1 3h15v13H1zM16 8h4l3 3v5h-7M3 18.500a2.500 2.500 0 1 0 5 0M16 18.500a2.500 2.500 0 1 0 5 0",
  ],
  ["Laporan", "/dasbor/laporan", "M6 2h8l6 6v14H4V4zM14 2v6h6"],
  [
    "Pengaturan",
    "/dasbor/pengaturan",
    "M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  ],
  [
    "Profil Petani",
    "/profil",
    "M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  ],
];

export function MenuDasbor() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi Dashboard" className="flex flex-col gap-1">
      {MENU.map(([label, href, ikon], i) => {
        const aktif = href === path;
        return (
          <div key={label}>
            {(i === 0 || i === 8) && (
              <p className="m-0 px-5 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-widest text-white/50">
                {i ? "Preferensi" : "Menu Utama"}
              </p>
            )}
            <Link
              href={href || "/dasbor"}
              prefetch // semua halaman dimuat di belakang layar, jadi klik langsung tampil
              aria-current={aktif ? "page" : undefined}
              className={`relative ml-3.5 flex items-center gap-[11px] whitespace-nowrap rounded-l-full py-1 pl-1 pr-3.5 text-[11px] font-semibold uppercase tracking-wider transition-colors duration-200 ${
                aktif
                  ? "bg-white text-[#161917] before:pointer-events-none before:absolute before:-top-5 before:right-0 before:size-5 before:rounded-br-[20px] before:shadow-[6px_6px_0_6px_#fff] after:pointer-events-none after:absolute after:-bottom-5 after:right-0 after:size-5 after:rounded-tr-[20px] after:shadow-[6px_-6px_0_6px_#fff]"
                  : "text-[#D4D8D4] hover:bg-white/10 hover:text-white"
              }`}
            >
              <span
                className={`flex size-[34px] shrink-0 items-center justify-center rounded-full ${aktif ? "bg-[#3D8B40] text-white shadow-[0_4px_12px_rgba(61,139,64,0.35)]" : ""}`}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={ikon} />
                </svg>
              </span>
              {label}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
