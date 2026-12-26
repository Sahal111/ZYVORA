// Demo: "agen mini" TANPA LLM. Memanggil tool + hitungan terhadap database sungguhan.
// Jalankan: npx tsx scripts/demo_tools.ts
import "dotenv/config";
import { getPriceSnapshot, getPriceTrend } from "../src/agent/tools/prices";
import { getFarmer, getFarmerMinPrice, farmerIdByName, getSettings, listBuyers } from "../src/agent/tools/context";
import { rankDestinations } from "../src/lib/pricing";

const COMMODITY = "Cabai Merah Keriting";
const DESTINATIONS = ["KOTA BANDUNG", "KOTA JAKARTA TIMUR", "KOTA BOGOR"];
const LOCAL = "KOTA TASIKMALAYA";
const VOLUME_KG = 2000;
const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");

async function main() {
  const farmerId = await farmerIdByName("Pak Dedi (dummy)");
  const [settings, farmer, minPrice] = await Promise.all([getSettings(), getFarmer(farmerId), getFarmerMinPrice(farmerId, COMMODITY)]);
  console.log(`Petani: ${farmer.name} | minimal ${rp(minPrice)}/kg | volume ${VOLUME_KG} kg\n`);

  const trend = await getPriceTrend({ commodity: COMMODITY, months: 6, threshold: settings.spikeThreshold });
  console.log("Tren nasional (rata-rata per bulan):");
  for (const p of trend.series) console.log(`  ${p.month}  ${rp(p.price)}`);
  const s = trend.spike;
  if (s.status === "ok") {
    console.log(
      `  -> ${s.isSpike ? "LONJAKAN" : "normal"}: ${s.latestMonth} ${rp(s.latest)} vs rata-rata 2 bulan sebelumnya ${rp(s.baseline)} (${(s.changePct * 100).toFixed(1)}%)\n`,
    );
  } else {
    console.log(`  -> data kurang (${s.points} bulan)\n`);
  }

  const cities = [...DESTINATIONS, LOCAL];
  const [snap, buyers] = await Promise.all([
    getPriceSnapshot({ commodity: COMMODITY, admin2List: cities }),
    listBuyers({ admin2List: cities, volumeKg: VOLUME_KG }),
  ]);
  console.log(`Harga eceran terbaru (${snap.date}):`);
  for (const p of snap.prices) console.log(`  ${p.admin2.padEnd(20)} ${rp(p.avgPrice)}  (${p.marketCount} pasar)`);
  if (snap.missing.length) console.log(`  tidak ada data: ${snap.missing.join(", ")}`);

  const dests = snap.prices.map((p) => {
    const inCity = buyers.filter((b) => b.admin2 === p.admin2);
    const transport = inCity.length
      ? inCity.reduce((a, b) => a + Number(b.transport_cost_per_kg), 0) / inCity.length
      : 0;
    return { admin2: p.admin2, retailPrice: p.avgPrice, transportPerKg: transport };
  });

  console.log("\nPeringkat kota tujuan (INDIKATIF, memakai ASUMSI susut/faktor grosir/ongkos dummy):");
  const ranked = rankDestinations(dests, minPrice, settings);
  ranked.forEach((r, i) => {
    console.log(
      `  ${i + 1}. ${r.admin2.padEnd(20)} net ${rp(r.netPerKg)}/kg | usulan ${rp(r.suggestedPrice)}/kg` +
        (r.belowMin ? "  [PERINGATAN: di bawah harga minimal petani]" : ""),
    );
  });

  console.log(`\nPembeli yang muat ${VOLUME_KG} kg:`);
  const fits = buyers.filter((b) => b.fitsVolume);
  if (!fits.length) console.log("  (tidak ada pembeli tunggal yang muat; agen perlu memecah volume)");
  for (const b of fits) console.log(`  - ${b.name} (${b.admin2})`);
}

main().catch((e) => {
  console.error("GALAT:", e.message);
  process.exit(1);
});
