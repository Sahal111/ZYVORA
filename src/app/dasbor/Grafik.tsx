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

export function GrafikHarga({ seri }: { seri: { month: string; price: number }[] }) {
  const harga = seri.map((s) => s.price);
  const min = Math.min(...harga);
  const rentang = Math.max(...harga) - min || 1;
  const x = (i: number) => 20 + (seri.length === 1 ? 290 : (i * 580) / (seri.length - 1));
  const y = (v: number) => 170 - ((v - min) / rentang) * 140;
  const garis = seri.map((s, i) => `${x(i)},${y(s.price)}`).join(" ");
  const bulan = (m: string) => new Date(`${m}-01`).toLocaleDateString("id-ID", { month: "short", year: "2-digit", timeZone: "UTC" });
  const akhir = seri[seri.length - 1];
  return (
    <figure className="m-0">
      <p className="m-0 text-2xl font-bold tabular-nums">
        {rp(akhir.price)}
        <span className="text-xs font-medium text-[#3F4142]"> /kg, {bulan(akhir.month)}</span>
      </p>
      <svg viewBox="0 0 620 200" role="img" aria-label={`Harga per bulan dari ${bulan(seri[0].month)} sampai ${bulan(akhir.month)}`} className="mt-2 w-full" fontSize="12" fill="#3F4142">
        <polygon points={`${x(0)},180 ${garis} ${x(seri.length - 1)},180`} fill="#57A530" opacity=".12" />
        <polyline points={garis} fill="none" stroke="#3F7F20" strokeWidth="3" strokeLinejoin="round" />
        {seri.map((s, i) => (
          <circle key={s.month} cx={x(i)} cy={y(s.price)} r="4" fill="#fff" stroke="#3F7F20" strokeWidth="2">
            <title>{`${bulan(s.month)}: ${rp(s.price)}`}</title>
          </circle>
        ))}
        <text x="12" y="196">{bulan(seri[0].month)}</text>
        <text x="608" y="196" textAnchor="end">{bulan(akhir.month)}</text>
      </svg>
      <figcaption className="text-xs text-[#3F4142]">
        Terendah {rp(min)}, tertinggi {rp(Math.max(...harga))}
      </figcaption>
    </figure>
  );
}
