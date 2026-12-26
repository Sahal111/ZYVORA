import { getFarmerProfile } from "@/agent/tools/context";
import { DataPanen } from "@/components/DataPanen";
import { muatPanen } from "@/lib/panen";
import { hariIni } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export const metadata = { title: "Data Panen | AgriTrade Agent" };

export default async function Halaman() {
  const petani = await requireFarmer();
  const [lot, profil] = await Promise.all([muatPanen(petani.id), getFarmerProfile(petani.id)]);
  return <DataPanen lot={lot} komoditas={profil.crops.map((c) => c.commodity)} hariIni={hariIni()} />;
}
