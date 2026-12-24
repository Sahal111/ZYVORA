"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

type Pin = { status: string; badgeClass: string; dotClass: string; title: string; sub: string; vol: string; val: string; x: number; y: number };

const MAP_PIN_DATA: Record<string, Pin> = {
  'garut-aktif': {
    status: 'Lahan Asal',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
    title: 'Lahan Garut Blok A',
    sub: 'Titik Panen · Distributor Garut 14 km',
    vol: '2.300 kg',
    val: 'Siap Kirim',
    x: 272,
    y: 432
  },
  'bandung-aktif': {
    status: 'Pembeli Aktif #1',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/30 border border-[#57A530]/50 px-2 py-0.5 text-[10px] font-semibold text-white',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-[#57A530]',
    title: 'Koperasi Tani Bandung',
    sub: 'Bandung · 64 km · Cabai Rawit',
    vol: '1.000 kg',
    val: 'Rp750rb',
    x: 216,
    y: 384
  },
  'tasik-aktif': {
    status: 'Pembeli Aktif #2',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-[#57A530]/30 border border-[#57A530]/50 px-2 py-0.5 text-[10px] font-semibold text-white',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-[#57A530]',
    title: 'PD Sumber Segar',
    sub: 'Tasikmalaya · 52 km · Cabai Rawit',
    vol: '800 kg',
    val: 'Rp580rb',
    x: 352,
    y: 456
  },
  'kalimantan-verif': {
    status: 'Mitra Terverifikasi',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
    title: 'Hub Koridor Kalimantan',
    sub: 'Balikpapan · Rute Laut Terverifikasi',
    vol: '1.200 kg',
    val: 'Rp920rb',
    x: 384,
    y: 192
  },
  'sumatra-verif': {
    status: 'Mitra Terverifikasi',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-2 py-0.5 text-[10px] font-semibold text-white',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white',
    title: 'Koperasi Tani Sumatra',
    sub: 'Lampung · Rute Pelabuhan Terverifikasi',
    vol: '950 kg',
    val: 'Rp710rb',
    x: 168,
    y: 286
  },
  'ciawi-prospek': {
    status: 'Prospek Baru',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
    title: 'Pasar Induk Ciawi',
    sub: 'Bogor · 118 km · Penjajakan Harga',
    vol: '650 kg',
    val: 'Rp490rb',
    x: 292,
    y: 404
  },
  'sulawesi-prospek': {
    status: 'Prospek Baru',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
    title: 'Distributor Makassar',
    sub: 'Sulawesi Selatan · Ekspansi Timur',
    vol: '1.100 kg',
    val: 'Rp860rb',
    x: 512,
    y: 276
  },
  'jatim-prospek': {
    status: 'Prospek Baru',
    badgeClass: 'inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90',
    dotClass: 'w-1.5 h-1.5 rounded-full bg-white/80',
    title: 'Sentra Pangan Surabaya',
    sub: 'Jawa Timur · 610 km · Prospek',
    vol: '900 kg',
    val: 'Rp680rb',
    x: 434,
    y: 452
  }
};

// [tidak aktif, aktif]
const GAYA = {
  badge: [
    "stage-badge relative z-10 w-6 h-6 rounded-full glass-frost-light text-[#252C24] text-[10px] font-bold inline-flex items-center justify-center shrink-0 transition-all",
    "stage-badge relative z-10 w-6 h-6 rounded-full bg-[#3F7F20] backdrop-blur-md border-2 border-white text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0 shadow-[0_6px_14px_rgba(63,127,32,0.42)] transition-all",
  ],
  ikon: [
    "stage-icon w-7 h-7 rounded-full glass-frost-light p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
    "stage-icon w-7 h-7 rounded-full glass-frost-active p-0.5 inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
  ],
  cincin: [
    "stage-icon-ring w-full h-full rounded-full border border-[#57A530]/65 bg-white/35 text-[#252C24] inline-flex items-center justify-center transition-colors",
    "stage-icon-ring w-full h-full rounded-full border border-[#57A530] bg-[#57A530]/20 text-[#252C24] inline-flex items-center justify-center transition-colors",
  ],
  pil: [
    "stage-pill flex-1 min-w-0 rounded-full glass-frost-light px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all",
    "stage-pill flex-1 min-w-0 rounded-full glass-frost-active px-2.5 py-1 text-[#252C24] flex items-center justify-between gap-1.5 transition-all",
  ],
  sub: [
    "stage-sub block text-[10px] text-[#252C24] leading-tight truncate",
    "stage-sub block text-[10px] text-[#252C24] leading-tight truncate",
  ],
  titik: [
    "stage-dot w-1.5 h-1.5 rounded-full bg-[#252C24]/30 shrink-0",
    "stage-dot w-1.5 h-1.5 rounded-full bg-[#57A530] shadow-[0_0_8px_rgba(87,165,48,0.95)] shrink-0",
  ],
};

function posisiPin(info?: Pin) {
  if (!info) return undefined;
  const left = Math.min(76, Math.max(20, (info.x / 800) * 100)).toFixed(1) + "%";
  const pctY = (info.y / 600) * 100;
  return info.y < 230
    ? { left, top: (pctY + 4).toFixed(1) + "%", transform: "translate(-50%, 0)" }
    : { left, top: Math.max(22, pctY - 4).toFixed(1) + "%", transform: "translate(-50%, -100%)" };
}

export function Peta({ tahap, setTahap, bukaPanel }: { tahap: number | null; setTahap: (t: number) => void; bukaPanel: () => void }) {
  const [pin, setPin] = useState<string | null>(null);
  // isi terakhir tetap ada saat popover disembunyikan
  const [terakhir, setTerakhir] = useState("bandung-aktif");
  const info = MAP_PIN_DATA[pin ?? terakhir];
  const popover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pin) return;
    const luar = (e: Event) => {
      if (!popover.current?.contains(e.target as Node)) setPin(null);
    };
    document.addEventListener("click", luar);
    return () => document.removeEventListener("click", luar);
  }, [pin]);

  const bukaPin = (e: MouseEvent, k: string) => {
    e.stopPropagation();
    setPin(k);
    setTerakhir(k);
  };
  const tutupPin = (e: MouseEvent) => {
    e.stopPropagation();
    setPin(null);
  };

  return (
    <div className="relative min-h-[420px] flex flex-col items-center justify-center gap-3 py-2">
      <div className="relative w-full max-w-[1080px] mx-auto aspect-[4/3] flex items-center justify-center">
        <img src="/agen/gambar-1.jpg" alt="Peta 3D distribusi hasil panen dan jaringan pembeli AgriTrade" className="w-full h-full object-contain block mix-blend-multiply brightness-[1.08] contrast-[1.06] select-none pointer-events-none" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(255,255,255,0.85)_74%,#FFFFFF_92%)]" aria-hidden="true" />
        <svg viewBox="0 0 800 600" className="absolute inset-0 w-full h-full" role="img" aria-label="Titik distribusi dan rute AI Agent pada peta 3D">
          <defs>
            <path id="teardrop-pin" d="M 0 0 C -6 -9 -11 -14 -11 -20 A 11 11 0 1 1 11 -20 C 11 -14 6 -9 0 0 Z" />
            <radialGradient id="pin-green-3d" cx="32%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#9BE368" />
              <stop offset="48%" stopColor="#57A530" />
              <stop offset="100%" stopColor="#275614" />
            </radialGradient>
            <radialGradient id="pin-forest-3d" cx="32%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#537870" />
              <stop offset="48%" stopColor="#25342E" />
              <stop offset="100%" stopColor="#111916" />
            </radialGradient>
            <radialGradient id="pin-ivory-3d" cx="32%" cy="26%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#EBF0E8" />
              <stop offset="100%" stopColor="#B0BCB0" />
            </radialGradient>
            <radialGradient id="hub-dome-3d" cx="34%" cy="28%" r="70%">
              <stop offset="0%" stopColor="#6B786C" />
              <stop offset="48%" stopColor="#242C24" />
              <stop offset="100%" stopColor="#0E130F" />
            </radialGradient>
            <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8CE05A" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#57A530" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#57A530" stopOpacity="0" />
            </radialGradient>
            <filter id="pin-shadow" x="-40%" y="-40%" width="180%" height="180%">
              <feDropShadow dx="1.5" dy="3.5" stdDeviation="2.4" floodColor="#0F1F1A" floodOpacity="0.38" />
            </filter>
            <filter id="arc-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="2.5" floodColor="#0D2228" floodOpacity="0.42" />
            </filter>
          </defs>
          <g id="map-routes-layer" fill="none" strokeLinecap="round" filter="url(#arc-glow)" style={(tahap ?? 5) >= 5 ? undefined : { opacity: 0.12 }}>
            <path d="M 272 432 Q 395 245 512 276" stroke="#F6F8F4" strokeWidth="1.8" strokeDasharray="6 6" strokeOpacity="0.78" />
            <path d="M 272 432 Q 360 375 434 452" stroke="#F6F8F4" strokeWidth="1.8" strokeDasharray="6 6" strokeOpacity="0.78" />
            <path d="M 272 432 Q 278 380 292 404" stroke="#F6F8F4" strokeWidth="1.8" strokeDasharray="5 5" strokeOpacity="0.82" />
            <path d="M 272 432 Q 285 235 384 192" stroke="#E8F0E6" strokeWidth="2" strokeDasharray="7 6" strokeOpacity="0.88" />
            <path d="M 272 432 Q 180 295 168 286" stroke="#E8F0E6" strokeWidth="2" strokeDasharray="7 6" strokeOpacity="0.88" />
            <path d="M 272 432 Q 235 350 216 384" stroke="#F4FAEE" strokeWidth="3.6" strokeDasharray="7 6" strokeOpacity="0.82" />
            <path d="M 272 432 Q 235 350 216 384" stroke="#6CC23E" strokeWidth="2.2" strokeDasharray="7 6" />
            <path d="M 272 432 Q 318 370 352 456" stroke="#F4FAEE" strokeWidth="3.6" strokeDasharray="7 6" strokeOpacity="0.82" />
            <path d="M 272 432 Q 318 370 352 456" stroke="#6CC23E" strokeWidth="2.2" strokeDasharray="7 6" />
          </g>
          <g className="map-node cursor-pointer" data-node-key="garut-aktif" data-min-stage="1" transform="translate(272, 432)" style={(tahap ?? 5) >= 1 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "garut-aktif")}>
            <circle r="20" fill="url(#hub-glow)" />
            <ellipse cx="0" cy="2" rx="9" ry="3.5" fill="#0F1F1A" fillOpacity="0.4" />
            <circle r="8.5" fill="url(#hub-dome-3d)" stroke="#F6F8F4" strokeWidth="2" filter="url(#pin-shadow)" />
            <circle cx="-2.2" cy="-2.5" r="2.2" fill="#FFFFFF" fillOpacity="0.45" />
          </g>
          <g className="map-node cursor-pointer" data-node-key="bandung-aktif" data-min-stage="4" transform="translate(216, 384)" style={(tahap ?? 5) >= 4 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "bandung-aktif")}>
            <ellipse cx="0" cy="1" rx="7" ry="2.6" fill="#0F1F1A" fillOpacity="0.42" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-green-3d)" stroke="#F6F9F2" strokeWidth="1.6" />
              <circle cx="-3" cy="-23.5" r="2.2" fill="#FFFFFF" fillOpacity="0.35" />
              <circle cx="0" cy="-20" r="4.2" fill="#F8FAF6" />
              <circle cx="0" cy="-20" r="2" fill="#3F7F20" fillOpacity="0.22" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="tasik-aktif" data-min-stage="4" transform="translate(352, 456)" style={(tahap ?? 5) >= 4 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "tasik-aktif")}>
            <ellipse cx="0" cy="1" rx="7" ry="2.6" fill="#0F1F1A" fillOpacity="0.42" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-green-3d)" stroke="#F6F9F2" strokeWidth="1.6" />
              <circle cx="-3" cy="-23.5" r="2.2" fill="#FFFFFF" fillOpacity="0.35" />
              <circle cx="0" cy="-20" r="4.2" fill="#F8FAF6" />
              <circle cx="0" cy="-20" r="2" fill="#3F7F20" fillOpacity="0.22" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="kalimantan-verif" data-min-stage="3" transform="translate(384, 192)" style={(tahap ?? 5) >= 3 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "kalimantan-verif")}>
            <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fillOpacity="0.42" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-forest-3d)" stroke="#F2F5F0" strokeWidth="1.5" />
              <circle cx="-3" cy="-23.5" r="2" fill="#FFFFFF" fillOpacity="0.28" />
              <circle cx="0" cy="-20" r="4" fill="#F6F8F4" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="sumatra-verif" data-min-stage="3" transform="translate(168, 286)" style={(tahap ?? 5) >= 3 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "sumatra-verif")}>
            <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fillOpacity="0.42" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-forest-3d)" stroke="#F2F5F0" strokeWidth="1.5" />
              <circle cx="-3" cy="-23.5" r="2" fill="#FFFFFF" fillOpacity="0.28" />
              <circle cx="0" cy="-20" r="4" fill="#F6F8F4" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="ciawi-prospek" data-min-stage="2" transform="translate(292, 404)" style={(tahap ?? 5) >= 2 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "ciawi-prospek")}>
            <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fillOpacity="0.4" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" strokeWidth="1.5" />
              <circle cx="0" cy="-20" r="4" fill="#25342E" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="sulawesi-prospek" data-min-stage="2" transform="translate(512, 276)" style={(tahap ?? 5) >= 2 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "sulawesi-prospek")}>
            <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fillOpacity="0.4" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" strokeWidth="1.5" />
              <circle cx="0" cy="-20" r="4" fill="#25342E" />
            </g>
          </g>
          <g className="map-node cursor-pointer" data-node-key="jatim-prospek" data-min-stage="2" transform="translate(434, 452)" style={(tahap ?? 5) >= 2 ? undefined : { opacity: 0.15 }} onClick={(e) => bukaPin(e, "jatim-prospek")}>
            <ellipse cx="0" cy="1" rx="6.5" ry="2.4" fill="#0F1F1A" fillOpacity="0.4" />
            <g filter="url(#pin-shadow)">
              <use href="#teardrop-pin" fill="url(#pin-ivory-3d)" stroke="#25342E" strokeWidth="1.5" />
              <circle cx="0" cy="-20" r="4" fill="#25342E" />
            </g>
          </g>
        </svg>
        <div id="map-pin-popover" role="dialog" aria-label="Detail titik peta" ref={popover} className={`${pin ? "flex" : "hidden"} absolute z-30 w-[236px] rounded-[20px] glass-panel-login text-white p-3 flex-col gap-2`} style={posisiPin(info)}>
          <div className="flex items-center justify-between gap-2">
            <span id="pin-pop-badge" className={info?.badgeClass}>
              <span id="pin-pop-dot" className={info?.dotClass} />
              <span id="pin-pop-status">
                {info?.status}
              </span>
            </span>
            <button type="button" id="pin-pop-close" aria-label="Tutup detail titik" className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center text-xs leading-none transition-colors" onClick={tutupPin}>
              ×
            </button>
          </div>
          <div>
            <div id="pin-pop-title" className="text-xs font-bold text-white leading-tight">
              {info?.title}
            </div>
            <div id="pin-pop-sub" className="text-[10px] text-white/80 mt-0.5">
              {info?.sub}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/10 border border-white/20 px-2.5 py-1.5">
            <div>
              <div className="text-[9px] uppercase tracking-wider text-white/75">
                Volume
              </div>
              <div id="pin-pop-vol" className="text-[11px] font-bold text-white tabular-nums">
                {info?.vol}
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-wider text-white/75">
                Estimasi
              </div>
              <div id="pin-pop-val" className="text-[11px] font-bold text-white tabular-nums">
                {info?.val}
              </div>
            </div>
          </div>
          <button type="button" id="pin-pop-open-drawer" className="w-full inline-flex items-center justify-between rounded-full bg-white hover:bg-[#F7F8F7] text-[#252C24] px-3 py-1.5 text-[10px] font-semibold transition-colors shadow-xs" onClick={(e) => { e.stopPropagation(); bukaPanel(); setPin(null); }}>
            <span>
              Buka Analitik Lengkap
            </span>
            <span aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
      <div id="map-stage-card" className="w-full md:w-[216px] md:absolute md:bottom-28 md:left-0 z-20 relative py-2 flex flex-col gap-2" role="group" aria-label="Tahap visualisasi peta">
        <div className="pointer-events-none absolute left-3 top-1 bottom-1 stage-spine-rail rounded-full" aria-hidden="true">
          <span className="absolute -top-1 -left-[3px] w-2 h-2 rounded-full bg-white/85 ring-2 ring-[#57A530]/60 shadow-xs" />
          <span className="absolute -bottom-1 -left-[4px] w-2.5 h-2.5 rounded-full bg-[#57A530] ring-2 ring-white shadow-[0_0_8px_rgba(87,165,48,0.85)]" />
        </div>
        <button type="button" data-map-stage="1" className="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5" onClick={() => setTahap(1)}>
          <span className={GAYA.badge[+((tahap ?? 5) === 1)]}>
            01
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.ikon[+((tahap ?? 5) === 1)]}>
            <span className={GAYA.cincin[+((tahap ?? 5) === 1)]}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </span>
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.pil[+((tahap ?? 5) === 1)]}>
            <span className="min-w-0">
              <span className="stage-title block text-[11px] font-semibold leading-tight truncate">
                Lahan
              </span>
              <span className={GAYA.sub[+((tahap ?? 5) === 1)]}>
                Garut Blok A
              </span>
            </span>
            <span className={GAYA.titik[+((tahap ?? 5) === 1)]} />
          </span>
        </button>
        <button type="button" data-map-stage="2" className="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5" onClick={() => setTahap(2)}>
          <span className={GAYA.badge[+((tahap ?? 5) === 2)]}>
            02
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.ikon[+((tahap ?? 5) === 2)]}>
            <span className={GAYA.cincin[+((tahap ?? 5) === 2)]}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
              </svg>
            </span>
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.pil[+((tahap ?? 5) === 2)]}>
            <span className="min-w-0">
              <span className="stage-title block text-[11px] font-semibold leading-tight truncate">
                Prospek
              </span>
              <span className={GAYA.sub[+((tahap ?? 5) === 2)]}>
                12 Titik Jabar
              </span>
            </span>
            <span className={GAYA.titik[+((tahap ?? 5) === 2)]} />
          </span>
        </button>
        <button type="button" data-map-stage="3" className="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5" onClick={() => setTahap(3)}>
          <span className={GAYA.badge[+((tahap ?? 5) === 3)]}>
            03
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.ikon[+((tahap ?? 5) === 3)]}>
            <span className={GAYA.cincin[+((tahap ?? 5) === 3)]}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.pil[+((tahap ?? 5) === 3)]}>
            <span className="min-w-0">
              <span className="stage-title block text-[11px] font-semibold leading-tight truncate">
                Verifikasi
              </span>
              <span className={GAYA.sub[+((tahap ?? 5) === 3)]}>
                5 Mitra Valid
              </span>
            </span>
            <span className={GAYA.titik[+((tahap ?? 5) === 3)]} />
          </span>
        </button>
        <button type="button" data-map-stage="4" className="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5" onClick={() => setTahap(4)}>
          <span className={GAYA.badge[+((tahap ?? 5) === 4)]}>
            04
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.ikon[+((tahap ?? 5) === 4)]}>
            <span className={GAYA.cincin[+((tahap ?? 5) === 4)]}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </span>
          <span className="w-1.5 h-px bg-white/60 shrink-0" aria-hidden="true" />
          <span className={GAYA.pil[+((tahap ?? 5) === 4)]}>
            <span className="min-w-0">
              <span className="stage-title block text-[11px] font-semibold leading-tight truncate">
                Pembeli Aktif
              </span>
              <span className={GAYA.sub[+((tahap ?? 5) === 4)]}>
                3 Terpilih
              </span>
            </span>
            <span className={GAYA.titik[+((tahap ?? 5) === 4)]} />
          </span>
        </button>
        <button type="button" data-map-stage="5" className="map-stage-btn group relative flex items-center gap-0.5 text-left transition-transform hover:translate-x-0.5" onClick={() => setTahap(5)}>
          <span className={GAYA.badge[+((tahap ?? 5) === 5)]}>
            05
          </span>
          <span className="w-1.5 h-px bg-[#57A530]/80 shrink-0" aria-hidden="true" />
          <span className={GAYA.ikon[+((tahap ?? 5) === 5)]}>
            <span className={GAYA.cincin[+((tahap ?? 5) === 5)]}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="6" cy="19" r="3" />
                <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
                <circle cx="18" cy="5" r="3" />
              </svg>
            </span>
          </span>
          <span className="w-1.5 h-px bg-[#57A530]/80 shrink-0" aria-hidden="true" />
          <span className={GAYA.pil[+((tahap ?? 5) === 5)]}>
            <span className="min-w-0">
              <span className="stage-title block text-[11px] font-semibold leading-tight truncate">
                Rute
              </span>
              <span className={tahap === null ? "stage-sub block text-[10px] text-[#374631] leading-tight truncate" : GAYA.sub[+((tahap ?? 5) === 5)]}>
                Koridor Jabar
              </span>
            </span>
            <span className={GAYA.titik[+((tahap ?? 5) === 5)]} />
          </span>
        </button>
      </div>
    </div>
  );
}
