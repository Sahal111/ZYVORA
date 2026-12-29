"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { MenuDasbor } from "./MenuDasbor";

type MenuCtx = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  mobileFooter: React.ReactNode;
};

const DasborMenuContext = createContext<MenuCtx | null>(null);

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
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#161917] transition-colors duration-[180ms] hover:border-[#3D8B40]/40 lg:hidden"
    >
      {ctx.open ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      )}
    </button>
  );
}

export function MobileNavDrawer() {
  const ctx = useContext(DasborMenuContext);
  if (!ctx || !ctx.open) return null;
  return (
    <div
      id="mobile-nav-drawer"
      className="dasbor-drawer-enter flex flex-col gap-3 rounded-[20px] border border-[#E5E8E3] bg-white p-3 shadow-[0_2px_6px_rgba(23,25,24,0.05)] lg:hidden"
    >
      <MenuDasbor variant="drawer" onNavigate={ctx.close} />
      {ctx.mobileFooter && (
        <>
          <div className="h-px bg-[#E5E8E3]" aria-hidden="true" />
          {ctx.mobileFooter}
        </>
      )}
    </div>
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
  const isHome = path === "/dasbor";

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <DasborMenuContext.Provider
      value={{
        open,
        toggle: () => setOpen((v) => !v),
        close: () => setOpen(false),
        mobileFooter,
      }}
    >
      <div className="flex min-h-dvh flex-col bg-white font-rubik text-[#161917] lg:flex-row">
        {sidebar}

        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Pada sub-halaman (/dasbor/*), tampilkan bar ringkas agar navigasi mobile tetap tersedia. */}
          {!isHome && (
            <div className="flex flex-col gap-3 border-b border-[#E5E8E3] bg-white px-4 py-3 lg:hidden print:hidden">
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/"
                  className="inline-flex min-w-0 items-center gap-2.5 text-[#161917]"
                >
                  {brand}
                </Link>
                <MobileMenuButton />
              </div>
              <MobileNavDrawer />
            </div>
          )}
          {children}
        </div>
      </div>
    </DasborMenuContext.Provider>
  );
}
