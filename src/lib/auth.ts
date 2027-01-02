import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

// Sesi T-032 (DEC-030): login lewat Supabase Auth, token akses disimpan di cookie httpOnly, dan SETIAP permintaan
// memverifikasi token itu ke Supabase lalu mencari petani lewat farmers.user_id. Identitas petani tidak pernah datang dari body atau model (DEC-023).
// Token akses berumur pendek; src/proxy.ts menukar token penyegar dengan yang baru saat cookie akses habis.
export const SESSION_COOKIE = "zy_session";
export const REFRESH_COOKIE = "zy_refresh";
export const opsiCookie = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});
export const UMUR_REFRESH = 60 * 60 * 24 * 30;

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
    refreshToken: data.session.refresh_token,
    expiresIn: data.session.expires_in,
  };
}

// Pendaftaran akun. Dengan verifikasi email aktif di Supabase, akun baru belum punya sesi sampai tautan di surel diklik.
// Pesan galat Supabase tidak diteruskan apa adanya; kegagalan umum (sandi lemah, surel sudah ada) diberi pesan yang aman.
export async function signUp(
  email: string,
  password: string,
  meta?: Record<string, string>,
  emailRedirectTo?: string,
) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key)
    throw new Error("SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di .env");
  const { data, error } = await createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).auth.signUp({ email, password, options: { data: meta, emailRedirectTo } });
  if (error)
    return { ok: false as const, weak: /password/i.test(error.message) };
  // Surel yang sudah terdaftar tidak membocorkan keberadaan akun: hasilnya sama dengan pendaftaran baru.
  return {
    ok: true as const,
    userId: data.user?.id ?? "",
    accessToken: data.session?.access_token ?? null,
    refreshToken: data.session?.refresh_token ?? "",
    expiresIn: data.session?.expires_in ?? 0,
  };
}

export async function emailTerkonfirmasi(userId: string) {
  const { data } = await getSupabase().auth.admin.getUserById(userId);
  return !!data.user?.email_confirmed_at;
}

// Provider email berarti akun punya sandi; akun Google saja tidak punya sandi lama untuk diverifikasi.
function punyaSandi(user: {
  identities?: { provider: string }[];
  app_metadata?: { providers?: string[]; provider?: string };
}) {
  return [
    ...(user.identities ?? []).map((i) => i.provider),
    ...(user.app_metadata?.providers ?? []),
    ...(user.app_metadata?.provider ? [user.app_metadata.provider] : []),
  ].some((p) => p === "email");
}

// Supabase tidak terjangkau bukan berarti token tidak sah: lempar galat, jangan anggap keluar.
function pastikanTerjangkau(error: { name: string; message: string } | null) {
  if (error?.name === "AuthRetryableFetchError") throw new Error(`Supabase tidak terjangkau: ${error.message}`);
}

// Akun yang sah walau belum punya profil petani (dipakai halaman profil). null = token tidak sah.
export async function userFromToken(token: string | undefined | null) {
  if (!token) return null;
  const { data, error } = await getSupabase().auth.getUser(token);
  pastikanTerjangkau(error);
  if (error || !data.user) return null;
  return {
    userId: data.user.id,
    email: data.user.email ?? "",
    name: String(data.user.user_metadata?.full_name ?? ""),
    hasPassword: punyaSandi(data.user),
  };
}

// null = token tidak sah, kedaluwarsa, atau akun belum tertaut ke petani.
export async function farmerFromToken(
  token: string | undefined | null,
): Promise<AuthFarmer | null> {
  if (!token) return null;
  const db = getSupabase();
  const { data: u, error } = await db.auth.getUser(token);
  pastikanTerjangkau(error);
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

export type HasilGantiSandi =
  | "ok"
  | "akun_google"
  | "sandi_lama_salah"
  | "sandi_ditolak"
  | "galat";

// Dipakai server action setelah sesi diverifikasi. Sandi lama dicek lewat signIn,
// lalu sandi baru diubah lewat Supabase Auth admin. Sesi sementara untuk pengecekan selalu dicabut.
export async function gantiSandiAkun(
  userId: string,
  lama: string,
  baru: string,
  klien?: SupabaseClient,
): Promise<HasilGantiSandi> {
  const db = getSupabase();
  const { data: got, error } = await db.auth.admin.getUserById(userId);
  if (error || !got.user) return "galat";
  const user = got.user;
  if (!punyaSandi(user)) return "akun_google";
  if (!user.email) return "galat";

  const auth = (klien ?? klienAnon()).auth;
  const { data: masuk, error: eMasuk } = await auth.signInWithPassword({
    email: user.email,
    password: lama,
  });
  if (eMasuk || !masuk.session) return "sandi_lama_salah";

  try {
    const { error: eUpdate } = await db.auth.admin.updateUserById(userId, {
      password: baru,
    });
    if (!eUpdate) return "ok";
    if (
      eUpdate.code === "same_password" ||
      eUpdate.code === "weak_password" ||
      /same password|weak password/i.test(eUpdate.message)
    )
      return "sandi_ditolak";
    return "galat";
  } finally {
    await auth.signOut({ scope: "local" }).catch(() => undefined);
  }
}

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

// null = token penyegar tidak sah atau sudah dicabut.
export async function segarkanSesi(refreshToken: string) {
  const { data, error } = await klienAnon().auth.refreshSession({ refresh_token: refreshToken });
  if (error || !data.session) return null;
  const { access_token, refresh_token, expires_in } = data.session;
  return { accessToken: access_token, refreshToken: refresh_token, expiresIn: expires_in };
}

// Cabut sesi ini di Supabase agar token penyegar ikut tidak berlaku. Kegagalan tidak menahan keluar.
export async function cabutSesi(
  token?: string,
  refresh?: string,
  segarkan = segarkanSesi,
) {
  if (!token && !refresh) return;
  try {
    const admin = getSupabase().auth.admin;
    if (token) {
      // ponytail: scope "local" hanya mencabut sesi perangkat ini; ganti ke "global" jika ingin keluar dari semua perangkat.
      const { error } = await admin.signOut(token, "local");
      if (!error || (error.status !== 401 && error.status !== 403)) return;
    }
    if (!refresh) return;
    const sesi = await segarkan(refresh);
    if (sesi) await admin.signOut(sesi.accessToken, "local");
  } catch (e) {
    console.error("signOut:", e instanceof Error ? e.name : "galat");
  }
}
