import type { ReactNode } from "react";
import { formatRp, type Offer, type Status } from "./data";
import {
  IkonBintang, IkonCentangTombol, IkonDokumen, IkonKirimBaris, IkonMata,
  IkonPanah, IkonPesanBaris, IkonPin, IkonPinKecil,
} from "./ikon";

export type Aksi = {
  onDetail: (id: string) => void;
  onPindah: (id: string, status: Status, pesan: string) => void;
  onBalas: (id: string) => void;
};

const KARTU = "relative rounded-card bg-white border border-line p-md flex flex-col justify-between gap-sm overflow-hidden shadow-[0_3px_14px_rgba(18,19,21,0.04)]";
const UTAMA = "rounded-full bg-light-primary hover:bg-green-hover text-white px-3 py-1 text-[11px] font-semibold shadow-[0_3px_10px_rgba(63,127,32,0.20)] transition-colors";
const UTAMA_IKON = `inline-flex items-center gap-1 ${UTAMA}`;
const TOLAK = "rounded-full border border-price-down/40 bg-white text-price-down px-2.5 py-1 text-[11px] font-semibold hover:bg-price-down/5 transition-colors";
const KOTAK4 = "relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-sm rounded-caption bg-light-surface-variant/75 border border-line p-sm text-[11px]";
const KAKI = "relative z-10 flex items-center justify-between gap-xs pt-xs border-t border-line";
const KAKI_LIPAT = "relative z-10 flex flex-wrap items-center justify-between gap-xs pt-xs border-t border-line";

const Hias = () => (
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(140px_circle_at_95%_8%,rgba(87,165,48,0.06),transparent_72%)]" aria-hidden="true" />
);

function Kepala({ id, info, judul, lencana }: { id: string; info: string; judul: string; lencana: ReactNode }) {
  return (
    <div className="relative z-10 flex items-start justify-between gap-sm">
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-green-primary/5 border border-green-primary/25 px-2 py-0.5 text-[10px] font-bold text-light-primary tabular-nums">{id}</span>
          <span className="text-[10px] font-medium text-light-on-surface-variant truncate">{info}</span>
        </div>
        <h3 className="font-headline text-sm font-bold text-light-on-surface m-0 leading-snug">{judul}</h3>
      </div>
      {lencana}
    </div>
  );
}

const Lencana = ({ teks }: { teks: string }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-green-forest text-white px-2.5 py-0.5 text-[10px] font-semibold shrink-0">
    <span className="w-1.5 h-1.5 rounded-full bg-green-primary" aria-hidden="true" />
    {teks}
  </span>
);

function Nilai({ label, nilai, warna = "text-light-on-surface", kelas = "tabular-nums", judul }: {
  label: string; nilai: string; warna?: string; kelas?: string; judul?: string;
}) {
  return (
    <div>
      <span className="text-[10px] font-medium text-light-on-surface-variant block">{label}</span>
      <strong className={`text-xs font-bold ${warna} ${kelas}`} title={judul}>{nilai}</strong>
    </div>
  );
}

function Baris({ ikon, label, isi, warna, judul = isi }: {
  ikon: ReactNode; label: string; isi: string; warna: string; judul?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      {ikon}
      <p className="m-0 truncate" title={judul}>
        <strong className={warna}>{label}</strong>{` ${isi}`}
      </p>
    </div>
  );
}

function TombolDetail({ onClick, teks = "Detail" }: { onClick: () => void; teks?: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded-full border border-line bg-white hover:bg-light-on-surface hover:border-light-on-surface hover:text-white px-2.5 py-1 text-[11px] font-semibold text-light-on-surface transition-all">
      <span>{teks}</span>
      <IkonPanah />
    </button>
  );
}

