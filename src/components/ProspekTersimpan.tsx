"use client";

import { useState, useTransition } from "react";
import { cariDiInternet } from "@/app/dasbor/jaringan-pembeli/actions";

export type ItemProspek = { id: number; name: string; type: string; location: string; commodity: string; source: string };

export function ProspekTersimpan({ data }: { data: ItemProspek[] }) {
  const [komoditas, setKomoditas] = useState("Cabai");
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const cari = () =>
    mulai(async () => {
      const r = await cariDiInternet(komoditas);
      setGalat(r.ok ? "" : r.galat);
    });

  return (
    <section className="rounded-[20px] bg-white border border-[#EFEFEF] p-5 flex flex-col gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 mr-auto text-[16px] font-bold text-[#121315]">Prospek Tersimpan · Perlu Ditinjau</h2>
        <input value={komoditas} onChange={(e) => setKomoditas(e.target.value)} aria-label="Komoditas" maxLength={80}
          className="rounded-full border border-[#EFEFEF] px-3 py-2" />
        <button type="button" onClick={cari} disabled={sibuk}
          className="rounded-full bg-[#121315] text-white px-4 py-2 font-semibold disabled:opacity-50">
          {sibuk ? "Mencari…" : "Cari di Internet (AI)"}
        </button>
      </div>
      {galat && <p role="alert" className="m-0 text-red-700">{galat}</p>}
      {data.length === 0 && <p className="m-0 text-[#3F4142]">Belum ada prospek.</p>}
      {data.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-2 border-t border-[#EFEFEF] pt-2">
          <span className="mr-auto">
            <strong>{p.name}</strong> · {p.type} · {p.location} · {p.commodity} · {p.source}
          </span>
          <a className="font-semibold text-[#3F7F20]" target="_blank" rel="noreferrer"
            href={`https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.location}`)}`}>
            Periksa
          </a>
        </div>
      ))}
    </section>
  );
}
