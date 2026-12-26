import Image from "next/image";
import Link from "next/link";
import { muatPanen, ringkasPanen } from "@/lib/panen";
import { daftarProspek, hariIni } from "@/lib/prospek";
import { currentFarmer, requireUser } from "../session";

// const KARTU = [
//   ["Hasil Panen", "1.450 kg", "5 komoditas", "3 blok aktif", "◔"],
//   ["Siap Jual", "850 kg", "59% siap", "600 kg proses", "✓"],
//   ["Jaringan Pembeli", "12 Mitra", "Terverifikasi", "8 aktif minggu ini", "♙"],
//   ["Penawaran Aktif", "5 Penawaran", "3 perlu tinjau", "2 disetujui", "◇"],
//   ["Referensi Pasar", "Rp 38.500", "Produsen", "Cabai Rawit/kg", "↗"],
// ];

const PANEL =
  "rounded-[20px] border border-[#EFEFEF] bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)]";

const HARI = [
  "17 Des",
  "18 Des",
  "19 Des",
  "20 Des",
  "21 Des",
  "22 Des",
  "23 Des",
];
const PANEN = [105, 195, 278, 316, 383, 398, 435];
const SERAPAN = [68, 142, 210, 250, 315, 325, 382];
const titik = (v: number, i: number) => `${60 + i * 90},${200 - v * 0.4}`;

const TUGAS = [
  ["Tinjau 2 penawaran baru", "Penawaran", "◇", "/dasbor/penawaran"],
  ["Sortir 120 kg tomat sayur", "Panen", "◔", "/dasbor/data-panen"],
  ["Konfirmasi kirim Blok A", "Jadwal", "⛟", "/dasbor/jadwal-pengiriman"],
  ["Cek harga Cabai Rawit", "Pasar", "∿", "/dasbor/analisis-pasar"],
];

const STATUS = [
  [
    "Siap Jual",
    "Cabai Rawit, Bawang Merah, Tomat",
    "850 kg",
    "59% total",
    "bg-[#57A530]",
  ],
  [
    "Sortir & Kemas",
    "Blok A & Gudang Cikajang",
    "380 kg",
    "26% total",
    "bg-[#121315]",
  ],
  [
    "Dalam Pertumbuhan",
    "Estimasi panen 5 hari lagi",
    "220 kg",
    "15% total",
    "bg-[#ACB3AB]",
  ],
];

const BLOK = [
  [
    "A",
    "Blok A · Cikajang",
    "Cabai Rawit (1,2 Ha)",
    "Gudang Sortir 1",
    "Koperasi Tani (Bdg)",
    "64 km",
    "bg-[#3F7F20]",
  ],
  [
    "B",
    "Blok B · Cisurupan",
    "Bawang Merah (0,8 Ha)",
    "Gudang Kering",
    "PD Grosir (Bdg)",
    "58 km",
    "bg-[#252C24]",
  ],
];

const PASAR = [
  ["Cabai Rawit Merah", "Rp 38.500", "Rp 45.200", "Rp 52.000", "+4,2%"],
  ["Bawang Merah", "Rp 29.400", "Rp 34.800", "Rp 39.500", "+1,8%"],
  ["Tomat Sayur", "Rp 11.200", "Rp 14.000", "Rp 17.500", "-2,1%"],
];

