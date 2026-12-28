import type { ThinkingLevel } from "@google/genai";
import { geminiModel } from "../agent/gemini";
import { systemPrompt } from "../agent/prompt";
import { farmerFromRequest } from "../lib/auth";
import { createApi } from "./handlers";

// Rakitan API tunggal untuk route Next.js (T-017) dan server lokal `npm run api`.
// Model dibuat per permintaan supaya tanggal di instruksi sistem selalu hari ini.
// Juga dipakai halaman Penawaran untuk melanjutkan run setelah keputusan petani.
export function modelAgen() {
  const apiKey = process.env.GEMINI_API_KEY;
  const primary = process.env.GEMINI_MODEL;
  if (!apiKey || !primary)
    throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
  const fallback = process.env.GEMINI_FALLBACK_MODEL;
  return () =>
    geminiModel({
      apiKey,
      models: fallback ? [primary, fallback] : [primary],
      system: systemPrompt(),
      thinking: process.env.GEMINI_THINKING as ThinkingLevel | undefined,
    });
}

function buildApi() {
  return createApi({
    dailyRunLimit: Number(process.env.DAILY_RUN_LIMIT) || undefined,
    farmer: farmerFromRequest,
    model: () => modelAgen()(),
  });
}

let api: ReturnType<typeof buildApi> | undefined;
export const getApi = () => (api ??= buildApi());

// Cookie sesi dikirim otomatis oleh browser, jadi permintaan POST dari situs lain harus ditolak (CSRF).
// Browser selalu menyertakan Origin pada POST lintas situs; klien non-browser (curl dengan Bearer) tidak punya cookie yang bisa dibajak.
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

// Jembatan tipis untuk route handler: cek asal untuk metode yang mengubah data, dan galat konfigurasi tidak membocorkan detail.
export async function route(
  req: Request,
  jalankan: (api: ReturnType<typeof getApi>) => Promise<Response>,
) {
  if (req.method !== "GET" && !sameOrigin(req))
    return Response.json({ error: "Asal permintaan tidak diizinkan" }, { status: 403 });
  let a: ReturnType<typeof getApi>;
  try {
    a = getApi();
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Server belum dikonfigurasi" }, { status: 500 });
  }
  return jalankan(a);
}
