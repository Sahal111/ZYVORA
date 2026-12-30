"use client";

import { useState, useTransition } from "react";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import { langkahBerikut, riwayatJual, type Cocok, type Tahap } from "@/lib/matching";
import {
  cariDiInternet,
  drafPenawaran,
  setujuiPenawaran,
  simpanDrafPenawaran,
  simpanKontak,
  ubahStatus,
  hapusPembeli,
  majukanTahap,
  tandaiTerkirim,
} from "@/app/dasbor/jaringan-pembeli/actions";

export type ItemProspek = {
  tahap: Tahap;
  cocok: Cocok | null;
  jarakKm: number | null;
  demand_kg: number | null;
  demand_until: string | null;
  id: number;
  name: string;
  type: string;
  location: string;
  commodity: string;
  volume_kg: number | null;
  source: string;
  status: string;
  need_date: string | null;
  price_per_kg: number | null;
  offer_id: number | null;
  offer_message: string | null;
  offer_approved_at: string | null;
  offer_sent_at: string | null;
  offer_status: string | null;
  kedaluwarsa: boolean;
  offer_volume_kg: number | null;
  offer_price_per_kg: number | null;
  phone: string | null;
  email: string | null;
  prospect_offers: { status: string; volume_kg: number | string | null }[];
};

