"use client";

import { useState, useTransition } from "react";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import { cariDiInternet, drafPenawaran, setujuiPenawaran, simpanDrafPenawaran, simpanKontak, konfirmasiKebutuhan, ubahStatus } from "@/app/dasbor/jaringan-pembeli/actions";

export type ItemProspek = { id: number; name: string; type: string; location: string; commodity: string; volume_kg: number | null; source: string; status: string; need_date: string | null; price_per_kg: number | null; offer_id: number | null; offer_message: string | null; offer_approved_at: string | null; offer_sent_at: string | null; offer_status: string | null; kedaluwarsa: boolean; offer_volume_kg: number | null; offer_price_per_kg: number | null; phone: string | null; email: string | null };

export function CariProspek() {
  const [komoditas, setKomoditas] = useState("");
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const cari = () =>
    mulai(async () => {
      const r = await cariDiInternet(komoditas);
      setGalat(r.ok ? "" : r.galat);
    });

  return (
    <section className="rounded-[20px] bg-white border border-[#EFEFEF] p-5 flex flex-col gap-3 text-xs shadow-[0_2px_12px_rgba(18,19,21,0.04)]">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 mr-auto text-[16px] font-bold text-[#121315]">Cari Calon Pembeli</h2>
        <input value={komoditas} onChange={(e) => setKomoditas(e.target.value)} aria-label="Komoditas" placeholder="Komoditas, mis. beras" maxLength={80}
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs focus:border-[#57A530]" />
        <button type="button" onClick={cari} disabled={sibuk || !komoditas.trim()}
          className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold shadow-[0_6px_16px_rgba(18,19,21,0.14)] disabled:opacity-50 transition-colors">
          {sibuk ? "Mencari…" : "Cari di Google Maps"}
        </button>
      </div>
      {galat && <p role="alert" className="m-0 text-red-700">{galat}</p>}
    </section>
  );
}

// Status di database -> [tab tabel, label, warna lencana, warna titik]
const HIJAU = "bg-[#57A530]/5 border-[#57A530]/25 text-[#3F7F20]";
const ABU = "bg-[#F7F8F7] border-[#EFEFEF] text-[#3F4142]";
const STATUS: Record<string, [string, string, string, string]> = {
  perlu_ditinjau: ["ditinjau", "Perlu Ditinjau", ABU, "bg-[#121315]"],
  berminat: ["berminat", "Berminat", HIJAU, "bg-[#57A530]"],
  tidak_berminat: ["nonaktif", "Tidak Berminat", ABU, "bg-[#3F4142]/40"],
};
const tombolPutih = "rounded-full bg-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] hover:border-[#57A530] disabled:opacity-40 disabled:hover:border-[#EFEFEF] transition-colors";
const tombolGelap = "rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-3 py-1 text-[11px] font-semibold disabled:opacity-50 transition-colors";
const info = (status: string) => STATUS[status] ?? STATUS.perlu_ditinjau;
export const tabProspek = (status: string) => info(status)[0];
export const teksProspek = (p: ItemProspek) => `${p.name} ${p.type} ${p.location} ${p.commodity}`.toLowerCase();

export function BarisProspek({ p, tampil }: { p: ItemProspek; tampil: (s: string, teks: string) => boolean }) {
  const [sibuk, mulai] = useTransition();
  const [galat, setGalat] = useState("");
  const [buka, setBuka] = useState(false);
  const [tawar, setTawar] = useState(false);
  const [kontak, setKontak] = useState(false);
  // Sebelum penawaran disetujui, tautan hanya membawa pertanyaan pembuka, bukan draf.
  const disetujui = !!p.offer_approved_at;
  const pesanWa = disetujui ? p.offer_message ?? "" : `Halo ${p.name}, apakah Anda menerima pasokan ${p.commodity}?`;
  const boleh = p.status !== "tidak_berminat";
  const wa = boleh ? tautanWa(p.phone, pesanWa) : null;
  const surel = boleh ? tautanEmail(p.email, pesanWa) : null;
  const [tab, label, warna, titik] = info(p.status);
  const tombol = (status: string, teks: string) => (
    <button type="button" disabled={sibuk || p.status === status}
      onClick={() => mulai(async () => setGalat((await ubahStatus(p.id, status)).ok ? "" : "Gagal menyimpan."))}
      className={tombolPutih}>
      {teks}
    </button>
  );

  return (
    <tr hidden={!tampil(tab, teksProspek(p))} className="group hover:bg-[#F7F8F7]/45 transition-colors">
      <td className="py-4 pl-4 pr-2.5">
        <div className="flex items-center gap-3">
          <span aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs">
            {p.name.split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-[13px] text-[#121315] m-0">{p.name}</p>
            <p className="text-[11px] text-[#3F4142] m-0 mt-0.5 max-w-[260px] truncate" title={p.location}>
              {p.type} · {p.location}
            </p>
          </div>
        </div>
      </td>
      <td className="py-4 px-2.5 tabular-nums">
        <p className="font-semibold text-[13px] text-[#121315] m-0">
          {p.commodity}{p.volume_kg ? ` · ${p.volume_kg} kg` : ""}
        </p>
        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
          {p.price_per_kg ? `Rp ${p.price_per_kg.toLocaleString("id-ID")}/kg` : "Harga belum dicatat"}
        </p>
      </td>
      <td className="py-4 px-2.5 whitespace-nowrap">
        <p className="text-[11px] text-[#3F4142] m-0">
          {p.need_date
            ? new Date(p.need_date).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "UTC" })
            : "Belum dicatat"}
        </p>
        {p.need_date && <p className="text-[10px] text-[#3F4142] m-0 mt-0.5">Catatan petani · belum dikonfirmasi buyer</p>}
      </td>
      <td className="py-4 px-2.5">
        <p className="font-medium text-[#121315] m-0">{p.source}</p>
        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">{[p.phone, p.email].filter(Boolean).join(" · ") || "Kontak belum ada"}</p>
        <div className="flex gap-2 text-[11px] font-medium text-[#3F7F20]">
          <a className="hover:underline" target="_blank" rel="noreferrer"
            href={`https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.location}`)}`}>
            Periksa ↗
          </a>
          <button type="button" className="hover:underline" onClick={() => setKontak(true)}>Isi Kontak</button>
        </div>
        {kontak && <FormKontak p={p} tutup={() => setKontak(false)} />}
      </td>
      <td className="py-4 px-2.5 whitespace-nowrap">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${warna}`}>
          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${titik}`}></span>
          {label}
        </span>
        {p.kedaluwarsa && <p className="text-[10px] text-red-700 m-0 mt-1">Jadwal lewat, catat ulang</p>}
        {disetujui && (
          <p className="text-[10px] text-[#3F4142] m-0 mt-1" title={p.offer_message ?? ""}>
            {p.offer_status === "terkirim" ? "Ditandai terkirim oleh petani" : "Penawaran disetujui"}
          </p>
        )}
      </td>
      <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          {tombol("berminat", "Berminat")}
          {tombol("tidak_berminat", "Tidak")}
          {p.status === "berminat" && (
            <button type="button" onClick={() => setBuka(true)}
              className={tombolPutih}>
              Catat Kebutuhan
            </button>
          )}
          {wa && <a className={tombolGelap} href={wa} target="_blank" rel="noreferrer">{disetujui ? "WhatsApp" : "Chat WA"}</a>}
          {surel && <a className={tombolPutih} href={surel}>Email</a>}
          {boleh && !disetujui && (
            <button type="button" className={tombolGelap} onClick={() => setTawar(true)}>Buat Penawaran</button>
          )}
        </div>
        {galat && <p role="alert" className="m-0 mt-1 text-[11px] text-red-700">{galat}</p>}
        {buka && <FormKebutuhan p={p} tutup={() => setBuka(false)} />}
        {tawar && <FormPenawaran p={p} tutup={() => setTawar(false)} />}
      </td>
    </tr>
  );
}

// <dialog> bawaan: fokus terkunci di dalam dan Esc menutup.
function FormKebutuhan({ p, tutup }: { p: ItemProspek; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }); // YYYY-MM-DD
  const isian = "w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs";
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={tutup} aria-label="Catat Kebutuhan"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50">
      <form className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await konfirmasiKebutuhan(p.id, f);
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}>
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">Catat Kebutuhan</h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">{p.name} · {p.commodity}</p>
          <p className="m-0 mt-2 text-[#3F4142]">Catatan dari petani ini belum dikonfirmasi buyer dan tidak mengaktifkan prospek.</p>
          {p.offer_status && p.offer_status !== "kesepakatan" && (
            <p className="m-0 mt-2 rounded-2xl bg-[#FCEBC2] px-3 py-2 text-[#121315]">
              Ada penawaran yang sedang berjalan. Jika volume, tanggal, atau harga diubah, penawaran itu otomatis ditutup (status Ditolak).
            </p>
          )}
        </div>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">Volume (kg)
          <input name="volume_kg" type="number" min="1" step="any" required defaultValue={p.volume_kg ?? ""} className={isian} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">Tanggal Dibutuhkan
          <input name="need_date" type="date" required min={hariIni} defaultValue={p.need_date && p.need_date >= hariIni ? p.need_date : hariIni} className={isian} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">Harga per kg (Rp)
          <input name="price_per_kg" type="number" min="1" step="any" required defaultValue={p.price_per_kg ?? ""} className={isian} />
        </label>
        {galat && <p role="alert" className="m-0 text-red-700">{galat}</p>}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" onClick={tutup}
            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]">Batal</button>
          <button type="submit" disabled={sibuk}
            className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50">Simpan</button>
        </div>
      </form>
    </dialog>
  );
}

function FormPenawaran({ p, tutup }: { p: ItemProspek; tutup: () => void }) {
  // Draf yang sudah disimpan dipakai lagi, tidak disusun ulang.
  const [pesan, setPesan] = useState(p.offer_message ?? "");
  const [nilai, setNilai] = useState({
    volume_kg: String(p.offer_volume_kg ?? p.volume_kg ?? ""),
    price_per_kg: String(p.offer_price_per_kg ?? p.price_per_kg ?? ""),
  });
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={tutup} aria-label="Draf Penawaran"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50">
      <form className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          mulai(async () => {
            const r = await setujuiPenawaran(p.id, pesan, nilai, p.offer_status === "persetujuan" ? p.offer_id ?? undefined : undefined);
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}>
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">Draf Penawaran</h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">{p.name} · setelah disetujui, kirim sendiri lewat WhatsApp atau Email, lalu tandai terkirim di halaman Penawaran.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {([["volume_kg", "Volume (kg)"], ["price_per_kg", "Harga per kg (Rp)"]] as const).map(([k, label]) => (
            <label key={k} className="flex flex-col gap-1.5 font-semibold text-[#121315]">{label}
              <input type="number" min="1" step="any" required value={nilai[k]} className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                // Angka berubah: pesan lama tidak cocok lagi, harus disusun ulang.
                onChange={(e) => { setNilai({ ...nilai, [k]: e.target.value }); setPesan(""); }} />
            </label>
          ))}
        </div>
        <button type="button" disabled={sibuk || !nilai.volume_kg || !nilai.price_per_kg} className={`${tombolPutih} self-start`}
          onClick={() => mulai(async () => {
            const r = await drafPenawaran(p.id, nilai);
            if (r.ok) setPesan(r.draf);
            setGalat(r.ok ? r.catatan ?? "" : r.galat);
          })}>{sibuk ? "Memproses…" : "Susun Pesan"}</button>
        <textarea value={pesan} onChange={(e) => setPesan(e.target.value)} aria-label="Isi penawaran" required maxLength={1000} rows={8}
          className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs leading-relaxed" />
        {galat && <p role="alert" className="m-0 text-red-700">{galat}</p>}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" onClick={tutup}
            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]">Batal</button>
          <button type="button" disabled={sibuk} className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315] disabled:opacity-50"
            onClick={() => mulai(async () => {
              const r = await simpanDrafPenawaran(p.id, pesan, nilai, p.offer_status === "persetujuan" ? p.offer_id ?? undefined : undefined);
              if (r.ok) tutup();
              else setGalat(r.galat);
            })}>Simpan Draf</button>
          <button type="submit" disabled={sibuk}
            className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50">Setujui</button>
        </div>
      </form>
    </dialog>
  );
}

function FormKontak({ p, tutup }: { p: ItemProspek; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const isian = "w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs";
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={tutup} aria-label="Kontak Usaha"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50">
      <form className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await simpanKontak(p.id, f);
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}>
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">Kontak Usaha</h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">{p.name} · isi hanya kontak usaha yang dipublikasikan.</p>
        </div>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">Nomor Telepon / WhatsApp
          <input name="phone" type="tel" maxLength={30} defaultValue={p.phone ?? ""} className={isian} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">Email
          <input name="email" type="email" maxLength={120} defaultValue={p.email ?? ""} className={isian} />
        </label>
        {galat && <p role="alert" className="m-0 text-red-700">{galat}</p>}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" onClick={tutup}
            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]">Batal</button>
          <button type="submit" disabled={sibuk}
            className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50">Simpan</button>
        </div>
      </form>
    </dialog>
  );
}
