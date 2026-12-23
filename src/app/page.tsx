import Image from "next/image";
import Link from "next/link";
import { NavLanding } from "@/components/NavLanding";

const FITUR = [
  ["⌘", "Autonomous Planning"],
  ["ϟ", "Dynamic Tool Calling"],
  ["◎", "Smart Buyer Matching"],
  ["↗", "Estimasi Biaya & Margin"],
  ["✓", "Kendali Penuh Petani"],
];

const PILAR = [
  {
    judul: "Transparansi Harga",
    isi: "Harga produsen, grosir, dan eceran dipisah agar margin lebih akurat.",
    ikon: "M22 12h-4l-3 9L9 3l-3 9H2",
  },
  {
    judul: "Pencocokan Pembeli",
    isi: "Menyaring pembeli sesuai komoditas, tonase, dan jarak rute.",
    ikon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M16 11l2 2 4-4",
  },
  {
    judul: "Kendali Penuh Petani",
    isi: "Setiap rencana dan penawaran wajib disetujui petani terlebih dahulu.",
    ikon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
    utama: true,
  },
  {
    judul: "Jaringan Calon Pembeli",
    isi: "Calon pembeli dari sumber publik & platform diverifikasi sebelum pencocokan.",
    ikon: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  },
];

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
      <NavLanding />

      <main>
        <section
          id="beranda"
          className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-[#252C24] font-rubik text-white"
        >
          <Image
            src="/landing/hero.jpg"
            alt="Lahan pertanian dataran tinggi"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,22,10,.8),rgba(12,22,10,.5)_54%,rgba(12,22,10,.22)),linear-gradient(180deg,rgba(12,22,10,.26),rgba(12,22,10,.42))]"
          />

          <div className="relative z-10 mx-auto my-auto flex w-[calc(100%-32px)] max-w-[1244px] flex-col items-start gap-6 pb-8 pt-[108px] md:w-[calc(100%-48px)] md:gap-7 md:pb-10 md:pt-[120px] lg:flex-row lg:items-center lg:justify-between min-[1200px]:gap-10">
            <div className="max-w-[600px]">
              <h1 className="m-0 font-rubik text-[clamp(32px,9vw,40px)] leading-[1.15] md:text-[46px] md:leading-[54px] lg:text-[52px] lg:leading-[60px] min-[1200px]:text-[64px] min-[1200px]:leading-[74px]">
                Panen Lebih Terencana,
                <br />
                Penjualan Lebih Cerdas.
              </h1>
              <p className="mb-0 mt-6 max-w-xl text-[17px] leading-[29px] text-white/90">
                AgriTrade Agent adalah AI Agent yang membantu petani
                merencanakan penjualan hasil panen melalui analisis referensi
                harga pasar, pencarian calon pembeli, serta perbandingan
                estimasi biaya dan peluang penjualan. Setiap rekomendasi dapat
                ditinjau dan disetujui petani sebelum ditindaklanjuti.
              </p>
              <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
                <Link
                  href="/masuk"
                  className="rounded-full bg-[#3F7F20] px-7 py-4 hover:bg-[#4A9128]"
                >
                  Mulai Sekarang →
                </Link>
                <a
                  href="#cara-kerja"
                  className="rounded-full border border-white/30 bg-white/15 px-7 py-4 hover:bg-white/25"
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
            </div>

            <article
              aria-label="Pratinjau AI Agent"
              className="flex w-full max-w-[520px] shrink-0 flex-col gap-4 rounded-[20px] border border-white/20 bg-white/10 p-[18px] backdrop-blur-md md:p-6 lg:w-[320px] lg:p-5 min-[1200px]:w-[380px] min-[1200px]:p-6"
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 uppercase tracking-wider">
                  <span className="size-3 rounded-full bg-[#57A530]" />
                  Agent Plan Preview
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1">DEMO</span>
              </div>
              <div className="rounded-2xl border border-white/15 bg-black/35 p-4">
                <p className="m-0 text-xs text-white/80">Instruksi Petani:</p>
                <p className="m-0 mt-2 text-sm font-medium leading-snug">
                  “Rencanakan penjualan 1,8 ton Cabai Rawit Merah di Garut
                  dengan margin bersih terbaik.”
                </p>
              </div>
              <ul className="m-0 list-none divide-y divide-white/10 p-0 text-xs">
                <li className="flex justify-between gap-2 py-1.5">
                  1. Cek Harga Bapanas &amp; PIHPS
                  <span className="rounded-full bg-white/15 px-2 font-semibold">
                    Selesai
                  </span>
                </li>
                <li className="flex justify-between gap-2 py-1.5">
                  2. Cocokkan Kapasitas Pembeli
                  <span className="rounded-full bg-white/15 px-2 font-semibold">
                    3 Mitra
                  </span>
                </li>
                <li className="flex justify-between gap-2 py-1.5">
                  3. Menunggu Persetujuan Petani
                  <span className="text-white/85">Human-in-the-loop</span>
                </li>
              </ul>
            </article>
          </div>

          <div className="relative z-10 border-t border-white/15 bg-white/10 py-4 backdrop-blur-xl md:flex md:min-h-28 md:items-center md:py-6">
            <ul className="mx-auto my-0 grid w-[calc(100%-32px)] max-w-[1244px] list-none grid-cols-2 gap-3 p-0 md:flex md:w-[calc(100%-48px)] md:flex-wrap md:justify-between md:gap-x-7">
              {FITUR.map(([ikon, nama]) => (
                <li
                  key={nama}
                  className="flex items-center gap-2.5 text-sm font-semibold text-white/80 md:text-base"
                >
                  <span aria-hidden="true">{ikon}</span>
                  {nama}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="tentang"
          className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-white py-24 font-rubik text-[#252C24] md:py-28 lg:min-h-[1024px] lg:py-32"
        >
          <Image
            src="/landing/tentang.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-bottom opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/80 to-white/15"
          />

          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
            <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-3 text-center">
              <h2 className="m-0 font-rubik text-3xl leading-tight md:text-4xl lg:text-[42px]">
                Keputusan Jual Panen yang Lebih Cerdas.
              </h2>
              <div
                aria-hidden="true"
                className="flex w-full max-w-xs items-center gap-3 text-[#3F7F20]"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#3F7F20]/45" />
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M17 4C11.5 4 6.5 8 5.5 13.5c-.3 1.5.2 3 1.2 4 1 1 2.5 1.5 4 1.2C16.2 17.7 20 12.7 20 7c0-1.7-1.3-3-3-3zM7 17l7-7" />
                </svg>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3F7F20]/45" />
              </div>
              <p className="m-0 max-w-lg text-balance text-base leading-relaxed text-[#3F4142] md:text-lg">
                Asisten AI dari{" "}
                <strong className="font-semibold text-[#252C24]">ZYVORA</strong>{" "}
                untuk memetakan peluang jual transparan dengan kendali penuh di
                tangan petani.
              </p>
            </div>

            <div className="relative mx-auto max-w-6xl">
              <svg
                aria-hidden="true"
                viewBox="0 0 1000 110"
                preserveAspectRatio="none"
                fill="none"
                className="absolute inset-x-0 top-6 hidden h-28 w-full lg:block"
              >
                <path
                  className="alur"
                  d="M125 40C205 40 295 72 375 72S545 40 625 40S795 72 875 72"
                  stroke="#3F7F20"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {PILAR.map((p, i) => (
                  <article
                    key={p.judul}
                    className={`flex flex-col items-center gap-3 text-center ${i % 2 ? "lg:pt-8" : ""}`}
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex size-20 items-center justify-center rounded-[20px] border shadow-md transition-transform hover:-translate-y-1 ${p.utama ? "border-[#3F7F20] bg-[#3F7F20] text-white" : "border-[#EFEFEF] bg-white text-[#3F7F20]"}`}
                      >
                        <svg
                          aria-hidden="true"
                          width="38"
                          height="38"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d={p.ikon} />
                        </svg>
                      </div>
                      <span className="relative -mt-4 flex size-11 items-center justify-center rounded-full bg-[#252C24] text-xs font-bold text-white ring-4 ring-white">
                        0{i + 1}
                      </span>
                    </div>
                    <div className="flex min-h-36 w-full flex-col items-center gap-1 rounded-[20px] border border-[#EFEFEF]/80 bg-white/90 p-5 shadow-md backdrop-blur-md">
                      <h3 className="m-0 font-rubik text-base leading-[23px]">
                        {p.judul}
                      </h3>
                      <p className="m-0 text-[13px] leading-[21px] text-[#3F4142]">
                        {p.isi}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="bg-kertas py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <h2 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
              Dari pertanyaan sampai penawaran, dalam empat langkah.
            </h2>
            <ol className="mt-14 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {LANGKAH.map((l, i) => (
                <li
                  key={l.judul}
                  className="flex flex-col border-t-4 border-daun pt-5"
                >
                  <span className="angka text-5xl font-extrabold text-cabai">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-xl">{l.judul}</h3>
                  <p className="mb-4 mt-2 text-[0.95rem] leading-relaxed text-tanah">
                    {l.isi}
                  </p>
                  <p className="mb-0 mt-auto rounded-lg bg-timbang px-3 py-2 text-sm font-medium">
                    {l.contoh}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="jaminan"
          className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]"
        >
          <div>
            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">
              Anda yang memegang stempelnya.
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-tanah">
              Agen boleh menghitung dan menyusun. Mengirim penawaran atas nama
              Anda adalah keputusan Anda, dan sistem dibuat supaya tidak bisa
              terlewat.
            </p>
          </div>
          <dl className="m-0 divide-y divide-garis border-y border-garis">
            {JAMINAN.map((j) => (
              <div key={j.judul} className="py-6">
                <dt className="font-display text-xl font-semibold">
                  {j.judul}
                </dt>
                <dd className="m-0 mt-2 max-w-xl leading-relaxed text-tanah">
                  {j.isi}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="data" className="bg-daun py-20 text-timbang">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <h2 className="text-4xl font-bold leading-tight">
                Data yang dipakai, apa adanya.
              </h2>
            </div>
            <ul className="m-0 grid list-none gap-6 p-0 text-[0.95rem] leading-relaxed text-timbang/85 lg:col-span-2 sm:grid-cols-2">
              <li>
                <strong className="block font-display text-lg text-timbang">
                  Harga pangan
                </strong>
                WFP lewat HDX, bersumber dari BPS dan PIHPS Bank Indonesia.
                Harga eceran bulanan, terbaru 15 November 2026.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">
                  Cuaca
                </strong>
                Prakiraan Cuaca Terbuka BMKG untuk lokasi petani. Bila BMKG
                tidak terjangkau, data tersimpan dipakai dan diberi label.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">
                  Petani dan pembeli
                </strong>
                Data sintetis. Tidak ada data pribadi nyata di aplikasi ini.
              </li>
              <li>
                <strong className="block font-display text-lg text-timbang">
                  Perkiraan, bukan janji
                </strong>
                Estimasi pendapatan bertanda indikatif dan memakai asumsi susut
                dan ongkos contoh.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 text-sm text-tanah sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="m-0">
          Dibuat oleh tim ZYVORA untuk Tech League 2026, GDGoC IPB.
        </p>
        <p className="m-0">
          Prakiraan cuaca: BMKG. Harga: WFP, BPS, PIHPS Bank Indonesia.
        </p>
      </footer>
    </>
  );
}
