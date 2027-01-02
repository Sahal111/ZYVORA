"use client";

import { useActionState } from "react";
import { BannerNotif } from "@/components/Notifikasi";
import { lupa, type MasukState } from "./actions";
import { KOLOM, PIL } from "./FormMasuk";

export function FormLupa() {
  const [state, aksi, menunggu] = useActionState<MasukState, FormData>(
    lupa,
    {},
  );
  const tahapKode = Boolean(state.surel);
  return (
    <form action={aksi} className="flex flex-col gap-3">
      <label className={PIL}>
        <span className="sr-only">Email</span>
        <input
          name="surel"
          type="email"
          autoComplete="email"
          required
          readOnly={tahapKode}
          defaultValue={state.surel}
          placeholder="Email"
          className={KOLOM}
        />
      </label>
      {tahapKode && (
        <>
          <label className={PIL}>
            <span className="sr-only">Kode dari surel</span>
            <input
              name="kode"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              placeholder="Kode dari surel"
              className={KOLOM}
            />
          </label>
          <label className={PIL}>
            <span className="sr-only">Kata sandi baru</span>
            <input
              name="sandi"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              placeholder="Kata sandi baru"
              className={KOLOM}
            />
          </label>
        </>
      )}
      {state.info && (
        <BannerNotif varian="sukses" gelap ringkas role="status">
          {state.info}
        </BannerNotif>
      )}
      {state.galat && (
        <BannerNotif varian="galat" gelap ringkas>
          {state.galat}
        </BannerNotif>
      )}
      <button
        type="submit"
        disabled={menunggu}
        className="mt-1 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#161917] hover:bg-[#F6F8F5] disabled:opacity-60"
      >
        {menunggu
          ? "Memproses…"
          : tahapKode
            ? "Simpan sandi baru"
            : "Kirim kode"}
      </button>
    </form>
  );
}
