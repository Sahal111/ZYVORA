"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { huruf, kg, PILL, rp, WARNA, type Persetujuan } from "./sambung";

function DaftarPeringkat({ p }: { p: any }) {
  if (!p) return <p className="m-0 py-3 text-center text-[11px] text-[#3F4142]">Belum ada hasil. Tanya agen untuk melihat peringkat tujuan jual.</p>;
  const top = p.ranking.slice(0, 3);
  const maks = Math.max(...top.map((r: any) => r.netPerKg), 1);
  return top.map((r: any, i: number) => (
    <div key={i} className={`${i === 0 ? "pb-2" : i === 2 ? "pt-2" : "py-2"} flex flex-col gap-1.5`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-7 h-7 rounded-full ${WARNA[i]} text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0`}>{i + 1}</span>
          <div className="min-w-0">
            <div className="font-semibold text-[#121315] truncate text-xs leading-tight">{huruf(r.admin2)}</div>
            <div className="text-[10px] text-[#3F4142]">{`Prioritas #${i + 1}${r.belowMin ? " · di bawah harga minimal" : ""}`}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-bold text-[#374631] tabular-nums text-xs leading-tight">{rp(r.netPerKg) + "/kg"}</div>
          <div className="text-[10px] font-medium text-[#3F4142] tabular-nums">{"Usulan " + rp(r.suggestedPrice)}</div>
        </div>
      </div>
      <div className="h-1 w-full rounded-full bg-white/55 overflow-hidden">
        <div className={`h-full rounded-full ${WARNA[i]}`} style={{ width: `${Math.max(4, (r.netPerKg / maks) * 100)}%` }} />
      </div>
    </div>
  ));
}

function BarisDraf({ baris }: { baris: Persetujuan["baris"] }) {
  if (!baris) return <p className="m-0 py-2 text-[11px] text-white/80">Draf penawaran dari agen akan muncul di sini.</p>;
  return baris.map(([kiri, kanan], i) => (
    <div key={i} className={`${i === 0 ? "pb-1.5" : i === 2 ? "pt-1.5" : "py-1.5"} flex items-center justify-between gap-2`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className={`w-5 h-5 rounded-full ${i === 0 ? "bg-[#3F7F20]" : "bg-[#374631] border border-white/20"} text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0`}>{i + 1}</span>
        <span className="font-medium text-white truncate text-[11px]">{kiri}</span>
      </div>
      <span className="font-bold text-white tabular-nums text-[11px] shrink-0">{kanan}</span>
    </div>
  ));
}

type Props = {
  peringkat: any;
  stokKg: number | null;
  persetujuan: Persetujuan;
  bisaPutus: boolean;
  putuskan: (isiBody: object) => void;
  sesuaikan: () => void;
  disematkan: boolean;
  keluaran: ReactNode;
  setDisematkan: (v: boolean) => void;
};

export function PanelAnalitik({ peringkat: p, stokKg, persetujuan, bisaPutus, putuskan, sesuaikan, disematkan, setDisematkan, keluaran }: Props) {
  const top = p?.ranking.slice(0, 3) ?? [];
  const gayaTombol: CSSProperties = { opacity: bisaPutus ? 1 : 0.45, cursor: bisaPutus ? "pointer" : "not-allowed" };
  const maskot = useRef<HTMLButtonElement>(null);
  const mata = useRef<HTMLSpanElement>(null);

  // mata mengikuti kursor; diubah lewat ref supaya tidak merender ulang tiap gerakan
  useEffect(() => {
    const gerak = (e: MouseEvent) => {
      const rect = maskot.current?.getBoundingClientRect();
      if (!rect || !mata.current || rect.width === 0 || rect.height === 0) return;
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const sudut = Math.atan2(dy, dx);
      const jarak = Math.min(Math.hypot(dx, dy) / 28, 1);
      mata.current.style.transform = `translate(${(Math.cos(sudut) * 5 * jarak).toFixed(2)}px, ${(Math.sin(sudut) * 3 * jarak).toFixed(2)}px)`;
    };
    document.addEventListener("mousemove", gerak);
    return () => document.removeEventListener("mousemove", gerak);
  }, []);

  return (
    <div id="right-dock-wrapper" className="group xl:fixed xl:right-5 xl:top-1/2 xl:-translate-y-1/2 xl:z-40 xl:flex xl:items-center">
      <div id="right-analytics-drawer" data-stitch-vh="xl:max-h-[860px]===xl:max-h-[84vh]" className={`flex flex-col gap-3 ${disematkan ? "xl:flex" : "xl:hidden"} xl:group-hover:flex xl:absolute xl:right-full xl:top-1/2 xl:-translate-y-1/2 xl:w-[340px] xl:max-h-[860px] xl:overflow-y-auto xl:pr-2.5`}>
        <section id="map-floating-popover" className="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span id="popover-title" className="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">
              Top 3 Tujuan Jual
            </span>
            <span id="popover-badge" className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-[#57A530]/35 text-[#3F7F20] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#57A530]" aria-hidden="true" />
              <span>
                {p ? kg(p.volumeKg) : "—"}
              </span>
            </span>
          </div>
          <div id="popover-list" className="flex flex-col divide-y divide-white/45">
            <DaftarPeringkat p={p} />
          </div>
          {p && <p className="m-0 text-[10px] text-[#3F4142]">INDIKATIF: harga per kg dan usulan memakai ASUMSI susut, faktor grosir, dan ongkos angkut.</p>}
          <a href="#persetujuan-card" className="group/cta inline-flex items-center justify-between rounded-full bg-[#252C24] hover:bg-[#374631] text-white pl-4 pr-1.5 py-1.5 text-[11px] font-semibold transition-colors">
            <span>
              Tinjau Draf Penawaran
            </span>
            <span className="w-5 h-5 rounded-full bg-[#57A530] text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover/cta:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </a>
        </section>
        <section id="card-kebutuhan" className="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">
              {"Kebutuhan & Lahan"}
            </span>
            <span className=" font-bold text-sm text-[#374631] tabular-nums whitespace-nowrap shrink-0">
              {p ? kg(p.volumeKg) : "—"}
            </span>
          </div>
          {p && <p className="m-0 text-[10px] text-[#3F4142]">Estimasi bersih per kg (ASUMSI)</p>}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="flex flex-col gap-1">
              <span className="h-0.5 w-full rounded-full bg-[#57A530]" />
              <div className="text-[10px] text-[#3F4142]">
                {top[0] ? huruf(top[0].admin2) : "—"}
              </div>
              <div className="font-bold text-xs text-[#121315] tabular-nums">
                {top[0] ? rp(top[0].netPerKg) : "—"}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="h-0.5 w-full rounded-full bg-[#252C24]" />
              <div className="text-[10px] text-[#3F4142]">
                {top[1] ? huruf(top[1].admin2) : "—"}
              </div>
              <div className="font-bold text-xs text-[#121315] tabular-nums">
                {top[1] ? rp(top[1].netPerKg) : "—"}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <span className="h-0.5 w-full rounded-full bg-[#121315]" />
              <div className="text-[10px] text-[#3F4142]">
                {top[2] ? huruf(top[2].admin2) : "—"}
              </div>
              <div className="font-bold text-xs text-[#121315] tabular-nums">
                {top[2] ? rp(top[2].netPerKg) : "—"}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 pt-2 border-t border-white/45 text-center">
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Lahan
              </div>
              <div className=" font-bold text-[11px] text-[#121315] tabular-nums">
                {"—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Stok
              </div>
              <div className=" font-bold text-[11px] text-[#374631] tabular-nums">
                {stokKg ? kg(stokKg) : "—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Prospek
              </div>
              <div className=" font-bold text-[11px] text-[#121315] tabular-nums">
                {p ? `${p.ranking.length} kota` : "—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Mitra
              </div>
              <div className=" font-bold text-[11px] text-[#374631] tabular-nums">
                {"—"}
              </div>
            </div>
          </div>
        </section>
        <section id="analisis-harga-card" className="rounded-[20px] bg-[#252C24]/15 backdrop-blur-md border border-white/60 ring-1 ring-[#252C24]/10 p-4 shadow-[0_8px_28px_rgba(30,36,34,0.12)] hover:bg-[#252C24]/20 hover:border-white/80 hover:shadow-[0_14px_36px_rgba(30,36,34,0.16)] transition-all flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full px-3 py-0.5 bg-white/70 border border-white/80 text-[10px] font-semibold uppercase tracking-wider text-[#121315]">
              {"Kapasitas & Harga"}
            </span>
            <a href="/dasbor/analisis-pasar" className="text-[11px] font-semibold text-[#374631] hover:underline whitespace-nowrap shrink-0">
              Detail →
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#3F4142]">
                  Stok Siap Panen
                </span>
                <span className="font-semibold text-[#374631] tabular-nums">
                  {p ? kg(p.volumeKg) : "—"}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/55 overflow-hidden">
                <div className="h-full bg-[#57A530] rounded-full" style={{ width: p ? "100%" : "0%" }} />
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#3F4142]">
                  Serapan Terverifikasi
                </span>
                <span className="font-semibold text-[#121315] tabular-nums">
                  —
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/55 overflow-hidden">
                <div className="h-full bg-[#252C24] rounded-full" style={{ width: "0%" }} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/45 text-center">
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Produsen
              </div>
              <div className="font-bold text-xs text-[#121315] tabular-nums mt-0.5">
                {"—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#3F4142]">
                {top[0]?.basis === "retail_x_factor" ? "Grosir (ASUMSI)" : "Grosir"}
              </div>
              <div className="font-bold text-xs text-[#374631] tabular-nums mt-0.5">
                {top[0] ? rp(top[0].referencePrice) : "—"}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#3F4142]">
                Eceran
              </div>
              <div className="font-bold text-xs text-[#121315] tabular-nums mt-0.5">
                {top[0] ? rp(top[0].retailPrice) : "—"}
              </div>
            </div>
          </div>
        </section>
        <section id="persetujuan-card" className={`${persetujuan.aktif ? "order-first " : ""}rounded-[20px] bg-[#252C24]/85 backdrop-blur-md border border-white/30 ring-1 ring-[#252C24]/20 p-4 shadow-[0_14px_34px_-8px_rgba(37,44,36,0.32)] text-white flex flex-col gap-3`}>
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full px-3 py-0.5 bg-[#374631]/80 border border-white/25 text-[10px] font-semibold uppercase tracking-wider text-white">
              Persetujuan Draf
            </span>
            <span id="approval-status-pill" className={PILL[persetujuan.nada]}>
              {persetujuan.label}
            </span>
          </div>
          <div className="flex flex-col divide-y divide-white/15 text-xs">
            <BarisDraf baris={persetujuan.baris} />
          </div>
          <div className="pt-2 border-t border-white/15 flex flex-col gap-2">
            {keluaran}
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" data-approval-action="approved" className="approval-action-btn rounded-full bg-[#3F7F20] hover:bg-[#4A9128] text-white py-1.5 text-[11px] font-semibold transition-colors" onClick={() => putuskan({ decision: "approve" })} disabled={!bisaPutus} style={gayaTombol}>
                Setujui
              </button>
              <button type="button" data-approval-action="revision" className="approval-action-btn rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white py-1.5 text-[11px] font-semibold transition-colors" onClick={sesuaikan} disabled={!bisaPutus} style={gayaTombol}>
                Sesuaikan
              </button>
              <button type="button" data-approval-action="rejected" className="approval-action-btn rounded-full bg-transparent hover:bg-white/10 border border-white/25 text-white/85 py-1.5 text-[11px] font-semibold transition-colors" onClick={() => putuskan({ decision: "reject" })} disabled={!bisaPutus} style={gayaTombol}>
                Tolak
              </button>
            </div>
            <p id="approval-feedback" className="text-[10px] text-white/80 leading-tight m-0">
              {persetujuan.umpan}
            </p>
          </div>
        </section>
      </div>
      <button id="agent-mascot-trigger" type="button" title="Panel Analitik Cepat" aria-label="Buka Panel Analitik Cepat" className="hidden xl:flex items-center justify-center w-14 h-14 rounded-2xl bg-[#121315] border border-white/15 shadow-[0_14px_34px_rgba(18,19,21,0.22)] cursor-pointer shrink-0 transition-transform duration-150 hover:scale-105" ref={maskot} aria-expanded={disematkan} onClick={() => setDisematkan(!disematkan)}>
        <span className="w-8 h-5 rounded-full bg-white flex items-center justify-center shadow-inner overflow-hidden" aria-hidden="true">
          <span id="mascot-eyes" className="flex items-center gap-1.5 transition-transform duration-75 ease-out" ref={mata}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#121315]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#121315]" />
          </span>
        </span>
      </button>
    </div>
  );
}
