"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { daftar, masuk, verifikasi, type MasukState } from "./actions";

export const PIL =
  "relative flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 transition-colors focus-within:border-white focus-within:bg-white/15";
export const KOLOM =
  "w-full border-0 bg-transparent py-3 text-sm text-white outline-none placeholder:text-white/80 autofill:[-webkit-text-fill-color:#fff] autofill:[transition:background-color_9999s]";

const ORANG = "M20 21a8 8 0 0 0-16 0M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0";
const SUREL = "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 7l-9 5.7a2 2 0 0 1-2 0L2 7";
const GEMBOK = "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4";
const MATA = "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0";

function Ikon({ d }: { d: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="shrink-0">
      <path d={d} />
    </svg>
  );
}

function KolomSandi({
  name,
  label,
  autoComplete,
  minLength,
}: {
  name: string;
  label: string;
  autoComplete: string;
  minLength?: number;
}) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className={PIL}>
      <Ikon d={GEMBOK} />
      <input
        name={name}
        type={lihat ? "text" : "password"}
        aria-label={label}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        placeholder={label}
        className={KOLOM}
      />
      <button
        type="button"
        onClick={() => setLihat(!lihat)}
        aria-label={`${lihat ? "Sembunyikan" : "Tampilkan"} ${label.toLowerCase()}`}
        className="rounded-full p-1 text-white/85 hover:text-white"
      >
        <Ikon d={lihat ? `${MATA}M3 3l18 18` : MATA} />
      </button>
    </div>
  );
}

export function FormMasuk({ baru }: { baru: boolean }) {
  const [state, aksi, menunggu] = useActionState<MasukState, FormData>(
    baru ? daftar : masuk,
    {},
  );
  const [cek, aksiCek, mengecek] = useActionState<MasukState, FormData>(verifikasi, {});
  if (state.otp)
    return (
      <form action={aksiCek} className="flex flex-col gap-3">
        <p role="status" className="m-0 text-center text-xs">Kode OTP dikirim lewat SMS ke {state.otp}.</p>
        <input type="hidden" name="telepon" value={state.otp} />
        <label className={PIL}>
          <span className="sr-only">Kode OTP</span>
          <Ikon d={GEMBOK} />
          <input name="kode" inputMode="numeric" autoComplete="one-time-code" required placeholder="Kode OTP" className={KOLOM} />
        </label>
        <KolomSandi name="sandi" label="Ulangi kata sandi" autoComplete="new-password" minLength={8} />
        {cek.galat && (
          <p role="alert" className="m-0 rounded-xl border border-white/30 bg-[#C62828]/70 px-3 py-2 text-center text-xs">{cek.galat}</p>
        )}
        <button type="submit" disabled={mengecek} className="mt-1 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#1E2422] hover:bg-[#F4F6F5] disabled:opacity-60">
          {mengecek ? "Memeriksa…" : "Verifikasi"}
        </button>
      </form>
    );
  return (
    <form action={aksi} className="flex flex-col gap-3">
      {baru && (
        <label className={PIL}>
          <span className="sr-only">Nama lengkap</span>
          <Ikon d={ORANG} />
          <input
            name="nama"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            defaultValue={state.nama}
            placeholder="Nama lengkap"
            className={KOLOM}
          />
        </label>
      )}

      <label className={PIL}>
        <span className="sr-only">Email atau nomor HP</span>
        <Ikon d={baru ? SUREL : ORANG} />
        <input
          name="surel"
          type="text"
          autoComplete="username"
          required
          defaultValue={state.surel}
          placeholder="Email atau nomor HP"
          className={KOLOM}
        />
      </label>

      <KolomSandi
        name="sandi"
        label="Kata sandi"
        autoComplete={baru ? "new-password" : "current-password"}
        minLength={baru ? 8 : undefined}
      />
      {baru && (
        <>
          <KolomSandi name="konfirmasi" label="Konfirmasi kata sandi" autoComplete="new-password" />
          <label className="flex items-center gap-2 px-1 text-xs">
            <input
              name="setuju"
              type="checkbox"
              required
              defaultChecked={state.setuju}
              className="size-4 accent-[#2E4A36]"
            />
            Saya menyetujui Ketentuan &amp; Privasi
          </label>
        </>
      )}

      {!baru && (
        <Link
          href="/masuk?lupa=1"
          className="self-end px-1 text-xs underline-offset-2 hover:underline"
        >
          Lupa kata sandi?
        </Link>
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
        {menunggu ? "Memeriksa…" : baru ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
