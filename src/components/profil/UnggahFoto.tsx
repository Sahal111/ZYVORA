"use client";

import { useState, type ChangeEvent } from "react";
import { simpanFoto } from "@/app/profil/actions";
import { Inisial } from "@/components/Inisial";
import { BannerNotif, useToast } from "@/components/Notifikasi";

// Foto dipotong persegi dan dikecilkan di browser, jadi foto kamera HP yang besar tetap bisa dipakai.
async function kecilkan(file: File): Promise<Blob> {
  const gambar = await createImageBitmap(file);
  const sisi = Math.min(gambar.width, gambar.height);
  const kanvas = document.createElement("canvas");
  kanvas.width = kanvas.height = 512;
  kanvas
    .getContext("2d")!
    .drawImage(
      gambar,
      (gambar.width - sisi) / 2,
      (gambar.height - sisi) / 2,
      sisi,
      sisi,
      0,
      0,
      512,
      512,
    );
  return new Promise((ok, gagal) =>
    kanvas.toBlob((b) => (b ? ok(b) : gagal()), "image/jpeg", 0.85),
  );
}

export function UnggahFoto({
  nama,
  variant = "hero",
}: {
  nama: string;
  variant?: "hero" | "bar";
}) {
  const toast = useToast();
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
      toast.galat(hasil.galat);
    } catch {
      const msg = "Foto tidak bisa diproses. Pakai JPG atau PNG.";
      setGalat(msg);
      toast.galat(msg);
    }
    setSibuk(false);
  }

  if (variant === "bar") {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#5E9E4E]/45 bg-[#EBF5E9]/25 p-3 transition-colors hover:border-[#3D8B40]/60 hover:bg-[#EBF5E9]/40">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <Inisial
                nama={nama}
                rounded="rounded-2xl"
                className="h-14 w-14 text-lg shadow-[0_2px_10px_rgba(39,100,42,0.18)]"
              />
              <span
                className="absolute -bottom-1 -right-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E8E3] bg-white text-[#161917] shadow-sm"
                aria-hidden="true"
              >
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
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-xs font-bold text-[#161917]">
                Foto Profil Petani
              </span>
              <span className="text-[11px] text-[#525652]">
                Pilih foto wajah atau profil usaha tani
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-[#27642A]">
                JPG, PNG, WEBP · Otomatis dipotong persegi
              </span>
            </div>
          </div>

          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#161917] px-4 py-2 text-xs font-semibold text-white shadow-[0_1px_3px_rgba(22,25,23,0.12)] transition-colors hover:bg-[#3D8B40] has-[:disabled]:opacity-60">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{sibuk ? "Mengunggah…" : "Unggah Foto"}</span>
            <input
              type="file"
              aria-label={sibuk ? "Mengunggah foto" : "Unggah foto profil"}
              accept="image/*"
              className="sr-only"
              onChange={pilih}
              disabled={sibuk}
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <label className="relative flex cursor-pointer rounded-2xl focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#3D8B40]">
        <Inisial
          nama={nama}
          rounded="rounded-2xl"
          className="h-14 w-14 text-lg shadow-[0_2px_8px_rgba(39,100,42,0.18)]"
        />
        <span
          title="Ganti foto"
          className={`absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#161917] text-white shadow-sm ${sibuk ? "animate-pulse" : ""}`}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            aria-hidden="true"
          >
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
        </span>
        <input
          type="file"
          aria-label={sibuk ? "Mengunggah foto" : "Ganti foto"}
          accept="image/*"
          className="sr-only"
          onChange={pilih}
          disabled={sibuk}
        />
      </label>
      {galat && (
        <div className="max-w-[180px]">
          <BannerNotif varian="galat" ringkas>
            {galat}
          </BannerNotif>
        </div>
      )}
    </div>
  );
}
