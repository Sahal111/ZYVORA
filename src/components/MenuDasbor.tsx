"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";

type NavItem = {
  label: string;
  href: string;
  section?: string;
  icon: React.ReactNode;
};

const MENU: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dasbor",
    section: "Menu Utama",
    icon: (
      <>
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </>
    ),
  },
  {
    label: "Data Panen",
    href: "/dasbor/data-panen",
    icon: (
      <>
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </>
    ),
  },
  {
    label: "Jaringan Pembeli",
    href: "/dasbor/jaringan-pembeli",
    icon: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    label: "Analisis Pasar",
    href: "/dasbor/analisis-pasar",
    icon: (
      <>
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </>
    ),
  },
  {
    label: "AI Agent",
    href: "/dasbor/ai-agent",
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
      </>
    ),
  },
  {
    label: "Penawaran",
    href: "/dasbor/penawaran",
    icon: (
      <>
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </>
    ),
  },
  {
    label: "Jadwal & Pengiriman",
    href: "/dasbor/jadwal-pengiriman",
    icon: (
      <>
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </>
    ),
  },
  {
    label: "Laporan",
    href: "/dasbor/laporan",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </>
    ),
  },
  {
    label: "Profil & Pengaturan",
    href: "/profil",
    section: "Preferensi",
    icon: (
      <>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>
    ),
  },
];

export function MenuDasbor({
  variant = "sidebar",
  onNavigate,
}: {
  variant?: "sidebar" | "drawer";
  onNavigate?: () => void;
}) {
    const path = usePathname();
    // Penanda putih pindah begitu diklik, tanpa menunggu halaman tujuan selesai dimuat.
    const [klik, setKlik] = useState<{ dari: string; ke: string } | null>(null);
    const tujuan = klik?.dari === path ? klik.ke : path;
    const navRef = useRef<HTMLElement>(null);
    const [posisi, setPosisi] = useState<{ y: number; tinggi: number } | null>(
      null,
    );

    useLayoutEffect(() => {
      const nav = navRef.current;
      if (!nav) return;
      const ukur = () => {
        const el = nav.querySelector<HTMLElement>(
          ".sidebar-nav-item.is-active",
        );
        setPosisi(el ? { y: el.offsetTop, tinggi: el.offsetHeight } : null);
      };
      ukur();
      const pengamat = new ResizeObserver(ukur);
      pengamat.observe(nav);
      return () => pengamat.disconnect();
    }, [tujuan]);

  if (variant === "drawer") {
    return (
      <nav aria-label="Navigasi Dashboard" className="flex flex-col gap-1">
        {MENU.map((item) => {
          const aktif = item.href === path;
          return (
            <div
              key={item.href}
              className={`flex flex-col ${item.section === "Preferensi" ? "mt-2 border-t border-white/10 pt-2" : ""}`}
            >
              {item.section && (
                <p className="m-0 px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/50">
                  {item.section}
                </p>
              )}
              <Link
                href={item.href}
                prefetch
                onClick={onNavigate}
                aria-current={aktif ? "page" : undefined}
                className={`flex items-center justify-between rounded-full px-3 py-2 text-xs transition-colors duration-[180ms] ${
                  aktif
                    ? "bg-[#3D8B40] font-semibold text-white"
                    : "font-medium text-white/80 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {aktif && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-white"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      ref={navRef}
      aria-label="Navigasi Dashboard"
      data-siap={posisi ? "" : undefined}
      className="sidebar-nav relative flex flex-col gap-1"
    >
      {posisi && (
        <span
          aria-hidden="true"
          className="sidebar-indikator"
          style={{
            transform: `translateY(${posisi.y}px)`,
            height: posisi.tinggi,
          }}
        />
      )}
      {MENU.map((item) => {
        const aktif = item.href === tujuan;
        return (
          <div key={item.href} className="contents">
            {item.section && (
              <p
                className={`m-0 px-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/50 ${item.section === "Preferensi" ? "pt-3" : "pt-1"}`}
              >
                {item.section}
              </p>
            )}
            <Link
              href={item.href}
              prefetch
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey)
                  setKlik({ dari: path, ke: item.href });
                onNavigate?.();
              }}
              aria-current={item.href === path ? "page" : undefined}
              className={`sidebar-nav-item ${aktif ? "is-active" : ""}`}
            >
              <span className="sidebar-nav-icon">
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
                  {item.icon}
                </svg>
              </span>
              <span>{item.label}</span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
