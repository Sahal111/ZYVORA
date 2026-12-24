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

const detail = z.string().trim().max(60, "Detail komoditas maksimal 60 huruf").optional();

const opsional = (label: string, max: number) =>
  z.string(`${label} tidak sah`).trim().max(max, `${label} maksimal ${max} huruf`).optional();

const tahun = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1900 && Number(v) <= new Date().getFullYear()),
    "Tahun mulai harus 4 angka antara 1900 dan tahun ini",
  )
  .optional();

const crop = z.object({
  variety: detail,
  area: detail,
  cycle: detail,
  grade: detail,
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
  commodity: text("Komoditas", 1, 80),
  ownership: text("Status pengelolaan", 2, 60),
  coords: opsional("Koordinat", 80),
  notes: opsional("Catatan", 300),
});
export type LandInput = z.input<typeof landSchema>;

// Hanya field yang diubah petani yang disimpan; sisanya mengikuti profil/server.
export const settingsSchema = z.object({
  notif: z.object({
    push: z.boolean("Notifikasi aplikasi tidak sah"),
    email: z.boolean("Pemberitahuan email tidak sah"),
    wa: z.boolean("Pesan WhatsApp tidak sah"),
    quiet: z.enum(
      ["21:00 – 05:30 WIB", "22:00 – 05:00 WIB", "Nonaktif (24 jam)"],
      "Jam hening tidak sah",
    ),
    alerts: z.array(z.boolean()).length(4, "Jenis peringatan harus 4 pilihan"),
  }).partial().optional(),
  ai: z.object({
    mode: z.enum(["Asistif", "Analisis"], "Mode AI Agent tidak sah"),
    prioritas: z.enum(
      ["Margin bersih tertinggi", "Jarak kirim terdekat", "Pembeli terverifikasi"],
      "Prioritas pencarian pembeli tidak sah",
    ),
    radius: z.enum(
      [
        "Maks. 120 km (Jawa Barat)",
        "Maks. 250 km (Jabodetabek)",
        "Seluruh Pulau Jawa",
      ],
      "Radius pencarian tidak sah",
    ),
    update: z.enum(
      ["Setiap pagi (06:00 WIB)", "Real-time saat buka menu"],
      "Pembaruan analisis tidak sah",
    ),
    alasan: z.boolean("Pilihan alasan kalkulasi tidak sah"),
  }).partial().optional(),
  pref: z.object({
    regions: text("Wilayah tujuan", 1, 160),
    priority: text("Komoditas prioritas", 1, 80),
    minVol: text("Minimum volume", 1, 40),
    buyer: text("Preferensi pembeli", 1, 120),
    handover: text("Metode penyerahan", 1, 80),
    channel: text("Komunikasi", 1, 40),
    terms: text("Batasan penjualan", 1, 120),
  }).partial().optional(),
  privasi: z.object({
    konfirmasi: z.boolean("Persetujuan konfirmasi tidak sah"),
    kontak: z.boolean("Pengaturan kontak tidak sah"),
    lokasi: z.boolean("Izin lokasi tidak sah"),
  }).partial().optional(),
});
export type SettingsInput = z.input<typeof settingsSchema>;

export function landFromForm(data: FormData): LandInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  return {
    id: s("id") || undefined,
    name: s("name"),
    location: s("location"),
    areaHa: s("area") ? Number(s("area")) : NaN,
    commodity: s("commodity"),
    ownership: s("ownership"),
    coords: s("coords"),
    notes: s("notes"),
  };
}

// Isian formulir /profil menjadi masukan saveProfile; validasinya tetap di profileSchema.
export function profileFromForm(data: FormData): ProfileInput {
  const s = (k: string) => String(data.get(k) ?? "").trim();
  const [admin1 = "", admin2 = ""] = s("lokasi").split("|");
  const volume = data.getAll("volume").map(String);
  const min = data.getAll("min").map(String);
  const [variety, area, cycle, grade] = ["variety", "area", "cycle", "grade"].map((k) => data.getAll(k).map(String));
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
      variety: variety[i],
      area: area[i],
      cycle: cycle[i],
      grade: grade[i],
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
      variety: c.variety ?? "",
      area: c.area ?? "",
      cycle: c.cycle ?? "",
      grade: c.grade ?? "",
    })),
  });
  if (error) throw new Error(error.message);
  return { ok: true, farmerId: data as string };
}

// Informasi Usaha Tani menempel pada farmers milik sesi; tidak membuat petani baru.
export async function saveFarmProfile(userId: string, raw: unknown): Promise<SaveResult> {
  const p = farmSchema.safeParse(raw);
  if (!p.success)
    return { ok: false, errors: [...new Set(p.error.issues.map((i) => i.message))] };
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
  if (!data) return { ok: false, errors: ["Lengkapi Informasi Pribadi dulu sebelum menyimpan Informasi Usaha Tani"] };
  return { ok: true, farmerId: data.id as string };
}

