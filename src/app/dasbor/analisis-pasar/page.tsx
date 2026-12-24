import { AnalisisPasar } from "@/components/AnalisisPasar";
import { requireFarmer } from "../../session";

export const metadata = { title: "Analisis Pasar | AgriTrade Agent" };

export default async function Halaman() {
  await requireFarmer();
  return <AnalisisPasar />;
}
