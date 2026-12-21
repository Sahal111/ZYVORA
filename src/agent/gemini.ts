import {
  ApiError,
  GoogleGenAI,
  type Content,
  type ThinkingLevel,
} from "@google/genai";
import { geminiDeclarations } from "./registry";
import type { Model } from "./runner";

// Galat sementara: kuota, kelebihan beban, atau waktu habis. Galat lain (400, 401, ...) berarti kode atau kunci salah.
const TRANSIENT_STATUS = [408, 429, 500, 502, 503, 504, 529];
const isTransient = (e: unknown) =>
  (e instanceof ApiError && TRANSIENT_STATUS.includes(e.status)) ||
  (e instanceof Error &&
    (e.name === "AbortError" || e.name === "TimeoutError"));

// Coba model utama, lalu model cadangan hanya untuk galat sementara. Retry per model dikerjakan SDK.
export async function withFallback<T>(
  models: string[],
  call: (model: string) => Promise<T>,
): Promise<T> {
  let last: unknown;
  for (const [i, m] of models.entries()) {
    try {
      return await call(m);
    } catch (e) {
      if (!isTransient(e)) throw e;
      last = e;
      if (i < models.length - 1)
        console.warn(`Model ${m} gagal sementara, beralih ke ${models[i + 1]}`);
    }
  }
  throw last;
}

export function geminiModel(o: {
  apiKey: string;
  models: string[];
  system: string;
  thinking?: ThinkingLevel;
}): Model {
  const ai = new GoogleGenAI({
    apiKey: o.apiKey,
    httpOptions: {
      timeout: 30000,
      retryOptions: { attempts: 3, initialDelay: 1, maxDelay: 8 },
    },
  });
  const config = {
    systemInstruction: o.system,
    tools: [{ functionDeclarations: geminiDeclarations() }],
    ...(o.thinking && { thinkingConfig: { thinkingLevel: o.thinking } }),
  };
  return async (history: Content[]) => {
    const res = await withFallback(o.models, (model) =>
      ai.models.generateContent({ model, contents: history, config }),
    );
    // Content dikembalikan apa adanya; bisa memuat thought signature yang harus ikut dikirim balik.
    const content = res.candidates?.[0]?.content;
    if (!content) throw new Error("Respons model tidak memuat content");
    return content;
  };
}
