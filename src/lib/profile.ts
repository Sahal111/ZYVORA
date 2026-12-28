import { cache } from "react";
import kabupaten from "./kabupaten.json";
import { namaBerkas } from "./wilayah";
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

const opsional = (label: string, max: number) =>
  z
    .string(`${label} tidak sah`)
    .trim()
    .max(max, `${label} maksimal ${max} huruf`)
    .optional();

const tahun = z
  .string()
  .trim()
  .refine(
    (v) =>
      v === "" ||
      (/^\d{4}$/.test(v) &&
        Number(v) >= 1900 &&
        Number(v) <= new Date().getFullYear()),
    "Tahun mulai harus 4 angka antara 1900 dan tahun ini",
  )
  .optional();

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
  consent: z.boolean().optional(),
});
export type ProfileInput = z.input<typeof profileSchema>;

export const farmSchema = z.object({
  name: text("Nama usaha", 2, 80),
  type: text("Pengelolaan", 2, 60),
  role: opsional("Jabatan kelompok tani", 80),
  since: tahun,
  scale: opsional("Bidang dan skala usaha", 100),
  mainCommodity: opsional("Komoditas utama", 80),
  desc: opsional("Deskripsi", 500),
});
export type FarmInput = z.input<typeof farmSchema>;

export function farmFromForm(data: FormData): FarmInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  return {
    name: s("name"),
    type: s("type"),
    role: s("role"),
    since: s("since"),
    scale: s("scale"),
    mainCommodity: s("mainCommodity"),
    desc: s("desc"),
  };
}

export const landSchema = z.object({
  id: z.string().trim().uuid("Lahan tidak dikenal").optional(),
  name: text("Nama lahan", 2, 80),
  location: text("Lokasi lahan", 2, 100),
  areaHa: z
    .number("Luas lahan harus angka")
    .positive("Luas lahan harus lebih dari 0")
    .max(100_000, "Luas lahan terlalu besar"),
  ownership: text("Status pengelolaan", 2, 60),
  coords: opsional("Koordinat", 80),
  notes: opsional("Catatan", 300),
});
export type LandInput = z.input<typeof landSchema>;

// Hanya field yang diubah petani yang disimpan; sisanya mengikuti profil/server.
export const settingsSchema = z.object({
  privasi: z
    .object({
      lokasi: z.boolean("Izin lokasi tidak sah"),
    })
    .partial()
    .optional(),
});
export type SettingsInput = z.input<typeof settingsSchema>;

export function landFromForm(data: FormData): LandInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  return {
    id: s("id") || undefined,
    name: s("name"),
    location: s("location"),
    areaHa: s("area") ? Number(s("area")) : NaN,
    ownership: s("ownership"),
    coords: s("coords"),
    notes: s("notes"),
  };
}

const detail = z.string().trim().max(60, "Detail komoditas maksimal 60 huruf");

export const plantingSchema = z.object({
  landId: z.string("Pilih lahan").uuid("Pilih lahan"),
  commodity: text("Komoditas", 1, 80),
  variety: detail,
  plantedOn: z.union([z.literal(""), z.iso.date()], "Tanggal tanam tidak sah"),
  estVolumeKg: z
    .number("Perkiraan hasil harus angka")
    .positive("Perkiraan hasil harus lebih dari 0")
    .max(1_000_000, "Perkiraan hasil terlalu besar")
    .optional(),
  minPriceIdr: z
    .number("Harga minimal harus angka")
    .int("Harga minimal harus bilangan bulat")
    .positive("Harga minimal harus lebih dari 0")
    .max(10_000_000, "Harga minimal terlalu besar"),
});
export type PlantingInput = z.input<typeof plantingSchema>;

export function plantingFromForm(data: FormData): PlantingInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  return {
    landId: s("landId"),
    commodity: s("commodity"),
    variety: s("variety"),
    plantedOn: s("plantedOn"),
    estVolumeKg: s("volume") ? Number(s("volume")) : undefined,
    minPriceIdr: s("min") ? Number(s("min")) : NaN,
  };
}

