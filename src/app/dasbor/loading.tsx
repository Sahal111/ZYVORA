import { IndikatorMemuat } from "@/components/Notifikasi";

// Tampil seketika saat pindah halaman, sementara data diambil.
export default function Memuat() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="relative mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* Kapsul indikator memuat selaras notifikasi obsidian */}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex justify-center sm:inset-x-auto sm:bottom-5 sm:right-5 sm:justify-end">
        <IndikatorMemuat label="Memuat halaman…" />
      </div>

      <div className="flex animate-pulse flex-wrap items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-52 rounded-xl bg-[#F6F8F5] ring-1 ring-inset ring-[#E5E8E3]/60" />
          <div className="h-4 w-72 max-w-full rounded-lg bg-[#F6F8F5]" />
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-48 rounded-full bg-white ring-1 ring-inset ring-[#E5E8E3]" />
          <div className="hidden h-9 w-36 rounded-full bg-[#161917]/15 sm:block" />
        </div>
      </div>

      <div className="grid animate-pulse grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`flex h-24 flex-col justify-between rounded-[20px] p-4 sm:h-28 ${
              i === 4
                ? "col-span-2 bg-[#161917]/90 lg:col-span-1"
                : "bg-white ring-1 ring-inset ring-[#E5E8E3]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`h-3 w-20 rounded-full ${i === 4 ? "bg-white/20" : "bg-[#E5E8E3]/70"}`}
              />
              <div
                className={`h-7 w-7 rounded-full ${i === 4 ? "bg-[#3D8B40]/60" : "bg-[#F6F8F5]"}`}
              />
            </div>
            <div
              className={`h-6 w-24 rounded-lg ${i === 4 ? "bg-white/25" : "bg-[#F6F8F5]"}`}
            />
          </div>
        ))}
      </div>

      <div className="grid animate-pulse grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-72 rounded-[20px] bg-white p-5 ring-1 ring-inset ring-[#E5E8E3] lg:col-span-8">
          <div className="mb-4 h-5 w-44 rounded-lg bg-[#F6F8F5]" />
          <div className="h-52 rounded-2xl bg-[#F6F8F5]/80" />
        </div>
        <div className="h-72 rounded-[20px] bg-white p-5 ring-1 ring-inset ring-[#E5E8E3] lg:col-span-4">
          <div className="mb-4 h-5 w-36 rounded-lg bg-[#F6F8F5]" />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2, 3].map((r) => (
              <div key={r} className="h-11 rounded-xl bg-[#F6F8F5]/80" />
            ))}
          </div>
        </div>
      </div>

      <div className="grid animate-pulse grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-56 rounded-[20px] bg-white ring-1 ring-inset ring-[#E5E8E3] lg:col-span-5" />
        <div className="h-56 rounded-[20px] bg-white ring-1 ring-inset ring-[#E5E8E3] lg:col-span-7" />
      </div>
    </div>
  );
}
