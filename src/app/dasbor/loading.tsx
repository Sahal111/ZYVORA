// Tampil seketika saat pindah halaman, sementara data diambil.
export default function Memuat() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="mx-auto flex w-full max-w-[1360px] animate-pulse flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4">
        <div className="flex flex-col gap-2">
          <div className="h-8 w-56 rounded-xl bg-[#F6F8F5]" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-[#F6F8F5]" />
        </div>
        <div className="flex gap-3">
          <div className="h-9 w-32 rounded-full bg-[#F6F8F5]" />
          <div className="h-9 w-40 rounded-full bg-[#E5E8E3]" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-28 rounded-[20px] ${i === 4 ? "bg-[#161917]/15" : "bg-[#F6F8F5]"}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-80 rounded-[20px] bg-[#F6F8F5] lg:col-span-8" />
        <div className="h-80 rounded-[20px] bg-[#F6F8F5] lg:col-span-4" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-72 rounded-[20px] bg-[#F6F8F5] lg:col-span-5" />
        <div className="h-72 rounded-[20px] bg-[#F6F8F5] lg:col-span-7" />
      </div>
    </div>
  );
}
