import { cookies } from "next/headers";
import { klienGoogle } from "@/lib/auth";

export const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

export async function klienGoogleCookie() {
  const jar = await cookies();
  return klienGoogle({
    getItem: (k) => jar.get(k)?.value ?? null,
    // Hanya kunci PKCE yang disimpan; sesi lengkap tidak ditaruh di cookie.
    setItem: (k, v) => {
      if (k.endsWith("code-verifier"))
        jar.set(k, v, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 600,
        });
    },
    removeItem: (k) => {
      if (k.endsWith("code-verifier")) jar.delete(k);
    },
  });
}
