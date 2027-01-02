"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  SESSION_COOKIE,
  REFRESH_COOKIE,
  UMUR_REFRESH,
  opsiCookie,
  signIn,
  signUp,
  emailTerkonfirmasi,
  gantiSandi,
  kirimKodeReset,
  cabutSesi,
} from "@/lib/auth";
import { APP_URL, klienGoogleCookie } from "./google";

export type MasukState = {
  tunggu?: string; // id akun yang menunggu konfirmasi email
  galat?: string;
  info?: string;
  surel?: string;
  nama?: string;
};

const Surel = z.string().trim().toLowerCase().pipe(z.email());
const Form = z.object({ surel: Surel, sandi: z.string().min(1) });

export async function masuk(
  _: MasukState,
  data: FormData,
): Promise<MasukState> {
  const f = Form.safeParse({
    surel: data.get("surel"),
    sandi: data.get("sandi"),
  });
  if (!f.success)
    return {
      galat: "Isi email yang sah dan kata sandi.",
      surel: String(data.get("surel") ?? ""),
    };

  const sesi = await signIn(f.data.surel, f.data.sandi);
  // Pesan sama untuk surel salah dan sandi salah, supaya tidak membocorkan akun mana yang ada.
  if (sesi === "belum_konfirmasi")
    return {
      galat: "Surel belum dikonfirmasi. Klik tautan di surel Anda.",
      surel: f.data.surel,
    };
  if (!sesi)
    return { galat: "Email atau kata sandi salah.", surel: f.data.surel };
  await simpanSesi(sesi);
  redirect("/dasbor");
}

async function simpanSesi(sesi: {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, sesi.accessToken, opsiCookie(sesi.expiresIn));
  jar.set(REFRESH_COOKIE, sesi.refreshToken, opsiCookie(UMUR_REFRESH));
}

export async function daftar(
  _: MasukState,
  data: FormData,
): Promise<MasukState> {
  const teks = (k: string) => String(data.get(k) ?? "");
  const nama = teks("nama").trim();
  const isian = { nama, surel: teks("surel") };
  const sandi = teks("sandi");
  const surel = Surel.safeParse(isian.surel);
  const galat =
    nama.length < 2 || nama.length > 80
      ? "Isi nama lengkap (2–80 karakter)."
      : !surel.success
        ? "Isi email yang sah."
        : sandi.length < 8
          ? "Kata sandi minimal 8 karakter."
          : sandi !== teks("konfirmasi")
            ? "Konfirmasi kata sandi tidak cocok."
            : "";
  if (galat || !surel.success) return { ...isian, galat };

  const meta = { full_name: nama };
  const hasil = await signUp(
    surel.data,
    sandi,
    meta,
    `${APP_URL}/masuk?terkonfirmasi=1`,
  );
  if (!hasil.ok)
    return {
      ...isian,
      galat: hasil.weak
        ? "Kata sandi terlalu lemah."
        : "Pendaftaran gagal. Coba lagi nanti.",
    };
  if (!hasil.accessToken)
    return {
      tunggu: hasil.userId,
      info: `Tautan konfirmasi telah dikirim ke ${surel.data}. Buka email tersebut untuk mengaktifkan akun Anda.`,
    };
  await simpanSesi({ ...hasil, accessToken: hasil.accessToken });
  redirect("/dasbor");
}


export async function cekKonfirmasi(userId: string) {
  return z.uuid().safeParse(userId).success && emailTerkonfirmasi(userId);
}

export async function keluar() {
  const jar = await cookies();
  await cabutSesi(
    jar.get(SESSION_COOKIE)?.value,
    jar.get(REFRESH_COOKIE)?.value,
  );
  jar.delete(SESSION_COOKIE);
  jar.delete(REFRESH_COOKIE);
  redirect("/masuk");
}

export async function lupa(_: MasukState, data: FormData): Promise<MasukState> {
  const surel = z.email().safeParse(data.get("surel"));
  if (!surel.success) return { galat: "Isi surel yang sah." };
  // Langkah 1: belum ada kolom kode, jadi kirim kode.
  if (!data.has("kode")) {
    await kirimKodeReset(surel.data);
    return {
      surel: surel.data,
      info: "Jika surel terdaftar, kode sudah dikirim. Cek juga folder spam.",
    };
  }
  const f = z
    .object({
      kode: z
        .string()
        .trim()
        .regex(/^\d{6,10}$/),
      sandi: z.string().min(8),
    })
    .safeParse({ kode: data.get("kode"), sandi: data.get("sandi") });
  if (!f.success)
    return {
      surel: surel.data,
      galat: "Isi kode angka dari surel dan sandi minimal 8 karakter.",
    };
  const hasil = await gantiSandi(surel.data, f.data.kode, f.data.sandi);
  if (hasil === "kode_salah")
    return { surel: surel.data, galat: "Kode salah atau kedaluwarsa." };
  if (hasil === "sandi_ditolak")
    return {
      galat:
        "Sandi ditolak (terlalu lemah atau sama dengan yang lama). Minta kode baru.",
    };
  redirect("/masuk?diubah=1");
}

export async function masukGoogle() {
  const { data, error } = await (
    await klienGoogleCookie()
  ).auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${APP_URL}/masuk/google`,
      skipBrowserRedirect: true,
    },
  });
  redirect(error || !data.url ? "/masuk?gagal=1" : data.url);
}
