"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as PetaGl } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { huruf, kg, rp } from "./sambung";

export type TitikPeta = { id: number; name: string; location: string; commodity: string; volume_kg: number | null; price_per_kg: number | null; status: string; lat: number; lng: number };
export type DataPeta = { lahan: { lat: number; lng: number; desa: string } | null; titik: TitikPeta[]; tanpaLokasi: number };

const STATUS: Record<string, [string, string]> = {
  perlu_ditinjau: ["Perlu ditinjau", "#8A8F88"],
  berminat: ["Berminat", "#57A530"],
  tidak_berminat: ["Tidak berminat", "#C62828"],
};
const LAHAN = "#121315";

// Teks dari Google Maps tidak dipercaya: selalu textContent, bukan HTML.
function isi(baris: string[]) {
  const d = document.createElement("div");
  baris.forEach((t, i) => {
    const p = document.createElement("div");
    p.textContent = t;
    p.style.cssText = i ? "font-size:11px" : "font-size:12px;font-weight:700";
    d.append(p);
  });
  return d;
}

export function Peta({ data }: { data: DataPeta }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let peta: PetaGl | undefined;
    let batal = false;
    (async () => {
      const gl = (await import("maplibre-gl")).default;
      if (batal || !wadah.current) return;
      const semua = [...data.titik, ...(data.lahan ? [data.lahan] : [])];
      const batas = new gl.LngLatBounds();
      semua.forEach((t) => batas.extend([t.lng, t.lat]));
      peta = new gl.Map({
        container: wadah.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        ...(semua.length ? { bounds: batas, fitBoundsOptions: { padding: 60, maxZoom: 14 } } : { center: [107.6, -6.9], zoom: 7 }),
        pitch: 60,
        maxPitch: 75,
        // Tanpa ini, menggulir halaman di atas peta ikut men-zoom peta.
        cooperativeGestures: true,
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": "Tahan Ctrl sambil menggulir untuk memperbesar peta",
          "CooperativeGesturesHandler.MacHelpText": "Tahan ⌘ sambil menggulir untuk memperbesar peta",
          "CooperativeGesturesHandler.MobileHelpText": "Gunakan dua jari untuk menggeser peta",
        },
      });
      peta.addControl(new gl.NavigationControl({ visualizePitch: true }));
      peta.addControl(new gl.FullscreenControl());
      let siap = false;
      peta.on("error", () => { if (!siap) setGalat("Peta tidak bisa dimuat. Periksa koneksi internet."); });
      peta.on("load", () => {
        siap = true;
        setGalat("");
        peta!.addSource("elevasi", {
          type: "raster-dem",
          tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
          encoding: "terrarium",
          tileSize: 256,
          maxzoom: 14,
          attribution: "Elevasi: Mapzen Terrain Tiles",
        });
        peta!.setTerrain({ source: "elevasi", exaggeration: 1.5 });
      });

      const pasang = (t: { lat: number; lng: number }, warna: string, baris: string[]) => {
        const m = new gl.Marker({ color: warna }).setLngLat([t.lng, t.lat]).setPopup(new gl.Popup({ offset: 30 }).setDOMContent(isi(baris))).addTo(peta!);
        m.getElement().setAttribute("aria-label", baris[0]);
      };
      if (data.lahan) pasang(data.lahan, LAHAN, [`Lahan Anda: Desa ${huruf(data.lahan.desa)}`, "Titik desa menurut BMKG, bukan titik petak lahan."]);
      data.titik.forEach((t) =>
        pasang(t, (STATUS[t.status] ?? STATUS.perlu_ditinjau)[1], [
          t.name,
          t.location,
          `${(STATUS[t.status] ?? STATUS.perlu_ditinjau)[0]} · ${t.commodity}`,
          `Volume: ${t.volume_kg == null ? "belum ada" : kg(t.volume_kg)} · Harga: ${t.price_per_kg == null ? "belum ada" : rp(t.price_per_kg) + "/kg"}`,
        ]),
      );
    })().catch((e) => {
      console.error("peta:", e);
      if (!batal) setGalat("Peta 3D tidak bisa ditampilkan di perangkat ini.");
    });
    return () => {
      batal = true;
      peta?.remove();
    };
  }, [data]);

  return (
    <div className="flex flex-col gap-2">
      {galat && <p role="alert" className="m-0 text-xs text-[#C62828]">{galat}</p>}
      <div ref={wadah} className="h-[460px] w-full overflow-hidden rounded-[20px] border border-[#EFEFEF] text-[#121315]" />
      <ul className="m-0 flex list-none flex-wrap items-center gap-x-3 gap-y-1 p-0 text-[11px] text-[#3F4142]">
        {[["Lahan Anda", LAHAN], ...Object.values(STATUS)].map(([nama, warna]) => (
          <li key={nama} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: warna }} aria-hidden="true" />
            {nama}
          </li>
        ))}
        <li>Lokasi lahan: BMKG</li>
      </ul>
      {!data.titik.length && <p className="m-0 text-xs text-[#3F4142]">Belum ada calon pembeli berkoordinat. <a className="text-[#3F7F20] underline" href="/dasbor/jaringan-pembeli">Cari lewat Jaringan Pembeli</a>.</p>}
      {data.tanpaLokasi > 0 && <p className="m-0 text-xs text-[#3F4142]">{data.tanpaLokasi} prospek belum ada lokasi peta. Prospek hasil pencarian Google Maps mendapat titik saat ditemukan lagi; yang diketik manual belum bisa dipetakan.</p>}
    </div>
  );
}
