"use client";

import { useActionState } from "react";
import { masuk, type MasukState } from "./actions";

const KOLOM =
  "mt-2 block min-h-12 w-full rounded-xl border-2 border-garis bg-kertas px-4 text-base outline-none transition-colors focus:border-daun";

export function FormMasuk() {
  const [state, aksi, menunggu] = useActionState<MasukState, FormData>(
    masuk,
    {},
  );
  return (
    <form action={aksi} className="mt-9">
      <label className="block text-sm font-semibold" htmlFor="surel">
        Surel
        <input
          id="surel"
          name="surel"
          type="email"
          autoComplete="email"
          required
          className={KOLOM}
        />
      </label>
      <label className="mt-5 block text-sm font-semibold" htmlFor="sandi">
        Kata sandi
        <input
          id="sandi"
          name="sandi"
          type="password"
          autoComplete="current-password"
          required
          className={KOLOM}
        />
      </label>
      {state.galat && (
        <p
          role="alert"
          className="mb-0 mt-5 rounded-xl bg-rawit-muda px-4 py-3 text-sm font-medium"
        >
          {state.galat}
        </p>
      )}
      <button
        type="submit"
        disabled={menunggu}
        className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-cabai px-6 text-base font-semibold text-white transition-colors hover:bg-cabai-tua disabled:opacity-60"
      >
        {menunggu ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