// Isian formulir /profil menjadi masukan saveProfile; validasinya tetap di profileSchema.
export function profileFromForm(data: FormData): ProfileInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  const [admin1 = "", admin2 = ""] = s("lokasi").split("|");
  return {
    name: s("name"),
    phone: s("phone").replace(/[\s-]/g, ""),
    admin1,
    admin2,
    village: s("village"),
    adm4Code: s("adm4Code") || undefined,
    consent: data.get("consent") === "on",
  };
}

// Pasangan provinsi dan kabupaten/kota yang punya pasar di data harga.
// cache(): dipanggil berkali-kali dalam satu halaman, cukup satu kueri per permintaan.
export const listLocations = cache(async () => {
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
});

// Pilihan di form profil: semua kabupaten/kota. Yang punya pasar memakai ejaan data harga supaya harganya tetap ketemu.
export function gabungWilayah(pasar: { admin1: string; admin2: string }[]) {
  const semua = (kabupaten as [string, string][]).map(([admin1, admin2]) => ({
    admin1,
    admin2,
  }));
  const kota = (a: string) => a.startsWith("KOTA ") && a !== "KOTA BARU";
  const adaKabupaten = new Set(
    semua.filter((w) => !kota(w.admin2)).map((w) => namaBerkas(w.admin2)),
  );
  // Pasar "X" mewakili kabupaten X, atau kota X bila tidak ada kabupaten bernama itu.
  const kunci = (a: string) =>
    `${kota(a) && adaKabupaten.has(namaBerkas(a)) ? "kota:" : ""}${namaBerkas(a)}`;
  const terwakili = new Set(pasar.map((p) => kunci(p.admin2)));
  return [
    ...pasar,
    ...semua.filter((w) => !terwakili.has(kunci(w.admin2))),
  ].sort((a, b) => (a.admin1 + a.admin2).localeCompare(b.admin1 + b.admin2));
}

export const daftarWilayah = async () => gabungWilayah(await listLocations());

export type SaveResult =
  | { ok: true; farmerId: string }
  | { ok: false; errors: string[] };

// userId datang dari sesi, bukan dari formulir. Lokasi diperiksa ke database di sini.
export async function saveProfile(
  userId: string,
  raw: unknown,
): Promise<SaveResult> {
  const p = profileSchema.safeParse(raw);
  if (!p.success)
    return {
      ok: false,
      errors: [...new Set(p.error.issues.map((i) => i.message))],
    };
  const v = p.data;
  const errors: string[] = [];
  const db = getSupabase();

  const [locations, existing] = await Promise.all([
    daftarWilayah(),
    db.from("farmers").select("id").eq("user_id", userId).maybeSingle(),
  ]);
  if (existing.error) throw new Error(existing.error.message);
  if (!existing.data && v.consent !== true)
    errors.push("Persetujuan penyimpanan data wajib dicentang");
  if (!locations.some((l) => l.admin1 === v.admin1 && l.admin2 === v.admin2))
    errors.push("Pilih provinsi dan kabupaten atau kota dari daftar");
  if (errors.length) return { ok: false, errors };

  const row = {
    name: v.name,
    phone: v.phone,
    admin1: v.admin1,
    admin2: v.admin2,
    village: v.village,
    adm4_code: v.adm4Code || null,
  };
  const { data, error } = await (
    existing.data
      ? db.from("farmers").update(row).eq("id", existing.data.id)
      : db.from("farmers").insert({
          ...row,
          user_id: userId,
          is_real: true,
          consent_at: new Date().toISOString(),
        })
  )
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { ok: true, farmerId: data.id as string };
}

// Informasi Usaha Tani menempel pada farmers milik sesi; tidak membuat petani baru.
export async function saveFarmProfile(
  userId: string,
  raw: unknown,
): Promise<SaveResult> {
  const p = farmSchema.safeParse(raw);
  if (!p.success)
    return {
      ok: false,
      errors: [...new Set(p.error.issues.map((i) => i.message))],
    };
  const v = p.data;
  const { data, error } = await getSupabase()
    .from("farmers")
    .update({
      farm_name: v.name,
      farm_type: v.type,
      farm_role: v.role || null,
      farm_since: v.since ? Number(v.since) : null,
      farm_scale: v.scale || null,
      main_commodity: v.mainCommodity || null,
      farm_desc: v.desc || null,
    })
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data)
    return {
      ok: false,
      errors: [
        "Lengkapi Informasi Pribadi dulu sebelum menyimpan Informasi Usaha Tani",
      ],
    };
  return { ok: true, farmerId: data.id as string };
}

