import { DataPanen } from "@/components/DataPanen";
import { muatPanen } from "@/lib/panen";
import { hariIni } from "@/lib/prospek";
import { getSupabase } from "@/lib/supabase";
import { requireFarmer } from "../../../session";

export const metadata = { title: "Data Panen | Zyvoplan by ZYVORA" };

export default async function Halaman() {
  const petani = await requireFarmer();
  const db = getSupabase();
  const [lot, lahan, tanam] = await Promise.all([
    muatPanen(petani.id),
    db
      .from("farmer_lands")
      .select("id,name,location")
      .eq("farmer_id", petani.id)
      .order("created_at", { ascending: true }),
    db
      .from("farmer_plantings")
      .select("id,land_id,commodity")
      .eq("farmer_id", petani.id)
      .order("created_at", { ascending: true }),
  ]);
  const galat = lahan.error ?? tanam.error;
  if (galat) throw new Error(galat.message);
  const pilihan = (lahan.data ?? []).flatMap((l) =>
    (tanam.data ?? [])
      .filter((t) => t.land_id === l.id)
      .map((t) => ({
        id: t.id as string,
        name: l.name as string,
        location: l.location as string,
        commodity: t.commodity as string,
      })),
  );
  return <DataPanen lot={lot} hariIni={hariIni()} lahan={pilihan} />;
}
