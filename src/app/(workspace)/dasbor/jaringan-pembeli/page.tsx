import { JaringanPembeli } from "@/components/JaringanPembeli";
import { sedangDitawarkan } from "@/lib/panen";
import { cocokkan, jarakTerdekat, urutCocok } from "@/lib/matching";
import { bahanCocok, daftarProspek, komoditasPetani } from "@/lib/prospek";
import { requireFarmer } from "../../../session";

export const metadata = { title: "Jaringan Pembeli | Zyvoplan by ZYVORA" };

// Pencarian pembeli bisa mencoba beberapa wilayah.
export const maxDuration = 300;

export default async function Halaman() {
    const petani = await requireFarmer();
    const [daftar, komoditas, bahan] = await Promise.all([daftarProspek(petani.id), komoditasPetani(petani.id), bahanCocok(petani.id)]);
    const prospek = daftar.map((p) => ({ ...p, cocok: cocokkan(p, bahan.stok, bahan.lahan), jarakKm: jarakTerdekat(p, bahan.lahan) })).sort(urutCocok);
    const ditawarkan = Object.fromEntries(sedangDitawarkan(prospek.flatMap((p) => p.prospect_offers)));
    return <JaringanPembeli prospek={prospek} komoditas={komoditas} ditawarkan={ditawarkan} />;
}