export async function saveSettings(
  userId: string,
  raw: unknown,
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
  const p = settingsSchema.safeParse(raw);
  if (!p.success)
    return {
      ok: false,
      errors: [...new Set(p.error.issues.map((i) => i.message))],
    };
  const { data, error } = await getSupabase().rpc("save_farmer_settings", {
    p_user_id: userId,
    p_settings: p.data,
  });
  if (error) throw new Error(error.message);
  if (!data)
    return {
      ok: false,
      errors: ["Lengkapi Informasi Pribadi dulu sebelum menyimpan Pengaturan"],
    };
  return { ok: true };
}

export type LandSaveResult =
  | { ok: true; landId: string }
  | { ok: false; errors: string[] };

// Kepemilikan diperiksa lewat farmer milik sesi: petani lain tidak bisa mengubah lahan ini.
export async function saveLand(
  userId: string,
  raw: unknown,
): Promise<LandSaveResult> {
  const p = landSchema.safeParse(raw);
  if (!p.success)
    return {
      ok: false,
      errors: [...new Set(p.error.issues.map((i) => i.message))],
    };
  const v = p.data;
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f)
    return {
      ok: false,
      errors: ["Lengkapi Informasi Pribadi dulu sebelum menyimpan Data Lahan"],
    };
  const row = {
    name: v.name,
    location: v.location,
    area_ha: v.areaHa,
    ownership: v.ownership,
    coords: v.coords || null,
    notes: v.notes || null,
  };
  if (v.id) {
    const { data, error: e2 } = await db
      .from("farmer_lands")
      .update(row)
      .eq("id", v.id)
      .eq("farmer_id", f.id)
      .select("id")
      .maybeSingle();
    if (e2) throw new Error(e2.message);
    if (!data)
      return {
        ok: false,
        errors: ["Lahan tidak ditemukan atau bukan milik Anda"],
      };
    return { ok: true, landId: data.id as string };
  }
  const { data, error: e2 } = await db
    .from("farmer_lands")
    .insert({ ...row, farmer_id: f.id })
    .select("id")
    .single();
  if (e2) throw new Error(e2.message);
  return { ok: true, landId: data.id as string };
}

export async function hapusLand(userId: string, id: string) {
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) return false;
  const { data: tanam, error: e3 } = await db
    .from("farmer_plantings")
    .select("commodity")
    .eq("land_id", id)
    .eq("farmer_id", f.id);
  if (e3) throw new Error(e3.message);
  // Filter farmer_id wajib: server memakai service role.
  const { data, error: e2 } = await db
    .from("farmer_lands")
    .delete()
    .eq("id", id)
    .eq("farmer_id", f.id)
    .select("id");
  if (e2) throw new Error(e2.message);
  if (!data?.length) return false;
  // Database sudah cascade; baris ini menjaga hasil yang sama di klien uji.
  const hapus = await db
    .from("farmer_plantings")
    .delete()
    .eq("land_id", id)
    .eq("farmer_id", f.id);
  if (hapus.error) throw new Error(hapus.error.message);
  // Harga minimal dipertahankan; hanya perkiraan volumenya yang dihitung ulang.
  for (const t of tanam ?? []) await hitungPerkiraan(f.id, t.commodity);
  return true;
}

// farmer_crops.est_volume_kg = jumlah perkiraan semua lahan; itu yang dibaca agen.
// shortcut: beberapa tulisan tanpa transaksi; pindahkan ke fungsi SQL bila satu akun dipakai bersamaan.
async function hitungPerkiraan(farmerId: string, commodity: string) {
  const db = getSupabase();
  const { data, error } = await db
    .from("farmer_plantings")
    .select("est_volume_kg")
    .eq("farmer_id", farmerId)
    .eq("commodity", commodity);
  if (error) throw new Error(error.message);
  const angka = (data ?? [])
    .filter((r) => r.est_volume_kg != null)
    .map((r) => Number(r.est_volume_kg));
  const { error: e2 } = await db
    .from("farmer_crops")
    .update({
      est_volume_kg: angka.length ? angka.reduce((a, b) => a + b, 0) : null,
    })
    .eq("farmer_id", farmerId)
    .eq("commodity", commodity);
  if (e2) throw new Error(e2.message);
  return data?.length ?? 0;
}

