"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MobileBrand, MobileMenuButton, MobileNavDrawer } from "../DasborShell";
import { KapsulWaktuCuaca } from "../KapsulWaktuCuaca";
import { BannerNotif, useToast } from "../Notifikasi";
import { aktivitas, DIAM, type Kejadian } from "./aktivitas";
import { PanelAnalitik } from "./PanelAnalitik";
import { PanduanPetaDropdown, Peta, type DataPeta } from "./Peta";
import {
  bacaHarga,
  bacaPersetujuan,
  BELUM_ADA_DRAF,
  bersihkanJawaban,
  lengkapiJawaban,
  ekstrakPeringkat,
  ringkasLangkah,
  panggil,
  rp,
  type ItemLangkah,
  type OpsiSambung,
} from "./sambung";
import "./ai-agent.css";

const SARAN_HARGA = {
  label: "Cek Harga Acuan",
  teks: "Evaluasi harga acuan eceran komoditas hortikultura dari data terbaru.",
};

const GAYA_PRESET = [
  "border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] hover:border-[#161917]/30 hover:bg-white font-medium transition-all",
  "border border-[#161917] bg-[#161917] text-white font-semibold shadow-[0_2px_8px_rgba(22,25,23,0.14)] transition-all",
];

type Giliran = { id: string; tanya: string; jawab: string };

const FASE_META: Record<
  typeof DIAM.fase,
  { label: string; cls: string; dot: string; style?: React.CSSProperties }
> = {
  diam: {
    label: "Siaga",
    cls: "border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]",
    dot: "bg-[#858585]",
  },
  bekerja: {
    label: "Bekerja",
    cls: "text-white shadow-[0_4px_14px_rgba(22,25,23,0.2)]",
    dot: "bg-[#9BE08A]",
    style: {
      backgroundColor: "#161917",
      border: "1px solid rgba(61,139,64, 0.45)",
    },
  },
  menunggu: {
    label: "Menunggu persetujuan",
    cls: "text-white shadow-[0_4px_14px_rgba(22,25,23,0.2)]",
    dot: "bg-[#F2A413]",
    style: {
      backgroundColor: "#161917",
      border: "1px solid rgba(242, 164, 19, 0.45)",
    },
  },
  selesai: {
    label: "Selesai",
    cls: "border border-[#3D8B40]/25 bg-[#EBF5E9] text-[#27642A]",
    dot: "bg-[#3D8B40]",
  },
  gagal: {
    label: "Gagal",
    cls: "text-white shadow-[0_4px_14px_rgba(22,25,23,0.2)]",
    dot: "bg-[#E04F47]",
    style: {
      backgroundColor: "#161917",
      border: "1px solid rgba(224, 79, 71, 0.45)",
    },
  },
};

const jawabanDari = (r: any, p: any) => {
  const pesan = [...r.steps]
    .reverse()
    .find((s: any) => s.kind === "message" && s.text)?.text;
  if (pesan) return lengkapiJawaban(bersihkanJawaban(pesan), p);
  // Ketikan "setuju" di chat tidak menyetujui apa pun; arahkan ke tombol.
  return r.run.status === "awaiting_approval" ? "Belum disetujui. Silakan klik tombol Setujui di kartu Persetujuan Draf." : "";
};

