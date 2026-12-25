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
    .select("id,name,type,location,commodity,volume_kg,source,status,need_date,price_per_kg,offer_message,offer_sent_at,offer_status,phone,email")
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

const Status = z.enum(["perlu_ditinjau", "berminat", "tidak_berminat"]);

export async function ubahStatusProspek(farmerId: string | number, id: number, raw: string) {
  const status = Status.safeParse(raw);
  if (!status.success) return { ok: false as const };
  // Filter farmer_id wajib: server memakai service role, jadi RLS tidak melindungi.
  const { error } = await getSupabase().from("buyer_prospects").update({ status: status.data }).eq("id", id).eq("farmer_id", farmerId);
  return { ok: !error };
}

const Kebutuhan = z.object({
  volume_kg: z.coerce.number().positive(),
  need_date: z.iso.date().refine((t) => t >= new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })),
  price_per_kg: z.coerce.number().positive(),
});

// Hanya prospek yang sudah berminat (atau sudah aktif, untuk koreksi) yang boleh dikonfirmasi.
export async function konfirmasiKebutuhanProspek(farmerId: string | number, id: number, raw: unknown) {
  const k = Kebutuhan.safeParse(raw);
  if (!k.success) return { ok: false as const, galat: "Isian belum lengkap." };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    // Kebutuhan berubah: penawaran lama tidak berlaku lagi.
    .update({ ...k.data, status: "aktif", offer_message: null, offer_sent_at: null, offer_status: null })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .in("status", ["berminat", "aktif"])
    .select("id");
  return !error && data?.length ? { ok: true as const } : { ok: false as const, galat: "Gagal menyimpan." };
}

// Draf saja, tidak disimpan. Petani membaca dan mengubahnya sebelum menyetujui.
export async function drafPenawaranProspek(farmerId: string | number, id: number, petani: string) {
  const { data: p } = await getSupabase()
    .from("buyer_prospects")
    .select("name,commodity,volume_kg,need_date,price_per_kg")
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .eq("status", "aktif")
    .maybeSingle();
  if (!p) return { ok: false as const, galat: "Pembeli belum aktif." };
  const cadangan =
    `Halo ${p.name}, saya ${petani}. Saya menawarkan ${p.commodity} ${p.volume_kg} kg ` +
    `dengan harga Rp ${Number(p.price_per_kg).toLocaleString("id-ID")}/kg untuk kebutuhan tanggal ${new Date(p.need_date).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "UTC" })}. ` +
    `Apakah bisa kita lanjutkan?`;
  const { GEMINI_API_KEY: apiKey, GEMINI_MODEL: model } = process.env;
  if (!apiKey || !model) return { ok: true as const, draf: cadangan };
  try {
    const res = await new GoogleGenAI({ apiKey }).models.generateContent({
      model,
      contents:
        `Rapikan pesan penawaran berikut menjadi pesan WhatsApp yang sopan dan singkat dalam bahasa Indonesia. ` +
        `Jangan menambah fakta, janji, atau angka. Jawab hanya isi pesannya.\n\n${cadangan}`,
    });
    return { ok: true as const, draf: res.text?.trim() || cadangan };
  } catch (e) {
    console.error("draf penawaran:", e);
    return { ok: true as const, draf: cadangan };
  }
}

export async function kirimPenawaranProspek(farmerId: string | number, id: number, raw: string) {
  const pesan = z.string().trim().min(1).max(1000).safeParse(raw);
  if (!pesan.success) return { ok: false as const, galat: "Pesan kosong atau terlalu panjang." };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .update({ offer_message: pesan.data, offer_sent_at: new Date().toISOString(), offer_status: "terkirim" })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .eq("status", "aktif")
    .is("offer_sent_at", null)
    .select("id");
  return !error && data?.length ? { ok: true as const } : { ok: false as const, galat: "Gagal menyimpan." };
}

