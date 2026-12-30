"use client";

import { useState, useTransition, type ReactNode } from "react";
import { idKesepakatan } from "@/lib/jadwal";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import { langkahBerikut, riwayatJual, type Cocok, type Tahap } from "@/lib/matching";
import { perKg, rp, tgl } from "./format";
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

type OfferProspek = {
  id: number;
  commodity: string;
  volume_kg: number | string | null;
  price_per_kg: number | string | null;
  need_date: string | null;
  message: string;
  status: string;
  approved_at: string | null;
  sent_at: string | null;
  is_current: boolean;
  reply_message: string | null;
  counter_price: number | string | null;
  created_at?: string | null;
};

export type ItemProspek = {
  tahap: Tahap;
  cocok: Cocok | null;
  jarakKm: number | null;
  created_at?: string | null;
  qualified_at?: string | null;
  qualified_note?: string | null;
  verified_at?: string | null;
  verify_method?: string | null;
  verify_note?: string | null;
  demand_kg: number | null;
  demand_until: string | null;
  demand_note?: string | null;
  lat?: number | null;
  lng?: number | null;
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
  prospect_offers: OfferProspek[];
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
const STATUS_OFFER: Record<string, [string, string]> = {
  persetujuan: ["Menunggu Persetujuan", "bg-[#121315] text-white"],
  disetujui: ["Pesan Belum Dikirim", "bg-white border border-[#57A530]/40 text-[#3F7F20]"],
  terkirim: ["Menunggu Balasan Pembeli", "bg-[#57A530]/10 border border-[#57A530]/30 text-[#3F7F20]"],
  negosiasi: ["Negosiasi Harga", "bg-amber-50 border border-amber-300 text-amber-900"],
  kesepakatan: ["Sepakat", "bg-[#57A530]/15 border border-[#57A530]/35 text-[#2F6217]"],
  ditolak: ["Ditolak", "bg-red-50 border border-red-200 text-red-700"],
};
const METODE_VERIFIKASI: Record<string, string> = {
  telepon: "Telepon",
  kunjungan: "Kunjungan",
  website: "Website resmi",
  dokumen: "Dokumen usaha",
};
const inisial = (nama: string) =>
  nama.split(/\s+/).slice(0, 2).map((k) => k[0]).join("").toUpperCase();
const formatKg = (n: number | string) => `${Number(n).toLocaleString("id-ID")} kg`;
const tombolPutih =
  "rounded-full bg-white border border-[#EFEFEF] px-3 py-1 text-[11px] font-semibold text-[#121315] hover:border-[#57A530] disabled:opacity-40 disabled:hover:border-[#EFEFEF] transition-colors";
const tombolGelap =
  "rounded-full bg-[#121315] hover:bg-[#252C24] text-white px-3 py-1 text-[11px] font-semibold disabled:opacity-50 transition-colors";
export const teksProspek = (p: ItemProspek) =>
  `${p.name} ${p.type} ${p.location} ${p.commodity}`.toLowerCase();

function Modal({
  label,
  kelas = "max-w-[28rem]",
  padding = "p-5",
  tutup,
  children,
}: {
  label: string;
  kelas?: string;
  padding?: string;
  tutup: () => void;
  children: ReactNode;
}) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-label={label}
      className={`m-auto w-[calc(100%-2rem)] ${kelas} rounded-[20px] bg-white border border-[#EFEFEF] p-0 text-left whitespace-normal shadow-[0_20px_50px_rgba(18,19,21,0.22)] backdrop:bg-[#121315]/50 backdrop:backdrop-blur-[2px]`}
    >
      {padding ? <div className={padding}>{children}</div> : children}
    </dialog>
  );
}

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
  const [detail, setDetail] = useState(false);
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
  const setStatus = (status: string) =>
    mulai(async () =>
      setGalat((await ubahStatus(p.id, status)).ok ? "" : "Gagal menyimpan."),
    );
  const tandaiKirim = () =>
    p.offer_id != null &&
    mulai(async () => {
      const r = await tandaiTerkirim(p.offer_id!);
      setGalat(r.ok ? "" : r.galat);
    });
  const hapus = () => {
    if (!window.confirm(`Hapus ${p.name}?`)) return;
    mulai(async () => {
      const r = await hapusPembeli(p.id);
      setGalat(r.ok ? "" : r.galat);
    });
  };
  const infoRingkas = p.kedaluwarsa
    ? ["Jadwal lewat, catat ulang", "text-red-700"]
    : disetujui
      ? [p.offer_status === "terkirim" ? "Menunggu balasan" : "Pesan belum dikirim", "text-[#3F4142]"]
      : p.offer_status === "negosiasi"
        ? ["Negosiasi harga", "text-amber-800"]
        : p.offer_status === "persetujuan"
          ? ["Draf menunggu setuju", "text-[#3F4142]"]
          : riwayat.kali > 0
            ? [`Sepakat ${riwayat.kali}× · ${formatKg(riwayat.kg)}`, "text-[#3F7F20]"]
            : p.status === "berminat" && p.tahap !== "active"
              ? [label, "text-[#3F7F20]"]
              : null;

  return (
    <tr
      hidden={!tampil(p)}
      className="group hover:bg-[#F7F8F7]/45 transition-colors"
    >
      <td className="py-3.5 pl-4 pr-2.5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs"
          >
            {inisial(p.name)}
          </span>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => {
                setGalat("");
                setDetail(true);
              }}
              className="font-semibold text-[13px] text-[#121315] hover:text-[#3F7F20] hover:underline text-left m-0 p-0 bg-transparent border-0 cursor-pointer"
            >
              {p.name}
            </button>
            <p
              className="text-[11px] text-[#3F4142] m-0 mt-0.5 max-w-[260px] truncate"
              title={`${p.type} · ${p.location}`}
            >
              {p.type} · {p.location}
            </p>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-2.5 tabular-nums whitespace-nowrap">
        <p className="font-semibold text-[13px] text-[#121315] m-0">
          {p.commodity}
        </p>
        <p className="text-[11px] text-[#3F4142] m-0 mt-0.5">
          {p.cocok
            ? `Cocok ${formatKg(p.cocok.cocokKg)}`
            : p.volume_kg
              ? formatKg(p.volume_kg)
              : "–"}
        </p>
      </td>
      <td className="py-3.5 px-2.5">
        <p
          className="font-medium text-xs text-[#121315] m-0 max-w-[200px] truncate"
          title={p.source}
        >
          {p.source}
        </p>
        {p.phone || p.email ? (
          <div className="mt-0.5 flex flex-col gap-0.5 text-[11px] text-[#3F4142] max-w-[200px]">
            {p.phone && (
              <span className="tabular-nums truncate" title={p.phone}>
                {p.phone}
              </span>
            )}
            {p.email && (
              <span className="truncate" title={p.email}>
                {p.email}
              </span>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-[#3F4142]/75 m-0 mt-0.5">
            Kontak belum ada
          </p>
        )}
      </td>
      <td className="py-3.5 px-2.5 whitespace-nowrap">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${warna}`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${titik}`}
          ></span>
          {labelTahap}
        </span>
        {infoRingkas && (
          <p className={`text-[10px] font-semibold m-0 mt-1 ${infoRingkas[1]}`}>
            {infoRingkas[0]}
          </p>
        )}
      </td>
      <td className="py-3.5 pl-2.5 pr-4 text-right whitespace-nowrap">
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {langkah === "aktifkan" && (
            <button type="button" disabled={sibuk} className={tombolPutih} onClick={() => setStatus("berminat")}>
              Aktifkan Lagi
            </button>
          )}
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
              {wa && (
                <a className={tombolGelap} href={wa} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              )}
              {surel && (
                <a className={tombolPutih} href={surel} target="_blank" rel="noreferrer">
                  Email
                </a>
              )}
              {p.offer_id != null && (
                <button type="button" disabled={sibuk} className={tombolPutih} onClick={tandaiKirim}>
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
          <button
            type="button"
            className={tombolPutih}
            onClick={() => {
              setGalat("");
              setDetail(true);
            }}
          >
            Detail
          </button>
        </div>
        {galat && !detail && (
          <p role="alert" className="m-0 mt-1 text-[11px] text-red-700">
            {galat}
          </p>
        )}
        {detail && (
          <DetailProspek
            p={p}
            labelTahap={labelTahap}
            labelMinat={label}
            teksAksi={teksAksi}
            langkah={langkah}
            boleh={boleh}
            disetujui={disetujui}
            wa={wa}
            surel={surel}
            riwayat={riwayat}
            sibuk={sibuk}
            galat={galat}
            tutup={() => setDetail(false)}
            onKontak={() => setKontak(true)}
            onMaju={() => setMaju(true)}
            onTawar={() => setTawar(true)}
            onKirim={tandaiKirim}
            onStatus={setStatus}
            onHapus={hapus}
          />
        )}
        {maju && <FormTahap p={p} aksi={aksi} judul={teksAksi} tutup={() => setMaju(false)} />}
        {tawar && <FormPenawaran p={p} ditawarkanKg={ditawarkanKg} tutup={() => setTawar(false)} />}
        {kontak && <FormKontak p={p} tutup={() => setKontak(false)} />}
      </td>
    </tr>
  );
}

function DetailProspek({
  p,
  labelTahap,
  labelMinat,
  teksAksi,
  langkah,
  boleh,
  disetujui,
  wa,
  surel,
  riwayat,
  sibuk,
  galat,
  tutup,
  onKontak,
  onMaju,
  onTawar,
  onKirim,
  onStatus,
  onHapus,
}: {
  p: ItemProspek;
  labelTahap: string;
  labelMinat: string;
  teksAksi: string;
  langkah: ReturnType<typeof langkahBerikut>;
  boleh: boolean;
  disetujui: boolean;
  wa: string | null;
  surel: string | null;
  riwayat: { kali: number; kg: number };
  sibuk: boolean;
  galat: string;
  tutup: () => void;
  onKontak: () => void;
  onMaju: () => void;
  onTawar: () => void;
  onKirim: () => void;
  onStatus: (status: string) => void;
  onHapus: () => void;
}) {
  const permintaanHabis = !!p.verified_at && !!p.demand_kg && !!p.demand_until && p.tahap === "verified";
  const daftarOffer = [...p.prospect_offers].sort((a, b) => b.id - a.id);
  const tahapRail = [
    {
      judul: "Prospect",
      aktif: true,
      tanggal: p.created_at ? tgl(p.created_at) : null,
      ket: p.source,
    },
    {
      judul: "Qualified",
      aktif: !!p.qualified_at,
      tanggal: p.qualified_at ? tgl(p.qualified_at) : null,
      ket: p.qualified_at ? p.qualified_note || "Tercatat" : "Belum dinilai relevansinya",
    },
    {
      judul: "Verified",
      aktif: !!p.verified_at,
      tanggal: p.verified_at ? tgl(p.verified_at) : null,
      ket: p.verified_at
        ? [p.verify_method && (METODE_VERIFIKASI[p.verify_method] ?? p.verify_method), p.verify_note]
            .filter(Boolean)
            .join(" · ") || "Terverifikasi"
        : "Belum diperiksa sendiri",
    },
    {
      judul: "Active",
      aktif: p.tahap === "active",
      tanggal: p.tahap === "active" && p.demand_until ? `s.d. ${tgl(p.demand_until)}` : null,
      ket:
        p.tahap === "active"
          ? [p.demand_kg ? formatKg(p.demand_kg) : null, p.demand_note].filter(Boolean).join(" · ")
          : permintaanHabis
            ? `Berakhir ${tgl(p.demand_until ?? null)} — catat ulang`
            : "Belum ada permintaan berlaku",
    },
  ];
  const [badgeCls, dotCls] = p.tahap === "active" ? [HIJAU, "bg-[#57A530]"] : [ABU, "bg-[#121315]"];

  return (
    <Modal label={`Detail ${p.name}`} kelas="max-w-3xl overflow-hidden" padding="" tutup={tutup}>
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#EFEFEF] bg-gradient-to-b from-[#F7F8F7]/70 to-white shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-10 h-10 rounded-full bg-[#57A530]/10 border border-[#57A530]/25 text-[#3F7F20] inline-flex items-center justify-center shrink-0 font-bold text-xs mt-0.5"
            >
              {inisial(p.name)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeCls}`}>
                  <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                  {labelTahap}
                </span>
                <span className="inline-flex items-center rounded-full bg-[#F7F8F7] border border-[#EFEFEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F4142]">
                  {labelMinat}
                </span>
              </div>
              <h2 className="[font-family:inherit] text-[18px] leading-6 font-bold text-[#121315] m-0">
                {p.name}
              </h2>
              <p className="text-xs text-[#3F4142] m-0 mt-0.5">
                {p.type} · {p.location}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup detail pembeli"
            className="w-8 h-8 rounded-full bg-[#F7F8F7] text-[#121315] inline-flex items-center justify-center hover:bg-[#EFEFEF] transition-colors shrink-0"
          >
            ×
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          <section aria-label="Tahap dan bukti pembeli" className="rounded-2xl bg-[#F7F8F7]/75 border border-[#EFEFEF] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="[font-family:inherit] text-[11px] font-bold uppercase tracking-wider text-[#3F4142] m-0">
                Tahap &amp; Bukti Verifikasi
              </h3>
              {p.tahap === "tidak_aktif" && (
                <span className="text-[11px] font-semibold text-red-700">
                  Tidak berminat — permintaan aktif dibatalkan
                </span>
              )}
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-4 gap-3 list-none p-0 m-0">
              {tahapRail.map((step, i) => {
                const aktifSekarang = p.tahap === step.judul.toLowerCase();
                return (
                  <li
                    key={step.judul}
                    className={`rounded-xl border p-2.5 flex flex-col gap-1 ${
                      aktifSekarang && p.tahap === "active"
                        ? "bg-[#57A530]/[0.06] border-[#57A530]/40"
                        : step.aktif && p.tahap !== "tidak_aktif"
                          ? "bg-white border-[#EFEFEF]"
                          : "bg-transparent border-dashed border-[#D8DCD6]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 rounded-full text-[10px] font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${
                          step.aktif && p.tahap !== "tidak_aktif"
                            ? p.tahap === "active" && i === 3
                              ? "bg-[#57A530] text-white"
                              : "bg-[#121315] text-white"
                            : "bg-[#EFEFEF] text-[#3F4142]"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="text-xs font-bold text-[#121315]">{step.judul}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-[#3F7F20] tabular-nums">
                      {step.tanggal ?? "—"}
                    </span>
                    <p className="text-[11px] text-[#3F4142] leading-snug m-0 break-words">
                      {step.ket}
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <section className="rounded-2xl border border-[#EFEFEF] bg-white p-4 flex flex-col gap-3">
              <h3 className="[font-family:inherit] text-[11px] font-bold uppercase tracking-wider text-[#3F4142] m-0">
                Kontak &amp; Sumber
              </h3>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs m-0">
                <dt className="text-[#3F4142]">Telepon</dt>
                <dd className="m-0 font-semibold text-[#121315] tabular-nums text-right break-all">
                  {p.phone ?? "Belum ada"}
                </dd>
                <dt className="text-[#3F4142]">Email</dt>
                <dd className="m-0 font-semibold text-[#121315] text-right break-all">
                  {p.email ?? "Belum ada"}
                </dd>
                <dt className="text-[#3F4142]">Sumber</dt>
                <dd className="m-0 font-medium text-[#121315] text-right">{p.source}</dd>
                <dt className="text-[#3F4142]">Ditambahkan</dt>
                <dd className="m-0 font-medium text-[#121315] tabular-nums text-right">
                  {tgl(p.created_at ?? null)}
                </dd>
                <dt className="text-[#3F4142]">Jarak</dt>
                <dd className="m-0 font-medium text-[#121315] tabular-nums text-right">
                  {p.jarakKm == null ? "Belum diketahui" : `±${p.jarakKm} km garis lurus`}
                </dd>
                {p.lat != null && p.lng != null && (
                  <>
                    <dt className="text-[#3F4142]">Koordinat</dt>
                    <dd className="m-0 text-[11px] text-[#3F4142] tabular-nums text-right">
                      {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                    </dd>
                  </>
                )}
              </dl>
              {p.verified_at && (
                <p className="m-0 text-[10px] text-[#3F4142] leading-snug">
                  Mengubah nomor atau email akan mengatur ulang verifikasi dan permintaan aktif.
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EFEFEF]">
                <a
                  className={tombolPutih}
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.location}`)}`}
                >
                  Periksa ↗
                </a>
                <button type="button" className={tombolPutih} onClick={onKontak}>
                  Isi Kontak
                </button>
                {wa && (
                  <a className={tombolPutih} href={wa} target="_blank" rel="noreferrer">
                    {disetujui ? "WhatsApp" : "Sapa via WA"}
                  </a>
                )}
                {surel && (
                  <a className={tombolPutih} href={surel} target="_blank" rel="noreferrer">
                    Email
                  </a>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#EFEFEF] bg-white p-4 flex flex-col gap-3">
              <h3 className="[font-family:inherit] text-[11px] font-bold uppercase tracking-wider text-[#3F4142] m-0">
                Kebutuhan &amp; Pencocokan
              </h3>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs m-0">
                <dt className="text-[#3F4142]">Komoditas</dt>
                <dd className="m-0 font-semibold text-[#121315] text-right">{p.commodity}</dd>
                <dt className="text-[#3F4142]">Catatan awal</dt>
                <dd className="m-0 font-medium text-[#121315] tabular-nums text-right">
                  {p.volume_kg ? `${formatKg(p.volume_kg)} (belum dikonfirmasi)` : "Belum diisi"}
                </dd>
                {p.price_per_kg != null && (
                  <>
                    <dt className="text-[#3F4142]">Harga acuan</dt>
                    <dd className="m-0 font-medium text-[#121315] tabular-nums text-right">
                      {perKg(Number(p.price_per_kg))}
                    </dd>
                  </>
                )}
                <dt className="text-[#3F4142]">Permintaan aktif</dt>
                <dd className="m-0 font-semibold text-[#121315] tabular-nums text-right">
                  {p.tahap === "active" && p.demand_kg
                    ? `${formatKg(p.demand_kg)} (s.d. ${tgl(p.demand_until)})`
                    : permintaanHabis
                      ? "Sudah berakhir"
                      : "Belum ada"}
                </dd>
                {p.cocok && (
                  <>
                    <dt className="text-[#3F4142]">Cocok dengan stok</dt>
                    <dd className="m-0 font-bold text-[#3F7F20] tabular-nums text-right">
                      {formatKg(p.cocok.cocokKg)}
                    </dd>
                  </>
                )}
                <dt className="text-[#3F4142]">Riwayat sepakat</dt>
                <dd className="m-0 font-semibold text-[#121315] tabular-nums text-right">
                  {riwayat.kali > 0 ? `${riwayat.kali}× · ${formatKg(riwayat.kg)}` : "Belum pernah"}
                </dd>
              </dl>
              {p.demand_note && p.tahap === "active" && (
                <p className="m-0 rounded-xl bg-[#F7F8F7] px-3 py-2 text-[11px] text-[#3F4142] leading-snug break-words">
                  <strong className="text-[#121315]">Konfirmasi:</strong> {p.demand_note}
                </p>
              )}
              {p.kedaluwarsa && (
                <p role="status" className="m-0 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
                  Jadwal lama sudah lewat. Catat ulang permintaan bila pembeli masih membutuhkan.
                </p>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-[#EFEFEF] bg-white p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="[font-family:inherit] text-[11px] font-bold uppercase tracking-wider text-[#3F4142] m-0">
                Riwayat Penawaran
              </h3>
              <span className="text-[11px] font-semibold text-[#3F4142] tabular-nums">
                {daftarOffer.length} catatan
              </span>
            </div>
            {daftarOffer.length === 0 ? (
              <p className="m-0 text-xs text-[#3F4142]">
                Belum ada penawaran untuk pembeli ini.
              </p>
            ) : (
              <ul className="list-none p-0 m-0 flex flex-col gap-2">
                {daftarOffer.map((o) => {
                  const [statusLabel, statusCls] = STATUS_OFFER[o.status] ?? [o.status, "bg-[#F7F8F7] text-[#3F4142]"];
                  const vol = Number(o.volume_kg ?? 0);
                  const harga = Number(o.price_per_kg ?? 0);
                  return (
                    <li
                      key={o.id}
                      className="rounded-xl border border-[#EFEFEF] bg-[#F7F8F7]/45 p-3 flex flex-col gap-1.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#121315] tabular-nums">
                            {idKesepakatan(o.id)}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusCls}`}>
                            {statusLabel}
                          </span>
                          {!o.is_current && (
                            <span className="rounded-full bg-[#EFEFEF] px-2 py-0.5 text-[10px] font-semibold text-[#3F4142]">
                              Arsip
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#3F4142] tabular-nums">
                          {o.sent_at
                            ? `Dikirim ${tgl(o.sent_at)}`
                            : o.approved_at
                              ? `Disetujui ${tgl(o.approved_at)}`
                              : o.created_at
                                ? tgl(o.created_at)
                                : "—"}
                        </span>
                      </div>
                      <p className="m-0 font-medium text-[#121315] tabular-nums">
                        {o.commodity} · {formatKg(vol)} · {perKg(harga)} ({rp(vol * harga)})
                      </p>
                      {(o.counter_price != null || o.need_date) && (
                        <p className="m-0 text-[11px] text-[#3F4142] tabular-nums">
                          {[
                            o.counter_price != null
                              ? `${o.status === "kesepakatan" ? "Harga akhir" : "Harga tawar"} ${perKg(Number(o.counter_price))}`
                              : null,
                            o.need_date
                              ? `${o.status === "kesepakatan" ? "Tgl kirim" : "Tgl butuh"} ${tgl(o.need_date)}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      {o.reply_message && (
                        <p className="m-0 text-[11px] text-[#121315] bg-white border border-[#EFEFEF] rounded-lg px-2.5 py-1.5 break-words">
                          <span className="font-semibold text-[#3F4142]">Balasan:</span> {o.reply_message}
                        </p>
                      )}
                      {o.message && (
                        <details className="text-[11px]">
                          <summary className="cursor-pointer font-semibold text-[#3F7F20]">
                            Lihat isi pesan
                          </summary>
                          <p className="m-0 mt-1.5 whitespace-pre-wrap rounded-lg bg-white border border-[#EFEFEF] p-2.5 text-[#121315] leading-relaxed">
                            {o.message}
                          </p>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {galat && (
            <p role="alert" className="m-0 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {galat}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-[#EFEFEF] bg-[#F7F8F7]/60 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {langkah !== "aktifkan" && (
              <button
                type="button"
                disabled={sibuk || p.status === "berminat"}
                className={tombolPutih}
                onClick={() => onStatus("berminat")}
              >
                Berminat
              </button>
            )}
            <button
              type="button"
              disabled={sibuk || p.status === "tidak_berminat"}
              className={tombolPutih}
              onClick={() => onStatus("tidak_berminat")}
            >
              Tidak
            </button>
            <button
              type="button"
              disabled={sibuk}
              className={`${tombolPutih} text-red-700 hover:border-red-300`}
              onClick={onHapus}
            >
              Hapus
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {p.tahap === "active" && (
              <button type="button" className={tombolPutih} onClick={onMaju}>
                {teksAksi}
              </button>
            )}
            {boleh && !disetujui && langkah !== "tawarkan" && (
              <button type="button" className={tombolPutih} onClick={onTawar}>
                Buat Penawaran
              </button>
            )}
            {langkah === "aktifkan" && (
              <button type="button" disabled={sibuk} className={tombolGelap} onClick={() => onStatus("berminat")}>
                Aktifkan Lagi
              </button>
            )}
            {(langkah === "kualifikasi" || langkah === "verifikasi" || langkah === "permintaan") && (
              <button type="button" className={tombolGelap} onClick={onMaju}>
                {teksAksi}
              </button>
            )}
            {langkah === "tawarkan" && (
              <button type="button" className={tombolGelap} onClick={onTawar}>
                Buat Penawaran
              </button>
            )}
            {langkah === "kirim" && p.offer_id != null && (
              <button type="button" disabled={sibuk} className={tombolGelap} onClick={onKirim}>
                Sudah saya kirim
              </button>
            )}
            {langkah === "balasan" && (
              <a className={tombolGelap} href="/dasbor/penawaran">
                Catat Balasan
              </a>
            )}
          </div>
        </footer>
      </div>
    </Modal>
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
    <Modal label="Draf Penawaran" kelas="max-w-[32rem]" tutup={tutup}>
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
    </Modal>
  );
}

function FormKontak({ p, tutup }: { p: ItemProspek; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const isian = "w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs";
  return (
    <Modal label="Kontak Usaha" tutup={tutup}>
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
    </Modal>
  );
}

function FormTahap({ p, aksi, judul, tutup }: { p: ItemProspek; aksi: string; judul: string; tutup: () => void }) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const isian = "w-full rounded-2xl border border-[#EFEFEF] px-3 py-2 text-xs";
  const label = "flex flex-col gap-1.5 font-semibold text-[#121315]";
  return (
    <Modal label={judul} tutup={tutup}>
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
    </Modal>
  );
}
