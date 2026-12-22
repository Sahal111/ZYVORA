import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PapanHarga } from "@/components/PapanHarga";
import { Tombol } from "@/components/Tombol";

const LANGKAH = [
  {
    judul: "Anda bertanya",
    isi: "Tulis seperti bicara: berapa kg, cabai apa. Agen tidak meminta formulir.",
    contoh: "“Saya punya 2.000 kg cabai merah keriting.”",
  },
  {
    judul: "Agen menghitung",
    isi: "Membandingkan harga empat kota, ongkos angkut, pembeli yang muat volume Anda, dan prakiraan hujan dari BMKG.",
    contoh: "Bandung unggul: Rp70.697/kg bersih.",
  },
  {
    judul: "Anda memutuskan",
    isi: "Sebelum penawaran keluar, Anda melihat isinya dan bisa menyetujui, mengubah harga, atau menolak.",
    contoh: "Setujui, ubah harga, atau tolak.",
  },
  {
    judul: "Penawaran terkirim",
    isi: "Pada tahap ini pengiriman disimulasikan: tersimpan di kotak keluar, tidak dikirim ke WhatsApp sungguhan.",
    contoh: "Tercatat di riwayat dengan jam dan isinya.",
  },
];

const JAMINAN = [
  {
    judul: "Angka uang datang dari server",
    isi: "Model bahasa hanya menyampaikan. Harga, ongkos, dan peringkat dihitung kode yang bisa diuji, lalu ditampilkan apa adanya.",
  },
  {
    judul: "Pengiriman tidak bisa dilewati",
    isi: "Gerbang persetujuan ada di server, bukan di instruksi model. Bila harga diubah, persetujuan lama otomatis batal.",
  },
  {
    judul: "Setiap langkah tercatat",
    isi: "Tool apa yang dipanggil, hasilnya, dan berapa lama: semua bisa dilihat kembali di riwayat run.",
  },
];

export default function Beranda() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Logo />
        <nav aria-label="Utama" className="flex items-center gap-5 text-sm font-medium sm:gap-8">
          <a href="#cara-kerja" className="hidden hover:underline sm:inline">Cara kerja</a>
          <a href="#jaminan" className="hidden hover:underline sm:inline">Jaminan</a>
          <a href="#data" className="hidden hover:underline sm:inline">Sumber data</a>
          <Link href="/masuk" className="rounded-lg border-2 border-daun px-4 py-2 transition-colors hover:bg-daun hover:text-timbang">
            Masuk
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:pt-16">
          <div>
            <h1 className="text-[clamp(2.5rem,6.2vw,4.75rem)] font-extrabold leading-[0.98]">
              Jual cabai ke kota yang membayar paling tinggi.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-tanah">
              Tanyakan dengan bahasa sehari-hari. Agen membandingkan harga kota, ongkos, dan cuaca, lalu menyiapkan
              penawaran. Tidak ada yang terkirim sebelum Anda menyetujuinya.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Tombol href="/masuk">Coba sebagai petani demo</Tombol>
              <Tombol href="#cara-kerja" gaya="garis">Lihat cara kerja</Tombol>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-kertas p-6 pb-14 shadow-[0_1px_0_var(--color-garis),0_24px_48px_-24px_rgba(18,48,31,0.35)] sm:p-8 sm:pb-14">
              <PapanHarga />
            </div>
            <div className="relative -mt-6 ml-auto mr-2 w-[92%] rounded-2xl bg-daun p-5 text-timbang shadow-[0_24px_40px_-20px_rgba(18,48,31,0.6)] sm:mr-6">
              <p className="text-sm text-timbang/70">Penawaran menunggu persetujuan Anda</p>
              <p className="mt-1 font-display text-xl font-bold leading-snug">
                2.000 kg ke Pasar Induk Segar Priangan, <span className="angka">Rp70.500</span>/kg
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <span className="rounded-lg bg-timbang px-3.5 py-2 text-daun">Setujui</span>
                <span className="rounded-lg border border-timbang/40 px-3.5 py-2">Ubah harga</span>
                <span className="rounded-lg border border-timbang/40 px-3.5 py-2">Tolak</span>
              </div>
              <div className="absolute -top-7 right-4 sm:-top-9 sm:right-6">
                <span className="stempel stempel-tempel bg-kertas/90 text-base sm:text-lg">Disetujui</span>
              </div>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="bg-kertas py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <h2 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Dari pertanyaan sampai penawaran, dalam empat langkah.</h2>
            <ol className="mt-14 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {LANGKAH.map((l, i) => (
                <li key={l.judul} className="flex flex-col border-t-4 border-daun pt-5">
                  <span className="angka text-5xl font-extrabold text-cabai">{i + 1}</span>
                  <h3 className="mt-3 text-xl">{l.judul}</h3>
                  <p className="mb-4 mt-2 text-[0.95rem] leading-relaxed text-tanah">{l.isi}</p>
                  <p className="mb-0 mt-auto rounded-lg bg-timbang px-3 py-2 text-sm font-medium">{l.contoh}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="jaminan" className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Anda yang memegang stempelnya.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-tanah">
              Agen boleh menghitung dan menyusun. Mengirim penawaran atas nama Anda adalah keputusan Anda, dan sistem
              dibuat supaya tidak bisa terlewat.
            </p>
          </div>
          <dl className="m-0 divide-y divide-garis border-y border-garis">
            {JAMINAN.map((j) => (
              <div key={j.judul} className="py-6">
                <dt className="font-display text-xl font-semibold">{j.judul}</dt>
                <dd className="m-0 mt-2 max-w-xl leading-relaxed text-tanah">{j.isi}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="data" className="bg-daun py-20 text-timbang">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <h2 className="text-4xl font-bold leading-tight">Data yang dipakai, apa adanya.</h2>
            </div>
            <ul className="m-0 grid list-none gap-6 p-0 text-[0.95rem] leading-relaxed text-timbang/85 lg:col-span-2 sm:grid-cols-2">
              <li>
                <strong className="block font-display text-lg text-timbang">Harga pangan</strong>
                WFP lewat HDX, bersumber dari BPS dan PIHPS Bank Indonesia. Harga eceran bulanan, terbaru 15 November 2026.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">Cuaca</strong>
                Prakiraan Cuaca Terbuka BMKG untuk lokasi petani. Bila BMKG tidak terjangkau, data tersimpan dipakai dan diberi label.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">Petani dan pembeli</strong>
                Data sintetis. Tidak ada data pribadi nyata di aplikasi ini.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">Perkiraan, bukan janji</strong>
                Estimasi pendapatan bertanda indikatif dan memakai asumsi susut dan ongkos contoh.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 text-sm text-tanah sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="m-0">Dibuat oleh tim ZYVORA untuk Tech League 2026, GDGoC IPB.</p>
        <p className="m-0">Prakiraan cuaca: BMKG. Harga: WFP, BPS, PIHPS Bank Indonesia.</p>
      </footer>
    </>
  );
}
