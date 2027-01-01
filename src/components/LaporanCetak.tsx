"use client";

import { useState } from "react";
import { susunLaporan } from "@/lib/laporan";
import { namaStatus } from "@/lib/laporanPdf";
import type { DealLaporan } from "./LaporanPanel";

const tgl = (t: string) => new Date(`${t}T00:00:00Z`).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" });
const JENIS = { lengkap: "Laporan Lengkap", ringkasan: "Laporan Ringkasan", transaksi: "Laporan Transaksi" };
export function LaporanCetak({ deals: semua, petani, hariIni }: { deals: DealLaporan[]; petani: { nama: string; daerah: string }; hariIni: string }) {
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");
  const [jenis, setJenis] = useState<keyof typeof JENIS>("lengkap");
  const [status, setStatus] = useState("");
  const [grafik, setGrafik] = useState(false);
  const r = susunLaporan(semua, dari, sampai, status);
  const periode = dari || sampai ? `${dari ? tgl(dari) : "Awal"} – ${sampai ? tgl(sampai) : "Sekarang"}` : "Semua periode";
  const terbalik = !!dari && !!sampai && dari > sampai;
  const unduh = async () => {
    const { buatPdf } = await import("@/lib/laporanPdf");
    const info = [`Petani: ${petani.nama} (${petani.daerah})`, `Periode: ${periode}`, `Jenis: ${JENIS[jenis]}; status barang: ${status ? namaStatus(status) : "semua"}`, `Tanggal laporan: ${hariIni}`];
    // Logo gagal dimuat tidak boleh menggagalkan unduhan.
    const logo = await fetch("/logo.png").then(async (res) => (res.ok ? new Uint8Array(await res.arrayBuffer()) : undefined)).catch(() => undefined);
    buatPdf(r, { logo, info, ringkasan: jenis !== "transaksi", detail: jenis !== "ringkasan", grafik }).save(`laporan-zyvoplan-${new Date().toLocaleDateString("en-CA")}.pdf`);
  };
  const isian = "rounded-lg border border-[#ccc] px-2 py-1.5 text-sm";
  const label = "flex flex-col gap-1 text-xs font-semibold";

  return (
    <dialog id="dialog-cetak" aria-labelledby="judul-cetak" className="m-auto w-[min(92vw,360px)] rounded-2xl p-5 font-rubik text-[#121315] backdrop:bg-black/50 print:hidden">
        <form method="dialog" className="flex flex-col gap-3">
          <h2 id="judul-cetak" className="m-0 text-base font-bold">Unduh laporan</h2>
          <label className={label}>Dari tanggal<input type="date" value={dari} onChange={(e) => setDari(e.target.value)} className={isian} /></label>
          <label className={label}>Sampai tanggal<input type="date" value={sampai} onChange={(e) => setSampai(e.target.value)} className={isian} /></label>
          <label className={label}>Jenis laporan
            <select value={jenis} onChange={(e) => setJenis(e.target.value as keyof typeof JENIS)} className={isian}>
              {Object.entries(JENIS).map(([id, nama]) => <option key={id} value={id}>{nama}</option>)}
            </select>
          </label>
          <label className={label}>Status barang
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={isian}>
              <option value="">Semua status</option>
              {[...new Set(semua.map((d) => d.status))].map((s) => <option key={s} value={s}>{namaStatus(s)}</option>)}
            </select>
          </label>
          {jenis !== "transaksi" && (
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={grafik} onChange={(e) => setGrafik(e.target.checked)} />Sertakan grafik</label>
          )}
          <p role="status" className="m-0 text-xs text-[#525652]">{terbalik ? "Tanggal awal melewati tanggal akhir." : `${r.deals.length} kesepakatan akan masuk laporan.`}</p>
          <div className="flex justify-end gap-2">
            <button className="rounded-full border border-[#ccc] px-4 py-2 text-xs font-semibold">Batal</button>
            <button type="button" disabled={!r.deals.length} onClick={(e) => { e.currentTarget.closest("dialog")!.close(); unduh(); }} className="rounded-full bg-[#121315] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Unduh PDF</button>
          </div>
        </form>
      </dialog>
  );
}
