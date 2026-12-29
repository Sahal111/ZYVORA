import { JaringanPembeli } from "@/components/JaringanPembeli";
import { sedangDitawarkan } from "@/lib/panen";
import { daftarProspek, komoditasPetani } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export const metadata = { title: "Jaringan Pembeli | Zyvoplan by ZYVORA" };

export default async function Halaman() {
    const petani = await requireFarmer();
    const [prospek, komoditas] = await Promise.all([daftarProspek(petani.id), komoditasPetani(petani.id)]);
    const ditawarkan = Object.fromEntries(sedangDitawarkan(prospek.flatMap((p) => p.prospect_offers)));
    return <JaringanPembeli prospek={prospek} komoditas={komoditas} ditawarkan={ditawarkan} />;
}
