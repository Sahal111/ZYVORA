"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const MENU = [
  ["beranda", "Beranda"],
  ["tentang", "Tentang"],
  ["cara-kerja", "Cara Kerja"],
  ["fitur", "Fitur"],
  ["harga-pasar", "Harga Pasar"],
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

  return (
    <header
      className={`fixed inset-x-0 z-40 font-rubik transition-all duration-300 ${scrolled ? "top-3.5" : "top-3 md:top-[22px]"} ${hidden && !open ? "pointer-events-none -translate-y-[calc(100%+28px)] opacity-0" : ""}`}
    >
      <div className="mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
        <nav
          aria-label="Navigasi Utama"
          className={`flex items-center justify-between rounded-full border pl-3 pr-2 backdrop-blur-lg transition-all duration-300 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:pl-3.5 lg:pr-2.5 ${
            scrolled
              ? "h-[50px] border-white/85 bg-white/90 text-[#252C24] shadow-lg md:h-14"
              : "h-[54px] border-white/20 bg-[#0c160a]/60 text-white md:h-[62px]"
          }`}
        >
          <a href="#beranda" className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`flex size-9 items-center justify-center rounded-full border ${scrolled ? "border-transparent bg-[#252C24] text-white" : "border-white/30 bg-white/15"}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 10V4M12 6c2.5-2 5-1.5 5 1-2.5 2-5 1.5-5-1zM12 8c-2.5-2-5-1.5-5 1 2.5 2 5 1.5 5-1zM4 15c4-2 12-2 16 0M6 18.5c3.5-1.5 8.5-1.5 12 0" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-bold sm:text-base">
                AgriTrade Agent
              </span>
              <span className="text-[11px] font-medium opacity-75">
                by ZYVORA
              </span>
            </span>
          </a>

          <ul className="m-0 hidden list-none gap-1 p-0 lg:flex">
            {MENU.map(([id, nama]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`block rounded-full px-3 py-1.5 text-sm font-medium ${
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

          <div className="flex items-center justify-end gap-2">
            <Link
              href="/masuk"
              className="hidden items-center gap-2 rounded-full bg-[#3F7F20] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-white hover:bg-[#4A9128] sm:inline-flex"
            >
              Mulai Sekarang
              <span
                aria-hidden="true"
                className="flex size-7 items-center justify-center rounded-full bg-white/20"
              >
                →
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Menu navigasi"
              className="flex size-10 items-center justify-center rounded-full text-2xl lg:hidden"
            >
              {open ? "×" : "☰"}
            </button>
          </div>
        </nav>

        {open && (
          <ul className="m-0 mt-3 flex list-none flex-col gap-2 rounded-3xl border border-[#EFEFEF] bg-white p-6 text-sm font-semibold text-[#121315] shadow-xl lg:hidden">
            {MENU.map(([id, nama]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-3 py-2 hover:bg-[#F7F8F7]"
                >
                  {nama}
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/masuk"
                className="block rounded-full bg-[#3F7F20] py-3 text-center text-white"
              >
                Mulai Sekarang
              </Link>
            </li>
          </ul>
        )}
      </div>
    </header>
  );
}
