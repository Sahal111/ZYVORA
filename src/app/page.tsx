import Image from "next/image";
import Link from "next/link";
import { NavLanding } from "@/components/NavLanding";
import { ScrollLanding } from "@/components/ScrollLanding";

const FITUR = [
  ["⌘", "Perencanaan Otomatis"],
  ["ϟ", "Pengambilan Data Otomatis"],
  ["◎", "Pencocokan Pembeli"],
  ["↗", "Estimasi Biaya"],
  ["✓", "Kendali Penuh Petani"],
];

const PILAR = [
  {
    judul: "Transparansi Harga",
    isi: "Harga eceran per wilayah jadi dasar hitungan. Angka perkiraan diberi label asumsi.",
    ikon: "M22 12h-4l-3 9L9 3l-3 9H2",
  },
  {
    judul: "Pencocokan Pembeli",
    isi: "Menyusun draf penawaran untuk calon pembeli yang kontaknya sudah dicatat.",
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
    isi: "Calon pembeli dari sumber publik atau catatan Anda, untuk Anda periksa sendiri.",
    ikon: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  },
];

const DAUN =
  "M17 3C11 3 5 7.5 4 14c-.3 1.8.2 3.5 1.3 4.7C6.5 19.8 8.2 20.3 10 20c6.5-1 11-7 11-13 0-2.2-1.8-4-4-4z";

const G = {
  stroke: "#161917",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  fill: "#F6F8F5",
};

const LANGKAH = [
  {
    tag: "Input Petani",
    judul: "Petani Memasukkan Informasi Panen",
    isi: "Komoditas, volume, lokasi, kualitas, dan perkiraan waktu panen.",
    ikon: (
      <>
        <rect x="9" y="8" width="24" height="32" rx="4" {...G} />
        <path
          d="M15 16h12M15 22h12M15 28h8"
          stroke="#27642A"
          strokeWidth="2.2"
        />
        <circle
          cx="34"
          cy="33"
          r="9"
          fill="#3D8B40"
          stroke="#fff"
          strokeWidth="2"
        />
        <path
          d="M31 33c1.5-2.5 4.5-3 6-3-.5 2-2 4.5-4.5 5-1 .2-1.8-.8-1.5-2z"
          fill="#fff"
        />
      </>
    ),
  },
  {
    tag: "Aksi AI Agent",
    judul: "AI Agent Menganalisis Peluang Pasar",
    isi: "Mengumpulkan referensi harga, kondisi pasar, cuaca, dan informasi distribusi yang tersedia.",
    ikon: (
      <>
        <rect x="8" y="10" width="26" height="22" rx="4" {...G} />
        <path
          d="M14 26v-5M20 26v-9M26 26v-7"
          stroke="#3D8B40"
          strokeWidth="2.8"
        />
        <circle
          cx="33"
          cy="31"
          r="7"
          fill="#fff"
          stroke="#27642A"
          strokeWidth="2.2"
        />
        <path d="M38 36l4 4" {...G} />
      </>
    ),
  },
  {
    tag: "Aksi AI Agent",
    judul: "AI Agent Menemukan Calon Pembeli",
    isi: "Mencari prospek dari sumber publik.",
    ikon: (
      <>
        <circle cx="20" cy="18" r="6" {...G} />
        <path d="M10 34c0-5 4.5-8 10-8s10 3 10 8" {...G} fill="none" />
        <circle
          cx="34"
          cy="20"
          r="5"
          fill="#3D8B40"
          fillOpacity=".18"
          stroke="#27642A"
          strokeWidth="1.8"
        />
        <circle
          cx="34"
          cy="31"
          r="7"
          fill="#fff"
          stroke="#3D8B40"
          strokeWidth="2.2"
        />
        <path d="M39 36l3.5 3.5" {...G} />
      </>
    ),
  },
  {
    tag: "Tinjauan",
    judul: "Petani Meninjau Calon Pembeli",
    isi: "Periksa identitas dan kebutuhan calon pembeli, lalu lanjutkan tahapnya, atau tandai Tidak Berminat.",
    ikon: (
      <>
        <rect x="9" y="9" width="24" height="30" rx="4" {...G} />
        <path d="M15 17h12M15 23h9" stroke="#27642A" strokeWidth="2" />
        <circle
          cx="33"
          cy="31"
          r="8"
          fill="#3D8B40"
          stroke="#fff"
          strokeWidth="2"
        />
        <path
          d="M29.5 31l2.3 2.3 4.2-4.4"
          stroke="#fff"
          strokeWidth="2.2"
          fill="none"
        />
      </>
    ),
  },
  {
    tag: "Aksi AI Agent",
    judul: "Perbandingan dan Draf Penawaran",
    isi: "AI Agent membandingkan estimasi hasil bersih dan menyusun draf penawaran dari hasil panen Anda.",
    ikon: (
      <>
        <rect
          x="8"
          y="13"
          width="18"
          height="24"
          rx="3"
          {...G}
          stroke="#9A9E99"
        />
        <rect x="20" y="9" width="20" height="28" rx="4" {...G} fill="#fff" />
        <path d="M25 18h10M25 24h7" stroke="#27642A" strokeWidth="2" />
        <circle
          cx="36"
          cy="33"
          r="6"
          fill="#3D8B40"
          stroke="#fff"
          strokeWidth="1.8"
        />
        <path
          d="M33.5 33l1.8 1.8 3.2-3.4"
          stroke="#fff"
          strokeWidth="1.8"
          fill="none"
        />
      </>
    ),
  },
  {
    tag: "Keputusan di Petani",
    judul: "Petani Meninjau dan Menyetujui Penawaran",
    isi: "Petani tetap memegang kendali untuk menyetujui atau menolak tindakan penjualan.",
    ikon: (
      <>
        <path
          d="M24 8l13 5.5v10c0 8.5-5.6 15.6-13 18.5-7.4-2.9-13-10-13-18.5v-10z"
          fill="#1F2E21"
          stroke="#9BE08A"
          strokeWidth="2"
        />
        <path
          d="M18.5 24.500l4 4 7.500-8"
          stroke="#9BE08A"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
      </>
    ),
  },
];

