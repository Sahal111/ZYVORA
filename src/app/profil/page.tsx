import type { Metadata } from "next";
import { getWeatherForecast } from "@/agent/tools/weather";
import { knownCommodities } from "@/agent/tools/options";
import { ProfilPetani } from "@/components/profil/ProfilPetani";
import { hasilTani } from "@/lib/komoditas";
import { muatPanen, stokBebas } from "@/lib/panen";
import { getProfile, daftarWilayah } from "@/lib/profile";
import { currentFarmer, requireUser } from "../session";

export const metadata: Metadata = { title: "Profil Petani | AgriTrade Agent" };

export default async function Profil() {
  const { userId, email, name, hasPassword } = await requireUser();
  const [profil, lokasi, komoditas] = await Promise.all([
    getProfile(userId),
    daftarWilayah(),
    knownCommodities(),
  ]);

  let cuaca = { kota: profil?.admin2 ?? "", suhu: "", desc: "Cuaca belum tersedia" };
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
          };
      }
    } catch {
      // BMKG/cache tidak tersedia: widget tetap tampil tanpa angka karangan.
    }
  }

  // Gagal baca stok: form tampil tanpa keterangan stok.
  const petaniStok = profil ? await currentFarmer() : null;
  const stok = petaniStok ? await muatPanen(petaniStok.id).then(stokBebas, () => null) : null;

  return (
    <ProfilPetani
      akun={{ email, name }}
      hasPassword={hasPassword}
      profil={profil && { ...profil, crops: profil.crops.map((c) => ({ ...c, stokKg: stok?.get(c.commodity.trim().toLowerCase()) })) }}
      lokasi={lokasi}
      komoditas={hasilTani(komoditas)}
      cuaca={cuaca}
    />
  );
}
