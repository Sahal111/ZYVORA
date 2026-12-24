"use client";

import { useEffect, useRef } from "react";
import { jalankan, MARKUP } from "./isi";
import { sambung, type OpsiSambung } from "./sambung";
import "./ai-agent.css";

// Tampilan saja. MARKUP adalah teks tetap dari template, bukan masukan pengguna.
export function AiAgent({ kota, saran, stokKg }: OpsiSambung) {
  const akar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    el.innerHTML = MARKUP;
    const batal = new AbortController();
    const jeda: number[] = [];
    // listener dan timer script dibersihkan saat pindah halaman
    const dok = {
      getElementById: (id: string) => document.getElementById(id),
      querySelector: (s: string) => el.querySelector(s),
      querySelectorAll: (s: string) => el.querySelectorAll(s),
      createElement: (t: string) => document.createElement(t),
      createElementNS: (n: string, t: string) => document.createElementNS(n, t),
      body: document.body,
      addEventListener: (t: string, f: EventListener) =>
        document.addEventListener(t, f, { signal: batal.signal }),
    };
    const timer = (f: () => void, ms?: number) => jeda[jeda.push(window.setTimeout(f, ms)) - 1];
    const ulang = (f: () => void, ms?: number) => jeda[jeda.push(window.setInterval(f, ms)) - 1];
    jalankan(dok, timer, ulang);
    const lepas = sambung(el, { kota, saran, stokKg }); // data nyata menggantikan angka contoh template
    return () => {
      lepas();
      batal.abort();
      jeda.forEach((t) => { clearTimeout(t); clearInterval(t); });
    };
  }, [kota, saran, stokKg]);

  return <div ref={akar} className="agen flex min-h-dvh flex-col" />;
}
