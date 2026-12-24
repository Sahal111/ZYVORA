"use client";

import { useActionState, useState } from "react";
import { daftar, masuk, type MasukState } from "./actions";

const PIL =
  "relative flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 transition-colors focus-within:border-white focus-within:bg-white/15";
const KOLOM =
  "w-full border-0 bg-transparent py-3 text-sm text-white outline-none placeholder:text-white/80 autofill:[-webkit-text-fill-color:#fff] autofill:[transition:background-color_9999s]";

export function FormMasuk({ baru }: { baru: boolean }) {
  const [state, aksi, menunggu] = useActionState<MasukState, FormData>(
    baru ? daftar : masuk,
    {},
  );
  const [lihat, setLihat] = useState(false);
  return (
    <form action={aksi} className="flex flex-col gap-3">
      <label className={PIL}>
        <span className="sr-only">Email</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M20 21a8 8 0 0 0-16 0M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0" />
        </svg>
        <input
          name="surel"
          type="email"
          autoComplete="email"
          required
          placeholder="Email"
          className={KOLOM}
        />
      </label>

      <div className={PIL}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <input
          name="sandi"
          type={lihat ? "text" : "password"}
          aria-label="Kata sandi"
          autoComplete={baru ? "new-password" : "current-password"}
          minLength={baru ? 8 : undefined}
          required
          placeholder="Kata sandi"
          className={KOLOM}
        />
        <button
          type="button"
          onClick={() => setLihat(!lihat)}
          aria-label={lihat ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          className="rounded-full p-1 text-white/85 hover:text-white"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0" />
            {lihat && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-between px-1 text-xs">
        <label
          className="inline-flex items-center gap-2"
          title="Belum tersedia"
        >
          <input type="checkbox" disabled className="size-4" />
          Ingat saya
        </label>
        <span title="Belum tersedia">Lupa kata sandi?</span>
      </div>

      {state.info && (
        <p role="status" className="m-0 rounded-xl border border-white/30 bg-[#2E4A36]/80 px-3 py-2 text-center text-xs">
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
        {menunggu ? "Memeriksa…" : baru ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
