import { JaringanPembeli } from "@/components/JaringanPembeli";
import { daftarProspek } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export const metadata = { title: "Jaringan Pembeli | AgriTrade Agent" };

export default async function Halaman() {
    const petani = await requireFarmer();
    return <JaringanPembeli prospek={await daftarProspek(petani.id)} />;
}
