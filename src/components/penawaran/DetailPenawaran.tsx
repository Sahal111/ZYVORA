import { Fragment } from "react";
import { formatRp, STATUS_META, type Offer } from "./data";
import type { Aksi } from "./KartuPenawaran";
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

function Tindakan({ o, onPindah, onBalas, onTutup }: { o: Offer; onTutup: () => void } & Omit<Aksi, "onDetail">) {
  const utama = "rounded-full bg-light-primary text-white px-md py-sm text-xs font-semibold";
  const tolak = "rounded-full border border-price-down/40 bg-white text-price-down px-md py-sm text-xs font-semibold";
  if (o.status === "draf")
    return (
      <button type="button" className={utama} onClick={() => onPindah(o.id, "persetujuan", "Draf diajukan ke persetujuan.")}>Ajukan Persetujuan</button>
    );
  if (o.status === "persetujuan")
    return (
      <>
        <button type="button" className={tolak} onClick={() => onPindah(o.id, "ditolak", "Penawaran ditolak.")}>Tolak</button>
        <button type="button" className={utama} onClick={() => onPindah(o.id, "terkirim", "Disetujui & dikirim ke pembeli.")}>Setujui &amp; Kirim</button>
      </>
    );
  if (o.status === "negosiasi")
    return (
      <>
        <button type="button" className="rounded-full border border-line bg-white px-md py-sm text-xs font-semibold" onClick={() => onBalas(o.id)}>Ajukan Balasan</button>
        <button type="button" className={utama} onClick={() => onPindah(o.id, "kesepakatan", "Negosiasi disepakati!")}>Terima Kesepakatan</button>
      </>
    );
  return (
    <button type="button" className="rounded-full bg-light-on-surface text-white px-md py-sm text-xs font-semibold" onClick={onTutup}>Tutup</button>
  );
}

export function DetailPenawaran({ o, onTutup, onPindah, onBalas }: {
  o: Offer | undefined; onTutup: () => void;
} & Omit<Aksi, "onDetail">) {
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
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_META[o.status].cls}`}>{STATUS_META[o.status].label}</span>
                <span className="rounded-full bg-white/80 border border-line px-2.5 py-0.5 text-[11px] font-medium text-light-on-surface-variant">{`${o.pembuat} · ${o.jalur}`}</span>
              </div>
              <h2 id="drawer-offer-title" className="font-headline text-lg sm:text-xl font-bold text-light-on-surface m-0 leading-snug">{`${o.komoditas} — ${o.pembeli}`}</h2>
            </div>
            <button type="button" id="drawer-close-btn" onClick={onTutup} aria-label="Tutup detail penawaran" className="w-8 h-8 rounded-full bg-white/85 border border-line/90 inline-flex items-center justify-center text-light-on-surface hover:bg-light-on-surface hover:border-light-on-surface hover:text-white transition-colors shrink-0">
              <IkonTutup />
            </button>
          </div>

          <div className="relative z-10 p-lg sm:p-xl overflow-y-auto flex-1 flex flex-col gap-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <Kelompok kelas={PUTIH} warna="text-light-primary" judul="1. Informasi Penawaran" baris={[
                ["Tanggal Dibuat", o.tanggal], ["Pembuat", o.pembuat], ["Jalur Outreach", o.jalur], ["Kanal", o.kanal],
              ]} />
              <Kelompok kelas={PUTIH} warna="text-light-primary" judul="2. Informasi Pembeli" baris={[
                ["Nama Usaha", o.pembeli], ["Kontak", o.kontak], ["Lokasi", o.lokasiPembeli], ["Verifikasi", o.verifikasi],
              ]} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <Kelompok kelas={ABU} warna="text-light-on-surface-variant" judul="3. Rincian Hasil Panen" baris={[
                ["Komoditas", o.komoditas], ["Kualitas", o.kualitas],
                ["Volume", `${o.volume.toLocaleString("id-ID")} kg`, "font-semibold text-light-on-surface text-right tabular-nums m-0"],
                ["Asal & Siap", o.asalPanen],
              ]} />
              <Kelompok kelas={ABU} warna="text-light-on-surface-variant" judul="4. Rincian Harga" baris={[
                ["Harga / kg", `${formatRp(o.hargaBalasan || o.harga)}/kg`, "font-semibold text-light-on-surface text-right tabular-nums m-0"],
                ["Nilai Total", formatRp((o.hargaBalasan || o.harga) * o.volume), "font-bold text-light-primary text-right tabular-nums m-0"],
                ["Est. Distribusi", formatRp(o.biayaKirim || 0), "font-semibold text-light-on-surface text-right tabular-nums m-0"],
                ["Syarat Bayar", o.syaratBayar],
              ]} />
            </div>

            <div className="rounded-caption bg-white/80 backdrop-blur-md border border-green-primary/25 p-md flex flex-col gap-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-light-primary">Catatan &amp; Dasar Rekomendasi</span>
              <p className="text-xs text-light-on-surface m-0 leading-relaxed">{o.catatan + (o.dasarAI ? ` — ${o.dasarAI}` : "")}</p>
            </div>

            <div className="rounded-caption bg-white/65 backdrop-blur-md border border-line/80 p-md flex flex-col gap-sm">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-light-on-surface-variant m-0">5. Riwayat Aktivitas</h3>
              <ul className="m-0 p-0 list-none flex flex-col gap-sm">
                {o.riwayat.map((r, i) => (
                  <li key={i} className="rounded-caption bg-light-surface-variant border border-line px-md py-sm text-xs flex flex-col gap-0.5">
                    <span className="text-[10px] font-semibold text-light-on-surface-variant">{r.waktu}</span>
                    <span className="text-light-on-surface">{r.teks}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative z-10 px-lg sm:px-xl py-md border-t border-line/80 bg-white/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-sm shrink-0">
            <span className="text-[11px] font-semibold text-light-on-surface-variant">6. Tindakan Penawaran</span>
            <div className="flex flex-wrap items-center gap-sm">
              <Tindakan o={o} onPindah={onPindah} onBalas={onBalas} onTutup={onTutup} />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
