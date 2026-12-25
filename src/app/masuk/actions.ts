"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  SESSION_COOKIE,
  signIn,
  signUp,
  signUpHp,
  verifikasiHp,
  gantiSandi,
  kirimKodeReset,
} from "@/lib/auth";
import { bacaIdentitas } from "@/lib/identitas";
import { APP_URL, klienGoogleCookie } from "./google";

export type MasukState = {
  galat?: string;
  info?: string;
  surel?: string;
  nama?: string;
  setuju?: boolean;
  otp?: string; // nomor yang menunggu kode OTP
};

const Form = z.object({ surel: z.string().min(1), sandi: z.string().min(1) });

export async function masuk(
  _: MasukState,
  data: FormData,
): Promise<MasukState> {
  const f = Form.safeParse({
    surel: data.get("surel"),
    sandi: data.get("sandi"),
  });
  const id = f.success ? bacaIdentitas(f.data.surel) : null;
  if (!f.success || !id)
    return {
      galat:
        "Email belum dikonfirmasi. Buka email Anda dan klik tautan konfirmasi (cek juga folder spam).",
      surel: String(data.get("surel") ?? ""),
    };

  // Akun HP lama (sebelum OTP) masih memakai surel internal.
  const sesi = (id.hp && (await signIn(id.telepon, f.data.sandi))) || (await signIn(id.surel, f.data.sandi));
  // Pesan sama untuk surel salah dan sandi salah, supaya tidak membocorkan akun mana yang ada.
  if (sesi === "belum_konfirmasi")
    return {
      galat: "Surel belum dikonfirmasi. Klik tautan di surel Anda.",
      surel: f.data.surel,
    };
  if (!sesi)
    return { galat: "Email/nomor HP atau kata sandi salah.", surel: f.data.surel };
  await simpanSesi(sesi.accessToken, sesi.expiresIn);
  redirect("/dasbor");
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
  const teks = (k: string) => String(data.get(k) ?? "");
  const nama = teks("nama").trim();
  const isian = { nama, surel: teks("surel"), setuju: data.get("setuju") === "on" };
  const sandi = teks("sandi");
  const id = bacaIdentitas(isian.surel);
  const galat =
    nama.length < 2 || nama.length > 80
      ? "Isi nama lengkap (2–80 karakter)."
      : !id
        ? "Isi email atau nomor HP yang sah."
        : sandi.length < 8
          ? "Kata sandi minimal 8 karakter."
          : sandi !== teks("konfirmasi")
            ? "Konfirmasi kata sandi tidak cocok."
            : !isian.setuju
              ? "Mohon setujui Ketentuan & Privasi terlebih dahulu."
              : "";
  if (galat || !id) return { ...isian, galat };

  const meta = { full_name: nama, terms_accepted_at: new Date().toISOString() };
  if (id.hp) {
    const h = await signUpHp(id.telepon, sandi, meta);
    if (h.ok) return { otp: id.telepon };
    return { ...isian, galat: h.weak ? "Kata sandi terlalu lemah." : "Pendaftaran gagal. Coba lagi nanti." };
  }
  const hasil = await signUp(id.surel, sandi, meta);
  if (!hasil.ok)
    return { ...isian, galat: hasil.weak ? "Kata sandi terlalu lemah." : "Pendaftaran gagal. Coba lagi nanti." };
  if (!hasil.accessToken)
    return {
      info: `Cek email ${id.surel}, lalu klik tautan konfirmasi sebelum masuk. Tidak ada? Lihat folder spam. Sudah pernah daftar? Langsung masuk saja.`,
    };
  await simpanSesi(hasil.accessToken, hasil.expiresIn);
  redirect("/dasbor");
}

export async function verifikasi(_: MasukState, data: FormData): Promise<MasukState> {
  const otp = String(data.get("telepon") ?? "");
  const f = z
    .object({ telepon: z.string().regex(/^628\d{8,12}$/), kode: z.string().trim().regex(/^\d{6,10}$/), sandi: z.string().min(8) })
    .safeParse(Object.fromEntries(data));
  if (!f.success) return { otp, galat: "Isi kode angka dari SMS dan sandi minimal 8 karakter." };
  const hasil = await verifikasiHp(f.data.telepon, f.data.kode, f.data.sandi);
  if (hasil === "kode_salah") return { otp, galat: "Kode salah atau kedaluwarsa. Daftar ulang untuk kode baru." };
  if (hasil === "sandi_ditolak") return { galat: "Sandi ditolak (terlalu lemah). Daftar ulang untuk kode baru." };
  await simpanSesi(hasil.accessToken, hasil.expiresIn);
  redirect("/dasbor");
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