export function CariProspek({ pilihan }: { pilihan: string[] }) {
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
        <h2 className="m-0 mr-auto text-[16px] font-bold text-[#121315]">
          Cari Calon Pembeli
        </h2>
        <select
          value={komoditas}
          onChange={(e) => setKomoditas(e.target.value)}
          aria-label="Komoditas"
          className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 text-xs focus:border-[#57A530]"
        >
          <option value="" disabled>
            {pilihan.length ? "Pilih komoditas" : "Isi komoditas di Profil dulu"}
          </option>
          {pilihan.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={cari}
          disabled={sibuk || !komoditas}
          className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold shadow-[0_6px_16px_rgba(18,19,21,0.14)] disabled:opacity-50 transition-colors"
        >
          {sibuk ? "Mencari…" : "Cari di Google Maps"}
        </button>
      </div>
      {galat && (
        <p role="alert" className="m-0 text-red-700">
          {galat}
        </p>
      )}
    </section>
  );
}

// Status di database -> label minat
const HIJAU = "bg-[#57A530]/5 border-[#57A530]/25 text-[#3F7F20]";
const ABU = "bg-[#F7F8F7] border-[#EFEFEF] text-[#3F4142]";
const STATUS: Record<string, string> = {
  perlu_ditinjau: "Perlu Ditinjau",
  berminat: "Berminat",
  tidak_berminat: "Tidak Berminat",
};
// tahap -> [label, aksi berikutnya, teks tombol]
const TAHAP: Record<Tahap, [string, string, string]> = {
  prospect: ["Prospect", "kualifikasi", "Kualifikasi"],
  qualified: ["Qualified", "verifikasi", "Verifikasi"],
  verified: ["Verified", "permintaan", "Catat Permintaan"],
  active: ["Active", "permintaan", "Ubah Permintaan"],
  tidak_aktif: ["Inactive", "", ""],
};
const tombolPutih =
  "rounded-full bg-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] hover:border-[#57A530] disabled:opacity-40 disabled:hover:border-[#EFEFEF] transition-colors";
const tombolGelap =
  "rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-3 py-1 text-[11px] font-semibold disabled:opacity-50 transition-colors";
export const teksProspek = (p: ItemProspek) =>
  `${p.name} ${p.type} ${p.location} ${p.commodity}`.toLowerCase();

export function BarisProspek({
  p,
  tampil,
  ditawarkanKg = 0,
}: {
  p: ItemProspek;
  tampil: (p: ItemProspek) => boolean;
  ditawarkanKg?: number;
}) {
  const [sibuk, mulai] = useTransition();
  const [galat, setGalat] = useState("");
  const [tawar, setTawar] = useState(false);
  const [kontak, setKontak] = useState(false);
  const [maju, setMaju] = useState(false);
  const [labelTahap, aksi, teksAksi] = TAHAP[p.tahap];
  // Sebelum penawaran disetujui, tautan hanya membawa pertanyaan pembuka, bukan draf.
  const disetujui = !!p.offer_approved_at;
  const pesanWa = disetujui
    ? (p.offer_message ?? "")
    : `Yth. ${p.name}, apakah saat ini menerima pasokan ${p.commodity}? Terima kasih.`;
  const boleh = p.status !== "tidak_berminat";
  const wa = boleh ? tautanWa(p.phone, pesanWa) : null;
  const surel = boleh ? tautanEmail(p.email, pesanWa) : null;
  const label = STATUS[p.status] ?? STATUS.perlu_ditinjau;
  const riwayat = riwayatJual(p.prospect_offers);
  const langkah = langkahBerikut(p.tahap, p.offer_status);
  const [warna, titik] = p.tahap === "active" ? [HIJAU, "bg-[#57A530]"] : [ABU, "bg-[#121315]"];
  const tautanWaTombol = (gaya: string) =>
    wa && (
      <a className={gaya} href={wa} target="_blank" rel="noreferrer">
        {disetujui ? "WhatsApp" : "Sapa via WA"}
      </a>
    );
  const tautanSurel = surel && (
    <a className={tombolPutih} href={surel} target="_blank" rel="noreferrer">
      Email
    </a>
  );
  const tombol = (status: string, teks: string) => (
    <button
      type="button"
      disabled={sibuk || p.status === status}
      onClick={() =>
        mulai(async () =>
          setGalat(
            (await ubahStatus(p.id, status)).ok ? "" : "Gagal menyimpan.",
          ),
        )
      }
      className={tombolPutih}
    >
      {teks}
    </button>
  );

  return (
    <tr
      hidden={!tampil(p)}
      className="group hover:bg-[#F7F8F7]/45 transition-colors"
    >
      <td className="py-4 pl-4 pr-2.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
          >
            {p.name
              .split(/\s+/)
              .slice(0, 2)
              .map((k) => k[0])
              .join("")
              .toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-[13px] text-[#121315] m-0">
              {p.name}
            </p>
            <p
              className="text-[11px] text-[#3F4142] m-0 mt-0.5 max-w-[260px] truncate"
              title={p.location}
            >
              {p.type} · {p.location}
            </p>
            <p className="text-[10px] text-[#3F4142] m-0 mt-0.5">
              {p.jarakKm == null ? "Jarak belum diketahui" : `±${p.jarakKm} km garis lurus`}
            </p>
          </div>
        </div>
      </td>
      <td className="py-4 px-2.5 tabular-nums">
        <p className="font-semibold text-[13px] text-[#121315] m-0">
          {p.commodity}
          {p.volume_kg ? ` · ${p.volume_kg} kg` : ""}
        </p>
        {p.price_per_kg ? (
          <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
            Rp {p.price_per_kg.toLocaleString("id-ID")}/kg
          </p>
        ) : null}
      </td>
      <td className="py-4 px-2.5">
        <p className="font-medium text-[#121315] m-0">{p.source}</p>
        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
          {[p.phone, p.email].filter(Boolean).join(" · ") || "Kontak belum ada"}
        </p>
        <div className="flex gap-2 text-[11px] font-medium text-[#3F7F20]">
          <a
            className="hover:underline"
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.location}`)}`}
          >
            Periksa ↗
          </a>
          <button
            type="button"
            className="hover:underline"
            onClick={() => setKontak(true)}
          >
            Isi Kontak
          </button>
        </div>
        {kontak && <FormKontak p={p} tutup={() => setKontak(false)} />}
      </td>
      <td className="py-4 px-2.5 whitespace-nowrap">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${warna}`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${titik}`}
          ></span>
          {labelTahap}
        </span>
        {p.status === "berminat" && p.tahap !== "active" && (
          <p className="text-[10px] font-semibold text-[#3F7F20] m-0 mt-1">{label}</p>
        )}
      </td>
      <td className="py-4 px-2.5 min-w-[170px] max-w-[220px]">
        {riwayat.kali > 0 && (
          <p className="text-[10px] font-semibold text-[#3F7F20] m-0 mt-0.5">
            Sepakat {riwayat.kali}× · {riwayat.kg.toLocaleString("id-ID")} kg
          </p>
        )}
        {p.cocok && (
          <p className="text-[10px] text-[#3F4142] m-0 mt-0.5">
            Diminta {Number(p.demand_kg).toLocaleString("id-ID")} kg s.d. {p.demand_until} · cocok {p.cocok.cocokKg.toLocaleString("id-ID")} kg
          </p>
        )}
        {riwayat.kali === 0 && !p.cocok && !p.kedaluwarsa && !disetujui && (
          <span className="text-[#3F4142]">-</span>
        )}
        {p.kedaluwarsa && (
          <p className="text-[10px] text-red-700 m-0 mt-1">
            Jadwal lewat, catat ulang
          </p>
        )}
        {disetujui && (
          <p
            className="text-[10px] text-[#3F4142] m-0 mt-1"
            title={p.offer_message ?? ""}
          >
            {p.offer_status === "terkirim"
              ? "Penawaran dikirim, menunggu balasan"
              : "Disetujui, pesan belum dikirim"}
          </p>
        )}
      </td>
      <td className="py-4 pl-2.5 pr-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1">
          {langkah === "aktifkan" && tombol("berminat", "Aktifkan Lagi")}
          {(langkah === "kualifikasi" || langkah === "verifikasi" || langkah === "permintaan") && (
            <button type="button" className={tombolGelap} onClick={() => setMaju(true)}>
              {teksAksi}
            </button>
          )}
          {langkah === "tawarkan" && (
            <button type="button" className={tombolGelap} onClick={() => setTawar(true)}>
              Buat Penawaran
            </button>
          )}
          {langkah === "kirim" && (
            <>
              {tautanWaTombol(tombolGelap)}
              {tautanSurel}
              {p.offer_id != null && (
                <button
                  type="button"
                  disabled={sibuk}
                  className={tombolPutih}
                  onClick={() =>
                    mulai(async () => {
                      const r = await tandaiTerkirim(p.offer_id!);
                      setGalat(r.ok ? "" : r.galat);
                    })
                  }
                >
                  Sudah saya kirim
                </button>
              )}
            </>
          )}
          {langkah === "balasan" && (
            <a className={tombolGelap} href="/dasbor/penawaran">
              Catat Balasan
            </a>
          )}
        </div>
        <details className="mt-1">
          <summary className="cursor-pointer text-[11px] font-semibold text-[#3F4142]">Lainnya</summary>
          <div className="flex flex-wrap justify-end gap-1 mt-1">
            {p.tahap === "active" && (
              <button type="button" className={tombolPutih} onClick={() => setMaju(true)}>
                {teksAksi}
              </button>
            )}
            {boleh && !disetujui && langkah !== "tawarkan" && (
              <button type="button" className={tombolPutih} onClick={() => setTawar(true)}>
                Buat Penawaran
              </button>
            )}
            {langkah !== "kirim" && tautanWaTombol(tombolPutih)}
            {langkah !== "kirim" && tautanSurel}
            {langkah !== "aktifkan" && tombol("berminat", "Berminat")}
            {tombol("tidak_berminat", "Tidak")}
            <button
              type="button"
              disabled={sibuk}
              className={`${tombolPutih} text-red-700`}
              onClick={() => {
                if (!window.confirm(`Hapus ${p.name}?`)) return;
                mulai(async () => {
                  const r = await hapusPembeli(p.id);
                  setGalat(r.ok ? "" : r.galat);
                });
              }}
            >
              Hapus
            </button>
          </div>
        </details>
        {galat && (
          <p role="alert" className="m-0 mt-1 text-[11px] text-red-700">
            {galat}
          </p>
        )}
        {maju && <FormTahap p={p} aksi={aksi} judul={teksAksi} tutup={() => setMaju(false)} />}
        {tawar && <FormPenawaran p={p} ditawarkanKg={ditawarkanKg} tutup={() => setTawar(false)} />}
      </td>
    </tr>
  );
}

