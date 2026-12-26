import Image from "next/image";
import Link from "next/link";
import { keluar } from "../masuk/actions";
import { requireFarmer } from "../session";
import { MenuDasbor } from "@/components/MenuDasbor";
import { currentFarmer, requireUser } from "../session";

export const metadata = { title: "Dasbor | AgriTrade Agent" };

const MENU = [
  ["Dashboard", "M3 11l9-8 9 8v10h-6v-6H9v6H3z"],
  ["Data Panen", "M5 19C5 9 11 4 20 4c0 10-6 15-15 15zM5 19l7-7"],
  [
    "Jaringan Pembeli",
    "M3 21v-2a5 5 0 0 1 10 0v2M4 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 4a4 4 0 0 1 0 7M21 21v-2a5 5 0 0 0-3-4.500",
  ],
  ["Analisis Pasar", "M4 4v16h16M7 15l4-5 3 3 5-6"],
  [
    "AI Agent",
    "M12 4v4M12 16v4M4 12h4M16 12h4M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  ],
  ["Penawaran", "M3 3h8l10 10-8 8L3 11zM7.500 7.500h.01"],
  [
    "Jadwal & Pengiriman",
    "M2 6h11v10H2zM13 10h4l4 3v3h-8M5 18a1.500 1.500 0 1 0 3 0M15 18a1.500 1.500 0 1 0 3 0",
  ],
  ["Laporan", "M6 3h8l4 4v14H6zM14 3v4h4"],
  [
    "Pengaturan",
    "M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  ],
  [
    "Profil Petani",
    "M4 21v-1a8 8 0 0 1 16 0v1M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  ],
];

export default async function DasborLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    await requireUser();
    const petani = await currentFarmer();
    const nama = petani?.name.replace(/\s*\(.*\)$/, "") ?? "Pengguna baru";
    const daerah = (petani?.admin2 ?? "Profil belum diisi")
      .toLowerCase()
      .replace(/(^|\s)\S/g, (c) => c.toUpperCase());

  const menu = <MenuDasbor />;

  const profil = (
    <div className="mx-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#252C24]/75 p-3 text-white">
      <div className="flex items-center gap-3 border-b border-white/10 pb-3">
        <Image
          src="/landing/avatar.jpg"
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-full ring-2 ring-[#57A530]/70"
        />
        <div className="min-w-0">
          <p className="m-0 truncate text-sm font-semibold">{nama}</p>
          <p className="m-0 truncate text-xs text-white/70">
            {daerah}
          </p>
        </div>
      </div>
      <form action={keluar}>
        <button
          type="submit"
          className="flex w-full items-center justify-between rounded-full bg-white/10 transition-colors hover:bg-[#57A530] py-1.5 pl-3 pr-1.5 text-xs font-semibold uppercase tracking-wider"
        >
          Keluar
          <span
            aria-hidden="true"
            className="flex size-6 items-center justify-center rounded-full bg-white/15"
          >
            →
          </span>
        </button>
      </form>
    </div>
  );

  const merek = (
    <span className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-full bg-[#57A530] text-white ring-4 ring-[#57A530]/20"
      >
        ⚘
      </span>
      <span className="flex flex-col leading-tight">
        <b className="text-sm">AgriTrade Agent</b>
        <span className="text-xs opacity-70">by ZYVORA</span>
      </span>
    </span>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-white font-rubik text-[#121315] lg:flex-row">
      <aside className="hidden w-[244px] shrink-0 flex-col justify-between overflow-y-auto rounded-[20px] bg-[#121315] py-5 lg:sticky lg:top-4 print:!hidden lg:my-4 lg:ml-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:min-h-[900px]">
        <div className="flex flex-col gap-4">
          <Link
            href="/"
            className="mx-4 rounded-2xl border border-white/10 bg-[#252C24]/75 p-3 text-white"
          >
            {merek}
          </Link>
          {menu}
        </div>
        {profil}
      </aside>

      <details className="group bg-[#121315] text-white lg:hidden print:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between p-3 [&::-webkit-details-marker]:hidden">
          {merek}
          <span
            aria-label="Menu"
            className="text-2xl before:content-['☰'] group-open:before:content-['×']"
          />
        </summary>
        <div className="flex flex-col gap-4 pb-4">
          {menu}
          {profil}
        </div>
      </details>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
