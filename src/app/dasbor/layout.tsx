import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { keluar } from "../masuk/actions";
import { requireFarmer } from "../session";

export const metadata = { title: "Dasbor | AgriTrade Agent" };

const MENU = [
  { href: "/dasbor", nama: "Beranda", aktif: true },
  { href: "/dasbor", nama: "Tanya agen" },
  { href: "/dasbor", nama: "Persetujuan", lencana: "1" },
  { href: "/dasbor", nama: "Riwayat run" },
];

export default async function DasborLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const petani = await requireFarmer();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="flex flex-col gap-6 bg-daun px-5 py-5 text-timbang lg:sticky lg:top-0 lg:h-dvh lg:py-8">
        <Logo terang />
        <nav
          aria-label="Dasbor"
          className="-mx-1 flex gap-1 overflow-x-auto lg:flex-col"
        >
          {MENU.map((m) => (
            <Link
              key={m.nama}
              href={m.href}
              aria-current={m.aktif ? "page" : undefined}
              className={`flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-lg px-3 text-[0.95rem] font-medium transition-colors ${
                m.aktif ? "bg-timbang text-daun" : "hover:bg-daun-2"
              }`}
            >
              {m.nama}
              {m.lencana && (
                <span className="rounded-full bg-cabai px-2 text-xs font-bold text-white">
                  {m.lencana}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden rounded-xl bg-daun-2 p-4 text-sm lg:block">
          <p className="m-0 font-semibold">{petani.name}</p>
          <p className="m-0 mt-0.5 text-timbang/70">
            {petani.admin2
              .toLowerCase()
              .replace(/(^|\s)\S/g, (c) => c.toUpperCase())}
          </p>
          <form action={keluar}>
            <button
              type="submit"
              className="mt-3 text-timbang/80 underline underline-offset-4 hover:text-timbang"
            >
              Keluar
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
