import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Koneksi ke Supabase kadang diputus (ECONNRESET). Hanya request baca yang diulang: mengulang tulis bisa menggandakan data.
export const fetchUlangBaca: typeof fetch = (input, init) =>
  fetch(input, init).catch((e) => {
    if ((init?.method ?? "GET") !== "GET" || init?.signal?.aborted) throw e;
    return fetch(input, init);
  });

// Klien SERVER saja (memakai Secret key). Jangan impor file ini dari kode browser.
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi di .env");
  }
  client = createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: fetchUlangBaca },
  });
  return client;
}

// Hanya untuk uji: ganti klien dengan tiruan.
export function setSupabaseForTests(fake: SupabaseClient | null) {
  client = fake;
}
