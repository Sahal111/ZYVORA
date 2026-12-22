// Papan peringkat kota. Angka di sini adalah CONTOH dari keluaran estimate_net_return pada uji 22 Des 2026
// (2.000 kg cabai merah keriting, harga 15 Nov 2026). Saat tersambung ke agen, angka dibaca dari hasil tool, bukan ditulis tangan (DEC-008).
const RUPIAH = (n: number) => "Rp" + n.toLocaleString("id-ID");

const BARIS = [
  { kota: "Kota Bandung", net: 70697, usulan: 70500, bawahMinimal: false },
  { kota: "Kota Bogor", net: 53900, usulan: 54000, bawahMinimal: false },
  { kota: "Kota Tasikmalaya", net: 53850, usulan: 54000, bawahMinimal: false },
  { kota: "Kota Jakarta Timur", net: 48717, usulan: 50000, bawahMinimal: true },
];
const MAKS = Math.max(...BARIS.map((b) => b.net));

export function PapanHarga({ judul = true }: { judul?: boolean }) {
  return (
    <figure className="m-0">
      {judul && (
        <figcaption className="mb-4 font-display text-lg font-semibold leading-snug">
          Pendapatan bersih per kg untuk 2.000 kg cabai merah keriting
        </figcaption>
      )}
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {BARIS.map((b, i) => (
          <li key={b.kota} className="grid grid-cols-[1fr_auto] items-end gap-x-4 gap-y-1">
            <span className="text-sm font-medium">{b.kota}</span>
            <span className={`angka text-right text-xl font-bold ${i === 0 ? "text-cabai" : ""}`}>
              {RUPIAH(b.net)}
              <span className="text-sm font-medium text-tanah">/kg</span>
            </span>
            <div
              className="col-span-2 h-2.5 rounded-full bg-garis"
              role="img"
              aria-label={`${b.kota}: ${RUPIAH(b.net)} per kg`}
            >
              <div
                className={`batang h-full rounded-full ${i === 0 ? "bg-cabai" : "bg-daun-2"}`}
                style={{ width: `${(b.net / MAKS) * 100}%`, animationDelay: `${200 + i * 120}ms` }}
              />
            </div>
            <span className="col-span-2 text-xs text-tanah">
              Harga usulan {RUPIAH(b.usulan)}/kg
              {b.bawahMinimal && (
                <strong className="ml-2 rounded bg-rawit-muda px-1.5 py-0.5 font-semibold text-daun">
                  di bawah harga minimal Anda (Rp50.000)
                </strong>
              )}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs leading-relaxed text-tanah">
        Indikatif. Memakai harga eceran 15 November 2026; susut, faktor grosir, dan ongkos angkut masih angka contoh.
      </p>
    </figure>
  );
}
