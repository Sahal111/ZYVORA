import { AiAgent } from "@/components/ai-agent/AiAgent";
import { kotaDariAlamat, riwayatJual } from "@/lib/matching";
import { getFarmerProfile } from "@/agent/tools/context";
import { getWeatherForecast } from "@/agent/tools/weather";
import { sedangDitawarkan } from "@/lib/panen";
import { semuaPasar } from "@/lib/profile";
import { daftarProspek } from "@/lib/prospek";
import { titikDariKoordinat } from "@/lib/wilayah";
import { getSupabase } from "@/lib/supabase";
import { requireFarmer } from "../../../session";

export const metadata = { title: "AI Agent | Zyvoplan by ZYVORA" };

const huruf = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

// Cuaca dan titik lahan (titik desa menurut BMKG) dari satu panggilan. Gagal atau tanpa izin = tanpa keduanya.
const cuacaLahan = (farmerId: string) =>
  getWeatherForecast({}, farmerId).catch((e) => {
    console.error("cuaca lahan:", e);
    return null;
  });

function ringkasCuaca(c: Awaited<ReturnType<typeof cuacaLahan>>) {
  if (!c) return "Cuaca tidak tersedia";
  const h = c.days[0];
  return `${h.offset ? `${h.label}: ` : ""}${h.slots[0].desc}, ${h.minTempC}–${h.maxTempC}°C · BMKG${c.stale ? " (cache)" : ""}`;
}

// Titik kota = rata-rata koordinat pasarnya (data WFP). Gagal = peta tanpa sorotan kota.
async function titikKota() {
  const data = await semuaPasar("admin2,latitude,longitude").catch((e) => {
    console.error("titik kota:", e);
    return [];
  });
  const kumpul: Record<string, { lat: number; lng: number; n: number }> = {};
  for (const m of data) {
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
  const [profil, prospek, cuaca, kotaPasar, menunggu, riwayat] = await Promise.all([
    getFarmerProfile(petani.id),
    daftarProspek(petani.id),
    cuacaLahan(petani.id),
    titikKota(),
    // Draf yang masih menunggu keputusan dibuka lagi setelah pindah halaman atau refresh.
    getSupabase().from("agent_runs").select("id").eq("user_id", petani.userId).eq("status", "awaiting_approval").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    getSupabase().from("agent_runs").select("id,input_text,parsed").eq("user_id", petani.userId).order("created_at", { ascending: false }).limit(100),
  ]);
  if (menunggu.error) console.error("run menunggu:", menunggu.error.message);
  if (riwayat.error) console.error("riwayat:", riwayat.error.message);
  // Satu baris per obrolan: run yang sudah dibalas diwakili balasan terakhirnya.
  const dibalas = new Set((riwayat.data ?? []).map((r) => r.parsed?.lanjutanDari));
  const perId = new Map((riwayat.data ?? []).map((r) => [r.id, r]));
  // Judul obrolan = pertanyaan pertamanya, seperti daftar obrolan pada umumnya.
  const judul = (r: { input_text: string; parsed: any }): string => {
    const induk = perId.get(r.parsed?.lanjutanDari);
    return induk ? judul(induk) : r.input_text;
  };
  const obrolan = (riwayat.data ?? []).filter((r) => !dibalas.has(r.id)).slice(0, 20).map((r) => ({ id: r.id, input_text: judul(r) }));
  const namaKota = Object.keys(kotaPasar);
  const titik = prospek.flatMap((p) => {
    const persis = p.lat == null || p.lng == null ? null : { lat: p.lat, lng: p.lng };
    const kota = persis ? null : kotaDariAlamat(p.location, namaKota);
    const t = persis ?? (kota ? kotaPasar[kota] : null);
    if (!t) return [];
    return [{ id: p.id, name: p.name, location: p.location, commodity: p.commodity, volume_kg: p.volume_kg, price_per_kg: p.price_per_kg, tahap: p.tahap, riwayat: riwayatJual(p.prospect_offers).kali > 0, perkiraan: !persis, lat: t.lat, lng: t.lng }];
  });
  // Saran pertanyaan dari komoditas yang diisi petani sendiri di profil.
  const saran = profil.crops.slice(0, 2).map((c) => {
    // Untuk bertanya peringkat harga, perkiraan masih berguna saat belum ada stok.
    const volume = c.stokSiapJualKg || c.perkiraanProfilKg;
    return {
      label: c.commodity,
      teks: volume
        ? `Harga ${c.commodity} terbaru dan jual ${volume} kg ke mana?`
        : `Harga ${c.commodity} terbaru dan trennya?`,
    };
  });
  const stok = Object.fromEntries(profil.crops.map((c) => [c.commodity, c.stokSiapJualKg]));
  const ditawarkan = Object.fromEntries(sedangDitawarkan(prospek.flatMap((p) => p.prospect_offers)));
  // Pisahkan koordinat petak lahan dari Profil dan titik alamat domisili dari BMKG.
  const petak = profil.lands.flatMap((l) => {
    const t = titikDariKoordinat(l.coords);
    return t
      ? [
          {
            ...t,
            desa: l.name,
            lokasi: l.location,
            areaHa: l.areaHa,
            commodities: l.commodities,
            dariProfil: true,
          },
        ]
      : [];
  });
  const lokasi = cuaca?.point ? [{ ...cuaca.point, dariProfil: false }] : [];
  const lahan = [...petak, ...lokasi];
  return <AiAgent riwayat={obrolan} runMenunggu={menunggu.data?.id ?? null} kota={huruf(petani.admin2)} cuaca={ringkasCuaca(cuaca)} saran={saran} stok={stok} ditawarkan={ditawarkan} peta={{ lahan, titik, tanpaLokasi: prospek.length - titik.length, tempat: huruf(petani.admin2), kota: kotaPasar }} />;
}
