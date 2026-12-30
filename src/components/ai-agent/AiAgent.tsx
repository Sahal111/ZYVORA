"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { aktivitas, DIAM, type Kejadian } from "./aktivitas";
import { PanelAnalitik } from "./PanelAnalitik";
import { Peta, type DataPeta } from "./Peta";
import {
  bacaHarga,
  bacaPersetujuan,
  BELUM_ADA_DRAF,
  bersihkanJawaban,
  lengkapiJawaban,
  ekstrakPeringkat,
  NAMA_TOOL,
  panggil,
  rp,
  type OpsiSambung,
} from "./sambung";
import "./ai-agent.css";

const SARAN_HARGA = {
  label: "Cek Harga Acuan",
  teks: "Evaluasi harga acuan eceran komoditas hortikultura dari data terbaru.",
};
// kelas tombol saran sebelum ada yang diklik (per posisi), lalu [tidak dipilih, dipilih]
const GAYA_AWAL = [
  "bg-[#121315] text-white text-[11px] font-semibold transition-all",
  "bg-white/55 hover:bg-white/80 border border-white/75 text-[#121315] text-[11px] font-medium transition-all",
  "bg-white/55 hover:bg-white/80 border border-white/75 text-[#121315] text-[11px] font-medium transition-all",
];
const GAYA_PRESET = [
  "bg-white hover:bg-[#F7F8F7] border border-[#EFEFEF] text-[#3F4142] hover:text-[#121315] text-[11px] font-medium transition-all",
  "bg-[#121315] text-white text-[11px] font-semibold transition-all",
];

type Giliran = { id: string; tanya: string; jawab: string };

