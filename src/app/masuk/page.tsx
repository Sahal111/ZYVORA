import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FormLupa } from "./FormLupa";
import { masukGoogle } from "./actions";

const inter = Inter({ subsets: ["latin"] });

function Ikon({ ukuran }: { ukuran: number }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="13" fill="#2E4A36" />
      <path
        d="M7.5 16.5C10.5 14 14 13.5 20.5 15.5"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8.5 19.8C11.5 17.8 14.8 17.5 19.5 19"
        stroke="#B8C3C8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 8.5c-2.5 2-3.5 3.7-3.5 5.3 2-.6 3.7-2 4.5-4 .8 1.8 2 3 3.5 3.6-.3-2.2-2-4-4.500-4.900z"
        fill="#fff"
      />
    </svg>
  );
}
import { currentFarmer } from "../session";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk | AgriTrade Agent" };

export default async function Masuk({
  searchParams,
}: {
  searchParams: Promise<{
    daftar?: string;
    lupa?: string;
    diubah?: string;
    gagal?: string;
  }>;
}) {
  if (await currentFarmer()) redirect("/dasbor");
  const q = await searchParams;
  const baru = q.daftar !== undefined;
  const reset = q.lupa !== undefined;
  return (
    <div
      className={`${inter.className} relative flex min-h-dvh items-center justify-center overflow-hidden p-3 text-white`}
    >
      <div aria-hidden="true" className="fixed inset-0">
        <Image
          src="/landing/masuk.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover brightness-95"
        />
        <div className="absolute inset-0 bg-[#B8C3C8]/15" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/80 via-white/45 to-transparent" />
      </div>

      <header className="fixed inset-x-0 top-0 z-20 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[#2E4A36] hover:opacity-80"
        >
          <Ikon ukuran={24} />
          <span className="text-sm font-semibold tracking-tight">
            AgriTrade Agent
          </span>
        </Link>
      </header>

      <main className="relative z-10 flex w-full justify-center py-16">
        <section className="flex w-full max-w-[400px] flex-col gap-4 rounded-[20px] border border-white/40 bg-[#64706B]/25 px-5 py-6 shadow-[0_8px_28px_rgba(30,36,34,0.12)] backdrop-blur-[4px] sm:px-6 sm:py-7">
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="inline-flex items-center gap-1 text-sm font-medium">
              <Ikon ukuran={22} />
              AgriTrade
            </span>
            <h1 className="m-0 [font-family:inherit] text-3xl font-bold leading-tight tracking-tight">
              {reset ? "Lupa sandi" : baru ? "Daftar" : "Masuk"}
            </h1>
          </div>

          {q.diubah && (
            <p role="status" className="m-0 text-center text-xs">
              Sandi sudah diganti. Silakan masuk.
            </p>
          )}
          {reset ? <FormLupa /> : <FormMasuk key={String(baru)} baru={baru} />}

          {q.gagal && (
            <p role="alert" className="m-0 text-center text-xs">
              Masuk dengan Google gagal. Coba lagi.
            </p>
          )}
          {!reset && (
            <form action={masukGoogle}>
              <button
                type="submit"
                className="w-full rounded-full border border-white/40 bg-white/10 py-3 text-sm font-semibold hover:bg-white/20"
              >
                Lanjutkan dengan Google
              </button>
            </form>
          )}
          
          <p className="m-0 text-center text-xs">
            {baru || reset ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link
              href={baru || reset ? "/masuk" : "/masuk?daftar=1"}
              className="font-semibold underline underline-offset-2"
            >
              {baru || reset ? "Masuk di sini" : "Daftar di sini"}
            </Link>
          </p>
          {/* <p className="m-0 text-center text-[11px] text-white/85">
              Akun demo tercantum di README. Semua data di sini adalah contoh.
            </p> */}
        </section>
      </main>
    </div>
  );
}
