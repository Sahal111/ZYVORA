"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { SESSION_COOKIE, farmerFromToken, signIn, signUp } from "@/lib/auth";

export type MasukState = { galat?: string; info?: string };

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
  if (!sesi) return { galat: "Surel atau kata sandi salah." };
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