const jawabanDari = (r: any, p: any) => {
  const pesan = [...r.steps].reverse().find((s: any) => s.kind === "message" && s.text)?.text;
  return pesan ? lengkapiJawaban(bersihkanJawaban(pesan), p) : "";
};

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
  const [jam, setJam] = useState<[string, string] | null>(null);
  const [teks, setTeks] = useState("");
  const [dipilih, setDipilih] = useState<number | null>(null);
  const [disematkan, setDisematkan] = useState(false);
  const [peringkat, setPeringkat] = useState<any>(null);
  const [persetujuan, setPersetujuan] = useState(BELUM_ADA_DRAF);
  const [sibuk, setSibuk] = useState(false);
  const [status, setStatus] = useState<string | null>(null); // null = panel jawaban disembunyikan
  // Obrolan yang sedang dibuka, urut dari yang terlama.
  const [utas, setUtas] = useState<Giliran[]>([]);
  const [dikirim, setDikirim] = useState("");
  const [langkah, setLangkah] = useState("");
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
    const tik = () => {
      const kini = new Date();
      setJam([
        kini.toLocaleTimeString("id-ID", {
          timeZone: "Asia/Jakarta",
          hour12: false,
        }),
        kini.toLocaleDateString("id-ID", {
          timeZone: "Asia/Jakarta",
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      ]);
    };
    tik();
    const t = window.setInterval(tik, 1000);
    return () => {
      mati.current = true;
      clearInterval(t);
    };
  }, []);

  const tombolSaran = [saran[0], saran[1], SARAN_HARGA];
  const pilihSaran = (i: number, isi: string) => {
    setTeks(isi);
    setDipilih(i);
  };

  const router = useRouter();
  async function jalan(kerja: () => Promise<string>) {
    if (sibuk) return;
    // Jawaban agen ada di panel yang tersembunyi di layar lebar: buka. Petani tetap bisa menutupnya.
    setDisematkan(true);
    lapor({ type: "mulai" });
    setSibuk(true);
    setLangkah("");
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
      const giliran = { id: runId, tanya: r.run.input_text, jawab: jawabanDari(r, p) };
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
      const ok = r.steps
        .filter(
          (s: any) => s.kind === "tool_result" && !s.result?.response?.error,
        )
        .map((s: any) => NAMA_TOOL[s.tool_name] ?? s.tool_name);
      setLangkah(ok.length ? "Langkah agen: " + ok.join(" → ") : "");
    } catch (e) {
      clearInterval(t);
      lapor({ type: "selesai", status: "failed" });
      if (!mati.current)
        setStatus(e instanceof Error ? e.message : "Terjadi galat.");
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
      const id: string = (await panggil("/api/runs", { inputText: isi, lanjutanDari: lanjutanDari ?? null }, lapor))
        .runId;
      // Balasan menaikkan obrolannya ke atas; judulnya tetap pertanyaan pertama.
      setDaftarRiwayat((r) => [{ id, input_text: r.find((x) => x.id === lanjutanDari)?.input_text ?? isi }, ...r.filter((x) => x.id !== lanjutanDari)].slice(0, 20));
      return id;
    });
  };
  const obrolanBaru = () => {
    setUtas([]);
    setDikirim("");
    setStatus(null);
    setLangkah("");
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
      let id: string | null = (await panggil(`/api/runs/${r.id}`)).run.lanjutanDari;
      while (id && lama.length < 10) {
        const x: any = await panggil(`/api/runs/${id}`);
        lama.unshift({ id, tanya: x.run.input_text, jawab: jawabanDari(x, ekstrakPeringkat(x.steps)) });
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
    const isi = window.prompt(
      "Harga baru (Rp per kg, tanpa desimal)",
      String(Math.round(aktif.harga)),
    );
    if (isi === null) return;
    const v = bacaHarga(isi);
    if (v === null)
      return window.alert(
        "Harga harus angka bulat, contoh 12500 atau 12.500. Tidak ada yang diubah.",
      );
    if (window.confirm(`Setujui draf dengan harga ${rp(v)}/kg?`))
      putuskan({ decision: "edit", pricePerKg: v });
  };

  return (
    <div className="agen flex min-h-dvh flex-col">
      <div className="flex-1 min-w-0 bg-white flex flex-col">
        <div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-[1440px] w-full mx-auto">
          <header
            id="workspace-header"
            className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-4 pb-4 border-b border-[#EFEFEF]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className=" text-[26px] leading-[34px] font-bold text-[#121315] m-0 xl:whitespace-nowrap">
                    AI Agent Command Center
                  </h1>
                </div>
                <p className="text-[14px] leading-5 text-[#3F4142] m-0">
                  {"Pemetaan lahan & pencocokan pembeli."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
                <span
                  className="w-8 h-8 rounded-full bg-[#F7F8F7] border border-[#EFEFEF] text-[#121315] inline-flex items-center justify-center shrink-0"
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
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15 14" />
                  </svg>
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-[#121315] tabular-nums text-xs">
                    {jam?.[0]}
                  </span>
                  <span className="text-[11px] text-[#3F4142]">{jam?.[1]}</span>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EFEFEF] p-1.5 pr-4 shadow-[0_2px_12px_rgba(18,19,21,0.04)] shrink-0">
                <span
                  className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <svg
                    width="14"
                    height="14"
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
                <div className="flex flex-col leading-tight">
                  <span className="font-semibold text-[#121315] text-xs">
                    {kota}
                  </span>
                  <span className="font-semibold text-[#3F7F20] tabular-nums text-[11px]">
                    {cuaca}
                  </span>
                </div>
              </div>
            </div>
          </header>
          <div className="flex flex-col gap-4">
            <div className="w-full flex flex-col gap-4">
              <section
                id="peta-radar-jabar"
                className="py-1 flex flex-col justify-between gap-3 relative"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 z-10">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-8 h-8 rounded-full bg-[#57A530] text-white shadow-[0_3px_10px_rgba(87,165,48,0.25)] inline-flex items-center justify-center shrink-0"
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
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <h2 className=" font-bold text-base text-[#121315] m-0">
                        {"Peta Lahan & Calon Pembeli"}
                      </h2>
                    </div>
                  </div>
                </div>
                <Peta data={peta} kegiatan={kegiatan}>
                <section
                  aria-label="Instruksi Cepat Petani"
                  className="relative w-full max-w-[540px] xl:max-w-[600px] mx-auto max-h-[60%] rounded-[20px] bg-white/70 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 overflow-y-auto shadow-[0_14px_40px_rgba(18,19,21,0.18)] hover:bg-white/90 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3"
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(240px_circle_at_96%_6%,rgba(255,255,255,0.35),transparent_70%)]"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-7 h-7 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 shadow-[0_3px_10px_rgba(87,165,48,0.28)]"
                        aria-hidden="true"
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 3l1.9 5.8L20 10.7l-5.8 1.9L12 18.4l-1.9-5.8L4.3 10.7l5.8-1.9z" />
                        </svg>
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#121315]">
                        Asisten AI Zyvoplan
                      </span>
                    </div>
                    {utas.length ? (
                      <button type="button" disabled={sibuk} onClick={obrolanBaru} title="Mulai obrolan baru" className="rounded-full border border-[#E4E5E4] bg-white px-3 py-1 text-[11px] font-semibold text-[#121315] disabled:opacity-50">
                        + Baru
                      </button>
                    ) : (
                      <span className="text-[11px] font-medium text-[#3F4142]">
                        Tulis target panen atau pilih skenario cepat
                      </span>
                    )}
                  </div>
                  <form
                    className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      kirim(teks, utas.at(-1)?.id);
                    }}
                  >
                    <div className="flex-1 min-w-0 flex items-center gap-2 rounded-full bg-white/55 border border-white/75 px-4 py-2 focus-within:bg-white/85 focus-within:border-[#57A530]/60 focus-within:ring-2 focus-within:ring-[#57A530]/20 transition-all">
                      <input
                        id="agent-instruction-input"
                        type="text"
                        aria-label="Instruksi untuk AI Agent"
                        className="w-full min-w-0 bg-transparent border-0 p-0 text-xs text-[#121315] placeholder:text-[#3F4142] focus:outline-hidden focus:ring-0"
                        value={teks}
                        placeholder={utas.length ? "Tanya lagi…" : "Tanya harga, pembeli, atau pesanan…"}
                        maxLength={1000}
                        required
                        pattern=".*\S.*"
                        title="Tulis pertanyaan dulu."
                        onChange={(e) => setTeks(e.target.value)}
                      />
                    </div>
                    <button
                      id="btn-submit-prompt"
                      type="submit"
                      className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#121315] hover:bg-[#252C24] text-white pl-4 pr-1.5 py-1.5 text-xs font-semibold shrink-0 shadow-[0_6px_16px_rgba(18,19,21,0.14)] transition-colors"
                      disabled={sibuk}
                    >
                      <span>{sibuk ? "Agen bekerja…" : utas.length ? "Kirim" : "Analisis"}</span>
                      <span
                        className="w-6 h-6 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      >
                        <svg
                          width="12"
                          height="12"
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
                      </span>
                    </button>
                  </form>
                  <div className="relative z-10 flex flex-wrap items-center gap-1 pt-1 border-t border-white/45">
                    <span className="text-[11px] font-medium text-[#121315] mr-1">
                      Saran cepat:
                    </span>
                    {tombolSaran.map(
                      (s, i) =>
                        s && (
                          <button
                            key={i}
                            type="button"
                            data-prompt-preset={s.teks}
                            onClick={() => pilihSaran(i, s.teks)}
                            className={`prompt-preset-btn px-3 py-1 rounded-full ${dipilih === null ? GAYA_AWAL[i] : GAYA_PRESET[+(dipilih === i)]}`}
                          >
                            {s.label}
                          </button>
                        ),
                    )}
                  </div>
                  {daftarRiwayat.length > 0 && (
                    <details className="relative z-10 shrink-0 text-xs text-[#121315]">
                      <summary className="cursor-pointer font-medium text-[#3F4142]">
                        Riwayat obrolan
                      </summary>
                      <ul className="m-0 mt-1 flex max-h-48 list-none flex-col gap-0.5 overflow-y-auto p-0">
                        {daftarRiwayat.map((r) => (
                          <li key={r.id}>
                            <button
                              type="button"
                              disabled={sibuk}
                              aria-current={utas.at(-1)?.id === r.id}
                              title={r.input_text}
                              onClick={() => bukaRiwayat(r)}
                              className="w-full truncate rounded-lg px-3 py-2 text-left hover:bg-[#EFEFEF] aria-[current=true]:bg-[#E4E5E4]"
                            >
                              {r.input_text}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </section>
                </Peta>
              </section>
            </div>
            <PanelAnalitik
              peringkat={peringkat}
              stok={stok}
              ditawarkan={ditawarkan}
              persetujuan={persetujuan}
              keluaran={
                status !== null && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-col gap-2 rounded-2xl bg-white/95 p-3"
                  >
                    <div ref={kotakObrolan} className="flex max-h-[45vh] flex-col gap-2 overflow-y-auto">
                      {utas.map((g) => (
                        <div key={g.id} className="flex flex-col gap-2">
                          <p className="m-0 self-end rounded-2xl bg-[#3F7F20] px-3 py-1.5 text-xs leading-5 text-white">{g.tanya}</p>
                          <p className="m-0 whitespace-pre-line rounded-2xl bg-[#F7F8F7] px-3 py-1.5 text-xs leading-5 text-[#121315]">{g.jawab || "(Belum ada jawaban.)"}</p>
                        </div>
                      ))}
                      {dikirim && (
                        <p className="m-0 self-end rounded-2xl bg-[#3F7F20] px-3 py-1.5 text-xs leading-5 text-white">{dikirim}</p>
                      )}
                    </div>
                    <p className="m-0 text-[11px] font-medium text-[#3F4142]">
                      {status}
                    </p>
                    {persetujuan.diPenawaran && (
                      <a
                        className="self-start rounded-full bg-[#3F7F20] px-3 py-1.5 text-[11px] font-semibold text-white"
                        href="/dasbor/penawaran"
                      >
                        Buka halaman Penawaran
                      </a>
                    )}
                    {/* Tautan, bukan window.open otomatis: browser memblokir jendela yang dibuka setelah menunggu server. */}
                    {persetujuan.kirim && (
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="text-[#121315]">Belum terkirim.</span>
                        {persetujuan.kirim.wa && (
                          <a
                            className="rounded-full bg-[#3F7F20] px-3 py-1.5 text-white"
                            href={persetujuan.kirim.wa}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Kirim lewat WhatsApp
                          </a>
                        )}
                        {persetujuan.kirim.surel && (
                          <a
                            className="rounded-full border border-[#3F7F20] bg-white px-3 py-1.5 text-[#3F7F20]"
                            href={persetujuan.kirim.surel}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Kirim lewat Email
                          </a>
                        )}
                        {!persetujuan.kirim.wa && !persetujuan.kirim.surel && (
                          <a
                            className="text-[#3F7F20] underline"
                            href="/dasbor/jaringan-pembeli"
                          >
                            Isi kontak pembeli dulu
                          </a>
                        )}
                      </div>
                    )}
                    <p className="m-0 text-[10px] text-[#3F4142]">{langkah}</p>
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
        </div>
      </div>
    </div>
  );
}
