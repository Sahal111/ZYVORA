import Image from "next/image";
import Link from "next/link";
import { NavLanding } from "@/components/NavLanding";
import { HargaPasar } from "@/components/HargaPasar";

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

const DAUN =
  "M17 3C11 3 5 7.5 4 14c-.3 1.8.2 3.5 1.3 4.7C6.5 19.8 8.2 20.3 10 20c6.5-1 11-7 11-13 0-2.2-1.8-4-4-4z";

const G = {
  stroke: "#252C24",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  fill: "#F7F8F7",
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
          stroke="#3F7F20"
          strokeWidth="2.2"
        />
        <circle
          cx="34"
          cy="33"
          r="9"
          fill="#57A530"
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
          stroke="#57A530"
          strokeWidth="2.8"
        />
        <circle
          cx="33"
          cy="31"
          r="7"
          fill="#fff"
          stroke="#3F7F20"
          strokeWidth="2.2"
        />
        <path d="M38 36l4 4" {...G} />
      </>
    ),
  },
  {
    tag: "Aksi AI Agent",
    judul: "AI Agent Menemukan Calon Pembeli",
    isi: "Mencari prospek dari sumber publik dan Buyer Network.",
    ikon: (
      <>
        <circle cx="20" cy="18" r="6" {...G} />
        <path d="M10 34c0-5 4.5-8 10-8s10 3 10 8" {...G} fill="none" />
        <circle
          cx="34"
          cy="20"
          r="5"
          fill="#57A530"
          fillOpacity=".18"
          stroke="#3F7F20"
          strokeWidth="1.8"
        />
        <circle
          cx="34"
          cy="31"
          r="7"
          fill="#fff"
          stroke="#57A530"
          strokeWidth="2.2"
        />
        <path d="M39 36l3.5 3.5" {...G} />
      </>
    ),
  },
  {
    tag: "Verifikasi",
    judul: "Calon Pembeli Dinilai dan Diverifikasi",
    isi: "Memeriksa relevansi, identitas, dan bukti informasi. Status Active hanya diberikan jika terdapat kebutuhan pembelian yang terkonfirmasi dan masih berlaku.",
    ikon: (
      <>
        <rect x="9" y="9" width="24" height="30" rx="4" {...G} />
        <path d="M15 17h12M15 23h9" stroke="#3F7F20" strokeWidth="2" />
        <circle
          cx="33"
          cy="31"
          r="8"
          fill="#57A530"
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
    judul: "Matching dan Perbandingan Penjualan",
    isi: "Sistem mencocokkan kebutuhan pembeli yang terkonfirmasi dengan hasil panen yang tersedia.",
    ikon: (
      <>
        <rect
          x="8"
          y="13"
          width="18"
          height="24"
          rx="3"
          {...G}
          stroke="#ACB3AB"
        />
        <rect x="20" y="9" width="20" height="28" rx="4" {...G} fill="#fff" />
        <path d="M25 18h10M25 24h7" stroke="#3F7F20" strokeWidth="2" />
        <circle
          cx="36"
          cy="33"
          r="6"
          fill="#57A530"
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
    tag: "Human-in-the-loop",
    judul: "Petani Meninjau dan Menyetujui Penawaran",
    isi: "Petani tetap memegang kendali untuk menyetujui atau menolak tindakan penjualan.",
    ikon: (
      <>
        <path
          d="M24 8l13 5.5v10c0 8.500-5.6 15.600-13 18.500-7.400-2.900-13-10-13-18.500v-10z"
          fill="#374631"
          stroke="#57A530"
          strokeWidth="2"
        />
        <path
          d="M18.5 24.500l4 4 7.500-8"
          stroke="#fff"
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
    <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-3 text-center">
      <h2 className="m-0 text-balance font-rubik text-3xl leading-tight md:text-4xl lg:text-[42px] whitespace-pre-line">
        {judul}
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
        >
          <path d={DAUN} />
        </svg>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3F7F20]/45" />
      </div>
      <p className="m-0 max-w-lg text-balance text-base leading-relaxed text-[#3F4142] md:text-lg">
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
      <div className="pendar absolute -left-24 -top-24 size-96 rounded-full bg-[#57A530]/10 blur-3xl" />
      <div className="pendar absolute -bottom-28 -right-20 size-[420px] rounded-full bg-[#3F7F20]/10 blur-3xl" />
      {["ayun-kanan -right-8 -top-6", "ayun -bottom-8 -left-10 -scale-100"].map(
        (c) => (
          <svg
            key={c}
            viewBox="0 0 240 240"
            fill="currentColor"
            className={`absolute size-64 text-[#3F7F20] opacity-15 md:size-80 ${c}`}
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
          className={`layang absolute size-7 text-[#57A530]/25 ${c}`}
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
    "AI Agent Assistant",
    "Menyusun rencana kerja, memilih tools, dan mengevaluasi hasil analisis.",
    "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  ],
  [
    "Harga Pasar",
    "Market Price Insights",
    "Menampilkan referensi harga berdasarkan komoditas, wilayah, sumber, dan periode.",
    "M3 17l6-6 4 4 8-8M15 7h6v6",
  ],
  [
    "Pencarian",
    "Buyer Discovery",
    "Menemukan calon pembeli dari sumber publik dan jaringan pembeli.",
    "M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4",
  ],
  [
    "Verifikasi",
    "Buyer Verification",
    "Menilai relevansi dan memeriksa bukti identitas serta kebutuhan pembeli.",
    "M5 3h14v18H5zM9 12l2 2 4-4",
  ],
  [
    "Pencocokan",
    "Smart Matching",
    "Mencocokkan hasil panen dengan kebutuhan pembeli yang sudah terkonfirmasi.",
    "M5 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 21c0-4 3-6 6-6s5 1 5 3M15 12l2 2 4-4",
  ],
  [
    "Estimasi Margin",
    "Cost & Profit Estimation",
    "Membandingkan estimasi nilai penjualan dan biaya berdasarkan data yang tersedia.",
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 6v12M15 9h-4.500a1.500 1.500 0 0 0 0 3h3a1.500 1.500 0 0 1 0 3H9",
  ],
  [
    "Cuaca Lahan",
    "Weather Insights",
    "Menyediakan informasi prakiraan cuaca untuk membantu perencanaan panen dan distribusi.",
    "M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.500 1.500A3.300 3.300 0 0 0 7 18z",
  ],
  [
    "Human-in-the-loop",
    "Farmer Approval",
    "Memberikan kendali kepada petani untuk menyetujui tindakan penting.",
    "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
  ],
];

const TANYA = [
  [
    "Platform",
    "Apa itu AgriTrade Agent?",
    "AgriTrade Agent merupakan platform berbasis AI Agent yang dikembangkan oleh ZYVORA untuk membantu petani merencanakan penjualan hasil panen. Platform ini mengintegrasikan analisis referensi harga pasar, pencarian calon pembeli, evaluasi alternatif penjualan, dan estimasi biaya distribusi. Petani tetap memiliki kendali atas keputusan dan persetujuan tindakan penjualan.",
  ],
  [
    "AI Agent",
    "Apa perbedaan AI Agent dengan chatbot?",
    "Chatbot umumnya berinteraksi melalui percakapan untuk menjawab pertanyaan pengguna. AI Agent dapat menjalankan tahapan kerja berdasarkan tujuan yang diberikan, menggunakan tools yang tersedia, dan mengevaluasi hasilnya. Dalam AgriTrade Agent, pendekatan ini digunakan untuk membantu analisis pasar dan perencanaan penjualan hasil panen.",
  ],
  [
    "Kendali Petani",
    "Apakah keputusan penjualan tetap berada di tangan petani?",
    "Ya. AgriTrade Agent berperan sebagai asisten analisis dan perencanaan. Petani dapat meninjau rekomendasi, meminta penyesuaian, serta menyetujui atau menolak penawaran sebelum tindakan pengiriman dilakukan.",
  ],
  [
    "Data Harga",
    "Mengapa Harga Produsen, Grosir, dan Eceran ditampilkan terpisah?",
    "Harga pada setiap tingkat rantai pasok memiliki karakteristik yang berbeda. Pemisahan kategori harga membantu pengguna memahami konteks data dan menghindari perbandingan yang tidak sesuai. Harga eceran, misalnya, tidak dapat langsung dianggap sebagai harga jual yang diterima petani.",
  ],
  [
    "Transparansi",
    "Apakah data harga dan aktivitas AI Agent merupakan data langsung?",
    "Konten demonstrasi pada landing page menggunakan data dan skenario simulasi untuk memperlihatkan gambaran penggunaan AgriTrade Agent. Informasi tersebut bukan bukti transaksi, permintaan pembelian, atau penawaran aktual. Status data ditampilkan melalui keterangan DEMO pada bagian terkait.",
  ],
  [
    "Simulasi",
    "Bagaimana cara mencoba simulasi AI Agent?",
    "Pengunjung dapat mencoba simulasi perencanaan penjualan melalui bagian demonstrasi AI Agent. Simulasi memperlihatkan bagaimana sistem menerima informasi panen, menyusun tahapan analisis, dan menyajikan hasil untuk ditinjau. Seluruh aktivitas dalam demonstrasi menggunakan skenario simulasi.",
  ],
  [
    "Buyer Network",
    "Dari mana calon pembeli diperoleh?",
    "AgriTrade Agent dirancang untuk menemukan calon pembeli melalui informasi bisnis yang tersedia secara publik serta pembeli yang bergabung ke platform. Informasi calon pembeli selanjutnya dinilai dan diperiksa sebelum digunakan dalam proses pencocokan.",
  ],
  [
    "Buyer Network",
    "Apakah semua calon pembeli dapat langsung menerima penawaran?",
    "Tidak. Calon pembeli perlu melalui proses penilaian dan verifikasi. Pencocokan penjualan dilakukan berdasarkan kebutuhan pembelian yang telah dikonfirmasi dan masih berlaku. Informasi hasil pencarian saja tidak dianggap sebagai bukti bahwa calon pembeli siap melakukan pembelian.",
  ],
  [
    "Buyer Network",
    "Apakah AI Agent dapat mengirim penawaran tanpa persetujuan petani?",
    "Tidak. Penawaran harus ditinjau dan memperoleh persetujuan petani sebelum dikirim. Pengiriman juga harus memenuhi ketentuan komunikasi dan persyaratan operasional yang berlaku.",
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
      <div className="h-full rounded-[20px] border border-[#EFEFEF] bg-white p-1.5 shadow-md transition-transform group-hover:-translate-y-1">
        <div
          className={`relative h-full overflow-hidden rounded-xl p-4 pb-10 ${warna}`}
        >
          <span className="mb-1.5 mt-1.5 inline-block rounded-full border border-current/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
            ● {label}
          </span>
          <h3 className="m-0 mb-1 font-rubik text-base leading-snug">
            {judul}
          </h3>
          <p className="m-0 text-xs leading-snug md:text-sm">{isi}</p>
          <div className="mt-3 text-xs">{children}</div>
          <span
            aria-hidden="true"
            className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-tl-2xl bg-white text-[#3F7F20]"
          >
            {ikon}
          </span>
        </div>
      </div>
    </article>
  );
}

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

        <section
          id="cara-kerja"
          className="relative flex flex-col justify-center overflow-hidden border-y border-[#EFEFEF] bg-[#F7F8F7] py-[52px] font-rubik text-[#252C24] md:py-16 lg:min-h-dvh lg:py-24"
        >
          <Hiasan />

          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
            <div className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-3 text-center">
              <h2 className="m-0 font-rubik text-3xl leading-tight md:text-4xl lg:text-[42px]">
                Dari Informasi Panen Menjadi Strategi Penjualan.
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
                >
                  <path d={DAUN} />
                </svg>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#3F7F20]/45" />
              </div>
              <p className="m-0 max-w-xl text-balance text-base leading-relaxed text-[#3F4142] md:text-lg">
                Enam langkah berurutan yang memisahkan peran otomatis AI Agent
                dengan hak persetujuan penuh di tangan petani.
              </p>
            </div>

            <div className="relative">
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 180"
                preserveAspectRatio="none"
                fill="none"
                className="absolute inset-x-0 top-6 hidden h-44 w-full lg:block"
              >
                <path
                  className="alur"
                  d="M100 42C170 42 230 132 300 132S430 42 500 42S630 132 700 132S830 42 900 42S1030 132 1100 132"
                  stroke="#3F7F20"
                  strokeOpacity=".35"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
              </svg>
              <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6 lg:gap-4">
                {LANGKAH.map((l, i) => {
                  const akhir = i === 5;
                  return (
                    <article
                      key={l.judul}
                      className={`flex flex-col items-start gap-3 lg:items-center lg:text-center ${i % 2 ? "lg:pt-24" : ""}`}
                    >
                      <div className="flex items-center gap-3 lg:flex-col lg:gap-0">
                        <div
                          className={`flex size-20 items-center justify-center rounded-[20px] border shadow-md transition-transform hover:-translate-y-1 ${akhir ? "border-[#374631] bg-[#252C24]" : "border-[#EFEFEF] bg-white"}`}
                        >
                          <svg
                            aria-hidden="true"
                            width="44"
                            height="44"
                            viewBox="0 0 48 48"
                            fill="none"
                          >
                            {l.ikon}
                          </svg>
                        </div>
                        <span
                          className={`relative flex size-12 flex-col items-center justify-center rounded-full leading-none text-white ring-4 ring-[#F7F8F7] lg:-mt-4 ${akhir ? "bg-[#3F7F20]" : "bg-[#252C24]"}`}
                        >
                          <b className="text-sm">0{i + 1}</b>
                          <span className="mt-0.5 text-[9px] uppercase tracking-wider">
                            step
                          </span>
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${akhir ? "border-[#252C24] bg-[#252C24] text-white" : i ? "border-[#3F7F20]/30 bg-white text-[#3F7F20]" : "border-[#EFEFEF] bg-white text-[#3F4142]"}`}
                      >
                        {l.tag}
                      </span>
                      <h3 className="m-0 font-rubik text-base leading-[23px]">
                        {l.judul}
                      </h3>
                      <p className="m-0 text-[13px] leading-[21px] text-[#3F4142]">
                        {l.isi}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          id="fitur"
          className="relative flex flex-col justify-center overflow-hidden bg-white py-[52px] font-rubik text-[#252C24] md:py-16 lg:min-h-dvh lg:py-24"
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

          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
            <Judul
              judul="Semua yang Dibutuhkan untuk Merencanakan Penjualan Panen."
              isi="Perangkat analisis agritech terpadu untuk membaca peluang pasar, mencocokkan pembeli, dan menjaga margin panen."
            />

            <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5">
              {KARTU.map(([kategori, judul, isi, ikon], i) => {
                const k = i % 4;
                const warna = [
                  "bg-[#252C24] text-white",
                  "bg-[#3F7F20] text-white",
                  "bg-[#EEF6EA]",
                  i === 7 ? "bg-[#374631] text-white" : "bg-[#F7F8F7]",
                ][k];
                const bulat = [
                  "bg-[#3F7F20]",
                  "bg-[#252C24]",
                  "bg-[#3F7F20]",
                  "bg-[#374631]",
                ][k];
                return (
                  <article
                    key={judul}
                    className={`group relative pl-3 pt-3 ${k % 2 ? "lg:mt-10" : ""}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 z-20 flex size-10 items-center justify-center rounded-full text-white ring-4 ring-white ${bulat}`}
                    >
                      <svg
                        width="18"
                        height="18"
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
                    <div className="rounded-[20px] border border-[#EFEFEF] bg-white p-2 shadow-md transition-transform group-hover:-translate-y-1">
                      <div
                        className={`relative min-h-[216px] overflow-hidden rounded-xl p-5 pb-12 ${warna}`}
                      >
                        <span className="mb-1.5 mt-3 block text-[11px] font-semibold uppercase tracking-wider opacity-85">
                          0{i + 1} · {kategori}
                        </span>
                        <h3 className="m-0 mb-2 font-rubik text-lg leading-snug">
                          {judul}
                        </h3>
                        <p className="m-0 text-[13px] leading-relaxed opacity-90">
                          {isi}
                        </p>
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 right-0 flex size-11 items-center justify-center rounded-tl-2xl bg-white text-[#3F7F20]"
                        >
                          <svg
                            width="20"
                            height="20"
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
                        className={`pointer-events-none absolute -right-7 z-20 hidden h-9 w-14 text-[#374631]/55 lg:block ${k % 2 ? "-top-7 -scale-y-100" : "-bottom-8"}`}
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
          className="relative flex flex-col justify-center overflow-hidden border-y border-[#EFEFEF] bg-[#F7F8F7] py-12 font-rubik text-[#252C24] lg:min-h-screen lg:py-14"
        >
          <Hiasan />

          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
            <Judul
              judul="AI Agent untuk Perencanaan Penjualan Hasil Panen"
              isi="AI Agent menyusun tahapan analisis, mengakses sumber data, dan mengevaluasi alternatif penjualan sebagai bahan pertimbangan petani."
            />

            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Panel
                className="lg:col-span-5"
                label="Asisten Percakapan"
                judul="Chatbot Konvensional"
                ikon="💬"
                bulat="bg-[#3F4142]"
                warna="border border-[#EFEFEF] bg-[#F7F8F7]"
                isi="Menjawab pertanyaan lewat percakapan sesuai kemampuan dan sumber data yang terhubung."
              >
                <dl className="m-0 space-y-1 rounded-xl border border-[#EFEFEF] bg-white px-3 py-2">
                  {["Akses Data Harga", "Analisis Pembeli"].map((t) => (
                    <div key={t} className="flex justify-between gap-2">
                      <dt>{t}</dt>
                      <dd className="m-0 text-right font-semibold">
                        Bergantung pada integrasi
                      </dd>
                    </div>
                  ))}
                </dl>
              </Panel>
              <Panel
                className="lg:col-span-7"
                label="Perencanaan Berbasis AI Agent"
                judul="AgriTrade Agent"
                ikon="✦"
                bulat="bg-[#3F7F20]"
                warna="bg-gradient-to-br from-[#252C24] via-[#252C24] to-[#374631] text-white"
                isi="Menyusun analisis, mengambil data pasar dan pembeli, lalu menyajikan perbandingan opsi penjualan untuk ditinjau petani."
              >
                <dl className="m-0 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    ["Tahapan Analisis", "Sesuai Skenario"],
                    ["Sumber Data", "Harga Pasar · Cuaca"],
                    ["Hasil Simulasi", "Estimasi Data Demo"],
                  ].map(([t, d]) => (
                    <div
                      key={t}
                      className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5"
                    >
                      <dt className="uppercase opacity-75">{t}</dt>
                      <dd className="m-0 font-semibold">{d}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Panel
                label="Kemampuan 1 · Planning"
                judul="Penyusunan Rencana Analisis"
                ikon="✦"
                bulat="bg-[#3F7F20]"
                warna="border border-[#57A530]/20 bg-gradient-to-br from-[#EEF6EA] via-white to-[#E4F1DE]"
                isi="Menyusun tahapan analisis dari data komoditas, volume, lokasi, dan target waktu jual."
              >
                <ul className="m-0 list-none space-y-1 rounded-xl border border-[#57A530]/20 bg-white px-3 py-2 font-medium">
                  <li>● Pecah target tonase &amp; waktu panen</li>
                  <li>● Susun prioritas wilayah pembeli</li>
                </ul>
              </Panel>
              <Panel
                label="Kemampuan 2 · Tool Calling"
                judul="Integrasi dan Pengambilan Data"
                ikon="⚙"
                bulat="bg-[#252C24]"
                warna="bg-gradient-to-br from-[#374631] via-[#3F7F20] to-[#3F7F20] text-white"
                isi="Mengakses tools untuk mengambil referensi harga pasar, cuaca, calon pembeli, dan estimasi biaya."
              >
                <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0 text-center font-semibold text-[#252C24]">
                  {[
                    "Harga Bapanas",
                    "Serap Mitra",
                    "Cuaca 7 Hari",
                    "Biaya Kirim",
                  ].map((t) => (
                    <li key={t} className="rounded-lg bg-white py-1">
                      {t}
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel
                label="Kemampuan 3 · Evaluation"
                judul="Evaluasi Alternatif Penjualan"
                ikon="✓"
                bulat="bg-[#374631]"
                warna="bg-gradient-to-br from-[#374631] to-[#252C24] text-white"
                isi="Membandingkan opsi penjualan dari harga, kecocokan pembeli, lokasi, dan biaya untuk ditinjau petani."
              >
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2">
                  <div>
                    <span className="block uppercase opacity-75">
                      Validasi Akhir
                    </span>
                    <b>Margin &amp; Rute Optimal</b>
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#252C24]">
                    Siap Disetujui
                  </span>
                </div>
              </Panel>
            </div>

            <p className="mx-auto mb-0 mt-6 flex w-fit flex-wrap justify-center gap-3 rounded-2xl border border-[#EFEFEF] bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider shadow-sm">
              <span>Pahami Polanya.</span>
              <span>Hubungkan Datanya.</span>
              <span className="text-[#3F7F20] underline underline-offset-4">
                Optimalkan Panennya.
              </span>
            </p>
          </div>
        </section>

        <HargaPasar>
          <Judul
            judul={"Referensi Harga Pasar\nKomoditas"}
            isi="Lihat referensi harga komoditas berdasarkan wilayah, kategori harga, dan sumber data sebagai bahan pertimbangan dalam merencanakan penjualan hasil panen."
          />
        </HargaPasar>

        <section
          id="faq"
          className="relative flex flex-col justify-center overflow-hidden border-t border-[#EFEFEF] bg-white py-24 font-rubik text-[#252C24] md:py-28 lg:min-h-screen lg:py-32"
        >
          <Image
            src="/landing/ranting-1.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun-kanan pointer-events-none absolute -right-8 top-0 h-auto w-[260px] opacity-80 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[460px] lg:w-[600px]"
          />
          <Image
            src="/landing/ranting-2.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun pointer-events-none absolute -bottom-4 -left-10 h-auto w-[240px] -scale-x-100 opacity-70 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[420px] lg:w-[540px]"
          />

          <Image
            src="/landing/ranting-1.jpg"
            alt=""
            width={667}
            height={374}
            className="ayun pointer-events-none absolute -left-8 bottom-0 h-auto w-[260px] -scale-x-100 opacity-80 mix-blend-multiply [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_75%)] md:w-[460px] lg:w-[600px]"
          />

          {/* <Hiasan /> */}

          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-5xl">
            <Judul
              judul={"Punya Pertanyaan? Kami\nPunya Jawabannya."}
              isi="Penjelasan ringkas mengenai cara kerja AgriTrade Agent, peran petani, dan transparansi data yang digunakan."
            />

            <div className="grid grid-cols-1 items-start gap-2.5 lg:grid-cols-2 lg:gap-x-3">
              {TANYA.map(([kategori, tanya, jawab], i) => (
                <details
                  key={tanya}
                  name="faq"
                  open={i === 0}
                  className="group rounded-[20px] border border-[#EFEFEF] bg-white/90 px-4 py-3 shadow-sm open:border-[#57A530]/40"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#252C24] text-xs font-bold text-white">
                      0{i + 1}
                    </span>
                    <span className="flex-1">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#3F7F20]">
                        {kategori}
                      </span>
                      <span className="text-sm font-bold">{tanya}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F7F8F7] before:content-['+'] group-open:before:content-['−']"
                    />
                  </summary>
                  <p className="mb-0 ml-11 mt-3 border-t border-[#EFEFEF] pt-3 text-[13px] leading-relaxed text-[#3F4142]">
                    {jawab}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section
          id="cta"
          className="relative flex min-h-[78dvh] flex-col justify-center overflow-hidden border-t border-[#EFEFEF] bg-white py-12 font-rubik text-[#252C24] lg:py-20"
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
          <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px]">
            <Judul
              judul="Mulai Kenali Cara Kerja AgriTrade Agent"
              isi="Jelajahi simulasi perencanaan penjualan hasil panen dan pelajari bagaimana analisis harga pasar, informasi calon pembeli, serta estimasi biaya dapat digunakan sebagai bahan pertimbangan sebelum menjual hasil panen."
            />
            <div className="mx-auto flex w-full max-w-sm flex-col gap-2 rounded-[20px] border border-white/75 bg-white/55 p-3 text-center text-sm font-semibold shadow-md backdrop-blur-md sm:w-fit sm:max-w-none sm:flex-row sm:rounded-full sm:p-2">
              <a
                href="#ai-agent-showcase"
                className="rounded-full bg-[#3F7F20] px-6 py-3 text-white hover:bg-[#4A9128]"
              >
                Coba Simulasi →
              </a>
              <a
                href="#cara-kerja"
                className="rounded-full bg-white/75 px-6 py-3 hover:bg-white"
              >
                ↗ Pelajari Cara Kerja
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer
        id="footer"
        className="relative overflow-hidden bg-[#252C24] pb-6 pt-10 font-rubik text-white"
      >
        <Image
          src="/landing/fitur.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#252C24]/85 via-[#252C24]/95 to-[#252C24]"
        />
        <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
          <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
            <a href="#beranda" className="flex w-fit items-center gap-2">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-full bg-[#3F7F20]"
              >
                ⚘
              </span>
              <span className="flex flex-col leading-tight">
                <b>AgriTrade Agent</b>
                <span className="text-[11px] text-white/75">by ZYVORA</span>
              </span>
            </a>
            <nav
              aria-label="Navigasi Footer"
              className="flex flex-wrap justify-center gap-1 rounded-[20px] border border-white/15 bg-white/10 p-1.5 text-sm sm:rounded-full"
            >
              {[
                ["beranda", "Beranda"],
                ["tentang", "Tentang"],
                ["cara-kerja", "Cara Kerja"],
                ["fitur", "Fitur"],
                ["harga-pasar", "Harga Pasar"],
              ].map(([id, nama]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="rounded-full px-3 py-1.5 hover:bg-white/15"
                >
                  {nama}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <Link
                href="/masuk"
                className="rounded-full bg-[#3F7F20] px-5 py-2.5 text-sm font-semibold hover:bg-[#4A9128]"
              >
                Mulai Sekarang →
              </Link>
              <a
                href="#beranda"
                aria-label="Kembali ke atas"
                className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/10"
              >
                ↑
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 border-b border-white/10 py-6 text-sm text-white/80 md:flex-row md:items-center">
            <p className="m-0 max-w-lg leading-relaxed">
              AgriTrade Agent merupakan platform berbasis AI Agent dari ZYVORA
              yang membantu petani menganalisis peluang pasar, menemukan calon
              pembeli, dan merencanakan penjualan hasil panen berdasarkan
              informasi yang tersedia.
            </p>
            <div className="flex flex-wrap gap-4 font-medium">
              <a href="#ai-agent-showcase">Simulasi AI Agent</a>
              <a href="#faq">FAQ</a>
              <a href="#cta">Kontak</a>
              <a href="#footer">Kebijakan Privasi</a>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-6 text-xs text-white/75 sm:flex-row sm:justify-between">
            <p className="m-0">
              © 2026 ZYVORA · AgriTrade Agent. Tech League 2026, GDGoC IPB.
            </p>
            <p className="m-0">
              Prakiraan cuaca: BMKG.Harga: WFP, BPS, PIHPS Bank Indonesia, Badan
              Pangan Nasional.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
   