async function idPetani(userId: string) {
  const { data, error } = await getSupabase()
    .from("farmers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data?.id as string | undefined) ?? null;
}

// Komoditas pada satu lahan. Lahan dan komoditas yang sama = diperbarui.
export async function savePlanting(
  userId: string,
  raw: unknown,
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
  const p = plantingSchema.safeParse(raw);
  if (!p.success)
    return {
      ok: false,
      errors: [...new Set(p.error.issues.map((i) => i.message))],
    };
  const v = p.data;
  const farmerId = await idPetani(userId);
  if (!farmerId)
    return { ok: false, errors: ["Lengkapi Informasi Pribadi dulu"] };
  const db = getSupabase();
  const [lahan, crops, known] = await Promise.all([
    db
      .from("farmer_lands")
      .select("id")
      .eq("id", v.landId)
      .eq("farmer_id", farmerId)
      .maybeSingle(),
    db.from("farmer_crops").select("commodity").eq("farmer_id", farmerId),
    knownCommodities(),
  ]);
  const galat = lahan.error ?? crops.error;
  if (galat) throw new Error(galat.message);
  if (!lahan.data)
    return {
      ok: false,
      errors: ["Lahan tidak ditemukan atau bukan milik Anda"],
    };
  const ada = (crops.data ?? []).some((c) => c.commodity === v.commodity);
  if (!ada && !known.includes(v.commodity))
    return { ok: false, errors: [`Komoditas tidak dikenal: ${v.commodity}`] };
  if (!ada && (crops.data?.length ?? 0) >= 10)
    return { ok: false, errors: ["Maksimal 10 komoditas"] };

  const harga = await (ada
    ? db
        .from("farmer_crops")
        .update({ min_price_idr: v.minPriceIdr })
        .eq("farmer_id", farmerId)
        .eq("commodity", v.commodity)
    : db.from("farmer_crops").insert({
        farmer_id: farmerId,
        commodity: v.commodity,
        min_price_idr: v.minPriceIdr,
      }));
  if (harga.error) throw new Error(harga.error.message);

  const lama = await db
    .from("farmer_plantings")
    .select("id")
    .eq("farmer_id", farmerId)
    .eq("land_id", v.landId)
    .eq("commodity", v.commodity)
    .maybeSingle();
  if (lama.error) throw new Error(lama.error.message);
  const row = {
    variety: v.variety || null,
    planted_on: v.plantedOn || null,
    est_volume_kg: v.estVolumeKg ?? null,
  };
  const tulis = await (lama.data
    ? db
        .from("farmer_plantings")
        .update(row)
        .eq("id", lama.data.id)
        .eq("farmer_id", farmerId)
    : db.from("farmer_plantings").insert({
        ...row,
        farmer_id: farmerId,
        land_id: v.landId,
        commodity: v.commodity,
      }));
  if (tulis.error) throw new Error(tulis.error.message);
  await hitungPerkiraan(farmerId, v.commodity);
  return { ok: true };
}

// Menghapus komoditas dari satu lahan; bila tidak ada lahan lain yang menanamnya, harga minimalnya ikut dihapus.
export async function hapusPlanting(
  userId: string,
  commodity: string,
  id?: string,
) {
  const farmerId = await idPetani(userId);
  if (!farmerId) return false;
  const db = getSupabase();
  if (id) {
    const { data, error } = await db
      .from("farmer_plantings")
      .delete()
      .eq("id", id)
      .eq("farmer_id", farmerId)
      .eq("commodity", commodity)
      .select("id");
    if (error) throw new Error(error.message);
    if (!data?.length) return false;
  }
  if (!(await hitungPerkiraan(farmerId, commodity))) {
    const { error } = await db
      .from("farmer_crops")
      .delete()
      .eq("farmer_id", farmerId)
      .eq("commodity", commodity);
    if (error) throw new Error(error.message);
  }
  return true;
}

// Untuk mengisi formulir saat petani mengubah profil. Nomor telepon hanya dikembalikan ke pemiliknya sendiri.
export async function getProfile(userId: string) {
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select(
      "id,name,phone,admin1,admin2,village,adm4_code,farm_name,farm_type,farm_role,farm_since,farm_scale,main_commodity,farm_desc,settings",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) return null;
  const { data: crops, error: e2 } = await db
    .from("farmer_crops")
    .select(
      "commodity,est_volume_kg,min_price_idr,active,variety,area,cycle,grade",
    )
    .eq("farmer_id", f.id);
  if (e2) throw new Error(e2.message);
  const { data: lands, error: e3 } = await db
    .from("farmer_lands")
    .select("id,name,location,area_ha,ownership,coords,notes")
    .eq("farmer_id", f.id)
    .order("created_at", { ascending: true });
  if (e3) throw new Error(e3.message);
  const { data: tanam, error: e6 } = await db
    .from("farmer_plantings")
    .select("id,land_id,commodity,variety,planted_on,est_volume_kg")
    .eq("farmer_id", f.id)
    .order("created_at", { ascending: true });
  if (e6) throw new Error(e6.message);
  const { data: deals, error: e4 } = await db
    .from("prospect_offers")
    .select("id")
    .eq("farmer_id", f.id)
    .eq("status", "kesepakatan");
  if (e4) throw new Error(e4.message);
  const { data: panen, error: e5 } = await db
    .from("harvest_lots")
    .select("id")
    .eq("farmer_id", f.id)
    .in("status", ["siap", "selesai"]);
  if (e5) throw new Error(e5.message);
  const settings = settingsSchema.safeParse(f.settings);
  return {
    name: f.name as string,
    phone: (f.phone ?? "") as string,
    admin1: (f.admin1 ?? "") as string,
    admin2: f.admin2 as string,
    village: (f.village ?? "") as string,
    adm4Code: (f.adm4_code ?? "") as string,
    farm: {
      name: (f.farm_name ?? "") as string,
      type: (f.farm_type ?? "") as string,
      role: (f.farm_role ?? "") as string,
      since: f.farm_since == null ? "" : String(f.farm_since),
      scale: (f.farm_scale ?? "") as string,
      mainCommodity: (f.main_commodity ?? "") as string,
      desc: (f.farm_desc ?? "") as string,
    },
    approvedAgreements: deals?.length ?? 0,
    lotDipanen: panen?.length ?? 0,
    settings: settings.success ? settings.data : null,
    crops: (crops ?? []).map((c) => ({
      commodity: c.commodity as string,
      estVolumeKg:
        c.est_volume_kg == null ? undefined : Number(c.est_volume_kg),
      minPriceIdr: Number(c.min_price_idr),
      active: c.active !== false,
      variety: (c.variety ?? "") as string,
      area: (c.area ?? "") as string,
      cycle: (c.cycle ?? "") as string,
      grade: (c.grade ?? "") as string,
    })),
    plantings: (tanam ?? []).map((t) => ({
      id: t.id as string,
      landId: t.land_id as string,
      commodity: t.commodity as string,
      variety: (t.variety ?? "") as string,
      plantedOn: (t.planted_on ?? "") as string,
      estVolumeKg:
        t.est_volume_kg == null ? undefined : Number(t.est_volume_kg),
    })),
    lands: (lands ?? []).map((l) => ({
      id: l.id as string,
      name: l.name as string,
      location: (l.location ?? "") as string,
      area: Number(l.area_ha),
      ownership: (l.ownership ?? "") as string,
      coords: (l.coords ?? "") as string,
      notes: (l.notes ?? "") as string,
    })),
  };
}

// userId dari sesi: petani hanya bisa mengubah komoditas miliknya.
export async function setCropActive(
  userId: string,
  commodity: string,
  active: boolean,
) {
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) throw new Error("Profil petani belum ada");
  const { error: e2 } = await db
    .from("farmer_crops")
    .update({ active })
    .eq("farmer_id", f.id)
    .eq("commodity", commodity);
  if (e2) throw new Error(e2.message);
}
