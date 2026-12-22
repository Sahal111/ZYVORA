import type { Metadata } from "next";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Masuk | AgriTrade Agent" };

const KOLOM =
  "mt-2 block min-h-12 w-full rounded-xl border-2 border-garis bg-kertas px-4 text-base outline-none transition-colors focus:border-daun";

export default function Masuk() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-daun p-12 text-timbang lg:flex">
        <Logo terang />
        <div>
          <span className="stempel stempel-tempel bg-transparent text-3xl text-cabai" style={{ animationDelay: "500ms", color: "#ff5a4d" }}>
            Disetujui petani
          </span>
          <p className="mt-10 max-w-md font-display text-4xl font-bold leading-tight">
            Tidak ada penawaran yang terkirim tanpa stempel Anda.
          </p>
        </div>
        <p className="m-0 max-w-sm text-sm text-timbang/70">
          Data harga, petani, dan pembeli di sini adalah contoh. Tidak ada pesan nyata yang dikirim ke pembeli.
        </p>
      </aside>

      <main className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <h1 className="text-4xl font-bold">Masuk</h1>
          <p className="mt-3 text-tanah">Masuk untuk bertanya ke agen dan memutuskan penawaran.</p>

          <form action="/dasbor" className="mt-9">
            <label className="block text-sm font-semibold" htmlFor="surel">
              Surel
              <input id="surel" name="surel" type="email" autoComplete="email" placeholder="nama@contoh.id" className={KOLOM} />
            </label>
            <label className="mt-5 block text-sm font-semibold" htmlFor="sandi">
              Kata sandi
              <input id="sandi" name="sandi" type="password" autoComplete="current-password" className={KOLOM} />
            </label>
            <button
              type="submit"
              className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-cabai px-6 text-base font-semibold text-white transition-colors hover:bg-cabai-tua"
            >
              Masuk
            </button>
          </form>

          <p className="mt-6 rounded-xl bg-rawit-muda px-4 py-3 text-sm leading-relaxed">
            <strong>Mode tampilan.</strong> Tombol Masuk belum memeriksa akun: ia langsung membuka dasbor petani demo,
            Pak Dedi. Akun demo sungguhan menyusul di tahap berikutnya.
          </p>
        </div>
      </main>
    </div>
  );
}