export function KartuDraf({ o, onDetail, onPindah }: { o: Offer } & Aksi) {
  const kolom: [string, string, string][] = [
    ["Komoditas", o.komoditas, "text-light-on-surface font-semibold"],
    ["Volume", `${o.volume} kg`, "text-light-on-surface font-semibold tabular-nums"],
    ["Harga/kg", formatRp(o.harga), "text-light-on-surface font-semibold tabular-nums"],
    ["Total Nilai", formatRp(o.harga * o.volume), "text-light-primary font-bold tabular-nums"],
  ];
  const asal = `${o.asalPanen} · ${o.syaratKirim}`;
  return (
    <article className="group relative rounded-card bg-white border border-line p-md flex flex-col justify-between gap-sm overflow-hidden shadow-[0_3px_14px_rgba(18,19,21,0.04)] hover:-translate-y-0.5 hover:border-green-primary/45 hover:shadow-[0_8px_22px_rgba(18,19,21,0.07)] transition-all">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120px_circle_at_95%_8%,rgba(87,165,48,0.07),transparent_72%)]" aria-hidden="true" />
      <Kepala
        id={o.id}
        info={o.jalur}
        judul={o.pembeli}
        lencana={
          <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-variant border border-line px-2 py-0.5 text-[10px] font-semibold text-light-on-surface-variant shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-heading-aa" aria-hidden="true" />Draf
          </span>
        }
      />
      <div className="relative z-10 grid grid-cols-2 gap-x-sm gap-y-xs rounded-caption bg-light-surface-variant/80 border border-line p-sm text-[11px]">
        {kolom.map(([label, nilai, kelas]) => (
          <div key={label}>
            <span className="text-[10px] font-medium text-light-on-surface-variant block">{label}</span>
            <strong className={kelas}>{nilai}</strong>
          </div>
        ))}
      </div>
      <div className="relative z-10 flex items-center gap-1.5 text-[11px] text-light-on-surface-variant">
        <IkonPinKecil />
        <p className="m-0 truncate" title={asal}><strong>Asal:</strong>{` ${asal}`}</p>
      </div>
      <div className={KAKI}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <button type="button" onClick={() => onPindah(o.id, "persetujuan", "Draf diajukan ke tahap Menunggu Persetujuan.")} className={UTAMA}>Ajukan Persetujuan</button>
      </div>
    </article>
  );
}

export function KartuPersetujuan({ o, onDetail, onPindah }: { o: Offer } & Aksi) {
  const kotor = o.harga * o.volume;
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={`${o.pembuat} · ${o.jalur}`} judul={`${o.pembeli} — ${o.komoditas}`} lencana={<Lencana teks="Perlu Tindakan" />} />
      <div className={KOTAK4}>
        <Nilai label="Volume" nilai={`${o.volume} kg`} />
        <Nilai label="Harga" nilai={`${formatRp(o.harga)}/kg`} />
        <Nilai label="Nilai Total" nilai={formatRp(kotor)} warna="text-light-primary" />
        <Nilai label="Est. Bersih" nilai={formatRp(kotor - (o.biayaKirim || 0))} />
      </div>
      <div className="relative z-10 flex items-center gap-1.5 text-[11px] text-light-on-surface-variant">
        <IkonBintang />
        <p className="m-0 truncate" title={o.dasarAI || "-"}><strong className="text-light-primary">Dasar AI:</strong>{` ${o.dasarAI || "-"}`}</p>
      </div>
      <div className={KAKI}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onPindah(o.id, "ditolak", `Penawaran ${o.id} ditolak oleh petani.`)} className={TOLAK}>Tolak</button>
          <button type="button" onClick={() => onPindah(o.id, "terkirim", "Disetujui petani & dikirim ke pembeli!")} className={UTAMA_IKON}>
            <span>Setujui &amp; Kirim</span>
            <IkonCentangTombol />
          </button>
        </div>
      </div>
    </article>
  );
}

export function KartuTerkirim({ o, onDetail, onPindah }: { o: Offer } & Aksi) {
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={`${o.kanal} · ${o.terakhirUpdate || o.tanggal}`} judul={`${o.pembeli} — ${o.komoditas}`} lencana={<Lencana teks="Terkirim" />} />
      <div className={KOTAK4}>
        <Nilai label="Volume" nilai={`${o.volume} kg`} />
        <Nilai label="Harga" nilai={`${formatRp(o.harga)}/kg`} />
        <Nilai label="Nilai Total" nilai={formatRp(o.harga * o.volume)} warna="text-light-primary" />
        <Nilai label="Kanal" nilai={(o.kanal || "WhatsApp").split(" ")[0]} kelas="truncate block" />
      </div>
      <div className="relative z-10 flex flex-col gap-1 text-[11px] text-light-on-surface-variant">
        <Baris ikon={<IkonKirimBaris />} label="Pengiriman:" warna="text-light-primary" isi={o.statusKirim || `Terkirim via ${o.kanal}`} />
        <Baris ikon={<IkonMata />} label="Respons:" warna="text-light-on-surface" isi={o.responsPembeli || "Menunggu balasan pembeli"} />
      </div>
      <div className={KAKI}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <button type="button" onClick={() => onPindah(o.id, "negosiasi", `Penawaran ${o.id} masuk ke tahap Negosiasi.`)} className={UTAMA_IKON}>
          <span>Masuk Negosiasi</span>
          <IkonPanah />
        </button>
      </div>
    </article>
  );
}

