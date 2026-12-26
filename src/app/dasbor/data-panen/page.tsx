import { knownCommodities } from "@/agent/tools/options";
import { DataPanen } from "@/components/DataPanen";
import { hasilTani } from "@/lib/komoditas";
import { muatPanen } from "@/lib/panen";
import { hariIni } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export const metadata = { title: "Data Panen | AgriTrade Agent" };

export default async function Halaman() {
  const petani = await requireFarmer();
  const [lot, komoditas] = await Promise.all([muatPanen(petani.id), knownCommodities()]);
  return <DataPanen lot={lot} komoditas={hasilTani(komoditas)} hariIni={hariIni()} />;
}
