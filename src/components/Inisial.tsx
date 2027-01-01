// Foto profil, dengan inisial nama sebagai cadangan kalau belum ada foto.
export function Inisial({
  nama,
  className = "",
  rounded = "rounded-full",
}: {
  nama: string;
  className?: string;
  rounded?: string;
}) {
  const huruf = nama.trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
  return (
    <span
      role="img"
      aria-label={nama}
      className={`relative inline-flex overflow-hidden items-center justify-center bg-[#27642A] font-bold text-white ${rounded} ${className}`}
    >
      {huruf}
      {/* Tanpa foto, rute menjawab 404 dan gambar beralt kosong tidak tampil. */}
      {/* Latar CSS: kalau foto 404, inisial tetap bersih (Safari menggambar ikon "?" untuk <img> yang gagal). */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 ${rounded} bg-[url(/profil/foto)] bg-cover bg-center`}
      />
    </span>
  );
}
