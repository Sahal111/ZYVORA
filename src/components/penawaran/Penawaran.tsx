"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  setujuiPenawaran,
  tandaiTerkirim,
  ubahPenawaran,
} from "@/app/dasbor/jaringan-pembeli/actions";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "../DasborShell";
import { type FilterKategori, type Offer, type Status } from "./data";
import { DetailPenawaran } from "./DetailPenawaran";
import { type Aksi } from "./KartuPenawaran";
import { Ringkasan } from "./Ringkasan";
import { TabelPenawaran } from "./TabelPenawaran";
import {
  IkonKalender,
  IkonKotak,
  IkonPeringatan,
  IkonTambah,
  IkonTutup,
} from "./ikon";

type KonfirmasiState = {
  judul: string;
  pesan: string;
  labelYa: string;
  bahaya?: boolean;
  onYa: () => void;
};

// <dialog> bawaan: fokus terkunci di dalam dan Esc menutup.
function ModalKonfirmasi({
  state,
  tutup,
}: {
  state: KonfirmasiState;
  tutup: () => void;
}) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      onClick={(e) => {
        if (e.target === e.currentTarget) tutup();
      }}
      aria-labelledby="konfirmasi-title"
      className="m-auto w-[min(28rem,calc(100%-1.5rem))] overflow-hidden rounded-[20px] border border-[#EFEFEF] bg-white p-0 text-[#121315] shadow-[0_24px_60px_rgba(18,19,21,0.18)] backdrop:bg-[#121315]/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              state.bahaya
                ? "bg-[#C62828]/10 text-[#C62828]"
                : "bg-[#57A530]/10 text-[#3F7F20]"
            }`}
            aria-hidden="true"
          >
            <IkonPeringatan />
          </span>
          <h2
            id="konfirmasi-title"
            className="m-0 font-rubik text-base font-bold text-[#121315]"
          >
            {state.judul}
          </h2>
        </div>
        <button
          type="button"
          onClick={tutup}
          aria-label="Tutup konfirmasi"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
        >
          <IkonTutup />
        </button>
      </div>

      <div className="px-5 py-4">
        <p className="m-0 text-xs leading-relaxed text-[#3F4142] sm:text-sm">
          {state.pesan}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
        <button
          type="button"
          onClick={tutup}
          className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => {
            const aksi = state.onYa;
            tutup();
            aksi();
          }}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-colors ${
            state.bahaya
              ? "bg-[#C62828] hover:bg-[#a61f1f]"
              : "bg-[#121315] hover:bg-[#3F7F20]"
          }`}
        >
          {state.labelYa}
        </button>
      </div>
    </dialog>
  );
}

