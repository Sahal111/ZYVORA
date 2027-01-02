import { AnalisisPasar } from "@/components/AnalisisPasar";
import { ambilAnalisis } from "@/lib/analisis";
import { requireFarmer } from "../../../session";

export const metadata = { title: "Analisis Pasar | Zyvoplan by ZYVORA" };

export default async function Halaman() {
  const petani = await requireFarmer();
  return <AnalisisPasar data={await ambilAnalisis(petani.id)} />;
}