export async function simpanDrafProspek(farmerId: string | number, id: number, raw: string) {
  const pesan = z.string().trim().min(1).max(1000).safeParse(raw);
  if (!pesan.success) return { ok: false as const, galat: "Pesan kosong atau terlalu panjang." };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .update({ offer_message: pesan.data, offer_status: "persetujuan" })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .eq("status", "aktif")
    .is("offer_sent_at", null)
    .select("id");
  return !error && data?.length ? { ok: true as const } : { ok: false as const, galat: "Gagal menyimpan." };
}

// Tahap tujuan -> tahap asal yang sah. "terkirim" hanya lewat kirimPenawaranProspek.
const ASAL: Record<string, string[]> = {
  negosiasi: ["terkirim"],
  kesepakatan: ["terkirim", "negosiasi"],
  ditolak: ["persetujuan", "terkirim", "negosiasi"],
};

export async function ubahPenawaranProspek(farmerId: string | number, id: number, ke: string) {
  if (!Object.hasOwn(ASAL, ke)) return { ok: false as const };
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .update({ offer_status: ke })
    .eq("id", id)
    .eq("farmer_id", farmerId)
    .in("offer_status", ASAL[ke])
    .select("id");
  return { ok: !error && !!data?.length };
}

const Kontak = z.object({
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/),
  email: z.union([z.literal(""), z.email().max(120)]),
});

export async function simpanKontakProspek(farmerId: string | number, id: number, raw: unknown) {
  const k = Kontak.safeParse(raw);
  if (!k.success) return { ok: false as const, galat: "Nomor atau email tidak sah." };
  const { error } = await getSupabase()
    .from("buyer_prospects")
    .update({ phone: k.data.phone || null, email: k.data.email || null })
    .eq("id", id)
    .eq("farmer_id", farmerId);
  return error ? { ok: false as const, galat: "Gagal menyimpan." } : { ok: true as const };
}

// Cari calon pembeli di Google Maps lewat Apify. Hasil selalu "perlu ditinjau": belum tentu membeli dalam jumlah besar.
export async function cariProspek(farmerId: string | number, wilayah: string, komoditas: string) {
  const token = process.env.APIFY_TOKEN;
  if (!token) return { ok: false as const, galat: "APIFY_TOKEN belum diisi." };
  try {
    const res = await fetch("https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      // maxCrawledPlacesPerSearch membatasi biaya: Apify menagih per tempat.
      body: JSON.stringify({
        searchStringsArray: [`grosir ${komoditas}`],
        locationQuery: `${wilayah}, Indonesia`,
        maxCrawledPlacesPerSearch: 5,
        language: "id",
        skipClosedPlaces: true,
      }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) throw new Error(`Apify ${res.status}: ${await res.text()}`);
    const hasil: unknown = await res.json();
    let n = 0;
    for (const x of Array.isArray(hasil) ? hasil.slice(0, 5) : []) {
      const lokasi = String(x.address || x.city || wilayah).slice(0, 120).trim();
      const r = await tambahProspek(farmerId, {
        name: x.title,
        type: x.categoryName || "Usaha",
        location: lokasi,
        commodity: komoditas,
        volume_kg: null,
        source: "Google Maps (Apify)",
      });
      if (r.ok) n++;
      // Nomor usaha dari Google Maps; hanya mengisi yang masih kosong, termasuk prospek lama.
      if (r.ok && x.phone)
        await getSupabase().from("buyer_prospects").update({ phone: String(x.phone).slice(0, 30) })
          .eq("farmer_id", farmerId).eq("name", String(x.title).trim()).eq("location", lokasi).is("phone", null);
    }
    return n ? { ok: true as const } : { ok: false as const, galat: "Tidak ada calon pembeli ditemukan." };
  } catch (e) {
    console.error("cari prospek:", e);
    return { ok: false as const, galat: "Pencarian gagal (cek token atau kredit Apify)." };
  }
}
