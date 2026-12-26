import Link from "next/link";

export const metadata = { title: "Ketentuan & Privasi | AgriTrade Agent" };

const BAGIAN = [
  ["Data yang disimpan", "Nama, email, nomor telepon, wilayah, data lahan dan panen, calon pembeli, penawaran, jadwal, serta pertanyaan Anda ke AI Agent."],
  ["Layanan pihak lain", "Data disimpan di Supabase. Pertanyaan ke AI Agent dan draf penawaran diproses Google Gemini. Pencarian calon pembeli memakai Google Maps lewat Apify. Prakiraan cuaca berasal dari BMKG."],
  ["Pengiriman pesan", "Aplikasi tidak mengirim pesan ke pembeli sendiri. Anda yang mengirimnya lewat WhatsApp atau email."],
  ["Pilihan Anda", "Penggunaan lokasi lahan dapat dimatikan di halaman Pengaturan."],
  ["Ketentuan pemakaian", "Harga, peringkat kota, dan saran AI bersifat indikatif, bukan jaminan pendapatan. Keputusan jual tetap di tangan Anda."],
];

export default function Privasi() {
  return (
    <main className="mx-auto max-w-[65ch] px-4 py-12 font-rubik text-[#121315]">
      <h1 className="text-2xl font-bold">Ketentuan &amp; Privasi</h1>
      <p className="mt-2 text-sm text-[#3F4142]">AgriTrade Agent adalah prototipe karya lomba dan masih dikembangkan.</p>
      {BAGIAN.map(([judul, isi]) => (
        <section key={judul} className="mt-6">
          <h2 className="text-base font-bold">{judul}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#3F4142]">{isi}</p>
        </section>
      ))}
      <Link href="/" className="mt-8 inline-block text-sm font-semibold text-[#3F7F20] underline">Kembali ke beranda</Link>
    </main>
  );
}
