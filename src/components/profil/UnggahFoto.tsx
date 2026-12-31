"use client";

import { useState, type ChangeEvent } from "react";
import { simpanFoto } from "@/app/profil/actions";
import { Inisial } from "@/components/Inisial";

// Foto dipotong persegi dan dikecilkan di browser, jadi foto kamera HP yang besar tetap bisa dipakai.
async function kecilkan(file: File): Promise<Blob> {
  const gambar = await createImageBitmap(file);
  const sisi = Math.min(gambar.width, gambar.height);
  const kanvas = document.createElement("canvas");
  kanvas.width = kanvas.height = 512;
  kanvas.getContext("2d")!.drawImage(gambar, (gambar.width - sisi) / 2, (gambar.height - sisi) / 2, sisi, sisi, 0, 0, 512, 512);
  return new Promise((ok, gagal) => kanvas.toBlob((b) => (b ? ok(b) : gagal()), "image/jpeg", 0.85));
}

export function UnggahFoto({ nama }: { nama: string }) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState("");

  async function pilih(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSibuk(true);
    setGalat("");
    try {
      const data = new FormData();
      data.set("foto", await kecilkan(file), "foto.jpg");
      const hasil = await simpanFoto(data);
      if (!hasil.galat) return window.location.reload(); // muat ulang agar foto di sidebar ikut berganti
      setGalat(hasil.galat);
    } catch {
      setGalat("Foto tidak bisa diproses. Pakai JPG atau PNG.");
    }
    setSibuk(false);
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <label className="relative flex cursor-pointer rounded-full focus-within:outline focus-within:outline-2 focus-within:outline-[#57A530]">
        <Inisial nama={nama} className="w-14 h-14 rounded-full ring-2 ring-[#57A530]/35" />
        <span title="Ganti foto" className={`absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#121315] text-white ${sibuk ? "animate-pulse" : ""}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
        </span>
        <input type="file" aria-label={sibuk ? "Mengunggah foto" : "Ganti foto"} accept="image/*" className="sr-only" onChange={pilih} disabled={sibuk} />
      </label>
      {galat && <p role="alert" className="m-0 max-w-[140px] text-center text-[11px] text-red-700">{galat}</p>}
    </div>
  );
}
