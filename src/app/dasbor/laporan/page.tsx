import { getWeatherForecast } from "@/agent/tools/weather";
import { Laporan } from "@/components/Laporan";
import { getProfile } from "@/lib/profile";
import { currentFarmer, requireUser } from "../../session";
import { namaKomoditas } from "@/lib/komoditas";

export const metadata = { title: "Laporan | AgriTrade Agent" };

export default async function Halaman() {
  const { userId } = await requireUser();
  const profil = await getProfile(userId);

  let cuaca = { kota: profil?.admin2 ?? "", suhu: "", desc: "Cuaca belum tersedia", aktif: false };
  if (profil?.adm4Code) {
    try {
      const petani = await currentFarmer();
      if (petani) {
        const f = await getWeatherForecast({ days: 1 }, petani.id);
        const s = f.days[0]?.slots[0];
        if (s)
          cuaca = {
            kota: profil.admin2,
            suhu: `${Math.round(s.tempC)}°C`,
            desc: s.desc,
            aktif: true,
          };
      }
    } catch {
      // BMKG/cache tidak tersedia: widget tetap tampil tanpa angka karangan.
    }
  }

  return (
    <Laporan
      profil={
        profil
          ? {
              name: profil.name,
              admin1: profil.admin1,
              admin2: profil.admin2,
              village: profil.village,
              crops: profil.crops.map((c) => ({
                commodity: namaKomoditas(c.commodity),
                estVolumeKg: c.estVolumeKg,
              })),
            }
          : null
      }
      cuaca={cuaca}
    />
  );
}
