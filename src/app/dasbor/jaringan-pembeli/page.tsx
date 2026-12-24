import { JaringanPembeli } from "@/components/JaringanPembeli";
import { requireFarmer } from "../../session";

export const metadata = { title: "Jaringan Pembeli | AgriTrade Agent" };

export default async function Halaman() {
  await requireFarmer();
  return <JaringanPembeli />;
}
