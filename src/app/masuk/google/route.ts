import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { REFRESH_COOKIE, SESSION_COOKIE, UMUR_REFRESH, opsiCookie } from "@/lib/auth";
import { klienGoogleCookie } from "../google";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (!code) redirect("/masuk?gagal=1");
  const { data, error } = await (
    await klienGoogleCookie()
  ).auth.exchangeCodeForSession(code);
  if (error || !data.session) redirect("/masuk?gagal=1");
  const { access_token, refresh_token, expires_in } = data.session;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, access_token, opsiCookie(expires_in));
  jar.set(REFRESH_COOKIE, refresh_token, opsiCookie(UMUR_REFRESH));
  redirect("/dasbor");
}