// <dialog> bawaan: fokus terkunci di dalam dan Esc menutup.
function FormSepakat({
  o,
  tutup,
  selesai,
}: {
  o: Offer;
  tutup: () => void;
  selesai: () => void;
}) {
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const hariIni = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });

  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={tutup}
      onClick={(e) => {
        if (e.target === e.currentTarget) tutup();
      }}
      aria-labelledby="sepakat-modal-title"
      className="m-auto w-[min(32rem,calc(100%-1.5rem))] overflow-hidden rounded-[20px] border border-[#EFEFEF] bg-white p-0 text-[#121315] shadow-[0_24px_60px_rgba(18,19,21,0.16)] backdrop:bg-[#121315]/40 backdrop:backdrop-blur-sm"
    >
      <form
        className="flex flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mulai(async () => {
            const r = await ubahPenawaran(o.nomor, "kesepakatan", f);
            if (r.ok) {
              selesai();
              tutup();
            } else {
              setGalat(("galat" in r && r.galat) || "Gagal menyimpan.");
            }
          });
        }}
      >
        {/* Header editorial putih */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EFEFEF] bg-white px-5 py-4">
          <div className="min-w-0">
            <h2
              id="sepakat-modal-title"
              className="m-0 font-rubik text-lg font-bold text-[#121315] sm:text-xl"
            >
              {`Sepakat dengan ${o.pembeli}`}
            </h2>
            <p className="m-0 mt-1 text-xs leading-relaxed text-[#3F4142]">
              {`${o.id} · ${o.komoditas} · ${o.volume.toLocaleString("id-ID")} kg`}
            </p>
          </div>
          <button
            type="button"
            onClick={tutup}
            aria-label="Tutup form sepakat"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315] transition-colors hover:border-[#121315] hover:bg-[#121315] hover:text-white"
          >
            <IkonTutup />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-4 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121315] text-white"
              aria-hidden="true"
            >
              <IkonKotak />
            </span>
            <h3 className="m-0 font-rubik text-xs font-bold uppercase tracking-wider text-[#121315]">
              Harga Akhir &amp; Jadwal Kirim
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sepakat-harga"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
              >
                Harga akhir per kg (Rp)
              </label>
              <input
                id="sepakat-harga"
                name="counter_price"
                type="number"
                required
                min="1"
                step="any"
                defaultValue={o.hargaTawar ?? o.harga}
                className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
              />
            </div>
            <div>
              <label
                htmlFor="sepakat-tanggal"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]"
              >
                Tanggal kirim
              </label>
              <input
                id="sepakat-tanggal"
                name="need_date"
                type="date"
                required
                min={hariIni}
                defaultValue={hariIni}
                className="w-full rounded-xl border border-[#EFEFEF] bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums text-[#121315] transition-colors focus:border-[#3F7F20] focus:outline-none focus:ring-2 focus:ring-[#57A530]/15"
              />
            </div>
          </div>

          {galat && (
            <p
              role="alert"
              className="m-0 rounded-xl border border-[#C62828]/25 bg-[#C62828]/5 px-3.5 py-2 text-xs font-medium text-[#C62828]"
            >
              {galat}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] bg-[#F7F8F7]/40 px-5 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[#57A530]"
              aria-hidden="true"
            />
            <span className="truncate text-xs text-[#3F4142]">
              Dilanjutkan ke Jadwal &amp; Pengiriman setelah disimpan
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={tutup}
              className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sibuk}
              className="cursor-pointer rounded-full bg-[#121315] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#57A530] disabled:opacity-50"
            >
              {sibuk ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

const PESAN_SUKSES: Partial<Record<Status, string>> = {
  disetujui: "Penawaran berhasil disetujui.",
  terkirim: "Penawaran ditandai sudah dikirim.",
  ditolak: "Penawaran ditolak.",
};

export function Penawaran({
  daftar,
  hariIni,
  ditawarkan = {},
  lihat,
}: {
  daftar: Offer[];
  hariIni: string;
  ditawarkan?: Record<string, number>;
  lihat?: number;
}) {
  // Datang dari Jaringan Pembeli: buka filter dan detail penawaran itu.
  const dituju = daftar.find((o) => o.nomor === lihat);
  const [kategori, setKategori] = useState<FilterKategori>(
    dituju && dituju.status !== "ditolak" ? dituju.status : "semua",
  );
  const [idDetail, setIdDetail] = useState<string | null>(dituju?.id ?? null);
  const [galat, setGalat] = useState("");
  const [disepakati, setDisepakati] = useState<Offer | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<KonfirmasiState | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tampilkanToast = (pesan: string) => {
    setToast(pesan);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  async function eksekusiPindah(o: Offer, status: Status) {
    if (sibuk) return;
    setSibuk(true);
    setGalat("");
    try {
      const r =
        status === "disetujui"
          ? await setujuiPenawaran(o.prospek, o.pesan, undefined, o.nomor)
          : status === "terkirim"
            ? await tandaiTerkirim(o.nomor)
            : await ubahPenawaran(o.nomor, status);

      if (r.ok) {
        if (status !== "ditolak") setKategori(status);
        setIdDetail(null);
        const teks =
          status === "ditolak" && o.status === "kesepakatan"
            ? "Kesepakatan berhasil dibatalkan."
            : (PESAN_SUKSES[status] ?? "Status penawaran diperbarui.");
        tampilkanToast(teks);
        setGalat("");
      } else {
        setGalat(
          "galat" in r && typeof r.galat === "string"
            ? r.galat
            : "Gagal menyimpan perubahan.",
        );
      }
    } catch {
      setGalat("Gagal menyimpan perubahan. Periksa koneksi lalu coba lagi.");
    } finally {
      setSibuk(false);
    }
  }

  function pindah(o: Offer, status: Status) {
    if (status === "kesepakatan") {
      setIdDetail(null);
      setDisepakati(o);
      return;
    }
    if (sibuk) return;

    if (status === "ditolak") {
      const batalSepakat = o.status === "kesepakatan";
      setKonfirmasi({
        judul: batalSepakat ? "Batalkan Kesepakatan?" : "Tolak Penawaran?",
        pesan: `${batalSepakat ? "Batalkan kesepakatan" : "Tolak penawaran"} ${o.komoditas} untuk ${o.pembeli}?`,
        labelYa: batalSepakat ? "Ya, Batalkan" : "Ya, Tolak",
        bahaya: true,
        onYa: () => void eksekusiPindah(o, status),
      });
      return;
    }

    const ditawarkanKg =
      status === "disetujui"
        ? (ditawarkan[o.komoditas.trim().toLowerCase()] ?? 0)
        : 0;

    if (ditawarkanKg > 0) {
      setKonfirmasi({
        judul: "Konfirmasi Stok Ditawarkan",
        pesan: `Sedang ditawarkan ${ditawarkanKg.toLocaleString("id-ID")} kg ${o.komoditas} ke pembeli lain (stok belum dikunci). Tetap setujui penawaran ini?`,
        labelYa: "Tetap Setujui",
        onYa: () => void eksekusiPindah(o, status),
      });
      return;
    }

    void eksekusiPindah(o, status);
  }

  const aksi: Aksi = { onDetail: setIdDetail, onPindah: pindah, sibuk };

  return (
    <>
      <MobileNavDrawer />

      {/* Mobile / Tablet Sticky Top Bar (< lg) — selaras template mobile */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#EFEFEF] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 py-1 pl-1.5 pr-2.5 text-xs font-semibold text-[#121315]">
          <span
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530]/10 text-[#3F7F20]"
            aria-hidden="true"
          >
            <IkonKalender className="h-3 w-3" />
          </span>
          <span className="whitespace-nowrap tabular-nums">{hariIni}</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 font-rubik text-[#121315] sm:gap-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="@container flex min-w-0 flex-col gap-4 sm:gap-5">
          {/* Mobile / Tablet Title & Primary CTA */}
          <section className="flex items-start justify-between gap-3 lg:hidden">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#121315] sm:text-[22px]">
                Penawaran
              </h1>
              <p className="m-0 text-[11px] leading-snug text-[#3F4142] sm:text-[13px]">
                Pusat pengelolaan draf, persetujuan petani, pengiriman, hingga
                kesepakatan penjualan.
              </p>
            </div>
            <Link
              href="/dasbor/jaringan-pembeli"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#121315] py-1 pl-3 pr-1 text-[11px] font-semibold text-white shadow-[0_2px_6px_rgba(23,25,24,0.12)] transition-colors hover:bg-[#252C24] sm:gap-2 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:text-xs"
            >
              <span>Buat</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
                aria-hidden="true"
              >
                <IkonTambah />
              </span>
            </Link>
          </section>

          {/* Desktop Header (lg+) */}
          <header
            id="workspace-header"
            className="hidden flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEF] pb-4 lg:flex"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] tracking-normal text-[#121315]">
                Penawaran
              </h1>
              <p className="m-0 text-[14px] leading-5 text-[#3F4142]">
                Pusat pengelolaan draf, persetujuan petani, pengiriman, hingga
                kesepakatan penjualan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 px-4 py-2 text-[14px] leading-5 text-[#121315]">
                <IkonKalender className="text-[#3F7F20]" />
                <span className="font-medium tabular-nums">{hariIni}</span>
              </div>
              <Link
                href="/dasbor/jaringan-pembeli"
                id="btn-new-draft"
                className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#121315] py-1.5 pl-5 pr-1.5 text-[14px] font-semibold leading-5 text-white shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors hover:bg-[#252C24]"
              >
                <span>Buat Penawaran</span>
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#57A530] text-white transition-transform group-hover:scale-105"
                  aria-hidden="true"
                >
                  <IkonTambah />
                </span>
              </Link>
            </div>
          </header>

          {/* 5 Metrik Ringkasan */}
          <Ringkasan daftar={daftar} />

          {/* Error banner */}
          {galat && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-[16px] border border-[#C62828]/25 bg-[#C62828]/5 px-4 py-2.5 text-xs font-medium text-[#C62828]"
            >
              <span>{galat}</span>
              <button
                type="button"
                onClick={() => setGalat("")}
                aria-label="Tutup pesan galat"
                className="cursor-pointer rounded-full p-1 text-[#C62828] hover:bg-[#C62828]/10"
              >
                <IkonTutup />
              </button>
            </div>
          )}

          {/* Panel Tabel & Kartu Penawaran */}
          <div id="offer-workspace-main" className="flex flex-col gap-4">
            <TabelPenawaran
              daftar={daftar}
              kategori={kategori}
              onKategori={setKategori}
              {...aksi}
            />
          </div>
        </div>
      </main>

      {disepakati && (
        <FormSepakat
          o={disepakati}
          tutup={() => setDisepakati(null)}
          selesai={() => {
            setKategori("kesepakatan");
            tampilkanToast("Kesepakatan penawaran berhasil disimpan.");
          }}
        />
      )}

      {konfirmasi && (
        <ModalKonfirmasi
          state={konfirmasi}
          tutup={() => setKonfirmasi(null)}
        />
      )}

      <DetailPenawaran
        o={daftar.find((o) => o.id === idDetail)}
        onTutup={() => setIdDetail(null)}
      />

      {toast && (
        <div
          id="offer-toast"
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[80] max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate rounded-full border border-white/15 bg-[#252C24] px-4 py-2 text-center text-xs font-semibold text-white shadow-xl sm:bottom-auto sm:left-auto sm:right-6 sm:top-6 sm:translate-x-0 sm:text-left"
        >
          {toast}
        </div>
      )}
    </>
  );
}
