import { dataUsang, ongkosPerKg, rankDestinations } from "../../lib/pricing";
import { listLocations } from "../../lib/profile";
import { getFarmer, getFarmerMinPrice, getSettings } from "./context";
import { cariHarga } from "./prices";

// ---------- TOOL: estimate_net_return ----------
// Harga, ongkos, asumsi, dan harga minimal petani diambil SERVER, bukan dari model,
// supaya angka uang tidak bisa dikarang. Semua kota yang punya data harga diperingkat.
export async function estimateNetReturn(
  input: { commodity: string; admin2List: string[]; volumeKg: number },
  farmerId: string,
) {
  const [settings, minPrice, snap, farmer, lokasi] = await Promise.all([
    getSettings(),
    getFarmerMinPrice(farmerId, input.commodity, false),
    cariHarga({ commodity: input.commodity, admin2List: input.admin2List }),
    getFarmer(farmerId),
    listLocations(),
  ]);

  const destinations = snap.prices.map((p) => ({
    admin2: p.admin2,
    retailPrice: p.avgPrice,
    transportPerKg: ongkosPerKg(farmer.admin2, p.admin2, [...lokasi, { admin1: farmer.admin1, admin2: farmer.admin2 }]),
  }));

  // Kota berdata lama ditandai sendiri supaya kota lain tetap bisa dipakai; usang di atas = ada yang lama.
  const lama = new Set(snap.prices.filter((p) => dataUsang(p.date)).map((p) => p.admin2));
  const usang = lama.size > 0;

  return {
    commodity: input.commodity,
    usang,
    priceDate: snap.date,
    // Tanggal tiap kota bisa berbeda (sampai 62 hari).
    oldestPriceDate: snap.prices.map((x) => x.date).sort()[0] ?? snap.date,
    volumeKg: input.volumeKg,
    farmerMinPrice: minPrice,
    ranking: rankDestinations(destinations, minPrice, settings, input.volumeKg).map((r) => ({ ...r, usang: lama.has(r.admin2) })),
    noPriceData: snap.missing,
    // Komoditas berbeda mutu: ditampilkan, tidak diperingkat.
    varianLain: snap.varianLain,
    assumptions: {
      shrinkagePct: settings.shrinkagePct,
      wholesaleFactor: settings.wholesaleFactor,
    },
    note: "INDIKATIF. Memakai ASUMSI susut, faktor grosir, dan ongkos angkut per kg; bukan janji pendapatan.",
  };
}
