import { getSupabase } from "../../lib/supabase";
import { DEFAULT_SETTINGS, type Settings } from "../../lib/pricing";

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

export async function getFarmer(name: string) {
  const { data, error } = await getSupabase()
    .from("farmers")
    .select("id,name,admin2,adm4_code,min_price_idr")
    .eq("name", name)
    .single();
  if (error) throw new Error(error.message);
  return { ...data, min_price_idr: Number(data.min_price_idr) };
}
