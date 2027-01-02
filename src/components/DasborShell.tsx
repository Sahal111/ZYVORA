"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { MenuDasbor } from "./MenuDasbor";

type MenuCtx = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  brand: React.ReactNode;
  mobileFooter: React.ReactNode;
};

const DasborMenuContext = createContext<MenuCtx | null>(null);

export function MobileBrand() {
  const ctx = useContext(DasborMenuContext);
  if (!ctx) return null;
  return (
    <Link
      href="/"
      className="inline-flex min-w-0 items-center gap-2 text-[#161917]"
    >
      {ctx.brand}
    </Link>
  );
}

export function MobileMenuButton() {
  const ctx = useContext(DasborMenuContext);
  if (!ctx) return null;
  return (
    <button
      type="button"
      id="mobile-menu-toggle"
      aria-label={ctx.open ? "Tutup menu navigasi" : "Buka menu navigasi"}
      aria-expanded={ctx.open}
      aria-controls="mobile-nav-drawer"
      onClick={ctx.toggle}
      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#161917] transition-colors duration-[180ms] hover:bg-[#F6F8F5] lg:hidden"
    >
      {ctx.open ? (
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
  );
}

export function MobileNavDrawer() {
  const ctx = useContext(DasborMenuContext);
  if (!ctx || !ctx.open) return null;
  return (
    <>
      <div
        id="mobile-nav-backdrop"
        aria-hidden="true"
        onClick={ctx.close}
        className="fixed inset-0 z-40 bg-[#161917]/25 backdrop-blur-[1px] lg:hidden"
      />
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-label="Menu Navigasi Mobile"
        className="dasbor-drawer-enter sidebar-scroll fixed inset-x-4 top-[68px] z-50 flex max-h-[calc(100dvh-84px)] flex-col gap-3 overflow-y-auto rounded-[20px] border border-white/10 bg-[#161917] p-4 text-white shadow-[0_20px_44px_rgba(22,25,23,0.34)] lg:hidden"
      >
        <MenuDasbor variant="drawer" onNavigate={ctx.close} />
        {ctx.mobileFooter && (
          <div className="border-t border-white/10 pt-3">
            {ctx.mobileFooter}
          </div>
        )}
      </div>
    </>
  );
}

export function DasborShell({
  brand,
  sidebar,
  mobileFooter,
  children,
}: {
  brand: React.ReactNode;
  sidebar: React.ReactNode;
  mobileFooter: React.ReactNode;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const hasCustomMobileHeader =
    path === "/dasbor" ||
    path === "/dasbor/data-panen" ||
    path === "/dasbor/jaringan-pembeli" ||
    path === "/dasbor/analisis-pasar" ||
    path === "/dasbor/penawaran" ||
    path === "/dasbor/laporan" ||
    path === "/dasbor/ai-agent" ||
    path === "/dasbor/jadwal-pengiriman" ||
    path === "/profil";

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <DasborMenuContext.Provider
      value={{
        open,
        toggle: () => setOpen((v) => !v),
        close: () => setOpen(false),
        brand,
        mobileFooter,
      }}
    >
      <div className="flex min-h-dvh flex-col bg-white font-rubik text-[#161917] lg:flex-row">
        {sidebar}

        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Pada sub-halaman (/dasbor/*) selain yang punya header mobile sendiri, tampilkan bar ringkas. */}
          {!hasCustomMobileHeader && (
            <>
              <div className="sticky top-0 z-50 flex h-[60px] items-center justify-between gap-3 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden print:hidden">
                <div className="flex min-w-0 items-center gap-2.5">
                  <MobileMenuButton />
                  <Link
                    href="/"
                    className="inline-flex min-w-0 items-center gap-2 text-[#161917]"
                  >
                    {brand}
                  </Link>
                </div>
              </div>
              <MobileNavDrawer />
            </>
          )}
          {children}
        </div>
      </div>
    </DasborMenuContext.Provider>
  );
}