export default async function Dasbor() {
  await requireUser();
   const petani = await currentFarmer();
   const [lots, prospek] = petani
     ? await Promise.all([muatPanen(petani.id), daftarProspek(petani.id)])
     : [[], []];
   const panen = ringkasPanen(lots);
   const dipetik = lots.filter(
     (l) => l.status === "siap" || l.status === "selesai",
   );
   const calon = prospek.filter((p) => p.status !== "tidak_berminat");
   const tawaran = prospek
     .flatMap((p) => p.prospect_offers)
     .filter(
       (o) =>
         o.is_current && o.status !== "ditolak" && o.status !== "kesepakatan",
     );
   const kg = (n: number) => `${n.toLocaleString("id-ID")} kg`;
   const kartu = [
     [
       "Hasil Panen",
       kg(dipetik.reduce((n, l) => n + l.volume_kg, 0)),
       `${new Set(dipetik.map((l) => l.commodity.toLowerCase())).size} komoditas`,
       `${dipetik.length} lot dipetik`,
       "◔",
     ],
     [
       "Siap Jual",
       kg(panen.siap),
       `${kg(panen.bebas)} bebas`,
       `${kg(panen.estimasi)} belum panen`,
       "✓",
     ],
     [
       "Jaringan Pembeli",
       `${calon.length} Prospek`,
       `${calon.filter((p) => p.status === "berminat").length} berminat`,
       `${calon.filter((p) => p.phone || p.email).length} ada kontak`,
       "♙",
     ],
     [
       "Penawaran Aktif",
       `${tawaran.length} Penawaran`,
       `${tawaran.filter((o) => o.status === "persetujuan").length} perlu tinjau`,
       `${tawaran.filter((o) => o.status === "disetujui").length} disetujui`,
       "◇",
     ],
     ["Referensi Pasar", "Rp 38.500", "Data contoh", "Cabai Rawit/kg", "↗"],
   ];
   return (
     <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
       <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-4">
         <div>
           <h1 className="m-0 font-rubik text-[26px] font-bold leading-tight">
             Selamat pagi
             {petani &&
               `, ${petani.name.replace(/\s*\(.*\)$/, "").split(" ")[0]}`}
             !
           </h1>
           <p className="m-0 mt-1 text-sm text-[#3F4142]">
             Ringkasan kondisi usaha tani, kesiapan panen, dan aktivitas
             penjualan.
           </p>
         </div>
         <div className="flex flex-wrap items-center gap-3 text-sm">
           <span className="rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-4 py-2 font-medium">
             🗓{" "}
             {new Date(hariIni()).toLocaleDateString("id-ID", {
               dateStyle: "medium",
               timeZone: "UTC",
             })}
           </span>
           <Link
             href="/dasbor/ai-agent"
             className="flex items-center gap-2 rounded-full bg-[#121315] py-1.5 pl-5 pr-1.5 font-semibold text-white shadow-md"
           >
             Jalankan AI Agent
             <span
               aria-hidden="true"
               className="flex size-7 items-center justify-center rounded-full bg-[#57A530]"
             >
               →
             </span>
           </Link>
         </div>
       </header>

       {!petani && (
         <Link
           href="/profil"
           className="rounded-[20px] border border-[#57A530]/50 bg-[#57A530]/10 px-5 py-4 text-sm font-semibold"
         >
           Lengkapi identitas dan hasil panen Anda agar AI Agent bisa membantu →
         </Link>
       )}

       <section
         aria-label="Ringkasan Metrik"
         className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
       >
         {kartu.map(([judul, nilai, lencana, ket, ikon], i) => {
           const gelap = i === 4;
           return (
             <article
               key={judul}
               className={`group flex flex-col gap-3 rounded-[20px] border p-4 shadow-sm transition-all duration-200 hover:border-[#57A530]/50 hover:shadow-[0_8px_24px_rgba(18,19,21,0.07)] ${gelap ? "border-[#252C24] bg-gradient-to-br from-[#121315] to-[#374631] text-white" : "border-[#EFEFEF] bg-[radial-gradient(140px_circle_at_92%_8%,rgba(87,165,48,0.08),transparent_72%)]"}`}
             >
               <div className="flex items-center justify-between gap-2">
                 <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                   {judul}
                 </span>
                 <span
                   aria-hidden="true"
                   className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white transition-colors ${i === 1 || gelap ? "bg-[#57A530]" : "bg-[#121315] group-hover:bg-[#57A530]"}`}
                 >
                   {ikon}
                 </span>
               </div>
               <p className="m-0 whitespace-nowrap text-xl font-bold tabular-nums">
                 {nilai}
               </p>
               <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                 <span
                   className={`rounded-full border px-2.5 py-0.5 font-semibold ${gelap ? "border-white/30 bg-white/10" : i === 3 ? "border-[#EFEFEF] bg-[#F7F8F7]" : "border-[#57A530]/25 bg-[#57A530]/5 text-[#3F7F20]"}`}
                 >
                   {lencana}
                 </span>
                 <span className="opacity-80">{ket}</span>
               </div>
             </article>
           );
         })}
       </section>

       <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr]">
         <section className={`${PANEL} flex flex-col gap-4`}>
           <div className="flex flex-wrap items-start justify-between gap-2">
             <div>
               <h2 className="m-0 font-rubik text-base">
                 Tren Panen &amp; Penyerapan
               </h2>
               <p className="m-0 text-xs text-[#3F4142]">
                 Volume panen harian vs serapan jaringan pembeli (7 hari)
               </p>
             </div>
             <div className="flex items-center gap-3 text-xs">
               <span>
                 <span className="text-[#57A530]">●</span> Panen
               </span>
               <span>● Serapan</span>
               <span className="rounded-full bg-[#F7F8F7] px-3 py-1 font-semibold">
                 DATA DEMO
               </span>
             </div>
           </div>

           <div className="flex-1 overflow-x-auto">
             <svg
               viewBox="0 0 620 240"
               role="img"
               aria-label="Grafik panen dan serapan 17 sampai 23 Desember"
               className="w-full min-w-[520px]"
               fontSize="12"
               fill="#3F4142"
             >
               <defs>
                 <linearGradient id="isi" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0" stopColor="#57A530" stopOpacity=".2" />
                   <stop offset="1" stopColor="#57A530" stopOpacity="0" />
                 </linearGradient>
               </defs>
               {[0, 150, 300, 450].map((v) => (
                 <g key={v}>
                   <path
                     d={`M45 ${200 - v * 0.4}H610`}
                     stroke="#EFEFEF"
                     strokeDasharray="4 4"
                   />
                   <text x="38" y={204 - v * 0.4} textAnchor="end">
                     {v || "0 kg"}
                   </text>
                 </g>
               ))}
               <polygon
                 points={`60,200 ${PANEN.map(titik).join(" ")} 600,200`}
                 fill="url(#isi)"
               />
               <polyline
                 points={PANEN.map(titik).join(" ")}
                 fill="none"
                 stroke="#3F7F20"
                 strokeWidth="3"
                 strokeLinejoin="round"
               />
               <polyline
                 points={SERAPAN.map(titik).join(" ")}
                 fill="none"
                 stroke="#121315"
                 strokeWidth="2"
                 strokeDasharray="5 4"
               />
               {PANEN.map((v, i) => (
                 <g key={HARI[i]}>
                   <circle
                     cx={60 + i * 90}
                     cy={200 - v * 0.4}
                     r="4.5"
                     fill="#fff"
                     stroke="#3F7F20"
                     strokeWidth="2"
                   />
                   <text
                     x={60 + i * 90}
                     y="228"
                     textAnchor="middle"
                     fontWeight="600"
                   >
                     {HARI[i]}
                   </text>
                 </g>
               ))}
               <rect
                 x="545"
                 y="2"
                 width="70"
                 height="20"
                 rx="10"
                 fill="#121315"
               />
               <text
                 x="580"
                 y="16"
                 textAnchor="middle"
                 fill="#fff"
                 fontWeight="700"
               >
                 410 kg
               </text>
             </svg>
           </div>

           <div className="grid gap-4 border-t border-[#EFEFEF] pt-4 text-xs md:grid-cols-2">
             <div className="flex items-center gap-3">
               <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(#252C24_0_42%,#374631_42%_66%,#57A530_66%)]">
                 <div className="flex size-12 flex-col items-center justify-center rounded-full bg-white">
                   <b>1.450</b>
                   <span>kg</span>
                 </div>
               </div>
               <div className="flex-1">
                 <div className="flex justify-between">
                   <b className="text-sm">Hasil Panen</b>
                   <Link
                     href="/dasbor/data-panen"
                     className="font-semibold text-[#3F7F20]"
                   >
                     Data Panen →
                   </Link>
                 </div>
                 {[
                   ["Cabai Rawit", "610 kg", "42%"],
                   ["Bawang Merah", "350 kg", "24%"],
                   ["Tomat & Lainnya", "490 kg", "34%"],
                 ].map(([n, kg, persen]) => (
                   <p key={n} className="m-0 mt-1 flex justify-between gap-2">
                     <span>● {n}</span>
                     <span>
                       <b>{kg}</b> ({persen})
                     </span>
                   </p>
                 ))}
               </div>
             </div>
             <div className="md:border-l md:border-[#EFEFEF] md:pl-4">
               <div className="flex justify-between">
                 <b className="text-sm">Pembeli &amp; Penawaran</b>
                 <Link
                   href="/dasbor/penawaran"
                   className="font-semibold text-[#3F7F20]"
                 >
                   Penawaran →
                 </Link>
               </div>
               <div className="my-2 grid grid-cols-3 divide-x divide-[#EFEFEF] rounded-xl border border-[#EFEFEF] bg-[#F7F8F7] py-1.5 text-center">
                 {[
                   ["4", "Koperasi"],
                   ["5", "Grosir"],
                   ["3", "Pasar"],
                 ].map(([n, l]) => (
                   <div key={l}>
                     <b className="block">{n}</b>
                     {l}
                   </div>
                 ))}
               </div>
               <p className="m-0 flex justify-between">
                 Menunggu persetujuan
                 <span className="rounded-full border border-[#57A530]/25 bg-[#57A530]/5 px-2 font-semibold text-[#3F7F20]">
                   2 penawaran
                 </span>
               </p>
               <p className="m-0 mt-2 flex justify-between">
                 Penawaran tertinggi<b>Rp 41.000/kg</b>
               </p>
             </div>
           </div>
         </section>

         <div className="flex flex-col gap-4">
           <section className={PANEL}>
             <div className="flex items-start justify-between">
               <div>
                 <h2 className="m-0 font-rubik text-sm">
                   Perlu Ditindaklanjuti
                 </h2>
                 <p className="m-0 text-xs text-[#3F4142]">
                   Prioritas tindakan &amp; akses menu
                 </p>
               </div>
               <span className="rounded-full bg-[#F7F8F7] px-3 py-1 text-xs font-semibold">
                 <span className="text-[#57A530]">●</span> 4 Tugas
               </span>
             </div>
             <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-xs font-semibold">
               {TUGAS.map(([tugas, menu, ikon, href], i) => (
                 <li key={tugas}>
                   <Link
                     href={href}
                     className={`flex items-center gap-2 rounded-xl border p-1.5 transition-all hover:translate-x-0.5 hover:border-[#57A530]/55 ${i ? "border-[#EFEFEF] bg-[#F7F8F7]" : "border-[#57A530]/30 bg-[#57A530]/5"}`}
                   >
                     <span
                       aria-hidden="true"
                       className={`flex size-6 items-center justify-center rounded-full ${i ? "bg-white" : "bg-[#57A530] text-white"}`}
                     >
                       {ikon}
                     </span>
                     <span className="flex-1">{tugas}</span>
                     <span className={i ? "text-[#3F4142]" : "text-[#3F7F20]"}>
                       {menu}→
                     </span>
                   </Link>
                 </li>
               ))}
             </ul>
             <Link
               href="/dasbor/ai-agent"
               className="mt-2 flex items-center justify-between rounded-full bg-[#121315] py-1 pl-3 pr-1 text-xs font-semibold text-white"
             >
               ✳ Buka AI Agent
               <span
                 aria-hidden="true"
                 className="flex size-6 items-center justify-center rounded-full bg-[#57A530]"
               >
                 →
               </span>
             </Link>
           </section>

           <section className={PANEL}>
             <div className="flex items-start justify-between">
               <div>
                 <h2 className="m-0 font-rubik text-sm">
                   Status Kesiapan Panen
                 </h2>
                 <p className="m-0 text-xs text-[#3F4142]">
                   Klasifikasi stok kebun &amp; gudang
                 </p>
               </div>
               <Link
                 href="/dasbor/data-panen"
                 className="rounded-full bg-[#F7F8F7] px-3 py-1 text-xs font-semibold"
               >
                 Detail →
               </Link>
             </div>
             <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-xs">
               {STATUS.map(([judul, ket, kg, persen, warna], i) => (
                 <li
                   key={judul}
                   className={`flex justify-between gap-2 rounded-xl border p-2.5 ${i ? "border-[#EFEFEF] bg-[#F7F8F7]" : "border-[#57A530]/30 bg-[#57A530]/5"}`}
                 >
                   <div>
                     <b className="flex items-center gap-1.5">
                       <span className={`size-1.5 rounded-full ${warna}`} />
                       {judul}
                     </b>
                     <span className="text-[#3F4142]">{ket}</span>
                   </div>
                   <div className="shrink-0 text-right">
                     <b
                       className={`block text-sm ${i ? "" : "text-[#3F7F20]"}`}
                     >
                       {kg}
                     </b>
                     {persen}
                   </div>
                 </li>
               ))}
             </ul>
           </section>
         </div>
       </div>
       <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_3fr]">
         <section className={PANEL}>
           <div className="flex flex-wrap items-start justify-between gap-2">
             <div>
               <h2 className="m-0 font-rubik text-base">
                 Lokasi Lahan &amp; Distribusi
               </h2>
               <p className="m-0 text-xs text-[#3F4142]">
                 Kab. Garut, Jabar · Titik panen &amp; rute terverifikasi
               </p>
             </div>
             <div className="flex gap-2 text-xs font-semibold">
               <span className="rounded-full bg-[#F7F8F7] px-2.5 py-1">
                 2,0 Ha
               </span>
               <span className="rounded-full border border-[#57A530]/25 bg-[#57A530]/5 px-2.5 py-1 text-[#3F7F20]">
                 ● Rute Valid
               </span>
             </div>
           </div>

           <div className="relative mt-3 h-40 overflow-hidden rounded-xl">
             <Image
               src="/landing/peta.jpg"
               alt="Peta lahan dan rute distribusi"
               fill
               sizes="(min-width: 1280px) 420px, 100vw"
               className="object-cover"
             />
             <span className="absolute bottom-2 left-2 rounded-full bg-white px-3 py-1 text-xs font-semibold">
               <span className="text-[#57A530]">●</span> Kab. Garut → Bandung
             </span>
             <span className="absolute bottom-2 right-2 rounded-full bg-white px-3 py-1 text-xs font-semibold">
               58–64 km
             </span>
           </div>

           <ul className="m-0 mt-2 list-none space-y-2 p-0 text-xs">
             {BLOK.map(([huruf, blok, tanaman, asal, tujuan, jarak, warna]) => (
               <li
                 key={huruf}
                 className="rounded-xl border border-[#EFEFEF] bg-[#F7F8F7] p-2.5"
               >
                 <p className="m-0 flex flex-wrap items-center gap-1.5">
                   <span
                     className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold text-white ${warna}`}
                   >
                     {huruf}
                   </span>
                   <b>{blok}</b> · {tanaman}
                 </p>
                 <p className="m-0 mt-1">
                   {asal} → <b>{tujuan}</b>{" "}
                   <b className="text-[#3F7F20]">{jarak}</b>
                 </p>
               </li>
             ))}
           </ul>
         </section>

         <section className={`${PANEL} flex flex-col`}>
           <div className="flex flex-wrap items-start justify-between gap-2">
             <div>
               <h2 className="m-0 font-rubik text-base">
                 Ringkasan Analisis Pasar
               </h2>
               <p className="m-0 text-xs text-[#3F4142]">
                 Produsen (Bapanas), Grosir (PIHPS), Eceran (Bapanas)
               </p>
             </div>
             <div className="flex gap-2 text-xs font-semibold">
               <span className="rounded-full bg-[#F7F8F7] px-3 py-1.5">
                 DATA DEMO
               </span>
               <Link
                 href="/dasbor/analisis-pasar"
                 className="rounded-full bg-[#121315] px-3 py-1.5 text-white"
               >
                 Analisis Pasar →
               </Link>
             </div>
           </div>

           <div className="mt-4 overflow-x-auto">
             <table className="w-full min-w-[480px] text-right text-sm">
               <thead className="text-[11px] uppercase tracking-wider text-[#3F4142]">
                 <tr>
                   {[
                     "Komoditas",
                     "Produsen",
                     "Grosir",
                     "Eceran",
                     "Tren 7H",
                   ].map((h, i) => (
                     <th key={h} className={`pb-2 ${i ? "" : "text-left"}`}>
                       {h}
                     </th>
                   ))}
                 </tr>
               </thead>
               <tbody>
                 {PASAR.map(([nama, produsen, grosir, eceran, tren], i) => (
                   <tr key={nama} className="border-t border-[#EFEFEF]">
                     <td className="py-3.5 text-left font-semibold">
                       <span className={i === 2 ? "text-[#57A530]" : ""}>
                         ●
                       </span>{" "}
                       {nama}
                     </td>
                     <td className="font-bold">{produsen}</td>
                     <td>{grosir}</td>
                     <td>{eceran}</td>
                     <td>
                       <span
                         className={`rounded-full px-2 py-0.5 text-xs font-bold ${tren.startsWith("-") ? "bg-[#C62828]/10 text-[#C62828]" : "bg-[#57A530]/10 text-[#3F7F20]"}`}
                       >
                         {tren}
                       </span>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>

           <div className="mt-auto flex flex-wrap justify-between gap-2 rounded-xl border border-[#EFEFEF] bg-[#F7F8F7] px-3 py-2 text-xs">
             <span>
               Sumber: <b>Bapanas &amp; PIHPS</b> · Diperbarui 23 Des 2026
             </span>
             <span>Harga eceran bukan harga yang diterima petani</span>
           </div>
         </section>
       </div>
     </main>
   );
}
