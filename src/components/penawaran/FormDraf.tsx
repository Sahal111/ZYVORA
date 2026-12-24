import type { FormEvent } from "react";
import type { Offer } from "./data";
import { IkonTutup } from "./ikon";

const ISIAN = "rounded-caption border-line text-xs focus:border-light-primary focus:ring-light-primary";
const ANGKA = "rounded-caption border-line text-xs tabular-nums focus:border-light-primary focus:ring-light-primary";

export type DrafBaru = Omit<Offer, "id">;

export function FormDraf({ terbuka, onTutup, onSimpan }: {
  terbuka: boolean; onTutup: () => void; onSimpan: (d: DrafBaru) => void;
}) {
  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const isi = (nama: string) => String(f.get(nama) ?? "").trim();
    const jalur = isi("jalur");
    const [komoditas, kualitas] = isi("komoditas").split("·").map((s) => s.trim());
    const langsung = jalur === "Direct Outreach";
    onSimpan({
      pembeli: isi("pembeli"),
      kontak: "+62 812-0000-0000",
      lokasiPembeli: "Jawa Barat",
      verifikasi: langsung ? "Direct Outreach (Non-Platform)" : "Terverifikasi Platform",
      komoditas: komoditas || "Cabai Rawit",
      kualitas: kualitas || "Grade A",
      volume: Number(isi("volume")) || 100,
      harga: Number(isi("harga")) || 35000,
      biayaKirim: 350000,
      tanggal: "23 Des 2026",
      status: "draf",
      pembuat: "Manual Petani",
      jalur,
      kanal: langsung ? "WhatsApp Bisnis" : "Platform AgriTrade",
      asalPanen: isi("asal"),
      syaratKirim: isi("syarat"),
      syaratBayar: "DP 30% saat muat",
      catatan: isi("syarat"),
      riwayat: [{ waktu: "23 Des 2026 · Baru saja", teks: "Draf penawaran dibuat oleh petani." }],
    });
  }

  return (
    <div id="draft-modal-backdrop" hidden={!terbuka} className="fixed inset-0 z-50 bg-light-on-surface/45 backdrop-blur-sm flex items-center justify-center p-lg">
      <div role="dialog" aria-modal="true" aria-labelledby="draft-modal-title" className="w-full max-w-2xl rounded-card bg-white border border-line shadow-2xl overflow-hidden flex flex-col max-h-[921px]">
        <div className="px-xl py-lg border-b border-line flex items-center justify-between gap-md">
          <div>
            <h2 id="draft-modal-title" className="font-headline text-lg font-bold text-light-on-surface m-0">Buat Draf Penawaran Baru</h2>
            <p className="text-xs text-light-on-surface-variant m-0">Mendukung pembeli terdaftar (Buyer Network) maupun pembeli luar platform (Direct Outreach).</p>
          </div>
          <button type="button" id="draft-modal-close" onClick={onTutup} aria-label="Tutup form draf" className="w-8 h-8 rounded-full bg-light-surface-variant border border-line inline-flex items-center justify-center text-light-on-surface">
            <IkonTutup />
          </button>
        </div>
        <form id="draft-form" onSubmit={kirim} className="p-xl overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-md text-xs">
          <div className="flex flex-col gap-1">
            <label htmlFor="f-pembeli" className="font-semibold text-light-on-surface">Pembeli Tujuan</label>
            <input id="f-pembeli" name="pembeli" type="text" required placeholder="Contoh: PD Sumber Segar Tasikmalaya" className={ISIAN} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-jalur" className="font-semibold text-light-on-surface">Jalur &amp; Kanal</label>
            <select id="f-jalur" name="jalur" className={ISIAN}>
              <option value="Buyer Network">Buyer Network (Platform)</option>
              <option value="Direct Outreach">Direct Outreach (WhatsApp / Email)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-komoditas" className="font-semibold text-light-on-surface">Komoditas &amp; Kualitas</label>
            <input id="f-komoditas" name="komoditas" type="text" required defaultValue="Cabai Rawit Merah · Grade A" className={ISIAN} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-asal" className="font-semibold text-light-on-surface">Lokasi Asal Panen &amp; Jadwal</label>
            <input id="f-asal" name="asal" type="text" required defaultValue="Garut Blok A · Siap 26 Des 2026" className={ISIAN} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-volume" className="font-semibold text-light-on-surface">Volume (kg)</label>
            <input id="f-volume" name="volume" type="number" min="10" required defaultValue="400" className={ANGKA} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="f-harga" className="font-semibold text-light-on-surface">Harga per kg (Rp)</label>
            <input id="f-harga" name="harga" type="number" min="1000" step="500" required defaultValue="39000" className={ANGKA} />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1">
            <label htmlFor="f-syarat" className="font-semibold text-light-on-surface">Syarat Pengiriman &amp; Catatan Tambahan</label>
            <textarea id="f-syarat" name="syarat" rows={2} defaultValue="Dikirim armada mitra Garut–Bandung, pembayaran DP 30% saat muat dan pelunasan setelah serah terima." className={ISIAN} />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-end gap-sm pt-sm border-t border-line">
            <button type="button" id="draft-cancel-btn" onClick={onTutup} className="rounded-full border border-line bg-white px-lg py-sm font-semibold text-light-on-surface hover:bg-light-surface-variant">Batal</button>
            <button type="submit" className="rounded-full bg-light-primary px-lg py-sm font-semibold text-white hover:bg-green-hover">Simpan ke Draf Penawaran</button>
          </div>
        </form>
      </div>
    </div>
  );
}
