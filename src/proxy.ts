import { NextResponse, type NextRequest } from "next/server";
import { REFRESH_COOKIE, SESSION_COOKIE, UMUR_REFRESH, opsiCookie, segarkanSesi } from "./lib/auth";

export async function proxy(req: NextRequest) {
  const penyegar = req.cookies.get(REFRESH_COOKIE)?.value;
  if (req.cookies.has(SESSION_COOKIE) || !penyegar) return NextResponse.next();
  const sesi = await segarkanSesi(penyegar);
  if (!sesi) return NextResponse.next();
  // Ditulis ke permintaan juga, supaya halaman yang sedang dibuka langsung melihat sesi baru.
  req.cookies.set(SESSION_COOKIE, sesi.accessToken);
  const res = NextResponse.next({ request: { headers: req.headers } });
  res.cookies.set(SESSION_COOKIE, sesi.accessToken, opsiCookie(sesi.expiresIn));
  res.cookies.set(REFRESH_COOKIE, sesi.refreshToken, opsiCookie(UMUR_REFRESH));
  return res;
}

export const config = { matcher: ["/dasbor/:path*", "/profil/:path*", "/api/:path*"] };
