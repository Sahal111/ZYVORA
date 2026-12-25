import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getSupabase } from "./supabase";

const Prospek = z.object({
  name: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(60),
  location: z.string().trim().min(1).max(120),
  commodity: z.string().trim().min(1).max(80),
  volume_kg: z.coerce.number().positive().nullable().catch(null),
  source: z.string().trim().min(1).max(80),
});

export async function daftarProspek(farmerId: string | number) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select("id,name,type,location,commodity,volume_kg,source")
    .eq("farmer_id", farmerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function tambahProspek(farmerId: string | number, raw: unknown) {
  const p = Prospek.safeParse(raw);
  if (!p.success) return { ok: false as const, galat: "Isian belum lengkap." };
  const { error } = await getSupabase()
    .from("buyer_prospects")
    .upsert({ ...p.data, farmer_id: farmerId }, { onConflict: "farmer_id,name,location", ignoreDuplicates: true });
  return error ? { ok: false as const, galat: error.message } : { ok: true as const };
}

// Cari calon pembeli lewat Google Search bawaan Gemini. Hasil selalu "perlu ditinjau": model bisa salah.
export async function cariProspek(farmerId: string | number, wilayah: string, komoditas: string) {
  const { GEMINI_API_KEY: apiKey, GEMINI_MODEL: model } = process.env;
  if (!apiKey || !model) return { ok: false as const, galat: "GEMINI_API_KEY / GEMINI_MODEL belum diisi." };
  try {
    const res = await new GoogleGenAI({ apiKey }).models.generateContent({
      model,
      contents:
        `Cari di internet maksimal 5 usaha nyata di atau dekat ${wilayah}, Indonesia, yang mungkin membeli ${komoditas} ` +
        `dalam jumlah besar (pasar induk, grosir, distributor, katering, restoran). Jangan mengarang. ` +
        `Jangan sertakan nomor telepon atau data pribadi. Jawab HANYA array JSON: [{"name":"","type":"","location":""}].`,
      config: { tools: [{ googleSearch: {} }] },
    });
    if (!res.candidates?.[0]?.groundingMetadata?.groundingChunks?.length)
      return { ok: false as const, galat: "Tidak ada sumber internet yang ditemukan." };
    const hasil: unknown = JSON.parse(res.text?.match(/\[[\s\S]*\]/)?.[0] ?? "[]");
    let n = 0;
    for (const x of Array.isArray(hasil) ? hasil.slice(0, 5) : []) {
      const r = await tambahProspek(farmerId, { ...x, commodity: komoditas, volume_kg: null, source: "Temuan Internet (AI)" });
      if (r.ok) n++;
    }
    return n ? { ok: true as const } : { ok: false as const, galat: "Tidak ada calon pembeli yang bisa dibaca." };
  } catch (e) {
    console.error("cari prospek:", e);
    return { ok: false as const, galat: "Pencarian gagal (cek kuota atau model Gemini)." };
  }
}