// <dialog> bawaan untuk ubah harga draf tanpa window.prompt/alert/confirm.
function ModalSesuaikanHarga({
  hargaAwal,
  onSimpan,
  onTutup,
}: {
  hargaAwal: number;
  onSimpan: (harga: number) => void;
  onTutup: () => void;
}) {
  const toast = useToast();
  const [input, setInput] = useState(String(Math.round(hargaAwal)));
  const nilaiValid = bacaHarga(input);

  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={onTutup}
      onClick={(e) => {
        if (e.target === e.currentTarget) onTutup();
      }}
      aria-labelledby="sesuaikan-harga-title"
      className="m-auto w-[min(28rem,calc(100%-1.5rem))] overflow-hidden rounded-[20px] border border-[#E5E8E3] bg-white p-0 text-[#161917] shadow-[0_24px_60px_rgba(22,25,23,0.18)] backdrop:bg-[#161917]/40 backdrop:backdrop-blur-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = bacaHarga(input);
          if (v === null) {
            toast.peringatan(
              "Harga harus angka bulat, contoh 12500 atau 12.500. Tidak ada yang diubah.",
            );
            return;
          }
          onSimpan(v);
          onTutup();
        }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E8E3] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="sesuaikan-harga-title"
              className="m-0 font-rubik text-lg font-bold text-[#161917]"
            >
              Sesuaikan Harga Draf
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[#525652]">
              Masukkan harga bulat baru (Rp per kg) sebelum menyetujui draf.
            </p>
          </div>
          <button
            type="button"
            onClick={onTutup}
            aria-label="Tutup dialog"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917] transition-colors hover:bg-[#161917] hover:text-white"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-3 px-5 py-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#525652]">
              Harga baru per kg (Rp)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
              }}
              placeholder="Contoh: 12500 atau 12.500"
              className="w-full rounded-xl border border-[#E5E8E3] bg-white px-3.5 py-2.5 text-base font-semibold tabular-nums text-[#161917] transition-colors focus:border-[#27642A] focus:outline-none focus:ring-2 focus:ring-[#3D8B40]/15 sm:text-sm"
            />
          </label>
          {nilaiValid !== null && (
            <p className="m-0 text-xs text-[#525652]">
              Draf akan disetujui pada harga{" "}
              <strong className="font-bold tabular-nums text-[#27642A]">
                {`${rp(nilaiValid)}/kg`}
              </strong>
              .
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E5E8E3] bg-[#F6F8F5]/40 px-5 py-3">
          <button
            type="button"
            onClick={onTutup}
            className="cursor-pointer rounded-full border border-[#E5E8E3] bg-white px-4 py-1.5 text-xs font-semibold text-[#161917] transition-colors hover:border-[#161917]/35"
          >
            Batal
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-[#27642A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A9128]"
          >
            Setujui Harga Baru
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function AiAgent({
  kota,
  cuaca,
  saran,
  stok,
  ditawarkan = {},
  peta,
  runMenunggu,
  riwayat,
}: OpsiSambung & {
  cuaca: string;
  ditawarkan?: Record<string, number>;
  peta: DataPeta;
  runMenunggu: string | null;
  riwayat: { id: string; input_text: string }[];
}) {
  const toast = useToast();
  const [teks, setTeks] = useState("");
  const [dipilih, setDipilih] = useState<number | null>(null);
  const [disematkan, setDisematkan] = useState(false);
  const [peringkat, setPeringkat] = useState<any>(null);
  const [persetujuan, setPersetujuan] = useState(BELUM_ADA_DRAF);
  const [sibuk, setSibuk] = useState(false);
  const [status, setStatus] = useState<string | null>(null); // null = panel jawaban disembunyikan
  const [bukaUbahHarga, setBukaUbahHarga] = useState(false);
  // Obrolan yang sedang dibuka, urut dari yang terlama.
  const [utas, setUtas] = useState<Giliran[]>([]);
  const [dikirim, setDikirim] = useState("");
  const [langkah, setLangkah] = useState<ItemLangkah[]>([]);
  const mati = useRef(false);
  const kotakObrolan = useRef<HTMLDivElement>(null);

  // Obrolan dibuka atau bertambah: tampilkan pesan terbaru.
  useEffect(() => {
    kotakObrolan.current?.scrollTo({ top: kotakObrolan.current.scrollHeight });
  }, [utas, dikirim]);

  const [daftarRiwayat, setDaftarRiwayat] = useState(riwayat);
  const [kegiatan, setKegiatan] = useState(DIAM);
  const lapor = (e: Kejadian) => {
    if (!mati.current) setKegiatan((k) => aktivitas(k, e));
  };

  useEffect(() => {
    mati.current = false;
    return () => {
      mati.current = true;
    };
  }, []);

  const inputRef = useRef<HTMLInputElement>(null);
  const tombolSaran = [saran[0], saran[1], SARAN_HARGA];
  const pilihSaran = (i: number, isi: string) => {
    setTeks(isi);
    setDipilih(i);
    inputRef.current?.focus();
  };

  const router = useRouter();
  async function jalan(kerja: () => Promise<string>) {
    if (sibuk) return;
    // Selama AI berpikir, tutup panel agar animasi sinar data dari peta ke robot maskot terlihat penuh.
    setDisematkan(false);
    lapor({ type: "mulai" });
    setSibuk(true);
    setLangkah([]);
    let detik = 0;
    const tulis = () =>
      setStatus(
        `Agen mengambil data dan berpikir (${detik} detik). Satu pertanyaan bisa memakan 1 sampai 2 menit. Jangan tutup halaman ini.`,
      );
    tulis();
    const t = window.setInterval(() => {
      detik++;
      tulis();
    }, 1000);
    try {
      const runId = await kerja();
      const r = await panggil(`/api/runs/${runId}`);
      clearInterval(t);
      if (mati.current) return;
      lapor({ type: "selesai", status: r.run.status });
      const p = ekstrakPeringkat(r.steps);
      if (p && p.ranking.length) setPeringkat(p);
      const draf = bacaPersetujuan(r);
      setPersetujuan(draf);
      const giliran = {
        id: runId,
        tanya: r.run.input_text,
        jawab: jawabanDari(r, p),
      };
      setUtas((u) => [...u.filter((g) => g.id !== runId), giliran]);
      setDikirim("");
      setStatus(
        r.run.status === "failed"
          ? `Run gagal: ${r.run.error ?? "alasan tidak tercatat"}. Coba tanya lagi.`
          : r.run.status === "awaiting_approval"
            ? "Agen menunggu persetujuan Anda di kartu Persetujuan Draf."
            : r.run.status === "running"
              ? "Belum selesai, coba lagi."
              : "Selesai.",
      );
      if (r.run.status === "failed") {
        toast.galat(
          `Run gagal: ${r.run.error ?? "alasan tidak tercatat"}. Coba tanya lagi.`,
        );
      } else if (r.run.status === "awaiting_approval") {
        toast.peringatan(
          "Menunggu persetujuan Anda di kartu Persetujuan Draf.",
        );
      } else if (r.run.status === "running") {
        toast.info("Analisis belum selesai, coba lagi.");
      } else {
        toast.sukses("Analisis selesai.");
      }
      setLangkah(ringkasLangkah(r.steps));
      setDisematkan(true);
    } catch (e) {
      clearInterval(t);
      lapor({ type: "selesai", status: "failed" });
      if (!mati.current) {
        const msg = e instanceof Error ? e.message : "Terjadi galat.";
        setStatus(msg);
        toast.galat(msg);
        setDisematkan(true);
      }
    } finally {
      clearInterval(t);
      if (!mati.current) setSibuk(false);
      router.refresh(); // agen mengubah data lewat API: buang halaman yang tersimpan di browser
    }
  }

  useEffect(() => {
    if (runMenunggu) void jalan(async () => runMenunggu);
    // Sekali saat halaman dibuka.
  }, []);

  const bersihkan = () => {
    setPeringkat(null);
    setPersetujuan(BELUM_ADA_DRAF);
  };

  // lanjutanDari diisi = balasan di obrolan yang sama; kosong = obrolan baru.
  const kirim = (isiTeks: string, lanjutanDari?: string) => {
    const isi = isiTeks.trim();
    if (!isi || sibuk) return;
    bersihkan();
    if (!lanjutanDari) setUtas([]);
    setDikirim(isi);
    setTeks("");
    setDipilih(null);
    void jalan(async () => {
      const id: string = (
        await panggil(
          "/api/runs",
          { inputText: isi, lanjutanDari: lanjutanDari ?? null },
          lapor,
        )
      ).runId;
      // Balasan menaikkan obrolannya ke atas; judulnya tetap pertanyaan pertama.
      setDaftarRiwayat((r) =>
        [
          {
            id,
            input_text: r.find((x) => x.id === lanjutanDari)?.input_text ?? isi,
          },
          ...r.filter((x) => x.id !== lanjutanDari),
        ].slice(0, 20),
      );
      return id;
    });
  };

  const obrolanBaru = () => {
    setUtas([]);
    setDikirim("");
    setStatus(null);
    setLangkah([]);
    setTeks("");
    bersihkan();
  };

  const bukaRiwayat = (r: { id: string; input_text: string }) => {
    if (sibuk) return;
    bersihkan();
    setUtas([]);
    setDikirim("");
    void jalan(async () => {
      // Giliran sebelumnya dimuat dulu; giliran terakhir dimuat jalan() beserta kartunya.
      const lama: Giliran[] = [];
      let id: string | null = (await panggil(`/api/runs/${r.id}`)).run
        .lanjutanDari;
      while (id && lama.length < 10) {
        const x: any = await panggil(`/api/runs/${id}`);
        lama.unshift({
          id,
          tanya: x.run.input_text,
          jawab: jawabanDari(x, ekstrakPeringkat(x.steps)),
        });
        id = x.run.lanjutanDari;
      }
      setUtas(lama);
      return r.id;
    });
  };

  const { aktif } = persetujuan;
  const bisaPutus = !sibuk && !!aktif;
  const putuskan = (isiBody: object) => {
    if (!aktif) return;
    void jalan(
      async () =>
        (await panggil(`/api/approvals/${aktif.id}`, isiBody, lapor)).runId,
    );
  };
  const sesuaikan = () => {
    if (!aktif) return;
    setBukaUbahHarga(true);
  };

  const fase = FASE_META[kegiatan.fase];

  return (
    <div className="agen flex min-h-dvh flex-col overflow-x-clip bg-white font-rubik text-[#161917] xl:h-dvh xl:overflow-hidden">
      <MobileNavDrawer />

      {/* Mobile / Tablet Sticky Top Bar (< lg) */}
      <header className="sticky top-0 z-50 flex h-[60px] w-full items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <MobileMenuButton />
          <MobileBrand />
        </div>
        <KapsulWaktuCuaca compact />
      </header>

      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-4 px-4 pb-8 pt-4 sm:gap-5 sm:px-6 lg:px-8 lg:py-6 xl:min-h-0 xl:gap-3 xl:py-4">
        {/* Mobile / Tablet Title & Weather Strip (< lg) */}
        <section className="flex flex-col gap-2.5 lg:hidden">
          <div className="min-w-0">
            <h1 className="m-0 font-rubik text-[19px] font-bold leading-tight tracking-tight text-[#161917] sm:text-[22px]">
              AI Agent Command Center
            </h1>
            <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#525652] sm:text-[13px]">
              Pemetaan lahan &amp; pencocokan pembeli.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-[16px] border border-[#E5E8E3] bg-[#F6F8F5]/70 px-3 py-2 text-[11px]">
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white"
              aria-hidden="true"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
              </svg>
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <span className="font-bold text-[#161917]">{kota}</span>
              <span className="mx-1.5 text-[#ACB3AB]" aria-hidden="true">
                ·
              </span>
              <span className="font-medium text-[#27642A]">{cuaca}</span>
            </div>
          </div>
        </section>

        {/* Desktop Header (lg+) */}
        <header
          id="workspace-header"
          className="hidden shrink-0 items-center justify-between gap-4 border-b border-[#E5E8E3] pb-4 lg:flex xl:pb-3"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="m-0 font-rubik text-[26px] font-bold leading-[34px] tracking-normal text-[#161917] xl:whitespace-nowrap">
              AI Agent Command Center
            </h1>
            <p className="m-0 text-[14px] leading-5 text-[#525652]">
              Pemetaan lahan &amp; pencocokan pembeli.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <KapsulWaktuCuaca />
          </div>
        </header>

        {/* Area Peta + Panel Analitik */}
        <div className="flex flex-col gap-4 xl:min-h-0 xl:flex-1">
          <section
            id="peta-radar-jabar"
            className="relative flex flex-col justify-between gap-3 py-0.5 xl:min-h-0 xl:flex-1 xl:justify-start xl:gap-2 xl:py-0"
          >
            <div className="relative z-30 flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
              <div className="flex min-w-0 items-center justify-between gap-2.5 sm:justify-start">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#161917] text-white"
                    aria-hidden="true"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                      <line x1="9" y1="3" x2="9" y2="18" />
                      <line x1="15" y1="6" x2="15" y2="21" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h2 className="m-0 font-rubik text-sm font-bold leading-tight text-[#161917] sm:text-base">
                      Peta Lahan &amp; Calon Pembeli
                    </h2>
                    {kegiatan.teks && (
                      <p className="m-0 truncate text-[11px] font-medium text-[#525652]">
                        {kegiatan.teks}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold leading-none sm:hidden ${fase.cls}`}
                  style={fase.style}
                >
                  {kegiatan.fase === "bekerja" ? (
                    <span
                      className="inline-flex h-3 shrink-0 items-end gap-[2px]"
                      aria-hidden="true"
                    >
                      <span className="agent-wave-bar" />
                      <span className="agent-wave-bar" />
                      <span className="agent-wave-bar" />
                    </span>
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${fase.dot} ${
                        kegiatan.fase === "menunggu" ? "animate-pulse" : ""
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{fase.label}</span>
                </span>
              </div>

              <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end">
                {!peta.titik.length && (
                  <div
                    role="status"
                    className="inline-flex min-w-0 items-center gap-2 rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1.5 text-[10.5px] font-medium leading-none text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:px-3 sm:text-[11px]"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D98E04]"
                      aria-hidden="true"
                    />
                    <span className="truncate">Belum ada pin pembeli</span>
                    <Link
                      href="/dasbor/jaringan-pembeli"
                      className="shrink-0 whitespace-nowrap border-l border-[#E5E8E3] pl-2 font-semibold text-[#27642A] no-underline hover:underline"
                    >
                      Cari
                    </Link>
                  </div>
                )}
                {peta.tanpaLokasi > 0 && (
                  <div
                    role="status"
                    className="inline-flex min-w-0 items-center gap-2 rounded-full border border-[#E5E8E3] bg-white px-2.5 py-1.5 text-[10.5px] font-medium leading-none text-[#525652] shadow-[0_1px_2px_rgba(22,25,23,0.04)] sm:px-3 sm:text-[11px]"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D98E04]"
                      aria-hidden="true"
                    />
                    <span className="truncate tabular-nums">
                      {peta.tanpaLokasi} tanpa lokasi peta
                    </span>
                    <Link
                      href="/dasbor/jaringan-pembeli"
                      className="shrink-0 whitespace-nowrap border-l border-[#E5E8E3] pl-2 font-semibold text-[#27642A] no-underline hover:underline"
                    >
                      Lengkapi
                    </Link>
                  </div>
                )}
                <span
                  className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold leading-none sm:inline-flex ${fase.cls}`}
                  style={fase.style}
                >
                  {kegiatan.fase === "bekerja" ? (
                    <span
                      className="inline-flex h-3 shrink-0 items-end gap-[2px]"
                      aria-hidden="true"
                    >
                      <span className="agent-wave-bar" />
                      <span className="agent-wave-bar" />
                      <span className="agent-wave-bar" />
                    </span>
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${fase.dot} ${
                        kegiatan.fase === "menunggu" ? "animate-pulse" : ""
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span>{fase.label}</span>
                </span>
                <PanduanPetaDropdown
                  labelSumber={
                    peta.lahan.some((l) => l.dariProfil) &&
                    peta.lahan.some((l) => !l.dariProfil)
                      ? "Lahan: Profil · Lokasi: BMKG"
                      : peta.lahan.some((l) => l.dariProfil)
                        ? "Lahan: Profil"
                        : "Lokasi: BMKG"
                  }
                  adaPerkiraan={peta.titik.some((t) => t.perkiraan)}
                />
              </div>
            </div>

            <Peta data={peta} kegiatan={kegiatan}>
              {/* Kartu Instruksi Cepat Petani */}
              <section
                aria-label="Instruksi Cepat Petani"
                className={`relative mx-auto flex w-full flex-col gap-2 overflow-y-auto rounded-[18px] border bg-white/95 px-3 py-2.5 shadow-[0_10px_28px_rgba(22,25,23,0.11)] backdrop-blur-xl transition-all sm:px-3.5 lg:max-h-[62%] lg:max-w-[520px] lg:bg-white/88 lg:ring-1 lg:hover:bg-white/95 ${
                  sibuk
                    ? "agent-scan-beam border-[#3D8B40]/45 lg:ring-[#3D8B40]/20"
                    : "border-[#E5E8E3] lg:border-white/85 lg:ring-[#161917]/8"
                }`}
              >
                <div className="flex flex-nowrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`relative inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white shadow-[0_2px_8px_rgba(61,139,64,0.24)] transition-colors ${
                        sibuk ? "bg-[#161917]" : "bg-[#3D8B40]"
                      }`}
                      aria-hidden="true"
                    >
                      {sibuk && (
                        <span className="absolute -inset-1 animate-ping rounded-full border border-[#3D8B40]/50" />
                      )}
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={sibuk ? "animate-spin text-[#9BE08A]" : ""}
                        style={sibuk ? { animationDuration: "3.2s" } : undefined}
                      >
                        <path d="M12 3l1.9 5.8L20 10.7l-5.8 1.9L12 18.4l-1.9-5.8L4.3 10.7l5.8-1.9z" />
                      </svg>
                    </span>
                    <span className="truncate font-rubik text-[11px] font-bold uppercase tracking-[0.06em] text-[#161917]">
                      Asisten AI Zyvoplan
                    </span>
                    {sibuk && (
                      <span
                        className="hidden shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold leading-none text-white sm:inline-flex"
                        style={{
                          backgroundColor: "#161917",
                          border: "1px solid rgba(61,139,64, 0.45)",
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 animate-pulse rounded-full"
                          style={{ backgroundColor: "#9BE08A" }}
                        />
                        Memproses
                      </span>
                    )}
                  </div>

                  {utas.length ? (
                    <button
                      type="button"
                      disabled={sibuk}
                      onClick={obrolanBaru}
                      title="Mulai obrolan baru"
                      className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2.5 py-0.5 text-[10.5px] font-semibold leading-snug text-[#161917] transition-colors hover:border-[#161917]/30 hover:bg-white disabled:opacity-50"
                    >
                      + Obrolan Baru
                    </button>
                  ) : (
                    <span className="hidden shrink-0 text-[10.5px] font-medium text-[#858585] sm:inline">
                      Tulis perintah atau pilih saran cepat
                    </span>
                  )}
                </div>

                <form
                  className="flex flex-row items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    kirim(teks, utas.at(-1)?.id);
                  }}
                >
                  <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-3.5 transition-all focus-within:border-[#3D8B40] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3D8B40]/20 sm:h-8">
                    <input
                      ref={inputRef}
                      id="agent-instruction-input"
                      type="text"
                      aria-label="Instruksi untuk AI Agent"
                      className="w-full min-w-0 border-0 bg-transparent p-0 text-base text-[#161917] placeholder:text-[#858585] focus:outline-hidden focus:ring-0 sm:text-[11.5px]"
                      value={teks}
                      placeholder={
                        utas.length
                          ? "Tanya lanjutan…"
                          : "Tanya harga, pembeli, atau pesanan…"
                      }
                      maxLength={1000}
                      required
                      pattern=".*\S.*"
                      title="Tulis pertanyaan dulu."
                      onChange={(e) => {
                        setTeks(e.target.value);
                        if (dipilih !== null) setDipilih(null);
                      }}
                    />
                  </div>
                  <button
                    id="btn-submit-prompt"
                    type="submit"
                    aria-label={
                      sibuk
                        ? "Agen bekerja"
                        : utas.length
                          ? "Kirim pesan"
                          : "Mulai analisis"
                    }
                    className={`group inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#161917] text-xs font-semibold text-white shadow-[0_4px_12px_rgba(22,25,23,0.15)] transition-all hover:bg-[#1F2E21] disabled:cursor-wait disabled:opacity-90 sm:h-8 sm:w-auto sm:gap-1.5 sm:pl-3.5 sm:pr-1 sm:text-[11.5px] ${
                      sibuk ? "w-9 p-0" : "gap-1.5 pl-3 pr-1.5"
                    }`}
                    disabled={sibuk}
                  >
                    <span className={sibuk ? "sr-only sm:not-sr-only" : ""}>
                      {sibuk
                        ? "Agen bekerja…"
                        : utas.length
                          ? "Kirim"
                          : "Analisis"}
                    </span>
                    <span
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3D8B40] text-white transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      {sibuk ? (
                        <span
                          className="h-3 w-3 animate-spin rounded-full border-2"
                          style={{
                            borderColor: "rgba(255, 255, 255, 0.3)",
                            borderTopColor: "#FFFFFF",
                          }}
                        />
                      ) : (
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14" />
                          <path d="M13 6l6 6-6 6" />
                        </svg>
                      )}
                    </span>
                  </button>
                </form>

                <div className="flex items-center gap-1.5 border-t border-[#E5E8E3] pt-1.5 sm:pt-2">
                  <span className="hidden shrink-0 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#858585] sm:inline">
                    Saran cepat
                  </span>
                  <div
                    role="group"
                    aria-label="Saran cepat"
                    className="flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto [scrollbar-width:none] sm:w-auto sm:flex-1 sm:gap-1.5 sm:py-0.5 [&::-webkit-scrollbar]:hidden"
                  >
                    {tombolSaran.map(
                      (s, i) =>
                        s && (
                          <button
                            key={i}
                            type="button"
                            data-prompt-preset={s.teks}
                            aria-pressed={dipilih === i}
                            onClick={() => pilihSaran(i, s.teks)}
                            className={`prompt-preset-btn inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] sm:gap-1.5 sm:px-2.5 sm:text-[10.5px] ${GAYA_PRESET[+(dipilih === i)]}`}
                          >
                            <span
                              className="h-1 w-1 shrink-0 rounded-full sm:h-1.5 sm:w-1.5"
                              style={{
                                backgroundColor:
                                  dipilih === i ? "#9BE08A" : "#3D8B40",
                              }}
                              aria-hidden="true"
                            />
                            <span>{s.label}</span>
                          </button>
                        ),
                    )}
                  </div>
                </div>
              </section>
            </Peta>
          </section>

          <PanelAnalitik
            peringkat={peringkat}
            stok={stok}
            ditawarkan={ditawarkan}
            persetujuan={persetujuan}
            sibuk={sibuk}
            teksKerja={kegiatan.teks}
            keluaran={
              (status !== null || daftarRiwayat.length > 0) && (
                <div className="flex flex-col gap-2.5 text-[#161917]">
                  {status !== null && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex flex-col gap-2"
                    >
                      {(utas.length > 0 || dikirim) && (
                        <div
                          ref={kotakObrolan}
                          className="flex max-h-[50dvh] flex-col gap-2 overflow-y-auto pr-0.5 xl:max-h-none xl:overflow-visible"
                        >
                          {utas.map((g) => (
                            <div key={g.id} className="flex flex-col gap-1.5">
                              <p className="m-0 max-w-[90%] self-end rounded-2xl rounded-br-sm bg-[#161917] px-3 py-2 text-xs leading-5 text-white">
                                {g.tanya}
                              </p>
                              <p className="m-0 max-w-[96%] self-start whitespace-pre-line rounded-2xl rounded-bl-sm border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-2 text-xs leading-5 text-[#161917]">
                                {g.jawab || "(Belum ada jawaban.)"}
                              </p>
                            </div>
                          ))}
                          {dikirim && (
                            <p className="m-0 max-w-[90%] self-end rounded-2xl rounded-br-sm bg-[#161917] px-3 py-2 text-xs leading-5 text-white">
                              {dikirim}
                            </p>
                          )}
                        </div>
                      )}

                      <div
                        className="inline-flex w-fit max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold leading-snug"
                        style={
                          kegiatan.fase === "gagal"
                            ? {
                                backgroundColor: "#161917",
                                border: "1px solid rgba(224, 79, 71, 0.45)",
                                color: "#FFFFFF",
                              }
                            : sibuk
                              ? {
                                  backgroundColor: "#161917",
                                  border: "1px solid rgba(61,139,64, 0.42)",
                                  color: "#FFFFFF",
                                }
                              : {
                                  backgroundColor: "#EBF5E9",
                                  border: "1px solid rgba(61, 139, 64, 0.25)",
                                  color: "#27642A",
                                }
                        }
                      >
                        {sibuk && kegiatan.fase !== "gagal" ? (
                          <span
                            className="inline-flex h-3 shrink-0 items-end gap-[2px]"
                            aria-hidden="true"
                          >
                            <span className="agent-wave-bar" />
                            <span className="agent-wave-bar" />
                            <span className="agent-wave-bar" />
                          </span>
                        ) : (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                kegiatan.fase === "gagal"
                                  ? "#E04F47"
                                  : "#3D8B40",
                            }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="min-w-0 break-words">{status}</span>
                      </div>

                      {persetujuan.diPenawaran && (
                        <Link
                          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#27642A] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#4A9128]"
                          href="/dasbor/penawaran"
                        >
                          <span>Buka halaman Penawaran</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      )}

                      {/* Tautan, bukan window.open otomatis: browser memblokir jendela yang dibuka setelah menunggu server. */}
                      {persetujuan.kirim && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="mr-0.5 text-[#161917]">
                            Belum terkirim:
                          </span>
                          {persetujuan.kirim.wa && (
                            <a
                              className="rounded-full bg-[#27642A] px-3 py-1 text-white transition-colors hover:bg-[#4A9128]"
                              href={persetujuan.kirim.wa}
                              target="_blank"
                              rel="noreferrer"
                            >
                              WhatsApp
                            </a>
                          )}
                          {persetujuan.kirim.surel && (
                            <a
                              className="rounded-full border border-[#27642A] bg-white px-3 py-1 text-[#27642A] transition-colors hover:bg-[#3D8B40]/5"
                              href={persetujuan.kirim.surel}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Email
                            </a>
                          )}
                          {!persetujuan.kirim.wa &&
                            !persetujuan.kirim.surel && (
                              <Link
                                className="text-[#27642A] underline"
                                href="/dasbor/jaringan-pembeli"
                              >
                                Isi nomor HP atau email
                              </Link>
                            )}
                        </div>
                      )}

                      {langkah.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 border-t border-[#E5E8E3] pt-2">
                          <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                            Langkah:
                          </span>
                          {langkah.map((item, idx) => (
                            <span
                              key={`${item.nama}-${item.detail ?? ""}-${idx}`}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-[#525652]"
                            >
                              {idx > 0 && (
                                <span
                                  className="text-[#ACB3AB]"
                                  aria-hidden="true"
                                >
                                  →
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-2 py-0.5">
                                <span>{item.nama}</span>
                                {item.detail && (
                                  <span className="text-[#858585]">
                                    · {item.detail}
                                  </span>
                                )}
                                {item.jumlah > 1 && (
                                  <span className="rounded-full bg-[#161917] px-1 text-[9px] font-semibold leading-tight text-white tabular-nums">
                                    ×{item.jumlah}
                                  </span>
                                )}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {daftarRiwayat.length > 0 && (
                    <details
                      className={`group/riwayat text-xs text-[#161917] ${
                        status !== null ? "border-t border-[#E5E8E3] pt-2" : ""
                      }`}
                    >
                      <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-2 rounded-lg bg-[#F6F8F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#161917] transition-colors hover:bg-[#E5E8E3]/80">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="shrink-0 text-[#27642A]"
                            aria-hidden="true"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <polyline points="12 7 12 12 15 14" />
                          </svg>
                          <span className="truncate">Riwayat obrolan</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1.5">
                          <span className="rounded-full border border-[#E5E8E3] bg-white px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums text-[#525652]">
                            {daftarRiwayat.length}
                          </span>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-[#525652] transition-transform duration-200 group-open/riwayat:rotate-180"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </span>
                      </summary>
                      <ul className="m-0 mt-1.5 flex max-h-36 list-none flex-col gap-0.5 overflow-y-auto rounded-xl border border-[#E5E8E3] bg-[#F6F8F5]/60 p-1">
                        {daftarRiwayat.map((r) => (
                          <li key={r.id}>
                            <button
                              type="button"
                              disabled={sibuk}
                              aria-current={utas.at(-1)?.id === r.id}
                              title={r.input_text}
                              onClick={() => bukaRiwayat(r)}
                              className="w-full cursor-pointer truncate rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-[#161917] transition-colors hover:bg-white aria-[current=true]:bg-[#161917] aria-[current=true]:text-white disabled:opacity-50"
                            >
                              {r.input_text}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )
            }
            bisaPutus={bisaPutus}
            putuskan={putuskan}
            sesuaikan={sesuaikan}
            disematkan={disematkan}
            setDisematkan={setDisematkan}
          />
        </div>
      </main>

      {bukaUbahHarga && aktif && (
        <ModalSesuaikanHarga
          hargaAwal={aktif.harga}
          onTutup={() => setBukaUbahHarga(false)}
          onSimpan={(v) => putuskan({ decision: "edit", pricePerKg: v })}
        />
      )}
    </div>
  );
}
