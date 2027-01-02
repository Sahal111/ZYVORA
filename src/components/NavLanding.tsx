"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const MENU = [
  ["beranda", "Beranda"],
  ["tentang", "Tentang"],
  ["cara-kerja", "Cara Kerja"],
  ["fitur", "Fitur"],
  ["ai-agent-showcase", "AI Agent"],
  ["faq", "FAQ"],
] as const;

const MENU_IDS: readonly string[] = MENU.map(([id]) => id);
const MENU_KEY = MENU_IDS.join(",");

function tentukanAktif(ids: readonly string[]) {
  const doc = document.documentElement;
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 24) {
    return ids[ids.length - 1];
  }
  const garis = Math.min(220, window.innerHeight * 0.32);
  let id = ids[0];
  for (const m of ids) {
    const el = document.getElementById(m);
    if (el && el.getBoundingClientRect().top <= garis) id = m;
  }
  return id;
}

export function NavLanding() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [aktif, setAktif] = useState<string>("beranda");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y <= 80 || y < last - 4) setHidden(false);
      else if (y > 120 && y > last + 6) setHidden(true);
      last = y;
      setAktif(tentukanAktif(MENU_IDS));
    };
    const onHash = () => {
      const h = window.location.hash.slice(1);
      if (MENU_IDS.includes(h)) setAktif(h);
      else onScroll();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onHash);
    };
  }, [MENU_KEY]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-[#161917]/35 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <header
        className={`fixed inset-x-0 z-40 font-rubik transition-all duration-300 ${scrolled ? "top-2.5 sm:top-3.5" : "top-3 md:top-[22px]"} ${hidden && !open ? "pointer-events-none -translate-y-[calc(100%+28px)] opacity-0" : ""}`}
      >
        <div className="mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
          <nav
            aria-label="Navigasi Utama"
            className={`flex items-center justify-between rounded-full border pl-2.5 pr-1.5 transition-all duration-300 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:pl-3.5 lg:pr-2.5 ${
              scrolled
                ? "h-[50px] border-white/10 bg-[#161917]/95 text-white shadow-[0_14px_34px_rgba(22,25,23,0.24)] backdrop-blur-xl md:h-14"
                : "h-[52px] border-white/15 bg-[#161917]/80 text-white backdrop-blur-lg md:h-[62px]"
            }`}
          >
            <a href="#beranda" className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2 ring-[#3D8B40]/35 sm:h-9 sm:w-9">
                <Image
                  src="/logo.png"
                  alt=""
                  width={36}
                  height={36}
                  className="h-full w-full rounded-full object-contain"
                />
              </span>
              <span className="flex min-w-0 flex-col leading-none">
                <span className="truncate text-sm font-bold leading-tight sm:text-base">
                  Zyvoplan
                </span>
                <span className="mt-0.5 truncate text-[10px] font-medium leading-tight opacity-75 sm:text-[11px]">
                  by ZYVORA
                </span>
              </span>
            </a>

            <ul className="m-0 hidden list-none items-center gap-0.5 p-0 lg:flex xl:gap-1">
              {MENU.map(([id, nama]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setAktif(id)}
                    aria-current={aktif === id ? "location" : undefined}
                    className={`block whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors xl:px-3.5 xl:text-sm ${
                      aktif === id
                        ? "bg-white font-semibold text-[#161917] shadow-sm"
                        : "font-medium text-white/75 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    {nama}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
              <Link
                href="/masuk"
                className="hidden items-center gap-2 rounded-full bg-[#3D8B40] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#2E6E31] sm:inline-flex"
              >
                <span>Mulai Sekarang</span>
                <span
                  aria-hidden="true"
                  className="flex size-7 items-center justify-center rounded-full bg-white/20"
                >
                  →
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="landing-mobile-drawer"
                aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 lg:hidden"
              >
                {open ? (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </svg>
                )}
              </button>
            </div>
          </nav>

          {/* Floating Dark Obsidian Mobile Navigation Drawer */}
          {open && (
            <nav
              id="landing-mobile-drawer"
              aria-label="Menu Navigasi Mobile"
              className="dasbor-drawer-enter mt-2.5 flex max-h-[calc(100dvh-88px)] flex-col gap-3 overflow-y-auto rounded-[20px] border border-white/10 bg-[#161917] p-4 text-white shadow-[0_20px_44px_rgba(22,25,23,0.34)] lg:hidden"
            >
              <div className="flex flex-col gap-1">
                <p className="m-0 px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/50">
                  Navigasi
                </p>
                {MENU.map(([id, nama]) => {
                  const isAct = aktif === id;
                  return (
                    <a
                      key={id}
                      href={`#${id}`}
                      aria-current={isAct ? "location" : undefined}
                      onClick={() => {
                        setAktif(id);
                        setOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-full px-3.5 py-2.5 text-xs transition-colors ${
                        isAct
                          ? "bg-white font-semibold text-[#161917]"
                          : "font-medium text-white/80 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <span>{nama}</span>
                      {isAct && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              <div className="border-t border-white/10 pt-3">
                <Link
                  href="/masuk"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-between rounded-full bg-[#3D8B40] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2E6E31]"
                >
                  <span>Mulai Sekarang</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/20"
                  >
                    →
                  </span>
                </Link>
              </div>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
