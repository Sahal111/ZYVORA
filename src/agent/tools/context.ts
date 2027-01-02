import { getSupabase } from "../../lib/supabase";
import { DEFAULT_SETTINGS, type Settings } from "../../lib/pricing";
import { listLocations } from "../../lib/profile";
import { hariIni } from "../../lib/prospek";
import { awalMusim, muatPanen, stokBebas, totalDipanen } from "../../lib/panen";

// Parameter asumsi dari tabel app_settings (jatuh ke nilai bawaan jika kosong).
export async function getSettings(): Promise<Settings> {
  const { data, error } = await getSupabase()
    .from("app_settings")
    .select("key,value");
  if (error) throw new Error(error.message);
  const m = new Map(
    (data ?? []).map((r) => [r.key as string, Number(r.value)]),
  );
  return {
    shrinkagePct: m.get("shrinkage_pct") ?? DEFAULT_SETTINGS.shrinkagePct,
    wholesaleFactor:
      m.get("wholesale_factor") ?? DEFAULT_SETTINGS.wholesaleFactor,
    spikeThreshold: m.get("spike_threshold") ?? DEFAULT_SETTINGS.spikeThreshold,
    roundTo: m.get("price_round_to") ?? DEFAULT_SETTINGS.roundTo,
  };
}

export async function getFarmer(id: string) {
  const { data, error } = await getSupabase()
    .from("farmers")
    .select("id,name,admin1,admin2,adm4_code,min_price_idr,settings")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return {
    ...data,
    min_price_idr:
      data.min_price_idr == null ? null : Number(data.min_price_idr),
  };
}

// Harga minimal petani untuk satu komoditas: dari farmer_crops; jatuh ke farmers.min_price_idr (data lama).
// Tanpa keduanya, galat saat wajib (penawaran): angka uang tidak boleh ditebak.
export async function getFarmerMinPrice(
  farmerId: string,
  commodity: string,
  wajib?: true,
): Promise<number>;
export async function getFarmerMinPrice(
  farmerId: string,
  commodity: string,
  wajib: false,
): Promise<number | null>;
export async function getFarmerMinPrice(
  farmerId: string,
  commodity: string,
  wajib = true,
): Promise<number | null> {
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
  // Jenis/mutu memakai harga minimal induknya (mis. "Beras Kualitas Medium" -> "Beras").
  const { data: semua, error: e } = await db.from("farmer_crops").select("commodity,min_price_idr").eq("farmer_id", farmerId);
  if (e) throw new Error(e.message);
  const induk = (semua ?? []).find((c) => commodity.toLowerCase().startsWith(`${String(c.commodity).toLowerCase()} `));
  if (induk) return Number(induk.min_price_idr);
  const farmer = await getFarmer(farmerId);
  if (farmer.min_price_idr == null) {
    if (!wajib) return null;
    throw new Error(
      `Harga minimal petani untuk ${commodity} belum diisi di profil`,
    );
  }
  return farmer.min_price_idr;
}