export async function saveSettings(
  userId: string,
  raw: unknown,
): Promise<{ ok: true } | { ok: false; errors: string[] }> {
  const p = settingsSchema.safeParse(raw);
  if (!p.success)
    return { ok: false, errors: [...new Set(p.error.issues.map((i) => i.message))] };
  const { data, error } = await getSupabase()
    .from("farmers")
    .update({ settings: p.data })
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data)
    return { ok: false, errors: ["Lengkapi Informasi Pribadi dulu sebelum menyimpan Pengaturan"] };
  return { ok: true };
}

export type LandSaveResult =
  | { ok: true; landId: string }
  | { ok: false; errors: string[] };

// Kepemilikan diperiksa lewat farmer milik sesi: petani lain tidak bisa mengubah lahan ini.
export async function saveLand(userId: string, raw: unknown): Promise<LandSaveResult> {
  const p = landSchema.safeParse(raw);
  if (!p.success)
    return { ok: false, errors: [...new Set(p.error.issues.map((i) => i.message))] };
  const v = p.data;
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) return { ok: false, errors: ["Lengkapi Informasi Pribadi dulu sebelum menyimpan Data Lahan"] };
  const row = {
    name: v.name,
    location: v.location,
    area_ha: v.areaHa,
    commodity: v.commodity,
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
    if (!data) return { ok: false, errors: ["Lahan tidak ditemukan atau bukan milik Anda"] };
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

// Untuk mengisi formulir saat petani mengubah profil. Nomor telepon hanya dikembalikan ke pemiliknya sendiri.
export async function getProfile(userId: string) {
  const db = getSupabase();
  const { data: f, error } = await db
    .from("farmers")
    .select("id,name,phone,admin1,admin2,village,adm4_code,farm_name,farm_type,farm_role,farm_since,farm_scale,main_commodity,farm_desc,settings")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) return null;
  const { data: crops, error: e2 } = await db
    .from("farmer_crops")
    .select("commodity,est_volume_kg,min_price_idr,active,variety,area,cycle,grade")
    .eq("farmer_id", f.id);
  if (e2) throw new Error(e2.message);
  const { data: lands, error: e3 } = await db
    .from("farmer_lands")
    .select("id,name,location,area_ha,commodity,ownership,coords,notes")
    .eq("farmer_id", f.id)
    .order("created_at", { ascending: true });
  if (e3) throw new Error(e3.message);
  const { data: runs, error: e4 } = await db
    .from("agent_runs")
    .select("id")
    .eq("user_id", userId);
  if (e4) throw new Error(e4.message);
  const runIds = (runs ?? []).map((r) => r.id as string);
  let approvedAgreements = 0;
  if (runIds.length) {
    // ponytail: hitungan membaca baris; pindah ke count/head atau RPC bila >1000 baris per akun.
    const { data: approvals, error: e5 } = await db
      .from("approvals")
      .select("id")
      .in("run_id", runIds)
      .in("status", ["approved", "edited"]);
    if (e5) throw new Error(e5.message);
    approvedAgreements = approvals?.length ?? 0;
  }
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
    approvedAgreements,
    settings: settings.success ? settings.data : null,
    crops: (crops ?? []).map((c) => ({
      commodity: c.commodity as string,
      estVolumeKg: c.est_volume_kg == null ? undefined : Number(c.est_volume_kg),
      minPriceIdr: Number(c.min_price_idr),
      active: c.active !== false,
      variety: (c.variety ?? "") as string,
      area: (c.area ?? "") as string,
      cycle: (c.cycle ?? "") as string,
      grade: (c.grade ?? "") as string,
    })),
    lands: (lands ?? []).map((l) => ({
      id: l.id as string,
      name: l.name as string,
      location: (l.location ?? "") as string,
      area: Number(l.area_ha),
      commodity: (l.commodity ?? "") as string,
      ownership: (l.ownership ?? "") as string,
      coords: (l.coords ?? "") as string,
      notes: (l.notes ?? "") as string,
    })),
  };
}

// userId dari sesi: petani hanya bisa mengubah komoditas miliknya.
export async function setCropActive(userId: string, commodity: string, active: boolean) {
  const db = getSupabase();
  const { data: f, error } = await db.from("farmers").select("id").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!f) throw new Error("Profil petani belum ada");
  const { error: e2 } = await db
    .from("farmer_crops")
    .update({ active })
    .eq("farmer_id", f.id)
    .eq("commodity", commodity);
  if (e2) throw new Error(e2.message);
}
