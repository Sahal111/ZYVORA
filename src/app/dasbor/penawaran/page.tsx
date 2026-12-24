import { Penawaran } from "@/components/penawaran/Penawaran";
import { requireFarmer } from "../../session";

export const metadata = { title: "Penawaran | AgriTrade Agent" };

export default async function Halaman() {
  await requireFarmer();
  return <Penawaran />;
}