export async function getFarmerProfile(farmerId: string) {
  const [farmer, cropsRes, landsRes, tanamRes, lokasi, lots] =
    await Promise.all([
      getFarmer(farmerId),
      getSupabase()
        .from("farmer_crops")
        .select("commodity,est_volume_kg,min_price_idr,active")
        .eq("farmer_id", farmerId),
      getSupabase()
        .from("farmer_lands")
        .select("id,name,location,area_ha,ownership,coords,notes")
        .eq("farmer_id", farmerId)
        .order("created_at", { ascending: true }),
      getSupabase()
        .from("farmer_plantings")
        .select("land_id,commodity,planted_on")
        .eq("farmer_id", farmerId),
      listLocations(),
      muatPanen(farmerId),
    ]);
  // Izin lokasi mati: koordinat lahan tidak keluar ke model maupun peta.
  const izinLokasi = (farmer.settings as { privasi?: { lokasi?: boolean } } | null)?.privasi?.lokasi !== false;
  // Stok hanya dari Data Panen, sama dengan cekStok; perkiraan profil bukan stok.
  const stok = stokBebas(lots);
  if (cropsRes.error) throw new Error(cropsRes.error.message);
  if (landsRes.error) throw new Error(landsRes.error.message);
  if (tanamRes.error) throw new Error(tanamRes.error.message);
  // Rumus yang sama dengan tabel komoditas di Profil, supaya angkanya cocok.
  const sejak = awalMusim(
    (tanamRes.data ?? []).map((t) => ({
      commodity: String(t.commodity),
      plantedOn: t.planted_on ?? "",
    })),
  );
  const dipanen = totalDipanen(lots, sejak);
  return {
    name: farmer.name,
    admin1: farmer.admin1,
    admin2: farmer.admin2,
    crops: (cropsRes.data ?? [])
      .filter((c) => c.active !== false)
      .map((c) => {
        const perkiraan =
          c.est_volume_kg == null ? null : Number(c.est_volume_kg);
        const sudah = dipanen.get(String(c.commodity).trim().toLowerCase()) ?? 0;
        return {
          commodity: c.commodity,
          sudahDipanenKg: sudah,
          belumDipanenKg:
            perkiraan === null ? null : Math.max(0, perkiraan - sudah),
          stokSiapJualKg: stok.get(String(c.commodity).trim().toLowerCase()) ?? 0,
          perkiraanProfilKg: perkiraan,
          minPriceIdr: Number(c.min_price_idr),
        };
      }),
    lands: (landsRes.data ?? []).map((l) => ({
      name: l.name,
      location: l.location,
      areaHa: Number(l.area_ha),
      commodities: (tanamRes.data ?? [])
        .filter((t) => t.land_id === l.id)
        .map((t) => t.commodity),
      ownership: l.ownership,
      coords: izinLokasi ? (l.coords ?? "") : "",
      notes: l.notes ?? "",
    })),
    penanaman: (tanamRes.data ?? []).map((t) => ({
      commodity: t.commodity,
      lahan: (landsRes.data ?? []).find((l) => l.id === t.land_id)?.name ?? "",
      tanggalTanam: t.planted_on ?? null,
      hariSejakTanam: t.planted_on
        ? Math.round(
            (Date.parse(hariIni()) - Date.parse(t.planted_on)) / 86_400_000,
          )
        : null,
    })),
    // Sudah dipetik; tanpa ini komoditas yang tak punya jadwal tampak tanpa data panen sama sekali.
    riwayatPanen: lots
      .filter((l) => l.status === "siap" || l.status === "selesai")
      .flatMap((l) => {
        const tanam = sejak.get(l.commodity.trim().toLowerCase());
        // Panen sebelum tanggal tanam = musim lalu.
        if (tanam && (l.actual_date ?? "") < tanam) return [];
        return [
          {
            commodity: l.commodity,
            tanggalDipetik: l.actual_date,
            volumeKg: l.volume_kg,
            hariSetelahTanam:
              tanam && l.actual_date
                ? Math.round((Date.parse(l.actual_date) - Date.parse(tanam)) / 86_400_000)
                : null,
          },
        ];
      }),
    // Selisih hari dihitung di kode agar model tidak menghitung tanggal sendiri; negatif = lewat jadwal.
    jadwalPanen: lots
      .filter((l) => l.status === "perencanaan" || l.status === "menunggu")
      .map((l) => ({
        commodity: l.commodity,
        lokasi: l.location,
        status: l.status,
        volumeKg: l.volume_kg,
        tanggalPanen: l.harvest_date,
        hariLagi: Math.round(
          (Date.parse(l.harvest_date) - Date.parse(hariIni())) / 86_400_000,
        ),
      })),
    legacyMinPriceIdr: farmer.min_price_idr,
    // Tujuan yang wajar: kabupaten/kota seprovinsi. Wilayah lain tetap sah bila petani menyebutnya.
    destinationRegions: lokasi
      .filter(
        (l) =>
          l.admin1 ===
          (lokasi.find((x) => x.admin2 === farmer.admin2)?.admin1 ??
            farmer.admin1),
      )
      .map((l) => l.admin2),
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
