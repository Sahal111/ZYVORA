import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { currentFarmer } from "../session";
import { FormMasuk } from "./FormMasuk";

export const metadata: Metadata = { title: "Masuk | AgriTrade Agent" };

export default async function Masuk() {
  if (await currentFarmer()) redirect("/dasbor");
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-daun p-12 text-timbang lg:flex">
        <Logo terang />
        <div>
          <span
            className="stempel stempel-tempel bg-transparent text-3xl text-cabai"
            style={{ animationDelay: "500ms", color: "#ff5a4d" }}
          >
            Disetujui petani
          </span>
          <p className="mt-10 max-w-md font-display text-4xl font-bold leading-tight">
            Tidak ada penawaran yang terkirim tanpa stempel Anda.
          </p>
        </div>
        <p className="m-0 max-w-sm text-sm text-timbang/70">
          Data harga, petani, dan pembeli di sini adalah contoh. Tidak ada pesan
          nyata yang dikirim ke pembeli.
        </p>
      </aside>

      <main className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-4xl font-bold">Masuk</h1>
          <p className="mt-3 text-tanah">
            Masuk untuk bertanya ke agen dan memutuskan penawaran.
          </p>

          <FormMasuk />

          <p className="mt-6 text-sm leading-relaxed text-tanah">
            Akun demo dan kata sandinya tercantum di README proyek. Aplikasi ini
            hanya berisi data contoh.
          </p>
        </div>
      </main>
    </div>
  );
}
