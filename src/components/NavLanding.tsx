"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const MENU = [
  ["beranda", "Beranda"],
  ["tentang", "Tentang"],
  ["cara-kerja", "Cara Kerja"],
  ["fitur", "Fitur"],
];

export function NavLanding() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [aktif, setAktif] = useState("beranda");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y <= 80 || y < last - 4) setHidden(false);
      else if (y > 120 && y > last + 6) setHidden(true);
      last = y;
      let id = "beranda";
      for (const [m] of MENU) {
        const el = document.getElementById(m);
        if (el && el.offsetTop <= y + 180) id = m;
      }
      setAktif(id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
          className="fixed inset-0 z-30 bg-[#121315]/30 backdrop-blur-[2px] lg:hidden"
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
                ? "h-[50px] border-white/85 bg-white/95 text-[#252C24] shadow-lg md:h-14"
                : "h-[52px] border-white/20 bg-[#0c160a]/65 text-white backdrop-blur-lg md:h-[62px]"
            }`}
          >
            <a href="#beranda" className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2 ring-[#57A530]/25 sm:h-9 sm:w-9">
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

            <ul className="m-0 hidden list-none gap-1 p-0 lg:flex">
              {MENU.map(([id, nama]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`block rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      aktif === id
                        ? scrolled
                          ? "bg-[#57A530]/10 text-[#3F7F20]"
                          : "bg-white/20"
                        : "hover:bg-black/5"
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
                className="hidden items-center gap-2 rounded-full bg-[#3F7F20] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A9128] sm:inline-flex"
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
                className={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors lg:hidden ${
                  scrolled
                    ? "border-[#EFEFEF] bg-white text-[#121315] hover:bg-[#F7F8F7]"
                    : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}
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
              className="dasbor-drawer-enter mt-2.5 flex max-h-[calc(100dvh-88px)] flex-col gap-3 overflow-y-auto rounded-[20px] border border-white/10 bg-[#121315] p-4 text-white shadow-[0_20px_44px_rgba(18,19,21,0.34)] lg:hidden"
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
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-full px-3.5 py-2.5 text-xs transition-colors ${
                        isAct
                          ? "bg-[#3F7F20] font-semibold text-white"
                          : "font-medium text-white/80 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <span>{nama}</span>
                      {isAct && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-white"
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
                  className="flex w-full items-center justify-between rounded-full bg-[#3F7F20] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128]"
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
