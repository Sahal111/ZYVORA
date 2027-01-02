"use client";

import Link from "next/link";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { BannerNotif } from "@/components/Notifikasi";
import { daftar, masuk, cekKonfirmasi, type MasukState } from "./actions";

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
  // Disimpan di memori tab saja, karena React mengosongkan form setelah dikirim.
  const isian = useRef<FormData | null>(null);

    const [masukOtomatis, setMasukOtomatis] = useState(false);

    // Cek status tiap 3 detik (maks. 5 menit), lalu masuk sekali saja.
    useEffect(() => {
      const id = state.tunggu;
      if (!id) return;
      let sisa = 100;
      let berhenti = false;
      let t: ReturnType<typeof setTimeout>;
      const cek = async () => {
        const ok = await cekKonfirmasi(id).catch(() => false);
        if (berhenti) return;
        if (ok) {
          setMasukOtomatis(true);
          startTransition(async () => {
            await masuk({}, isian.current!);
          });
        } else if (--sisa > 0) t = setTimeout(cek, 3000);
      };
      t = setTimeout(cek, 3000);
      return () => {
        berhenti = true;
        clearTimeout(t);
      };
    }, [state]);

  return (
    <form
      action={(data) => {
        isian.current = data;
        aksi(data);
      }}
      className="flex flex-col gap-3"
    >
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
        <span className="sr-only">Email</span>
        <Ikon d={baru ? SUREL : ORANG} />
        <input
          name="surel"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.surel}
          placeholder="Email"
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
        <KolomSandi
          name="konfirmasi"
          label="Konfirmasi kata sandi"
          autoComplete="new-password"
        />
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
        <BannerNotif varian="sukses" gelap ringkas role="status">
          {masukOtomatis
            ? "Email terkonfirmasi. Mengalihkan ke dasbor…"
            : state.info}
          {state.tunggu && !masukOtomatis && (
            <span className="mt-2 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
              Menunggu konfirmasi…
            </span>
          )}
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
        {menunggu ? "Memeriksa…" : baru ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
