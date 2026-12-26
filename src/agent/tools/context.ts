import { getSupabase } from "../../lib/supabase";
import { DEFAULT_SETTINGS, type Settings } from "../../lib/pricing";
import { knownRegions } from "./options";
import { muatPanen, stokBebas } from "../../lib/panen";

// ---------- TOOL: list_buyers ----------
export async function listBuyers(input: { admin2List: string[]; volumeKg: number }) {
  const { data, error } = await getSupabase()
    .from("buyers")
    .select("id,name,type,admin2,min_volume_kg,max_volume_kg,transport_cost_per_kg")
    .in("admin2", input.admin2List)
    .order("admin2", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((b) => ({
    ...b,
    fitsVolume: Number(b.min_volume_kg) <= input.volumeKg && input.volumeKg <= Number(b.max_volume_kg),
  }));
}

// Parameter asumsi dari tabel app_settings (jatuh ke nilai bawaan jika kosong).
export async function getSettings(): Promise<Settings> {
  const { data, error } = await getSupabase().from("app_settings").select("key,value");
  if (error) throw new Error(error.message);
  const m = new Map((data ?? []).map((r) => [r.key as string, Number(r.value)]));
  return {
    shrinkagePct: m.get("shrinkage_pct") ?? DEFAULT_SETTINGS.shrinkagePct,
    wholesaleFactor: m.get("wholesale_factor") ?? DEFAULT_SETTINGS.wholesaleFactor,
    spikeThreshold: m.get("spike_threshold") ?? DEFAULT_SETTINGS.spikeThreshold,
    roundTo: m.get("price_round_to") ?? DEFAULT_SETTINGS.roundTo,
  };
}

export async function getFarmer(id: string) {
  const { data, error } = await getSupabase()
    .from("farmers")
    .select("id,name,admin2,adm4_code,min_price_idr,settings")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return {
    ...data,
    min_price_idr: data.min_price_idr == null ? null : Number(data.min_price_idr),
  };
}

// Harga minimal petani untuk satu komoditas: dari farmer_crops; jatuh ke farmers.min_price_idr (data lama).
// Tanpa keduanya, galat: angka uang tidak boleh ditebak.
export async function getFarmerMinPrice(farmerId: string, commodity: string) {
  const db = getSupabase();
  const { data: crop, error } = await db
    .from("farmer_crops")
    .select("min_price_idr,active")
    .eq("farmer_id", farmerId)
    .eq("commodity", commodity)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (crop?.active === false)
    throw new Error(`Komoditas ${commodity} sedang dinonaktifkan di profil`);
  if (crop) return Number(crop.min_price_idr);
  const farmer = await getFarmer(farmerId);
  if (farmer.min_price_idr == null)
    throw new Error(
      `Harga minimal petani untuk ${commodity} belum diisi di profil`,
    );
  return farmer.min_price_idr;
}

export async function getFarmerProfile(farmerId: string) {
  const [farmer, cropsRes, landsRes, regions, lots] = await Promise.all([
    getFarmer(farmerId),
    getSupabase()
      .from("farmer_crops")
      .select("commodity,est_volume_kg,min_price_idr,active")
      .eq("farmer_id", farmerId),
    getSupabase()
      .from("farmer_lands")
      .select("name,location,area_ha,commodity,ownership,coords,notes")
      .eq("farmer_id", farmerId)
      .order("created_at", { ascending: true }),
    knownRegions(),
    muatPanen(farmerId),
  ]);
  // Komoditas yang dicatat di Data Panen memakai stok nyata; sisanya perkiraan dari profil.
  const stok = stokBebas(lots);
  if (cropsRes.error) throw new Error(cropsRes.error.message);
  if (landsRes.error) throw new Error(landsRes.error.message);
  return {
    name: farmer.name,
    admin2: farmer.admin2,
    crops: (cropsRes.data ?? []).filter((c) => c.active !== false).map((c) => ({
      commodity: c.commodity,
      estVolumeKg: stok.get(String(c.commodity).trim().toLowerCase()) ?? (c.est_volume_kg == null ? null : Number(c.est_volume_kg)),
      minPriceIdr: Number(c.min_price_idr),
    })),
    lands: (landsRes.data ?? []).map((l) => ({
      name: l.name,
      location: l.location,
      areaHa: Number(l.area_ha),
      commodity: l.commodity,
      ownership: l.ownership,
      coords: l.coords ?? "",
      notes: l.notes ?? "",
    })),
    legacyMinPriceIdr: farmer.min_price_idr,
    destinationRegions: regions,
  };
}

// Hanya untuk skrip CLI; nama tidak unik, jadi galat bila lebih dari satu petani bernama sama.
export async function farmerIdByName(name: string) {
  const { data, error } = await getSupabase()
    .from("farmers")
    .select("id")
    .eq("name", name)
    .single();
  if (error) throw new Error(`Petani "${name}": ${error.message}`);
  return data.id as string;
}
