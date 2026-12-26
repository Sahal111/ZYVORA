import Image from "next/image";
import Link from "next/link";
import { keluar } from "../masuk/actions";
import { MenuDasbor } from "@/components/MenuDasbor";
import { currentFarmer, requireUser } from "../session";

export const metadata = { title: "Dasbor | AgriTrade Agent" };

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
