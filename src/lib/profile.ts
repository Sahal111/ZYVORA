import { z } from "zod";
import { getSupabase } from "./supabase";
import { knownCommodities } from "../agent/tools/options";

const ADM4 = /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/;
const text = (label: string, min: number, max: number) =>
  z
    .string(`${label} wajib diisi`)
    .trim()
    .min(min, `${label} wajib diisi`)
    .max(max, `${label} terlalu panjang`);

const crop = z.object({
  commodity: text("Komoditas", 1, 80),
  estVolumeKg: z
    .number("Volume harus angka")
    .positive("Volume harus lebih dari 0")
    .max(1_000_000, "Volume terlalu besar")
    .optional(),
  minPriceIdr: z
    .number("Harga minimal harus angka")
    .int("Harga minimal harus bilangan bulat")
    .positive("Harga minimal harus lebih dari 0")
    .max(10_000_000, "Harga minimal terlalu besar"),
});

export const profileSchema = z.object({
  name: text("Nama", 2, 80),
  phone: z
    .string("Nomor telepon wajib diisi")
    .trim()
    .regex(/^(\+62|62|0)8[1-9][0-9]{7,11}$/, "Nomor telepon tidak sah"),
  admin1: text("Provinsi", 1, 80),
  admin2: text("Kabupaten atau kota", 1, 80),
  village: text("Desa", 2, 80),
  adm4Code: z
    .string()
    .trim()
    .regex(ADM4, "Kode wilayah cuaca harus berbentuk 32.06.24.2002")
    .optional(),
  crops: z.array(crop).min(1, "Isi minimal satu komoditas").max(10),
  consent: z.boolean().optional(),
});
export type ProfileInput = z.input<typeof profileSchema>;

// Isian formulir /profil menjadi masukan saveProfile; validasinya tetap di profileSchema.
export function profileFromForm(data: FormData): ProfileInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  const [admin1 = "", admin2 = ""] = s("lokasi").split("|");
  const volume = data.getAll("volume").map(String);
  const min = data.getAll("min").map(String);
  return {
    name: s("name"),
    phone: s("phone").replace(/[\s-]/g, ""),
    admin1,
    admin2,
    village: s("village"),
    adm4Code: s("adm4Code") || undefined,
    crops: data.getAll("commodity").map((c, i) => ({
      commodity: String(c),
      estVolumeKg: volume[i] ? Number(volume[i]) : undefined,
      minPriceIdr: min[i] ? Number(min[i]) : NaN,
    })),
    consent: data.get("consent") === "on",
  };
}

// Pasangan provinsi dan kabupaten/kota yang punya pasar di data harga.
export async function listLocations() {
  const { data, error } = await getSupabase()
    .from("markets")
    .select("admin1,admin2");
  if (error) throw new Error(error.message);
  const seen = new Set<string>();
  const out: { admin1: string; admin2: string }[] = [];
  for (const r of data ?? []) {
    const k = `${r.admin1}|${r.admin2}`;
    if (r.admin1 && r.admin2 && !seen.has(k)) {
      seen.add(k);
      out.push({ admin1: r.admin1, admin2: r.admin2 });
    }
  }
  return out.sort((a, b) =>
    (a.admin1 + a.admin2).localeCompare(b.admin1 + b.admin2),
  );
}

export type SaveResult =
  | { ok: true; farmerId: string }
  | { ok: false; errors: string[] };

// userId datang dari sesi, bukan dari formulir. Konsistensi komoditas dan lokasi diperiksa ke database di sini,
// jadi petani tidak bisa menyimpan komoditas yang tidak punya data harga.
export async function saveProfile(
  userId: string,
  raw: unknown,
): Promise<SaveResult> {
  const p = profileSchema.safeParse(raw);
  if (!p.success)
    return { ok: false, errors: [...new Set(p.error.issues.map((i) => i.message))] };
  const v = p.data;
  const errors: string[] = [];

  const [commodities, locations, existing] = await Promise.all([
    knownCommodities(),
    listLocations(),
    getSupabase().from("farmers").select("id").eq("user_id", userId).maybeSingle(),
  ]);
  if (existing.error) throw new Error(existing.error.message);
  if (!existing.data && v.consent !== true)
    errors.push("Persetujuan penyimpanan data wajib dicentang");
  if (!locations.some((l) => l.admin1 === v.admin1 && l.admin2 === v.admin2))
    errors.push("Pilih provinsi dan kabupaten atau kota dari daftar");
  const names = v.crops.map((c) => c.commodity);
  if (new Set(names).size !== names.length)
    errors.push("Komoditas tidak boleh dobel");
  for (const c of names)
    if (!commodities.includes(c)) errors.push(`Komoditas tidak dikenal: ${c}`);
  if (errors.length) return { ok: false, errors };

  const { data, error } = await getSupabase().rpc("save_farmer_profile", {
    p_user_id: userId,
    p_profile: {
      name: v.name,
      phone: v.phone,
      admin1: v.admin1,
      admin2: v.admin2,
      village: v.village,
      adm4_code: v.adm4Code ?? "",
    },
    p_crops: v.crops.map((c) => ({
      commodity: c.commodity,
      est_volume_kg: c.estVolumeKg ?? null,
      min_price_idr: c.minPriceIdr,
    })),
  });
  if (error) throw new Error(error.message);
  return { ok: true, farmerId: data as string };
}

// Untuk mengisi formulir saat petani mengubah profil. Nomor telepon hanya dikembalikan ke pemiliknya sendiri.
export async function getProfile(userId: string) {
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id,name,phone,admin1,admin2,village,adm4_code")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) return null;
  const { data: crops, error: e2 } = await db
    .from("farmer_crops")
    .select("commodity,est_volume_kg,min_price_idr")
    .eq("farmer_id", f.id);
  if (e2) throw new Error(e2.message);
  return {
    name: f.name as string,
    phone: (f.phone ?? "") as string,
    admin1: (f.admin1 ?? "") as string,
    admin2: f.admin2 as string,
    village: (f.village ?? "") as string,
    adm4Code: (f.adm4_code ?? "") as string,
    crops: (crops ?? []).map((c) => ({
      commodity: c.commodity as string,
      estVolumeKg: c.est_volume_kg == null ? undefined : Number(c.est_volume_kg),
      minPriceIdr: Number(c.min_price_idr),
    })),
  };
}
