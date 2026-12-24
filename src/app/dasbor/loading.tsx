// Tampil seketika saat pindah halaman, sementara data diambil.
export default function Memuat() {
  return (
    <div role="status" aria-label="Memuat halaman" className="mx-auto flex w-full max-w-[1360px] animate-pulse flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-10 w-64 rounded-xl bg-[#F1F2F1]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-36 rounded-[20px] bg-[#F1F2F1]" />)}
      </div>
      <div className="h-80 rounded-[20px] bg-[#F1F2F1]" />
    </div>
  );
}
