"use client";

import { useActionState } from "react";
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
        <p
          role="status"
          className="m-0 rounded-xl border border-white/30 bg-[#2E4A36]/80 px-3 py-2 text-center text-xs"
        >
          {state.info}
        </p>
      )}
      {state.galat && (
        <p
          role="alert"
          className="m-0 rounded-xl border border-white/30 bg-[#C62828]/70 px-3 py-2 text-center text-xs"
        >
          {state.galat}
        </p>
      )}
      <button
        type="submit"
        disabled={menunggu}
        className="mt-1 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#1E2422] hover:bg-[#F4F6F5] disabled:opacity-60"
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
