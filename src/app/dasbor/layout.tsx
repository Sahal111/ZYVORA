import Image from "next/image";
import { Inisial } from "@/components/Inisial";
import Link from "next/link";
import { getWeatherForecast } from "@/agent/tools/weather";
import { CuacaHeaderProvider, type CuacaHeader } from "@/components/KapsulWaktuCuaca";
import { DasborShell } from "@/components/DasborShell";
import { MenuDasbor } from "@/components/MenuDasbor";
import { keluar } from "../masuk/actions";
import { currentFarmer, requireUser } from "../session";

export const metadata = { title: "Dasbor | Zyvoplan by ZYVORA" };

const rapikan = (s: string) =>
  s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export default async function DasborLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  const petani = await currentFarmer();
  const nama = petani?.name.replace(/\s*\(.*\)$/, "") ?? "Pengguna baru";
  const daerah = petani?.admin2
    ? rapikan(petani.admin2)
    : "Profil belum diisi";

  let cuacaHeader: CuacaHeader = {
    kota: petani?.admin2 ? rapikan(petani.admin2) : "",
    suhu: "",
    desc: "",
  };
  if (petani) {
    try {
      // Batas 2 detik agar cache BMKG yang lambat/offline tidak menahan render halaman.
      const f = await Promise.race([
        getWeatherForecast({ days: 1 }, petani.id),
        new Promise<null>((r) => setTimeout(() => r(null), 2000)),
      ]);
      const s = f?.days[0]?.slots[0];
      if (s) {
        cuacaHeader = {
          kota: petani.admin2 ? rapikan(petani.admin2) : "",
          suhu: `${Math.round(s.tempC)}°C`,
          desc: s.desc,
        };
      }
    } catch {
      // Tanpa izin lokasi / BMKG tidak tersedia: kapsul tampil jujur tanpa suhu karangan.
    }
  }

  const logoIcon = (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-[3px] ring-[#3D8B40]/20">
      <Image
        src="/logo.png"
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 rounded-full object-contain"
      />
    </span>
  );

  const sidebar = (
    <aside
      id="dashboard-sidebar"
      className="sidebar-scroll hidden w-[244px] shrink-0 flex-col justify-between overflow-y-auto overflow-x-hidden bg-[#161917] py-5 lg:sticky lg:top-4 lg:my-4 lg:ml-4 lg:flex lg:h-[calc(100dvh-2rem)] lg:rounded-[20px] print:!hidden"
    >
      <div className="flex flex-col gap-5">
        <Link
          href="/"
          className="mx-4 inline-flex items-center gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white transition-colors duration-[180ms] hover:bg-white/[0.08]"
        >
          {logoIcon}
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-rubik text-[14px] leading-tight font-bold tracking-wide text-white">
              Zyvoplan
            </span>
            <span className="mt-0.5 truncate text-[11px] leading-tight font-medium tracking-[0.02em] text-white/65">
              by ZYVORA
            </span>
          </span>
        </Link>

        <MenuDasbor />
      </div>

      <div className="mx-4 mt-5 flex flex-col gap-3 rounded-[16px] border border-white/10 bg-white/[0.04] p-3">
        <Link
          href="/profil"
          className="group -m-1 flex min-w-0 items-center gap-3 rounded-xl p-1 transition-colors duration-[180ms] hover:bg-white/[0.06]"
        >
          <div className="relative shrink-0">
            <Inisial nama={nama} className="h-10 w-10 rounded-full ring-1 ring-white/20" />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#5E9E4E] ring-2 ring-[#161917]"
              title="Akun Aktif"
              aria-hidden="true"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col leading-none">
            <span className="truncate text-[14px] leading-5 font-semibold text-white transition-colors group-hover:text-white">
              {nama}
            </span>
            <span className="mt-1.5 inline-flex items-center gap-1 truncate text-[11px] text-white/70">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-[#5E9E4E]"
                aria-hidden="true"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="truncate">{daerah}</span>
            </span>
          </div>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-white/40 transition-all duration-[180ms] group-hover:translate-x-0.5 group-hover:text-white/80"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </Link>
        <div className="h-px bg-white/10" aria-hidden="true" />
        <form action={keluar}>
          <button
            type="submit"
            className="group inline-flex w-full items-center justify-between rounded-full bg-white/10 py-1.5 pl-3 pr-1.5 text-[12px] leading-4 font-semibold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#3D8B40]"
          >
            <span>Keluar</span>
            <span
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15"
              aria-hidden="true"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </span>
          </button>
        </form>
      </div>
    </aside>
  );

  const mobileBrand = (
    <>
      <Image
        src="/logo.png"
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 shrink-0 rounded-full object-contain"
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-rubik text-xs font-bold text-[#161917]">
          Zyvoplan
        </span>
        <span className="mt-0.5 truncate text-[10px] font-medium text-[#525652]">
          by ZYVORA
        </span>
      </span>
    </>
  );

  const mobileFooter = (
    <div className="flex items-center justify-between gap-2">
      <Link href="/profil" className="flex min-w-0 items-center gap-2.5">
        <Inisial
          nama={nama}
          className="h-9 w-9 shrink-0 rounded-full ring-1 ring-white/20"
        />
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-xs font-semibold text-white">
            {nama}
          </span>
          <span className="truncate text-[10px] text-white/65">{daerah}</span>
        </span>
      </Link>
      <form action={keluar}>
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors duration-200 hover:bg-white/20"
        >
          Keluar
        </button>
      </form>
    </div>
  );

  return (
    <CuacaHeaderProvider cuaca={cuacaHeader}>
      <DasborShell
        brand={mobileBrand}
        sidebar={sidebar}
        mobileFooter={mobileFooter}
      >
        {children}
      </DasborShell>
    </CuacaHeaderProvider>
  );
}
