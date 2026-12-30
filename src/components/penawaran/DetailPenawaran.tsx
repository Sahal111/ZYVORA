import { Fragment } from "react";
import { formatRp, metaPenawaran, type Offer, type Status } from "./data";
import { TombolKirim, type Aksi } from "./KartuPenawaran";
import { IkonTutup } from "./ikon";

const PUTIH = "rounded-caption bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_2px_12px_rgba(18,19,21,0.03)] p-md flex flex-col gap-sm";
const ABU = "rounded-caption bg-light-surface-variant/80 backdrop-blur-md border border-line/80 p-md flex flex-col gap-sm";
const TEBAL = "font-semibold text-light-on-surface text-right m-0";

function Kelompok({ kelas, judul, warna, baris }: {
  kelas: string; judul: string; warna: string; baris: [string, string, string?][];
}) {
  return (
    <div className={kelas}>
      <h3 className={`text-[11px] font-bold uppercase tracking-wider ${warna} m-0`}>{judul}</h3>
      <dl className="grid grid-cols-2 gap-y-1.5 text-xs m-0">
        {baris.map(([label, nilai, gaya = TEBAL]) => (
          <Fragment key={label}>
            <dt className="text-light-on-surface-variant">{label}</dt>
            <dd className={gaya}>{nilai}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}

function Tindakan({ o, onPindah, onTutup, sibuk }: { o: Offer; onTutup: () => void; onPindah: Aksi["onPindah"]; sibuk?: boolean }) {
  const utama = "rounded-full bg-light-primary text-white px-md py-sm text-xs font-semibold disabled:opacity-50";
  const tolak = "rounded-full border border-price-down/40 bg-white text-price-down px-md py-sm text-xs font-semibold disabled:opacity-50";
  const pindah = (s: Status) => { onPindah(o, s); onTutup(); };
  if (o.status === "persetujuan")
    return (
      <>
        <button type="button" disabled={sibuk} className={tolak} onClick={() => pindah("ditolak")}>Tolak</button>
        <button type="button" disabled={sibuk} className={utama} onClick={() => pindah("disetujui")}>{sibuk ? "Memproses…" : "Setujui"}</button>
      </>
    );
  if (o.status === "disetujui")
    return (
      <>
        <TombolKirim o={o} />
        <button type="button" disabled={sibuk} className={utama} onClick={() => pindah("terkirim")}>{sibuk ? "Memproses…" : "Pesan Sudah Saya Kirim"}</button>
        <button type="button" disabled={sibuk} className={tolak} onClick={() => pindah("ditolak")}>Tolak</button>
        <button type="button" className="rounded-full border border-line bg-white text-light-on-surface px-md py-sm text-xs font-semibold" onClick={() => pindah("negosiasi")}>
          Dibalas, Negosiasi
        </button>
      </>
    );
  if (o.status === "terkirim" || o.status === "negosiasi")
    return (
      <>
        <TombolKirim o={o} />
        <button type="button" disabled={sibuk} className={tolak} onClick={() => pindah("ditolak")}>Tolak</button>
        <button type="button" className="rounded-full border border-line bg-white text-light-on-surface px-md py-sm text-xs font-semibold" onClick={() => pindah("negosiasi")}>
          {o.status === "negosiasi" ? "Catat Balasan" : "Dibalas, Negosiasi"}
        </button>
        <button type="button" className={utama} onClick={() => pindah("kesepakatan")}>Sepakat</button>
      </>
    );
  return (
    <>
      {o.status === "kesepakatan" && (!o.pengiriman || o.pengiriman === "Barang disiapkan") && (
        <button type="button" disabled={sibuk} className={tolak} onClick={() => pindah("ditolak")}>Batalkan Kesepakatan</button>
      )}
      <button type="button" className="rounded-full bg-light-on-surface text-white px-md py-sm text-xs font-semibold" onClick={onTutup}>Tutup</button>
    </>
  );
}

export function DetailPenawaran({ o, onTutup, onPindah, sibuk }: {
  o: Offer | undefined; onTutup: () => void; onPindah: Aksi["onPindah"]; sibuk?: boolean;
}) {
  return (
    <div
      id="offer-detail-backdrop"
      hidden={!o}
      onClick={(e) => e.target === e.currentTarget && onTutup()}
      className="fixed inset-0 z-50 bg-green-forest/45 backdrop-blur-md flex items-center justify-center p-md sm:p-lg"
    >
      {o && (
        <aside id="offer-detail-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-offer-title" className="relative w-full max-w-3xl max-h-[921px] rounded-card bg-white/88 backdrop-blur-2xl border border-white/80 ring-1 ring-green-primary/15 shadow-[0_24px_64px_rgba(18,19,21,0.28)] overflow-hidden flex flex-col">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(360px_circle_at_94%_4%,rgba(87,165,48,0.12),transparent_68%),radial-gradient(280px_circle_at_6%_96%,rgba(87,165,48,0.08),transparent_70%)]" aria-hidden="true" />

          <div className="relative z-10 px-lg sm:px-xl py-md border-b border-line/80 bg-white/75 backdrop-blur-md flex items-start justify-between gap-md shrink-0">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-green-primary/10 border border-green-primary/25 px-2.5 py-0.5 text-[11px] font-bold text-light-primary tabular-nums">{o.id}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${metaPenawaran(o).cls}`}>{metaPenawaran(o).label}</span>
              </div>
              <h2 id="drawer-offer-title" className="font-headline text-lg sm:text-xl font-bold text-light-on-surface m-0 leading-snug">{`${o.komoditas} — ${o.pembeli}`}</h2>
            </div>
            <button type="button" id="drawer-close-btn" onClick={onTutup} aria-label="Tutup detail penawaran" className="w-8 h-8 rounded-full bg-white/85 border border-line/90 inline-flex items-center justify-center text-light-on-surface hover:bg-light-on-surface hover:border-light-on-surface hover:text-white transition-colors shrink-0">
              <IkonTutup />
            </button>
          </div>

          <div className="relative z-10 p-lg sm:p-xl overflow-y-auto flex-1 flex flex-col gap-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <Kelompok kelas={PUTIH} warna="text-light-primary" judul="1. Informasi Pembeli" baris={[
                ["Nama Usaha", o.pembeli], ["Telepon", o.phone ?? "-"], ["Email", o.email ?? "-"], ["Lokasi", o.lokasiPembeli],
              ]} />
              <Kelompok kelas={ABU} warna="text-light-on-surface-variant" judul="2. Rincian Penawaran" baris={[
                ["Komoditas", o.komoditas], ["Volume", `${o.volume.toLocaleString("id-ID")} kg`],
                ["Harga / kg", formatRp(o.harga)], ...(o.hargaTawar ? [["Harga Tawar Pembeli", formatRp(o.hargaTawar)] as [string, string]] : []), ...(o.balasan ? [["Balasan", o.balasan] as [string, string]] : []), ["Nilai Total", formatRp(o.harga * o.volume)],
                ["Dibutuhkan", o.tanggalButuh], ["Disetujui", o.disetujui ?? "-"],
                ...(o.dikirim ? [["Pesan dikirim", o.dikirim] as [string, string]] : []),
                ...(o.diterima ? [["Diterima pembeli", o.diterima] as [string, string]] : []),
              ]} />
            </div>
            <div className="rounded-caption bg-white/80 border border-green-primary/25 p-md flex flex-col gap-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-light-primary">3. Isi Pesan</span>
              <p className="text-xs text-light-on-surface m-0 leading-relaxed whitespace-pre-wrap">{o.pesan}</p>
            </div>
          </div>

          <div className="relative z-10 px-lg sm:px-xl py-md border-t border-line/80 bg-white/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-sm shrink-0">
            <span className="text-[11px] font-semibold text-light-on-surface-variant">4. Tindakan Penawaran</span>
            <div className="flex flex-wrap items-center gap-sm">
              <Tindakan o={o} onPindah={onPindah} onTutup={onTutup} sibuk={sibuk} />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