function Judul({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div
      data-reveal="up"
      className="mx-auto mb-7 flex max-w-2xl flex-col items-center gap-2.5 text-center sm:mb-10 sm:gap-3"
    >
      <h2 className="m-0 whitespace-pre-line text-balance font-rubik text-[24px] leading-tight sm:text-3xl md:text-4xl lg:text-[42px]">
        {judul}
      </h2>
      <div
        aria-hidden="true"
        className="flex w-full max-w-[240px] items-center gap-3 text-[#27642A] sm:max-w-xs"
      >
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#3D8B40]/45" />
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d={DAUN} />
        </svg>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3D8B40]/45" />
      </div>
      <p className="m-0 max-w-lg text-balance text-sm leading-relaxed text-[#525652] sm:text-base md:text-lg">
        {isi}
      </p>
    </div>
  );
}

function Hiasan() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="pendar absolute -left-24 -top-24 size-96 rounded-full bg-[#3D8B40]/10 blur-3xl" />
      <div className="pendar absolute -bottom-28 -right-20 size-[420px] rounded-full bg-[#27642A]/10 blur-3xl" />
      {["ayun-kanan -right-8 -top-6", "ayun -bottom-8 -left-10 -scale-100"].map(
        (c) => (
          <svg
            key={c}
            viewBox="0 0 240 240"
            fill="currentColor"
            className={`absolute size-64 text-[#3D8B40] opacity-15 md:size-80 ${c}`}
          >
            <path
              d="M235 10C180 40 145 85 110 140"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <path d="M195 36c-30-16-60-8-70 16 27 8 53 0 70-16zM168 68c28-4 46 14 40 38-24-4-40-18-40-38zM142 96c-30-12-54 0-60 24 26 6 48-4 60-24zM122 124c24 0 40 16 34 38-22-6-34-20-34-38z" />
          </svg>
        ),
      )}
      {[
        "left-[18%] top-28",
        "bottom-24 left-[44%] hidden md:block",
        "right-[22%] top-36 hidden lg:block",
      ].map((c) => (
        <svg
          key={c}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={`layang absolute size-7 text-[#4CA64F]/25 ${c}`}
        >
          <path d={DAUN} />
        </svg>
      ))}
    </div>
  );
}

