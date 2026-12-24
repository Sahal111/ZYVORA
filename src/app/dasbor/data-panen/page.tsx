import { DataPanen } from "@/components/DataPanen";
import { requireFarmer } from "../../session";

export const metadata = { title: "Data Panen | AgriTrade Agent" };

export default async function Halaman() {
  await requireFarmer();
  return <DataPanen />;
}
