// Logika hitungan murni (tanpa database, tanpa LLM). Mudah diuji dan dijelaskan.
// Rumus dan asumsi: lihat PROJECT.md bagian 8.5.

export type Settings = {
  shrinkagePct: number; // ASUMSI: susut bobot (0.05 = 5%)
  wholesaleFactor: number; // ASUMSI: harga grosir = eceran x faktor, jika data grosir tidak ada
  spikeThreshold: number; // ASUMSI: 0.2 = lonjakan jika naik >= 20%
  roundTo: number; // pembulatan harga usulan (Rp)
};

export const DEFAULT_SETTINGS: Settings = {
  shrinkagePct: 0.05,
  wholesaleFactor: 0.8,
  spikeThreshold: 0.2,
  roundTo: 500,
};

// shortcut: ongkos per kg hanya dibedakan sekota / seprovinsi / luar provinsi (ASUMSI); pakai jarak dari markets.latitude bila perlu lebih teliti.
export function ongkosPerKg(asal: string, tujuan: string, lokasi: { admin1: string; admin2: string }[]) {
  if (asal === tujuan) return 300;
  const provinsi = (a: string) => lokasi.find((l) => l.admin2 === a)?.admin1;
  const p = provinsi(asal);
  return p && p === provinsi(tujuan) ? 1000 : 2000;
}

export function roundToNearest(value: number, step: number): number {
  return Math.round(value / step) * step;
}

// ---------- Deteksi lonjakan ----------
export type MonthlyPoint = { month: string; price: number }; // month: "2026-11"

// Data lebih tua dari 62 hari tidak boleh tampil seolah harga yang berlaku.
export function dataUsang(tanggal: string, sekarang = Date.now()) {
  return sekarang - Date.parse(tanggal) > 62 * 86_400_000;
}

export type SpikeResult =
  | { status: "insufficient_data"; points: number }
  | {
      status: "ok";
      isSpike: boolean;
      latestMonth: string;
      latest: number;
      baseline: number; // rata-rata 2 bulan sebelumnya
      changePct: number; // 0.29 = naik 29%
    };

export function detectSpike(series: MonthlyPoint[], threshold: number): SpikeResult {
  const sorted = [...series].sort((a, b) => a.month.localeCompare(b.month));
  if (sorted.length < 3) return { status: "insufficient_data", points: sorted.length };
  const latest = sorted[sorted.length - 1];
  const prev = sorted.slice(-3, -1);
  const baseline = prev.reduce((sum, p) => sum + p.price, 0) / prev.length;
  const changePct = (latest.price - baseline) / baseline;
  return {
    status: "ok",
    isSpike: changePct >= threshold,
    latestMonth: latest.month,
    latest: latest.price,
    baseline,
    changePct,
  };
}

// ---------- Estimasi bersih dan peringkat kota tujuan ----------
export type Destination = {
  admin2: string;
  retailPrice: number;
  wholesalePrice?: number | null; // jika ada data grosir/produsen, dipakai lebih dulu
  transportPerKg: number; // ASUMSI
};

export type RankedDestination = {
  admin2: string;
  retailPrice: number;
  referencePrice: number;
  basis: "wholesale" | "retail_x_factor";
  transportPerKg: number;
  netPerKg: number; // indikatif, untuk peringkat (bukan janji pendapatan)
  netTotal?: number; // indikatif, netPerKg × volumeKg (dibulatkan ke rupiah)
  suggestedPrice: number; // max(harga minimal petani, net dibulatkan)
  belowMin: boolean | null; // null = harga minimal belum diisi; true = estimasi pasar di bawah harga minimal petani
};

export function rankDestinations(
  destinations: Destination[],
  farmerMinPrice: number | null,
  s: Settings,
  volumeKg?: number,
): RankedDestination[] {
  return destinations
    .map((d) => {
      const hasWholesale = d.wholesalePrice !== undefined && d.wholesalePrice !== null;
      const referencePrice = hasWholesale ? (d.wholesalePrice as number) : d.retailPrice * s.wholesaleFactor;
      const netPerKg = referencePrice * (1 - s.shrinkagePct) - d.transportPerKg;
      const rounded = roundToNearest(netPerKg, s.roundTo);
      return {
        admin2: d.admin2,
        retailPrice: d.retailPrice,
        referencePrice,
        basis: hasWholesale ? ("wholesale" as const) : ("retail_x_factor" as const),
        transportPerKg: d.transportPerKg,
        netPerKg,
        ...(volumeKg === undefined ? {} : { netTotal: Math.round(netPerKg * volumeKg) }),
        suggestedPrice: farmerMinPrice == null ? rounded : Math.max(farmerMinPrice, rounded),
        belowMin: farmerMinPrice == null ? null : netPerKg < farmerMinPrice,
      };
    })
    .sort((a, b) => b.netPerKg - a.netPerKg);
}

// Isian rupiah: "13.000" berarti tiga belas ribu, bukan 13.
export function angkaRupiah(v: unknown) {
  const t = String(v ?? "").trim();
  return Number(/^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "") : t || NaN);
}
