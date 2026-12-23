"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { SESSION_COOKIE, farmerFromToken, signIn } from "@/lib/auth";

export type MasukState = { galat?: string };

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
  if (!(await farmerFromToken(sesi.accessToken)))
    return {
      galat: "Akun ini belum ditautkan ke petani. Hubungi pengelola demo.",
    };

  (await cookies()).set(SESSION_COOKIE, sesi.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sesi.expiresIn,
  });
  redirect("/dasbor");
}

export async function keluar() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/masuk");
}
