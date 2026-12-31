// Foto profil, dengan inisial nama sebagai cadangan kalau belum ada foto.
export function Inisial({ nama, className = "" }: { nama: string; className?: string }) {
  const huruf = nama.trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
  return (
    <span role="img" aria-label={nama} className={`relative inline-flex overflow-hidden items-center justify-center bg-[#3F7F20] font-bold text-white ${className}`}>
      {huruf}
      {/* Tanpa foto, rute menjawab 404 dan gambar beralt kosong tidak tampil. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/profil/foto" alt="" className="absolute inset-0 h-full w-full rounded-full object-cover" />
    </span>
  );
}
