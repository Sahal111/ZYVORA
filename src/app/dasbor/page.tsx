import { PapanHarga } from "@/components/PapanHarga";
import { requireFarmer } from "../session";

// Semua angka di halaman ini adalah CONTOH dari uji sungguhan 22 Des 2026 (run 273bc17f, fixture BMKG 20 Des 2026).
// Tersambung ke handler T-016 di langkah berikutnya; saat itu angka dibaca dari hasil tool (DEC-008).
const CUACA = [
  { label: "Hari ini", hari: "Minggu", suhu: "22 sampai 23°C", hujan: 0 },
  { label: "Besok", hari: "Senin", suhu: "22 sampai 24°C", hujan: 3 },
  { label: "Lusa", hari: "Selasa", suhu: "20 sampai 30°C", hujan: 0 },
];

const LANGKAH = [
  { nama: "estimate_net_return", detik: "1,2", ket: "Peringkat empat kota" },
  {
    nama: "list_buyers",
    detik: "0,2",
    ket: "Pembeli Bandung yang muat 2.000 kg",
  },
  {
    nama: "create_offer_draft",
    detik: "1,0",
    ket: "Draf penawaran Rp70.500/kg",
  },
  {
    nama: "send_offer",
    detik: null,
    ket: "Berhenti di gerbang, menunggu Anda",
  },
];

const PANEL = "rounded-2xl bg-kertas p-6 shadow-[0_1px_0_var(--color-garis)]";

export default async function Dasbor() {
  const petani = await requireFarmer();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
      <p className="m-0 mb-8 rounded-xl bg-rawit-muda px-4 py-3 text-sm leading-relaxed">
        <strong>Tampilan contoh.</strong> Data berasal dari uji 20 sampai 22
        Desember 2026 dan belum tersambung ke agen.
      </p>

      <header>
        <h1 className="text-4xl font-bold sm:text-5xl">
          Selamat datang, {petani.name.replace(/\s*\(.*\)$/, "")}.
        </h1>
        <p className="mt-2 text-tanah">
          Satu penawaran menunggu keputusan Anda.
        </p>
      </header>

      <section aria-labelledby="tanya" className={`${PANEL} mt-8`}>
        <h2 id="tanya" className="text-xl">
          Tanya agen
        </h2>
        <label htmlFor="pertanyaan" className="sr-only">
          Pertanyaan untuk agen
        </label>
        <textarea
          id="pertanyaan"
          rows={2}
          disabled
          placeholder="Contoh: Saya punya 2.000 kg cabai merah keriting. Kota mana yang paling untung?"
          className="mt-3 block w-full resize-none rounded-xl border-2 border-garis bg-timbang px-4 py-3 text-base"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-sm text-tanah">Belum tersambung ke agen.</p>
          <button
            type="button"
            disabled
            className="min-h-11 rounded-xl bg-cabai px-6 font-semibold text-white opacity-50"
          >
            Kirim pertanyaan
          </button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="peringkat" className={PANEL}>
          <h2 id="peringkat" className="sr-only">
            Peringkat kota
          </h2>
          <PapanHarga />
        </section>

        <section aria-labelledby="cuaca" className={PANEL}>
          <h2 id="cuaca" className="text-xl">
            Cuaca tiga hari
          </h2>
          <ul className="m-0 mt-4 list-none divide-y divide-garis p-0">
            {CUACA.map((c) => (
              <li
                key={c.label}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="m-0 font-semibold">{c.label}</p>
                  <p className="m-0 text-sm text-tanah">
                    {c.hari}, {c.suhu}
                  </p>
                </div>
                <p
                  className={`m-0 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                    c.hujan ? "bg-rawit-muda" : "bg-timbang text-tanah"
                  }`}
                >
                  {c.hujan ? `${c.hujan} slot hujan` : "Tanpa hujan"}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-tanah">
            Sumber: BMKG, contoh prakiraan 20 Desember 2026. Satu slot sama
            dengan tiga jam.
          </p>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <section
          aria-labelledby="setuju"
          className="relative rounded-2xl bg-daun p-6 text-timbang"
        >
          <h2 id="setuju" className="text-xl">
            Menunggu persetujuan
          </h2>
          <dl className="m-0 mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[0.95rem]">
            <dt className="text-timbang/70">Pembeli</dt>
            <dd className="m-0 font-medium">
              Pasar Induk Segar Priangan (dummy)
            </dd>
            <dt className="text-timbang/70">Komoditas</dt>
            <dd className="m-0 font-medium">Cabai merah keriting</dd>
            <dt className="text-timbang/70">Volume</dt>
            <dd className="angka m-0 font-medium">2.000 kg</dd>
            <dt className="text-timbang/70">Harga</dt>
            <dd className="angka m-0 text-2xl font-bold">Rp70.500/kg</dd>
            <dt className="text-timbang/70">Harga minimal</dt>
            <dd className="angka m-0 font-medium">Rp50.000/kg, terpenuhi</dd>
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              disabled
              className="min-h-11 rounded-xl bg-timbang px-5 font-semibold text-daun opacity-60"
            >
              Setujui
            </button>
            <button
              type="button"
              disabled
              className="min-h-11 rounded-xl border border-timbang/50 px-5 font-semibold opacity-60"
            >
              Ubah harga
            </button>
            <button
              type="button"
              disabled
              className="min-h-11 rounded-xl border border-timbang/50 px-5 font-semibold opacity-60"
            >
              Tolak
            </button>
          </div>
          <p className="mb-0 mt-3 text-xs text-timbang/70">
            Tombol aktif setelah dasbor tersambung ke agen. Bila harga diubah,
            persetujuan lama batal.
          </p>
        </section>

        <section aria-labelledby="langkah" className={PANEL}>
          <h2 id="langkah" className="text-xl">
            Langkah agen pada run terakhir
          </h2>
          <ol className="m-0 mt-4 list-none p-0">
            {LANGKAH.map((l, i) => (
              <li key={l.nama} className="relative flex gap-4 pb-5 last:pb-0">
                {i < LANGKAH.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[0.6rem] top-6 h-[calc(100%-1.25rem)] w-0.5 bg-garis"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative mt-1 size-[1.3rem] shrink-0 rounded-full border-4 ${
                    l.detik
                      ? "border-daun bg-timbang"
                      : "border-rawit bg-rawit-muda"
                  }`}
                />
                <div className="min-w-0">
                  <p className="m-0 font-semibold">
                    <code className="font-sans text-[0.95rem]">{l.nama}</code>
                    {l.detik && (
                      <span className="angka ml-2 text-sm font-medium text-tanah">
                        {l.detik} detik
                      </span>
                    )}
                  </p>
                  <p className="m-0 text-sm text-tanah">{l.ket}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
