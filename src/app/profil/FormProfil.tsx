"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import type { getProfile } from "@/lib/profile";
import { simpanProfil, type ProfilState } from "./actions";

const KOLOM = "mt-1 block w-full rounded-xl border border-garis bg-white px-3 py-2.5 text-base";

type Props = {
  profil: Awaited<ReturnType<typeof getProfile>>;
  awal: { name: string; phone: string };
  lokasi: { admin1: string; admin2: string }[];
  komoditas: string[];
};

export function FormProfil({ profil, awal, lokasi, komoditas }: Props) {
  const [state, aksi, menunggu] = useActionState<ProfilState, FormData>(simpanProfil, {});
  const [baris, setBaris] = useState(() =>
    (profil?.crops ?? [undefined]).map((c, id) => ({ id, c })),
  );
  const nomor = useRef(baris.length);

  // Bukan <form action>: React 19 mengosongkan isian setelah action, padahal isian harus tetap ada saat ada galat.
  function kirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => aksi(data));
  }

  const provinsi = [...new Set(lokasi.map((l) => l.admin1))];

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4">
      <label className="text-sm font-semibold">
        Nama
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" defaultValue={profil?.name ?? awal.name} className={KOLOM} />
      </label>
      <label className="text-sm font-semibold">
        Nomor telepon
        <input name="phone" type="tel" required autoComplete="tel" placeholder="08xxxxxxxxxx" defaultValue={profil?.phone ?? awal.phone} className={KOLOM} />
      </label>
      <label className="text-sm font-semibold">
        Kabupaten atau kota
        <select name="lokasi" required defaultValue={profil?.admin1 ? `${profil.admin1}|${profil.admin2}` : ""} className={KOLOM}>
          <option value="" disabled>Pilih</option>
          {provinsi.map((p) => (
            <optgroup key={p} label={p}>
              {lokasi.filter((l) => l.admin1 === p).map((l) => (
                <option key={l.admin2} value={`${p}|${l.admin2}`}>{l.admin2}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold">
        Desa
        <input name="village" required minLength={2} maxLength={80} defaultValue={profil?.village} className={KOLOM} />
      </label>
      <label className="text-sm font-semibold">
        Kode wilayah cuaca BMKG (opsional)
        <input name="adm4Code" placeholder="32.06.24.2002" pattern="\d{2}\.\d{2}\.\d{2}\.\d{4}" defaultValue={profil?.adm4Code} className={KOLOM} />
      </label>

      <fieldset className="flex flex-col gap-3 border-0 p-0">
        <legend className="mb-2 font-semibold">Hasil panen</legend>
        {baris.map(({ id, c }) => (
          <div key={id} className="flex flex-col gap-2 rounded-2xl border border-garis p-3">
            <label className="text-sm">
              Komoditas
              <select name="commodity" required defaultValue={c?.commodity ?? ""} className={KOLOM}>
                <option value="" disabled>Pilih</option>
                {komoditas.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
            <label className="text-sm">
              Perkiraan volume (kg, opsional)
              <input name="volume" type="number" min="0.1" step="any" defaultValue={c?.estVolumeKg} className={KOLOM} />
            </label>
            <label className="text-sm">
              Harga minimal (Rp per kg)
              <input name="min" type="number" required min="1" step="1" defaultValue={c?.minPriceIdr} className={KOLOM} />
            </label>
            {baris.length > 1 && (
              <button type="button" onClick={() => setBaris(baris.filter((b) => b.id !== id))} className="self-end text-sm underline">
                Hapus
              </button>
            )}
          </div>
        ))}
        {baris.length < 10 && (
          <button type="button" onClick={() => setBaris([...baris, { id: nomor.current++, c: undefined }])} className="rounded-full border border-garis py-2 text-sm">
            + Tambah komoditas
          </button>
        )}
      </fieldset>

      {!profil && (
        <label className="flex items-start gap-2 text-sm">
          <input name="consent" type="checkbox" required className="mt-1 size-4" />
          Saya setuju data ini disimpan dan dipakai untuk membantu penjualan panen saya.
        </label>
      )}

      {state.galat && (
        <ul role="alert" className="m-0 rounded-xl bg-rawit-muda px-6 py-3 text-sm">
          {state.galat.map((g) => <li key={g}>{g}</li>)}
        </ul>
      )}

      <button type="submit" disabled={menunggu} className="rounded-full bg-[#3F7F20] py-3 font-semibold text-white disabled:opacity-60">
        {menunggu ? "Menyimpan…" : "Simpan profil"}
      </button>
    </form>
  );
}