export function KartuNegosiasi({ o, onDetail, onPindah, onBalas }: { o: Offer } & Aksi) {
  const balasan = o.hargaBalasan || o.harga;
  const akhir = o.pesanNegosiasi?.at(-1);
  const pesan = akhir ? akhir.isi : "Belum ada balasan terbaru";
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info={`${o.komoditas} · ${o.volume} kg`} judul={o.pembeli} lencana={<Lencana teks="Negosiasi" />} />
      <div className={KOTAK4}>
        <Nilai label="Harga Awal" nilai={`${formatRp(o.harga)}/kg`} />
        <Nilai label="Balasan Pembeli" nilai={`${formatRp(balasan)}/kg`} warna="text-light-primary" />
        <Nilai label="Nilai Total" nilai={formatRp(balasan * o.volume)} />
        <Nilai label="Volume" nilai={`${o.volume} kg`} />
      </div>
      <div className="relative z-10 flex flex-col gap-1 text-[11px] text-light-on-surface-variant">
        <Baris ikon={<IkonPesanBaris />} label="Pembeli:" warna="text-light-on-surface" isi={pesan} judul={akhir ? `${akhir.pengirim} (${akhir.waktu}): ${akhir.isi}` : pesan} />
        <Baris ikon={<IkonBintang />} label="Analisis AI:" warna="text-light-primary" isi={o.saranAI || "-"} />
      </div>
      <div className={KAKI_LIPAT}>
        <TombolDetail onClick={() => onDetail(o.id)} />
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onPindah(o.id, "ditolak", `Negosiasi ${o.id} ditolak petani.`)} className={TOLAK}>Tolak</button>
          <button type="button" onClick={() => onBalas(o.id)} className="rounded-full border border-line bg-white text-light-on-surface px-2.5 py-1 text-[11px] font-semibold hover:border-light-on-surface transition-colors">Balas Harga</button>
          <button type="button" onClick={() => onPindah(o.id, "kesepakatan", `Selamat! ${o.id} resmi menjadi Kesepakatan.`)} className={UTAMA_IKON}>
            <span>Terima</span>
            <IkonCentangTombol />
          </button>
        </div>
      </div>
    </article>
  );
}

export function KartuKesepakatan({ o, onDetail }: { o: Offer } & Aksi) {
  const harga = o.hargaBalasan || o.harga;
  return (
    <article className={`${KARTU} hover:border-green-primary/40 transition-all`}>
      <Hias />
      <Kepala id={o.id} info="Disepakati Kedua Pihak" judul={`${o.pembeli} — ${o.komoditas}`} lencana={<Lencana teks="Kesepakatan Final" />} />
      <div className={KOTAK4}>
        <Nilai label="Volume" nilai={`${o.volume.toLocaleString("id-ID")} kg`} />
        <Nilai label="Harga Akhir" nilai={`${formatRp(harga)}/kg`} />
        <Nilai label="Total Nilai" nilai={formatRp(harga * o.volume)} warna="text-light-primary" />
        <Nilai label="Pembayaran" nilai={o.syaratBayar} kelas="truncate block" judul={o.syaratBayar} />
      </div>
      <div className="relative z-10 flex flex-col gap-1 text-[11px] text-light-on-surface-variant">
        <Baris ikon={<IkonPin />} label="Serah Terima:" warna="text-light-on-surface" isi={`${o.lokasiSerah || o.lokasiPembeli} · ${o.jadwalSerah || o.asalPanen}`} />
        <Baris ikon={<IkonDokumen />} label="Bukti:" warna="text-light-primary" isi={o.buktiSepakat || "Disetujui kedua pihak via AgriTrade Agent"} />
      </div>
      <div className={KAKI_LIPAT}>
        <TombolDetail teks="Detail & Bukti" onClick={() => onDetail(o.id)} />
        {/* Halaman Jadwal & Pengiriman belum ada. */}
        <a href="#" onClick={(e) => e.preventDefault()} className={UTAMA_IKON}>
          <span>Jadwal &amp; Pengiriman</span>
          <IkonPanah />
        </a>
      </div>
    </article>
  );
}
