import { createClient } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

// Sesi T-032 (DEC-030): login lewat Supabase Auth, token akses disimpan di cookie httpOnly, dan SETIAP permintaan
// memverifikasi token itu ke Supabase lalu mencari petani lewat farmers.user_id. Identitas petani tidak pernah datang dari body atau model (DEC-023).
// shortcut: tanpa penyegaran token; sesi berakhir saat token akses kedaluwarsa (bawaan Supabase 1 jam) dan petani masuk lagi. Upgrade ke @supabase/ssr bila perlu sesi panjang.
export const SESSION_COOKIE = "zy_session";

export type AuthFarmer = { id: string; name: string; userId: string; admin2: string };

export async function signIn(email: string, password: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key)
    throw new Error("SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di .env");
  const { data, error } = await createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth.signInWithPassword({ email, password });
    if (error?.code === "email_not_confirmed")
      return "belum_konfirmasi" as const;
  if (error || !data.session) return null; // pesan Supabase tidak diteruskan: tidak membedakan surel salah dan sandi salah
  return {
    accessToken: data.session.access_token,
    expiresIn: data.session.expires_in,
  };
}

// Pendaftaran akun. Dengan verifikasi email aktif di Supabase, akun baru belum punya sesi sampai tautan di surel diklik.
// Pesan galat Supabase tidak diteruskan apa adanya; kegagalan umum (sandi lemah, surel sudah ada) diberi pesan yang aman.
export async function signUp(email: string, password: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key)
    throw new Error("SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di .env");
  const { data, error } = await createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth.signUp({ email, password });
  if (error) return { ok: false as const, weak: /password/i.test(error.message) };
  // Surel yang sudah terdaftar tidak membocorkan keberadaan akun: hasilnya sama dengan pendaftaran baru.
  return { ok: true as const, accessToken: data.session?.access_token ?? null, expiresIn: data.session?.expires_in ?? 0 };
}

// Akun yang sah walau belum punya profil petani (dipakai halaman profil). null = token tidak sah.
export async function userFromToken(token: string | undefined | null) {
  if (!token) return null;
  const { data, error } = await getSupabase().auth.getUser(token);
  return error || !data.user ? null : { userId: data.user.id, email: data.user.email ?? "" };
}

// null = token tidak sah, kedaluwarsa, atau akun belum tertaut ke petani.
export async function farmerFromToken(
  token: string | undefined | null,
): Promise<AuthFarmer | null> {
  if (!token) return null;
  const db = getSupabase();
  const { data: u, error } = await db.auth.getUser(token);
  if (error || !u.user) return null;
  const { data: f, error: e2 } = await db
    .from("farmers")
    .select("id,name,admin2")
    .eq("user_id", u.user.id)
    .maybeSingle();
  if (e2) throw new Error(e2.message);
  return f ? { id: f.id, name: f.name, admin2: f.admin2, userId: u.user.id } : null;
}

export function tokenFromCookieHeader(header: string | null) {
  for (const part of (header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === SESSION_COOKIE)
      return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

// Untuk route handler: cookie dari browser, atau header Authorization: Bearer (alat uji seperti curl).
export function farmerFromRequest(req: Request) {
  const bearer = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  return farmerFromToken(
    bearer ?? tokenFromCookieHeader(req.headers.get("cookie")),
  );
}

const klienAnon = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

// Galat sengaja tidak diteruskan: jawaban harus sama untuk surel terdaftar maupun tidak.
export async function kirimKodeReset(email: string) {
  const { error } = await klienAnon().auth.resetPasswordForEmail(email);
  if (error) console.error("reset:", error.code);
}

export async function gantiSandi(email: string, kode: string, sandi: string) {
  const { auth } = klienAnon();
  const { error } = await auth.verifyOtp({
    email,
    token: kode,
    type: "recovery",
  });
  if (error) return "kode_salah" as const;
  if ((await auth.updateUser({ password: sandi })).error)
    return "sandi_ditolak" as const;
  await auth.signOut(); // cabut semua sesi (refresh token) akun ini
  return "ok" as const;
}

type Simpanan = {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
};

// Alur PKCE: kunci sementara disimpan di cookie antara tombol Google dan alamat balik.
export const klienGoogle = (storage: Simpanan) =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    auth: {
      flowType: "pkce",
      storageKey: "zy",
      storage,
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
