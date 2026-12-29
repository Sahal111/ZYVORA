// Inisial nama sebagai pengganti foto profil (aplikasi belum punya unggah foto).
export function Inisial({ nama, className = "" }: { nama: string; className?: string }) {
  const huruf = nama.trim().split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
  return (
    <span role="img" aria-label={nama} className={`inline-flex items-center justify-center bg-[#3F7F20] font-bold text-white ${className}`}>
      {huruf}
    </span>
  );
}
