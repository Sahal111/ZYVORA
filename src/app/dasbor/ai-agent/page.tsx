import { z } from "zod";
import { AiAgent } from "@/components/ai-agent/AiAgent";
import { getFarmer, getFarmerProfile } from "@/agent/tools/context";
import { daftarProspek } from "@/lib/prospek";
import { getSupabase } from "@/lib/supabase";
import { requireFarmer } from "../../session";

export const metadata = { title: "AI Agent | AgriTrade Agent" };

const huruf = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

const Bmkg = z.object({ lokasi: z.object({ lat: z.number(), lon: z.number(), desa: z.string() }) });

// Titik lahan = titik desa menurut BMKG (profil hanya menyimpan kode wilayah). Gagal = tanpa pin.
async function lokasiLahan(farmerId: string) {
  try {
    const petani = await getFarmer(farmerId);
    const izin = (petani.settings as { privasi?: { lokasi?: boolean } } | null)?.privasi?.lokasi !== false;
    if (!izin || !/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(petani.adm4_code ?? "")) return null;
    const res = await fetch(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${petani.adm4_code}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) });
    const { lokasi } = Bmkg.parse(await res.json());
    return { lat: lokasi.lat, lng: lokasi.lon, desa: lokasi.desa };
  } catch (e) {
    console.error("lokasi lahan:", e);
    return null;
  }
}

// Titik kota = rata-rata koordinat pasarnya (data WFP). Gagal = peta tanpa sorotan kota.
async function titikKota() {
  const { data, error } = await getSupabase().from("markets").select("admin2,latitude,longitude");
  if (error) console.error("titik kota:", error.message);
  const kumpul: Record<string, { lat: number; lng: number; n: number }> = {};
  for (const m of data ?? []) {
    if (!m.admin2 || m.latitude == null || m.longitude == null) continue;
    const k = (kumpul[m.admin2] ??= { lat: 0, lng: 0, n: 0 });
    k.n++;
    k.lat += (Number(m.latitude) - k.lat) / k.n;
    k.lng += (Number(m.longitude) - k.lng) / k.n;
  }
  return kumpul;
}

export default async function Halaman() {
  const petani = await requireFarmer();
  const [profil, prospek, lahan, kotaPasar] = await Promise.all([getFarmerProfile(petani.id), daftarProspek(petani.id), lokasiLahan(petani.id), titikKota()]);
  // Draf yang masih menunggu keputusan dibuka lagi setelah pindah halaman atau refresh.
  const menunggu = await getSupabase().from("agent_runs").select("id").eq("user_id", petani.userId).eq("status", "awaiting_approval").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (menunggu.error) console.error("run menunggu:", menunggu.error.message);
  const titik = prospek.flatMap((p) => (p.lat == null || p.lng == null ? [] : [{ id: p.id, name: p.name, location: p.location, commodity: p.commodity, volume_kg: p.volume_kg, price_per_kg: p.price_per_kg, status: p.status, lat: p.lat, lng: p.lng }]));
  // Saran pertanyaan dari komoditas yang diisi petani sendiri di profil.
  const saran = profil.crops.slice(0, 2).map((c) => ({
    label: c.commodity,
    teks: c.estVolumeKg
      ? `Harga ${c.commodity} hari ini dan jual ${c.estVolumeKg} kg ke mana?`
      : `Harga ${c.commodity} hari ini dan tren minggu ini?`,
  }));
  const stokKg = profil.crops.reduce((n, c) => n + (c.estVolumeKg ?? 0), 0) || null;
  return <AiAgent runMenunggu={menunggu.data?.id ?? null} kota={huruf(petani.admin2)} saran={saran} stokKg={stokKg} peta={{ lahan, titik, tanpaLokasi: prospek.length - titik.length, kota: kotaPasar }} />;
}
