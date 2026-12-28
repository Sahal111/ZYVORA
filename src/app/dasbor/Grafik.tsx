// Dua grafik dasbor, tanpa pustaka: batang HTML dan garis SVG.
const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

export type BarisStok = { nama: string; bebas: number; dialokasikan: number; belum: number };

const BAGIAN = [
  ["bebas", "Siap, belum dipesan", "bg-[#57A530]"],
  ["dialokasikan", "Sudah dipesan", "bg-[#252C24]"],
  ["belum", "Belum dipanen", "bg-[#ACB3AB]"],
] as const;

export function GrafikStok({ baris }: { baris: BarisStok[] }) {
  const maks = Math.max(1, ...baris.map((b) => b.bebas + b.dialokasikan + b.belum));
  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex flex-wrap gap-3">
        {BAGIAN.map(([k, label, warna]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${warna}`} />
            {label}
          </span>
        ))}
      </div>
      {baris.map((b) => (
        <div key={b.nama}>
          <div className="mb-1 flex justify-between gap-2">
            <b>{b.nama}</b>
            <span className="tabular-nums">{(b.bebas + b.dialokasikan + b.belum).toLocaleString("id-ID")} kg</span>
          </div>
          <div className="flex h-4 overflow-hidden rounded-full bg-[#F7F8F7]">
            {BAGIAN.map(([k, label, warna]) =>
              b[k] > 0 ? (
                <span key={k} className={warna} style={{ width: `${(b[k] / maks) * 100}%` }} title={`${label}: ${b[k].toLocaleString("id-ID")} kg`} />
              ) : null,
            )}
          </div>
          <span className="sr-only">{BAGIAN.map(([k, label]) => `${label} ${b[k]} kg`).join(", ")}</span>
        </div>
      ))}
    </div>
  );
}