const KARTU = [
  [
    "Perencanaan",
    "Asisten AI Agent",
    "Menyusun rencana kerja, memilih alat bantu, dan mengevaluasi hasil analisis.",
    "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  ],
  [
    "Harga Pasar",
    "Referensi Harga Pasar",
    "Menampilkan referensi harga berdasarkan komoditas, wilayah, sumber, dan periode.",
    "M3 17l6-6 4 4 8-8M15 7h6v6",
  ],
  [
    "Pencarian",
    "Cari Calon Pembeli",
    "Menemukan calon pembeli dari sumber publik dan jaringan pembeli.",
    "M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4",
  ],
  [
    "Tinjauan",
    "Tinjau Calon Pembeli",
    "Mencatat hasil tinjauan petani terhadap setiap calon pembeli.",
    "M5 3h14v18H5zM9 12l2 2 4-4",
  ],
  [
    "Penawaran",
    "Draf Penawaran",
    "Menyusun draf penawaran dari hasil panen untuk calon pembeli yang dipilih.",
    "M5 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 21c0-4 3-6 6-6s5 1 5 3M15 12l2 2 4-4",
  ],
  [
    "Estimasi Biaya",
    "Perkiraan Biaya & Hasil",
    "Membandingkan estimasi nilai penjualan dan biaya berdasarkan data yang tersedia.",
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 6v12M15 9h-4.5a1.5 1.5 0 0 0 0 3h3a1.5 1.5 0 0 1 0 3H9",
  ],
  [
    "Cuaca Lahan",
    "Prakiraan Cuaca",
    "Menyediakan informasi prakiraan cuaca untuk membantu perencanaan panen dan distribusi.",
    "M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z",
  ],
  [
    "Keputusan di Petani",
    "Persetujuan Petani",
    "Memberikan kendali kepada petani untuk menyetujui tindakan penting.",
    "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
  ],
];

const TANYA = [
  [
    "Platform",
    "Apa itu Zyvoplan?",
    "Zyvoplan merupakan platform berbasis AI Agent yang dikembangkan oleh ZYVORA untuk membantu petani merencanakan penjualan hasil panen. Platform ini mengintegrasikan analisis referensi harga pasar, pencarian calon pembeli, evaluasi alternatif penjualan, dan estimasi biaya distribusi. Petani tetap memiliki kendali atas keputusan dan persetujuan tindakan penjualan.",
  ],
  [
    "AI Agent",
    "Apa perbedaan AI Agent dengan chatbot?",
    "Chatbot umumnya berinteraksi melalui percakapan untuk menjawab pertanyaan pengguna. AI Agent dapat menjalankan tahapan kerja berdasarkan tujuan yang diberikan, menggunakan tools yang tersedia, dan mengevaluasi hasilnya. Dalam Zyvoplan, pendekatan ini digunakan untuk membantu analisis pasar dan perencanaan penjualan hasil panen.",
  ],
  [
    "Kendali Petani",
    "Apakah keputusan penjualan tetap berada di tangan petani?",
    "Ya. Zyvoplan berperan sebagai asisten analisis dan perencanaan. Petani dapat meninjau rekomendasi, meminta penyesuaian, serta menyetujui atau menolak penawaran sebelum tindakan pengiriman dilakukan.",
  ],
  [
    "Data Harga",
    "Mengapa Harga Eceran dan Harga Grosir ditampilkan terpisah?",
    "Harga eceran dan grosir memiliki konteks yang berbeda. Data yang tersedia saat ini adalah harga eceran acuan, sehingga estimasi harga grosir diberi label ASUMSI. Pemisahan ini membantu pengguna agar tidak menganggap harga eceran sebagai harga jual yang diterima petani.",
  ],
  [
    "Transparansi",
    "Apakah data harga dan aktivitas AI Agent merupakan data langsung?",
    "Konten demonstrasi pada landing page menggunakan data dan skenario simulasi untuk memperlihatkan gambaran penggunaan Zyvoplan. Informasi tersebut bukan bukti transaksi, permintaan pembelian, atau penawaran aktual. Status data ditampilkan melalui keterangan DEMO pada bagian terkait.",
  ],
  [
    "Simulasi",
    "Bagaimana cara mencoba AI Agent?",
    "Bagian demonstrasi di halaman ini hanya contoh tampilan dengan data simulasi. Untuk mencoba AI Agent, daftar atau masuk ke akun, lalu buka menu AI Agent.",
  ],
  [
    "Jaringan Pembeli",
    "Dari mana calon pembeli diperoleh?",
    "Zyvoplan dirancang untuk menemukan calon pembeli melalui informasi bisnis yang tersedia secara publik. Aplikasi belum memverifikasi informasi tersebut, sehingga petani perlu memeriksanya sendiri.",
  ],
  [
    "Jaringan Pembeli",
    "Apakah semua calon pembeli dapat langsung menerima penawaran?",
    "Tidak. Calon pembeli yang ditandai Tidak Berminat tidak dapat ditawari. AI Agent juga mensyaratkan kontak untuk menyusun draf, sedangkan formulir penawaran manual tidak. Aplikasi belum memverifikasi identitas atau kebutuhan pembeli, jadi periksa sendiri sebelum bertransaksi.",
  ],
  [
    "Jaringan Pembeli",
    "Apakah AI Agent dapat mengirim penawaran tanpa persetujuan petani?",
    "Tidak. Penawaran harus ditinjau dan memperoleh persetujuan petani sebelum dikirim. Petani mengirimnya sendiri lewat WhatsApp atau email. Pengiriman juga harus memenuhi ketentuan komunikasi dan persyaratan operasional yang berlaku.",
  ],
];

function Panel({
  label,
  judul,
  isi,
  warna,
  bulat,
  ikon,
  className = "",
  children,
}: {
  label: string;
  judul: string;
  isi: string;
  warna: string;
  bulat: string;
  ikon: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article className={`group relative pl-2.5 pt-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 z-20 flex size-9 items-center justify-center rounded-full text-white ring-4 ring-white ${bulat}`}
      >
        {ikon}
      </span>
      <div className="h-full rounded-[20px] border border-[#E5E8E3] bg-white p-1.5 shadow-md transition-transform group-hover:-translate-y-1">
        <div
          className={`relative flex h-full flex-col overflow-hidden rounded-xl p-4 pb-12 sm:p-5 sm:pb-12 ${warna}`}
        >
          <span className="mb-2.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-current/20 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em]">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-current"
            />
            {label}
          </span>
          <h3 className="m-0 mb-1.5 font-rubik text-[17px] font-bold leading-snug tracking-[-0.01em]">
            {judul}
          </h3>
          <p className="m-0 text-[13px] leading-relaxed opacity-85">{isi}</p>
          <div className="mt-auto pt-4 text-xs">{children}</div>
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-tl-2xl bg-white text-[#27642A]"
          >
            {ikon}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function Beranda() {
  return (
    <>
      <NavLanding />
      <ScrollLanding />

      <main>
        <section
          id="beranda"
          className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-[#161917] font-rubik text-white"
        >
          <Image
            src="/landing/hero.jpg"
            alt="Lahan pertanian dataran tinggi"
            fill
            priority
            sizes="100vw"
            data-parallax-hero
            className="scale-[1.06] object-cover will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,25,23,.84),rgba(22,25,23,.52)_54%,rgba(22,25,23,.24)),linear-gradient(180deg,rgba(22,25,23,.28),rgba(22,25,23,.48))]"
          />

          <div className="relative z-10 mx-auto my-auto flex w-[calc(100%-24px)] max-w-[1244px] flex-col items-start gap-6 pb-6 pt-[92px] sm:w-[calc(100%-32px)] sm:pb-8 sm:pt-[108px] md:w-[calc(100%-48px)] md:gap-7 md:pb-10 md:pt-[120px] lg:flex-row lg:items-center lg:justify-between min-[1200px]:gap-10">
            <div className="w-full max-w-[600px]">
              <h1
                className="hero-enter m-0 font-rubik text-[clamp(28px,8.5vw,40px)] leading-[1.14] md:text-[46px] md:leading-[54px] lg:text-[52px] lg:leading-[60px] min-[1200px]:text-[64px] min-[1200px]:leading-[74px]"
                style={{ ["--hero-delay" as string]: "40ms" }}
              >
                Panen Lebih Terencana,
                <br />
                Penjualan Lebih Cerdas.
              </h1>
              <p
                className="hero-enter mb-0 mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:mt-6 sm:text-[16px] md:text-[17px] md:leading-[29px]"
                style={{ ["--hero-delay" as string]: "140ms" }}
              >
                Zyvoplan adalah AI Agent yang membantu petani
                merencanakan penjualan hasil panen melalui analisis referensi
                harga pasar, pencarian calon pembeli, serta perbandingan
                estimasi biaya dan peluang penjualan. Setiap rekomendasi dapat
                ditinjau dan disetujui petani sebelum ditindaklanjuti.
              </p>
              <div
                className="hero-enter mt-6 grid grid-cols-1 gap-2.5 text-center text-sm font-semibold sm:mt-8 sm:flex sm:flex-wrap sm:gap-3.5"
                style={{ ["--hero-delay" as string]: "240ms" }}
              >
                <Link
                  href="/masuk"
                  className="rounded-full bg-[#3D8B40] px-6 py-3 text-white transition-colors hover:bg-[#2E6E31] sm:px-7 sm:py-3.5"
                >
                  Mulai Sekarang →
                </Link>
                <a
                  href="#cara-kerja"
                  className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-white backdrop-blur-sm transition-colors hover:bg-white/20 sm:px-7 sm:py-3.5"
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
            </div>

            <article
              aria-label="Pratinjau AI Agent"
              className="hero-enter flex w-full max-w-[520px] shrink-0 flex-col gap-3 rounded-[20px] border border-white/15 bg-[#161917]/65 p-4 shadow-[0_18px_44px_rgba(22,25,23,0.34)] backdrop-blur-xl sm:gap-4 sm:p-5 md:p-6 lg:w-[320px] lg:p-5 min-[1200px]:w-[380px] min-[1200px]:p-6"
              style={{ ["--hero-delay" as string]: "300ms" }}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold sm:text-xs">
                <span className="flex min-w-0 items-center gap-2 uppercase tracking-wider">
                  <span className="size-2.5 shrink-0 rounded-full bg-[#9BE08A] sm:size-3" />
                  <span className="truncate">Contoh Rencana Agent</span>
                </span>
                <span className="shrink-0 rounded-full border border-[#9BE08A]/30 bg-[#9BE08A]/15 px-2.5 py-0.5 text-[#9BE08A] sm:px-3 sm:py-1">
                  DEMO
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#161917]/75 p-3.5 sm:p-4">
                <p className="m-0 text-[11px] text-white/70 sm:text-xs">Instruksi Petani:</p>
                <p className="m-0 mt-1.5 text-[13px] font-medium leading-snug sm:mt-2 sm:text-sm">
                  “Rencanakan penjualan 1,8 ton Cabai Rawit Merah di Garut
                  dengan perkiraan hasil bersih terbaik.”
                </p>
              </div>
              <ul className="m-0 list-none divide-y divide-white/10 p-0 text-[11.5px] sm:text-xs">
                <li className="flex items-center justify-between gap-2 py-1.5">
                  <span>1. Cek Harga Pasar</span>
                  <span className="shrink-0 rounded-full border border-[#9BE08A]/25 bg-[#3D8B40]/25 px-2 py-0.5 font-semibold text-[#9BE08A]">
                    Selesai
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2 py-1.5">
                  <span>2. Periksa Calon Pembeli</span>
                  <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 font-semibold text-white/90">
                    3 Calon
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2 py-1.5">
                  <span>3. Menunggu Persetujuan Petani</span>
                  <span className="shrink-0 text-right text-white/80">Keputusan di Petani</span>
                </li>
              </ul>
            </article>
          </div>

          <div className="landing-marquee-wrap relative z-10 border-t border-white/10 bg-[#161917]/80 py-3.5 backdrop-blur-xl sm:py-4 md:flex md:min-h-[76px] md:items-center md:py-5">
            <div className="landing-marquee-mask w-full overflow-hidden">
              <div className="landing-marquee-track">
                <ul
                  aria-label="Keunggulan utama Zyvoplan"
                  className="my-0 flex min-w-[100vw] shrink-0 list-none items-center justify-around gap-8 p-0 pr-8 sm:gap-12 sm:pr-12"
                >
                  {FITUR.map(([ikon, nama]) => (
                    <li
                      key={nama}
                      className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xs font-semibold text-white/90 sm:text-sm md:text-[15px]"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#9BE08A]/25 bg-[#3D8B40]/20 text-[11px] text-[#9BE08A]"
                      >
                        {ikon}
                      </span>
                      <span>{nama}</span>
                    </li>
                  ))}
                </ul>
                <ul
                  aria-hidden="true"
                  className="my-0 flex min-w-[100vw] shrink-0 list-none items-center justify-around gap-8 p-0 pr-8 motion-reduce:hidden sm:gap-12 sm:pr-12"
                >
                  {FITUR.map(([ikon, nama]) => (
                    <li
                      key={`dup-${nama}`}
                      className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-xs font-semibold text-white/90 sm:text-sm md:text-[15px]"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#9BE08A]/25 bg-[#3D8B40]/20 text-[11px] text-[#9BE08A]">
                        {ikon}
                      </span>
                      <span>{nama}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section
          id="tentang"
          className="relative flex flex-col justify-center overflow-hidden bg-white py-14 font-rubik text-[#161917] sm:py-20 md:py-24 lg:min-h-[1024px] lg:py-32"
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

          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
            <div
              data-reveal="up"
              className="mx-auto mb-7 flex max-w-2xl flex-col items-center gap-2.5 text-center sm:mb-10 sm:gap-3"
            >
              <h2 className="m-0 font-rubik text-[24px] leading-tight sm:text-3xl md:text-4xl lg:text-[42px]">
                Keputusan Jual Panen yang Lebih Cerdas.
              </h2>
              <div
                aria-hidden="true"
                className="flex w-full max-w-[240px] items-center gap-3 text-[#27642A] sm:max-w-xs"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#3D8B40]/45" />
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
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3D8B40]/45" />
              </div>
              <p className="m-0 max-w-lg text-balance text-sm leading-relaxed text-[#525652] sm:text-base md:text-lg">
                Asisten AI dari{" "}
                <strong className="font-semibold text-[#161917]">ZYVORA</strong>{" "}
                untuk memetakan peluang jual transparan dengan kendali penuh di
                tangan petani.
              </p>
            </div>

            <div className="relative mx-auto max-w-6xl">
              <svg
                aria-hidden="true"
                data-reveal="fade"
                viewBox="0 0 1000 110"
                preserveAspectRatio="none"
                fill="none"
                className="absolute inset-x-0 top-6 hidden h-28 w-full lg:block"
              >
                <path
                  className="alur"
                  d="M125 40C205 40 295 72 375 72S545 40 625 40S795 72 875 72"
                  stroke="#3D8B40"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
                {PILAR.map((p, i) => (
                  <article
                    key={p.judul}
                    data-reveal="up"
                    style={{ ["--reveal-delay" as string]: `${i * 75}ms` }}
                    className={`flex flex-col items-center gap-2.5 text-center sm:gap-3 ${i % 2 ? "lg:pt-8" : ""}`}
                  >
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex size-14 items-center justify-center rounded-[16px] border shadow-md transition-transform hover:-translate-y-1 sm:size-20 sm:rounded-[20px] ${p.utama ? "border-[#3D8B40] bg-[#3D8B40] text-white" : "border-[#E5E8E3] bg-white text-[#27642A]"}`}
                      >
                        <svg
                          aria-hidden="true"
                          className="h-7 w-7 sm:h-[38px] sm:w-[38px]"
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
                      <span className="relative -mt-3 flex size-8 items-center justify-center rounded-full bg-[#161917] text-[10.5px] font-bold text-white ring-4 ring-white sm:-mt-4 sm:size-11 sm:text-xs">
                        0{i + 1}
                      </span>
                    </div>
                    <div className="flex w-full flex-1 flex-col items-center gap-1 rounded-[16px] border border-[#E5E8E3]/85 bg-white/90 p-3.5 shadow-md backdrop-blur-md sm:min-h-36 sm:rounded-[20px] sm:p-5">
                      <h3 className="m-0 font-rubik text-[13px] leading-snug sm:text-base sm:leading-[23px]">
                        {p.judul}
                      </h3>
                      <p className="m-0 text-[11.5px] leading-snug text-[#525652] sm:text-[13px] sm:leading-[21px]">
                        {p.isi}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="relative flex flex-col justify-center overflow-hidden border-y border-[#E5E8E3] bg-[#F6F8F5] py-14 font-rubik text-[#161917] md:py-16 lg:min-h-dvh lg:py-24"
        >
          <Hiasan />

          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
            <div
              data-reveal="up"
              className="mx-auto mb-7 flex max-w-2xl flex-col items-center gap-2.5 text-center sm:mb-10 sm:gap-3"
            >
              <h2 className="m-0 font-rubik text-[24px] leading-tight sm:text-3xl md:text-4xl lg:text-[42px]">
                Dari Informasi Panen Menjadi Strategi Penjualan.
              </h2>
              <div
                aria-hidden="true"
                className="flex w-full max-w-[240px] items-center gap-3 text-[#27642A] sm:max-w-xs"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#3D8B40]/45" />
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d={DAUN} />
                </svg>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3D8B40]/45" />
              </div>
              <p className="m-0 max-w-xl text-balance text-sm leading-relaxed text-[#525652] sm:text-base md:text-lg">
                Enam langkah berurutan yang memisahkan peran otomatis AI Agent
                dengan hak persetujuan penuh di tangan petani.
              </p>
            </div>

            <div className="relative">
              <svg
                aria-hidden="true"
                data-reveal="fade"
                viewBox="0 0 1200 180"
                preserveAspectRatio="none"
                fill="none"
                className="absolute inset-x-0 top-6 hidden h-44 w-full lg:block"
              >
                <path
                  className="alur"
                  d="M100 42C170 42 230 132 300 132S430 42 500 42S630 132 700 132S830 42 900 42S1030 132 1100 132"
                  stroke="#3D8B40"
                  strokeOpacity=".35"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
              </svg>
              <div className="relative grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-6 lg:gap-4">
                {LANGKAH.map((l, i) => {
                  const akhir = i === 5;
                  return (
                    <article
                      key={l.judul}
                      data-reveal="up"
                      style={{ ["--reveal-delay" as string]: `${i * 65}ms` }}
                      className={`flex flex-row items-start gap-3 rounded-[16px] border border-[#E5E8E3] bg-white p-3.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)] lg:flex-col lg:items-center lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none ${i % 2 ? "lg:pt-24" : ""}`}
                    >
                      <div className="flex shrink-0 flex-col items-center">
                        <div
                          className={`flex size-14 items-center justify-center rounded-[16px] border shadow-sm transition-transform hover:-translate-y-1 lg:size-20 lg:rounded-[20px] lg:shadow-md ${akhir ? "border-[#1F2E21] bg-[#161917]" : "border-[#E5E8E3] bg-white"}`}
                        >
                          <svg
                            aria-hidden="true"
                            className="h-8 w-8 lg:h-11 lg:w-11"
                            viewBox="0 0 48 48"
                            fill="none"
                          >
                            {l.ikon}
                          </svg>
                        </div>
                        <span
                          className={`relative -mt-3 flex size-9 flex-col items-center justify-center rounded-full leading-none text-white ring-4 ring-white lg:-mt-4 lg:size-12 lg:ring-[#F6F8F5] ${akhir ? "bg-[#3D8B40]" : "bg-[#161917]"}`}
                        >
                          <b className="text-[11px] lg:text-sm">0{i + 1}</b>
                          <span className="mt-0.5 text-[7.5px] uppercase tracking-wider lg:text-[9px]">
                            step
                          </span>
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 lg:items-center lg:gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold lg:px-3 lg:py-1 lg:text-xs ${akhir ? "border-[#161917] bg-[#161917] text-[#9BE08A]" : i ? "border-[#3D8B40]/25 bg-[#EBF5E9] text-[#27642A]" : "border-[#E5E8E3] bg-[#F6F8F5] text-[#525652] lg:bg-white"}`}
                        >
                          {l.tag}
                        </span>
                        <h3 className="m-0 font-rubik text-[14px] leading-snug lg:text-base lg:leading-[23px]">
                          {l.judul}
                        </h3>
                        <p className="m-0 text-xs leading-relaxed text-[#525652] lg:text-[13px] lg:leading-[21px]">
                          {l.isi}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          id="fitur"
          className="relative flex flex-col justify-center overflow-hidden bg-white py-14 font-rubik text-[#161917] md:py-16 lg:min-h-dvh lg:py-24"
        >
          <Image
            src="/landing/fitur.png"
            alt=""
            fill
            sizes="100vw"
            className="napas object-cover opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/75 to-white/15"
          />

          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
            <Judul
              judul="Semua yang Dibutuhkan untuk Merencanakan Penjualan Panen."
              isi="Perangkat analisis agritech terpadu untuk membaca peluang pasar, mencocokkan pembeli, dan memperkirakan biaya penjualan."
            />

            <div className="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-x-5">
              {KARTU.map(([kategori, judul, isi, ikon], i) => {
                const k = i % 4;
                const warna = [
                  "bg-[#161917] text-white",
                  "bg-[#3D8B40] text-white",
                  "bg-[#EBF5E9] text-[#161917]",
                  i === 7 ? "bg-[#1F2E21] text-white" : "bg-[#F6F8F5] text-[#161917]",
                ][k];
                const bulat = [
                  "bg-[#3D8B40]",
                  "bg-[#161917]",
                  "bg-[#3D8B40]",
                  "bg-[#161917]",
                ][k];
                return (
                  <article
                    key={judul}
                    data-reveal="up"
                    style={{
                      ["--reveal-delay" as string]: `${Math.min(i * 55, 360)}ms`,
                    }}
                    className={`group relative pl-2.5 pt-2.5 sm:pl-3 sm:pt-3 ${k % 2 ? "lg:mt-10" : ""}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 z-20 flex size-9 items-center justify-center rounded-full text-white ring-4 ring-white sm:size-10 ${bulat}`}
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d={ikon} />
                      </svg>
                    </span>
                    <div className="rounded-[20px] border border-[#E5E8E3] bg-white p-1.5 shadow-md transition-transform group-hover:-translate-y-1 sm:p-2">
                      <div
                        className={`relative min-h-[152px] overflow-hidden rounded-xl p-4 pb-11 sm:min-h-[196px] sm:p-5 sm:pb-12 lg:min-h-[216px] ${warna}`}
                      >
                        <span className="mb-1.5 mt-2 block text-[10.5px] font-semibold uppercase tracking-wider opacity-85 sm:mt-3 sm:text-[11px]">
                          0{i + 1} · {kategori}
                        </span>
                        <h3 className="m-0 mb-1.5 font-rubik text-base leading-snug sm:mb-2 sm:text-lg">
                          {judul}
                        </h3>
                        <p className="m-0 text-xs leading-relaxed opacity-90 sm:text-[13px]">
                          {isi}
                        </p>
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-tl-2xl bg-white text-[#27642A] sm:size-11"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d={ikon} />
                          </svg>
                        </span>
                      </div>
                    </div>
                    {k < 3 && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 60 36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`pointer-events-none absolute -right-7 z-20 hidden h-9 w-14 text-[#161917]/35 lg:block ${k % 2 ? "-top-7 -scale-y-100" : "-bottom-8"}`}
                      >
                        <path d="M6 8c6 18 24 24 46 16M43 18l10 6-9 7" />
                      </svg>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="ai-agent-showcase"
          className="relative flex flex-col justify-center overflow-hidden border-y border-[#E5E8E3] bg-[#F6F8F5] py-12 font-rubik text-[#161917] lg:min-h-screen lg:py-14"
        >
          <Hiasan />

          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
            <Judul
              judul="AI Agent untuk Perencanaan Penjualan Hasil Panen"
              isi="AI Agent menyusun tahapan analisis, mengakses sumber data, dan mengevaluasi alternatif penjualan sebagai bahan pertimbangan petani."
            />

            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div data-reveal="left" className="lg:col-span-5">
                <Panel
                  className="h-full"
                  label="Asisten Percakapan"
                  judul="Chatbot Konvensional"
                  ikon="💬"
                  bulat="bg-[#525652]"
                  warna="border border-[#E5E8E3] bg-[#F6F8F5]"
                  isi="Menjawab pertanyaan lewat percakapan sesuai kemampuan dan sumber data yang terhubung."
                >
                  <dl className="m-0 flex min-h-[72px] flex-col justify-center divide-y divide-[#E5E8E3]/70 rounded-xl border border-[#E5E8E3] bg-white px-3.5">
                    {["Akses Data Harga", "Analisis Pembeli"].map((t) => (
                      <div
                        key={t}
                        className="flex items-center justify-between gap-3 py-2 text-[12px]"
                      >
                        <dt className="text-[#525652]">{t}</dt>
                        <dd className="m-0 text-right font-semibold text-[#161917]">
                          Bergantung pada integrasi
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
              </div>
              <div
                data-reveal="right"
                style={{ ["--reveal-delay" as string]: "90ms" }}
                className="lg:col-span-7"
              >
                <Panel
                  className="h-full"
                  label="Perencanaan Berbasis AI Agent"
                  judul="Zyvoplan"
                  ikon="✦"
                  bulat="bg-[#3D8B40]"
                  warna="bg-gradient-to-br from-[#161917] via-[#161917] to-[#1F2E21] text-white"
                  isi="Menyusun analisis, mengambil data pasar dan pembeli, lalu menyajikan perbandingan opsi penjualan untuk ditinjau petani."
                >
                  <dl className="m-0 grid min-h-[72px] grid-cols-2 gap-2 sm:grid-cols-3">
                    {[
                      ["Tahapan Analisis", "Sesuai Skenario"],
                      ["Sumber Data", "Harga Pasar · Cuaca"],
                      ["Hasil Simulasi", "Estimasi Data Demo"],
                    ].map(([t, d], idx) => (
                      <div
                        key={t}
                        className={`flex flex-col justify-center rounded-xl border border-white/12 bg-white/[0.07] px-3 py-2.5 ${
                          idx === 2 ? "col-span-2 sm:col-span-1" : ""
                        }`}
                      >
                        <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-white/60">
                          {t}
                        </dt>
                        <dd className="m-0 mt-1 text-[12px] font-semibold leading-snug text-[#9BE08A]">
                          {d}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div data-reveal="up" style={{ ["--reveal-delay" as string]: "0ms" }}>
                <Panel
                  className="h-full"
                  label="Kemampuan 1 · Perencanaan"
                  judul="Penyusunan Rencana Analisis"
                  ikon="✦"
                  bulat="bg-[#3D8B40]"
                  warna="border border-[#3D8B40]/20 bg-gradient-to-br from-[#EBF5E9] via-white to-[#DFEFE0]"
                  isi="Menyusun tahapan analisis dari data komoditas, volume, lokasi, dan target waktu jual."
                >
                  <ul className="m-0 flex min-h-[76px] list-none flex-col justify-center divide-y divide-[#E5E8E3]/70 rounded-xl border border-[#3D8B40]/15 bg-white/95 px-3.5 py-0 text-[12px] font-medium text-[#161917]">
                    <li className="flex items-center gap-2 py-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                      />
                      <span>Pecah target tonase &amp; waktu panen</span>
                    </li>
                    <li className="flex items-center gap-2 py-2">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-[#3D8B40]"
                      />
                      <span>Susun prioritas wilayah pembeli</span>
                    </li>
                  </ul>
                </Panel>
              </div>
              <div data-reveal="up" style={{ ["--reveal-delay" as string]: "85ms" }}>
                <Panel
                  className="h-full"
                  label="Kemampuan 2 · Ambil Data"
                  judul="Integrasi dan Pengambilan Data"
                  ikon="⚙"
                  bulat="bg-[#161917]"
                  warna="bg-gradient-to-br from-[#27642A] via-[#3D8B40] to-[#3D8B40] text-white"
                  isi="Mengakses tools untuk mengambil referensi harga pasar, cuaca, calon pembeli, dan estimasi biaya."
                >
                  <ul className="m-0 grid min-h-[76px] list-none grid-cols-2 content-center gap-2 p-0 text-center text-[11.5px] font-semibold text-[#1F2E21]">
                    {[
                      "Harga Pasar",
                      "Calon Pembeli",
                      "Cuaca 3 Hari",
                      "Biaya Kirim",
                    ].map((t) => (
                      <li
                        key={t}
                        className="rounded-xl border border-white/25 bg-white/95 px-2.5 py-1.5 shadow-[0_1px_2px_rgba(22,25,23,0.08)]"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </Panel>
              </div>
              <div data-reveal="up" style={{ ["--reveal-delay" as string]: "170ms" }}>
                <Panel
                  className="h-full"
                  label="Kemampuan 3 · Evaluasi"
                  judul="Evaluasi Alternatif Penjualan"
                  ikon="✓"
                  bulat="bg-[#161917]"
                  warna="bg-gradient-to-br from-[#1F2E21] to-[#161917] text-white"
                  isi="Membandingkan opsi penjualan dari harga, kecocokan pembeli, lokasi, dan biaya untuk ditinjau petani."
                >
                  <div className="flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.07] px-3.5 py-3">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-white/60">
                        Validasi Akhir
                      </span>
                      <b className="mt-0.5 block text-[12px] font-semibold leading-snug text-white">
                        Perkiraan Hasil &amp; Tujuan
                      </b>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#9BE08A] px-3 py-1 text-[11px] font-bold text-[#161917] shadow-sm">
                      Siap Disetujui
                    </span>
                  </div>
                </Panel>
              </div>
            </div>

            <p
              data-reveal="scale"
              className="mx-auto mb-0 mt-5 flex w-fit flex-wrap justify-center gap-x-2.5 gap-y-1 rounded-2xl border border-[#E5E8E3] bg-white px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider shadow-sm sm:mt-6 sm:gap-3 sm:px-5 sm:text-xs"
            >
              <span>Pahami Polanya.</span>
              <span>Hubungkan Datanya.</span>
              <span className="text-[#27642A] underline underline-offset-4">
                Optimalkan Panennya.
              </span>
            </p>
          </div>
        </section>

        <section
          id="faq"
          className="relative flex flex-col justify-center overflow-hidden border-t border-[#E5E8E3] bg-white py-14 font-rubik text-[#161917] sm:py-20 md:py-24 lg:min-h-screen lg:py-32"
        >
          <Image
            src="/landing/ranting-1.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun-kanan pointer-events-none absolute -right-8 top-0 h-auto w-[220px] opacity-80 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[460px] lg:w-[600px]"
          />
          <Image
            src="/landing/ranting-2.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun pointer-events-none absolute -bottom-4 -left-10 h-auto w-[200px] -scale-x-100 opacity-70 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[420px] lg:w-[540px]"
          />

          <Image
            src="/landing/ranting-1.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun pointer-events-none absolute -left-8 bottom-0 h-auto w-[220px] -scale-x-100 opacity-80 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[460px] lg:w-[600px]"
          />

          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-5xl sm:w-[calc(100%-32px)]">
            <Judul
              judul={"Punya Pertanyaan? Kami\nPunya Jawabannya."}
              isi="Penjelasan ringkas mengenai cara kerja Zyvoplan, peran petani, dan transparansi data yang digunakan."
            />

            <div className="grid grid-cols-1 items-start gap-2.5 lg:grid-cols-2 lg:gap-x-3">
              {TANYA.map(([kategori, tanya, jawab], i) => (
                <details
                  key={tanya}
                  name="faq"
                  data-reveal="up"
                  style={{
                    ["--reveal-delay" as string]: `${Math.min(i * 40, 280)}ms`,
                  }}
                  className={`group rounded-[16px] border border-[#E5E8E3] bg-white/95 px-3.5 py-2.5 shadow-sm transition-colors hover:border-[#161917]/20 open:border-[#3D8B40]/45 sm:rounded-[20px] sm:px-4 sm:py-3 ${
                    i === TANYA.length - 1
                      ? "lg:col-span-2 lg:mx-auto lg:w-[calc(50%-0.375rem)]"
                      : ""
                  }`}
                >
                  <summary className="flex min-h-[54px] cursor-pointer list-none items-center gap-2.5 sm:gap-3 [&::-webkit-details-marker]:hidden">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#161917] text-[11px] font-bold text-white tabular-nums sm:size-8 sm:text-xs">
                      0{i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9.5px] font-bold uppercase tracking-wider text-[#27642A] sm:text-[10px]">
                        {kategori}
                      </span>
                      <span className="block text-[13px] font-bold leading-snug text-[#161917] sm:text-sm">
                        {tanya}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-sm font-semibold text-[#161917] transition-colors before:content-['+'] group-open:border-[#3D8B40]/30 group-open:bg-[#EBF5E9] group-open:text-[#27642A] group-open:before:content-['−']"
                    />
                  </summary>
                  <p className="mb-0 ml-0 mt-2.5 border-t border-[#E5E8E3] pt-2.5 text-xs leading-relaxed text-[#525652] sm:ml-11 sm:mt-3 sm:pt-3 sm:text-[13px]">
                    {jawab}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section
          id="cta"
          className="relative flex min-h-[56dvh] flex-col justify-center overflow-hidden border-t border-[#E5E8E3] bg-white py-14 font-rubik text-[#161917] sm:min-h-[68dvh] lg:min-h-[78dvh] lg:py-20"
        >
          <Image
            src="/landing/cta.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[center_60%] opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/75 to-white/20"
          />
          <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)]">
            <Judul
              judul="Mulai Kenali Cara Kerja Zyvoplan"
              isi="Lihat contoh perencanaan penjualan hasil panen dan pelajari bagaimana analisis harga pasar, informasi calon pembeli, serta estimasi biaya dapat digunakan sebagai bahan pertimbangan sebelum menjual hasil panen."
            />
            <div
              data-reveal="scale"
              className="mx-auto flex w-full max-w-sm flex-col gap-2 rounded-[20px] border border-[#E5E8E3] bg-white/80 p-2.5 text-center text-sm font-semibold shadow-md backdrop-blur-md sm:w-fit sm:max-w-none sm:flex-row sm:rounded-full sm:p-2"
            >
              <a
                href="#ai-agent-showcase"
                className="rounded-full bg-[#3D8B40] px-6 py-3 text-white transition-colors hover:bg-[#2E6E31]"
              >
                Lihat Contoh →
              </a>
              <a
                href="#cara-kerja"
                className="rounded-full border border-[#E5E8E3] bg-white px-6 py-3 text-[#161917] transition-colors hover:bg-[#F6F8F5]"
              >
                ↗ Pelajari Cara Kerja
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer
        id="footer"
        className="relative overflow-hidden border-t border-white/10 bg-[#161917] pb-6 pt-10 font-rubik text-white"
      >
        <div className="relative z-10 mx-auto w-[calc(100%-24px)] max-w-[1244px] sm:w-[calc(100%-32px)] md:w-[calc(100%-48px)]">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:gap-5 lg:flex-row lg:items-center">
            <a
              href="#beranda"
              className="flex w-fit items-center gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.04] px-3 py-2 transition-colors hover:bg-white/[0.08]"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-[3px] ring-[#3D8B40]/30">
                <Image
                  src="/logo.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-full w-full rounded-full object-contain"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <b className="text-sm sm:text-base">Zyvoplan</b>
                <span className="text-[11px] text-white/65">by ZYVORA</span>
              </span>
            </a>
            <nav
              aria-label="Navigasi Footer"
              className="flex flex-wrap justify-center gap-1 rounded-[16px] border border-white/10 bg-white/[0.04] p-1.5 text-xs sm:rounded-full sm:text-sm"
            >
              {[
                ["beranda", "Beranda"],
                ["tentang", "Tentang"],
                ["cara-kerja", "Cara Kerja"],
                ["fitur", "Fitur"],
              ].map(([id, nama]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="rounded-full px-3 py-1.5 text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  {nama}
                </a>
              ))}
            </nav>
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <Link
                href="/masuk"
                className="flex-1 rounded-full bg-[#3D8B40] px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#2E6E31] sm:flex-none"
              >
                Mulai Sekarang →
              </Link>
              <a
                href="#beranda"
                aria-label="Kembali ke atas"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white transition-colors hover:border-[#3D8B40] hover:bg-[#3D8B40]"
              >
                ↑
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-b border-white/10 py-6 text-xs text-white/80 sm:text-sm md:flex-row md:items-center">
            <p className="m-0 max-w-lg leading-relaxed">
              Zyvoplan merupakan platform berbasis AI Agent dari ZYVORA
              yang membantu petani menganalisis peluang pasar, menemukan calon
              pembeli, dan merencanakan penjualan hasil panen berdasarkan
              informasi yang tersedia.
            </p>
            <div className="flex flex-wrap gap-4 font-medium">
              <a href="#ai-agent-showcase" className="transition-colors hover:text-[#9BE08A]">
                Contoh AI Agent
              </a>
              <a href="#faq" className="transition-colors hover:text-[#9BE08A]">
                FAQ
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-5 text-center text-[11px] text-white/75 sm:flex-row sm:justify-between sm:pt-6 sm:text-left sm:text-xs">
            <p className="m-0">
              © 2026 Zyvoplan by ZYVORA. Tech League 2026, GDGoC IPB.
            </p>
            <p className="m-0">
              Prakiraan cuaca: BMKG. Harga: WFP dan Badan Pangan Nasional.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
