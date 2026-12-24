"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  SESSION_COOKIE,
  farmerFromToken,
  signIn,
  signUp,
  gantiSandi,
  kirimKodeReset,
} from "@/lib/auth";
import { APP_URL, klienGoogleCookie } from "./google";

export type MasukState = { galat?: string; info?: string; surel?: string };

const Form = z.object({ surel: z.email(), sandi: z.string().min(1) });

export async function masuk(
  _: MasukState,
  data: FormData,
): Promise<MasukState> {
  const f = Form.safeParse({
    surel: data.get("surel"),
    sandi: data.get("sandi"),
  });
  if (!f.success) return { galat: "Isi surel yang sah dan kata sandi." };

  const sesi = await signIn(f.data.surel, f.data.sandi);
  // Pesan sama untuk surel salah dan sandi salah, supaya tidak membocorkan akun mana yang ada.
  if (sesi === "belum_konfirmasi")
    return {
      galat: "Surel belum dikonfirmasi. Klik tautan di surel Anda.",
      surel: f.data.surel,
    };
  if (!sesi)
    return { galat: "Surel atau kata sandi salah.", surel: f.data.surel };
  await simpanSesi(sesi.accessToken, sesi.expiresIn);
  // Akun tanpa profil petani diarahkan mengisi profil dulu.
  redirect((await farmerFromToken(sesi.accessToken)) ? "/dasbor" : "/profil");
}

async function simpanSesi(token: string, maxAge: number) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export async function daftar(
  _: MasukState,
  data: FormData,
): Promise<MasukState> {
  const f = Form.extend({ sandi: z.string().min(8) }).safeParse({
    surel: data.get("surel"),
    sandi: data.get("sandi"),
  });
  if (!f.success)
    return { galat: "Isi surel yang sah dan kata sandi minimal 8 karakter." };
  const hasil = await signUp(f.data.surel, f.data.sandi);
  if (!hasil.ok)
    return {
      galat: hasil.weak
        ? "Kata sandi terlalu lemah."
        : "Pendaftaran gagal. Coba lagi nanti.",
    };
  if (!hasil.accessToken)
    return {
      info: "Cek surel Anda dan klik tautan konfirmasi, lalu masuk. Jika sudah pernah mendaftar, langsung masuk saja.",
    };
  await simpanSesi(hasil.accessToken, hasil.expiresIn);
  redirect("/profil");
}

export async function keluar() {
  (await cookies()).delete(SESSION_COOKIE);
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