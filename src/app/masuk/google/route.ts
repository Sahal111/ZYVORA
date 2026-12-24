import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, farmerFromToken } from "@/lib/auth";
import { klienGoogleCookie } from "../google";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (!code) redirect("/masuk?gagal=1");
  const { data, error } = await (
    await klienGoogleCookie()
  ).auth.exchangeCodeForSession(code);
  if (error || !data.session) redirect("/masuk?gagal=1");
  const { access_token, expires_in } = data.session;
  (await cookies()).set(SESSION_COOKIE, access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: expires_in,
  });
  redirect((await farmerFromToken(access_token)) ? "/dasbor" : "/profil");
}