function FormPenawaran({ p, ditawarkanKg, tutup }: { p: ItemProspek; ditawarkanKg: number; tutup: () => void }) {
  // Draf yang sudah disimpan dipakai lagi, tidak disusun ulang.
  const [pesan, setPesan] = useState(p.offer_message ?? "");
  const [nilai, setNilai] = useState({
    // Pembeli Active: isi dari permintaannya, dibatasi stok yang ada.
    volume_kg: String(p.offer_volume_kg ?? (p.cocok ? p.cocok.cocokKg || p.demand_kg : p.volume_kg) ?? ""),
    price_per_kg: String(p.offer_price_per_kg ?? p.price_per_kg ?? ""),
  });
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      aria-label="Draf Penawaran"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50"
    >
      <form
        className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          mulai(async () => {
            const r = await setujuiPenawaran(
              p.id,
              pesan,
              nilai,
              p.offer_status === "persetujuan"
                ? (p.offer_id ?? undefined)
                : undefined,
            );
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}
      >
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">
            Draf Penawaran
          </h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">
            {p.name} · setelah disetujui, kirim sendiri lewat WhatsApp atau
            Email, lalu klik Sudah saya kirim di baris pembeli ini.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["volume_kg", "Volume (kg)"],
              ["price_per_kg", "Harga per kg (Rp)"],
            ] as const
          ).map(([k, label]) => (
            <label
              key={k}
              className="flex flex-col gap-1.5 font-semibold text-[#121315]"
            >
              {label}
              <input
                type="number"
                min="1"
                step="any"
                required
                value={nilai[k]}
                className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs"
                // Angka berubah: pesan lama tidak cocok lagi, harus disusun ulang.
                onChange={(e) => {
                  setNilai({ ...nilai, [k]: e.target.value });
                  setPesan("");
                }}
              />
            </label>
          ))}
        </div>
        {p.cocok && (
          <p className="m-0 text-[11px] text-[#3F4142]">
            Pembeli meminta {Number(p.demand_kg).toLocaleString("id-ID")} kg, stok yang cocok {p.cocok.cocokKg.toLocaleString("id-ID")} kg.
          </p>
        )}
        {ditawarkanKg > 0 && (
          <p role="status" className="m-0 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
            Sedang ditawarkan {ditawarkanKg.toLocaleString("id-ID")} kg {p.commodity} ke pembeli lain (stok belum dikunci).
          </p>
        )}
        <button
          type="button"
          disabled={sibuk || !nilai.volume_kg || !nilai.price_per_kg}
          className={`${tombolPutih} self-start`}
          onClick={() =>
            mulai(async () => {
              const r = await drafPenawaran(p.id, nilai);
              if (r.ok) setPesan(r.draf);
              setGalat(r.ok ? (r.catatan ?? "") : r.galat);
            })
          }
        >
          {sibuk ? "Memproses…" : "Susun Pesan"}
        </button>
        <textarea
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          aria-label="Isi penawaran"
          required
          maxLength={1000}
          rows={8}
          className="w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs leading-relaxed"
        />
        {galat && (
          <p role="alert" className="m-0 text-red-700">
            {galat}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button
            type="button"
            onClick={tutup}
            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={sibuk}
            className="rounded-full bg-white border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315] disabled:opacity-50"
            onClick={() =>
              mulai(async () => {
                const r = await simpanDrafPenawaran(
                  p.id,
                  pesan,
                  nilai,
                  p.offer_status === "persetujuan"
                    ? (p.offer_id ?? undefined)
                    : undefined,
                );
                if (r.ok) tutup();
                else setGalat(r.galat);
              })
            }
          >
            Simpan Draf
          </button>
          <button
            type="submit"
            disabled={sibuk}
            className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50"
          >
            Setujui
          </button>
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
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      aria-label="Kontak Usaha"
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50"
    >
      <form
        className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await simpanKontak(p.id, f);
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}
      >
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">
            Kontak Usaha
          </h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">
            {p.name} · isi hanya kontak usaha yang dipublikasikan.
          </p>
        </div>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">
          Nomor Telepon / WhatsApp
          <input
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={p.phone ?? ""}
            className={isian}
          />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-[#121315]">
          Email
          <input
            name="email"
            type="email"
            maxLength={120}
            defaultValue={p.email ?? ""}
            className={isian}
          />
        </label>
        {galat && (
          <p role="alert" className="m-0 text-red-700">
            {galat}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button
            type="button"
            onClick={tutup}
            className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={sibuk}
            className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50"
          >
            Simpan
          </button>
        </div>
      </form>
    </dialog>
  );
}

function FormTahap({ p, aksi, judul, tutup }: { p: ItemProspek; aksi: string; judul: string; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const isian = "w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs";
  const label = "flex flex-col gap-1.5 font-semibold text-[#121315]";
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      aria-label={judul}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-[20px] border border-[#EFEFEF] p-5 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50"
    >
      <form
        className="flex flex-col gap-3 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await majukanTahap(p.id, aksi, f);
            if (r.ok) tutup();
            else setGalat(r.galat);
          });
        }}
      >
        <div className="pb-2 border-b border-[#EFEFEF]">
          <h2 className="m-0 text-[16px] font-bold text-[#121315]">{judul}</h2>
          <p className="m-0 mt-0.5 text-[#3F4142]">{p.name} · catat hanya yang benar-benar Anda periksa sendiri.</p>
        </div>
        {aksi === "verifikasi" && (
          <label className={label}>
            Cara memeriksa
            <select name="metode" className={isian}>
              <option value="telepon">Telepon</option>
              <option value="kunjungan">Kunjungan</option>
              <option value="website">Website resmi</option>
              <option value="dokumen">Dokumen usaha</option>
            </select>
          </label>
        )}
        {aksi === "permintaan" && (
          <>
            <label className={label}>
              Volume diminta (kg)
              <input name="demand_kg" type="number" min="1" step="any" required defaultValue={p.demand_kg ?? ""} className={isian} />
            </label>
            <label className={label}>
              Berlaku sampai
              <input name="demand_until" type="date" required defaultValue={p.demand_until ?? ""} className={isian} />
            </label>
          </>
        )}
        <label className={label}>
          {aksi === "kualifikasi" ? "Alasan relevan" : aksi === "verifikasi" ? "Bukti yang diperiksa" : "Cara pembeli mengonfirmasi"}
          <textarea
            name="catatan"
            required
            minLength={5}
            maxLength={500}
            rows={3}
            placeholder={
              aksi === "kualifikasi"
                ? "Contoh: grosir sayur, menjual bawang merah, lokasinya dekat lahan saya"
                : aksi === "verifikasi"
                  ? "Contoh: ditelepon 30 Des, dijawab Pak Budi, benar grosir bawang merah"
                  : "Contoh: lewat WhatsApp 30 Des, Pak Budi minta 100 kg untuk minggu depan"
            }
            className={isian}
          />
        </label>
        {galat && (
          <p role="alert" className="m-0 text-red-700">
            {galat}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEFEF]">
          <button type="button" onClick={tutup} className="rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-4 py-2 font-semibold text-[#121315]">
            Batal
          </button>
          <button type="submit" disabled={sibuk} className="rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-5 py-2 font-semibold disabled:opacity-50">
            Simpan
          </button>
        </div>
      </form>
    </dialog>
  );
}
