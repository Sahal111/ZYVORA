import { AiAgent } from "@/components/ai-agent/AiAgent";
import { getFarmerProfile } from "@/agent/tools/context";
import { requireFarmer } from "../../session";
import { namaKomoditas } from "@/lib/komoditas";

export const metadata = { title: "AI Agent | AgriTrade Agent" };

const huruf = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export default async function Halaman() {
  const petani = await requireFarmer();
  const profil = await getFarmerProfile(petani.id);
  // Saran pertanyaan dari komoditas yang diisi petani sendiri di profil.
  const saran = profil.crops.slice(0, 2).map((x) => ({ ...x, commodity: namaKomoditas(x.commodity) })).map((c) => ({
    label: c.commodity,
    teks: c.estVolumeKg
      ? `Harga ${c.commodity} hari ini dan jual ${c.estVolumeKg} kg ke mana?`
      : `Harga ${c.commodity} hari ini dan tren minggu ini?`,
  }));
  const stokKg = profil.crops.reduce((n, c) => n + (c.estVolumeKg ?? 0), 0) || null;
  return <AiAgent kota={huruf(petani.admin2)} saran={saran} stokKg={stokKg} />;
}
