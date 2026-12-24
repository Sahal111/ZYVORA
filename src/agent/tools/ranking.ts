import { rankDestinations } from "../../lib/pricing";
import { getFarmerMinPrice, getSettings, listBuyers } from "./context";
import { getPriceSnapshot } from "./prices";

// ---------- TOOL: estimate_net_return ----------
// Harga, ongkos, asumsi, dan harga minimal petani diambil SERVER dari database, bukan dari model,
// supaya angka uang tidak bisa dikarang. Ongkos angkut dirata-rata hanya dari pembeli yang muat
// volume (menutup B-03). Kota tanpa pembeli yang muat dilaporkan, tidak diperingkat.
export async function estimateNetReturn(
  input: { commodity: string; admin2List: string[]; volumeKg: number },
  farmerId: string,
) {
  const [settings, minPrice, snap, buyers] = await Promise.all([
    getSettings(),
    getFarmerMinPrice(farmerId, input.commodity),
    getPriceSnapshot({
      commodity: input.commodity,
      admin2List: input.admin2List,
    }),
    listBuyers({ admin2List: input.admin2List, volumeKg: input.volumeKg }),
  ]);

  const destinations = snap.prices.flatMap((p) => {
    const fitting = buyers.filter((b) => b.admin2 === p.admin2 && b.fitsVolume);
    if (!fitting.length) return [];
    const transportPerKg =
      fitting.reduce((sum, b) => sum + Number(b.transport_cost_per_kg), 0) /
      fitting.length;
    return [{ admin2: p.admin2, retailPrice: p.avgPrice, transportPerKg }];
  });

  return {
    priceDate: snap.date,
    volumeKg: input.volumeKg,
    farmerMinPrice: minPrice,
    ranking: rankDestinations(destinations, minPrice, settings),
    noBuyerFitsVolume: snap.prices
      .map((p) => p.admin2)
      .filter((a) => !destinations.some((d) => d.admin2 === a)),
    noPriceData: snap.missing,
    assumptions: {
      shrinkagePct: settings.shrinkagePct,
      wholesaleFactor: settings.wholesaleFactor,
    },
    note: "INDIKATIF. Memakai asumsi susut, faktor grosir, dan ongkos angkut dummy; bukan janji pendapatan.",
  };
}
