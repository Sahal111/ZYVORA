import { knownCommodities } from "@/agent/tools/options";
import { DataPanen } from "@/components/DataPanen";
import { hasilTani } from "@/lib/komoditas";
import { muatPanen } from "@/lib/panen";
import { hariIni } from "@/lib/prospek";
import { getSupabase } from "@/lib/supabase";
import { requireFarmer } from "../../session";

export const metadata = { title: "Data Panen | AgriTrade Agent" };

export default async function Halaman() {
  const petani = await requireFarmer();
    const [lot, komoditas, lahan] = await Promise.all([
      muatPanen(petani.id),
      knownCommodities(),
      // Hanya saran isian: gagal dibaca tidak menghalangi halaman.
      getSupabase()
        .from("farmer_lands")
        .select("name,location")
        .eq("farmer_id", petani.id),
    ]);
    const saran = (lahan.data ?? []).map((l) =>
      `${l.name} · ${l.location}`.slice(0, 120),
    );
  return <DataPanen lot={lot} komoditas={hasilTani(komoditas)} hariIni={hariIni()} lahan={saran} />;
}
