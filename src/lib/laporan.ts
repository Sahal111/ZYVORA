export type PeriodeLaporan = "7d" | "30d" | "q4";
export type PeriodeGrafik = "7d" | "30d" | "90d";
export type StatusPembayaran = "Lunas" | "DP 50% Terbayar";
export type FilterStatus = "all" | StatusPembayaran;

export type RingkasanPeriode = {
  label: string;
  gross: string;
  grossSub: string;
  net: string;
  netSub: string;
  volume: string;
  volumeSub: string;
  cost: string;
  costSub: string;
};

export const PERIODE_LAPORAN: Record<PeriodeLaporan, RingkasanPeriode> = {
  "7d": {
    label: "7 Hari Terakhir",
    gross: "Rp25.350.000",
    grossSub: "+6,4% dibanding pekan lalu",
    net: "Rp22.100.000",
    netSub: "Margin bersih rata-rata 87,2%",
    volume: "980 kg",
    volumeSub: "96,1% terserap tepat waktu",
    cost: "Rp1.950.000",
    costSub: "7,7% dari pendapatan kotor",
  },
  "30d": {
    label: "30 Hari (Des 2026)",
    gross: "Rp84.600.000",
    grossSub: "+14,2% dibanding periode lalu",
    net: "Rp73.150.000",
    netSub: "Margin bersih rata-rata 86,5%",
    volume: "3.420 kg",
    volumeSub: "94,8% hasil panen terserap pasar",
    cost: "Rp6.450.000",
    costSub: "7,6% dari pendapatan kotor",
  },
  q4: {
    label: "Kuartal IV 2026",
    gross: "Rp241.800.000",
    grossSub: "+21,8% dibanding Kuartal III",
    net: "Rp208.420.000",
    netSub: "Margin bersih rata-rata 86,2%",
    volume: "9.860 kg",
    volumeSub: "93,9% hasil panen terserap pasar",
    cost: "Rp18.900.000",
    costSub: "7,8% dari pendapatan kotor",
  },
};

export const PETA_PERIODE_GRAFIK: Record<PeriodeLaporan, PeriodeGrafik> = {
  "7d": "7d",
  "30d": "30d",
  q4: "90d",
};

export type TitikGrafik = {
  id: string;
  label: string;
  range: string;
  net: number;
  cost: number;
};

export type SeriGrafik = {
  note: string;
  yLabels: [string, string, string, string];
  maxVal: number;
  points: TitikGrafik[];
};

export const SERI_GRAFIK: Record<PeriodeGrafik, SeriGrafik> = {
  "7d": {
    note: "18–24 Des 2026",
    yLabels: ["6 jt", "4 jt", "2 jt", "0"],
    maxVal: 6,
    points: [
      { id: "d1", label: "18 Des", range: "18 Des 2026", net: 3.1, cost: 0.28 },
      { id: "d2", label: "19 Des", range: "19 Des 2026", net: 2.8, cost: 0.24 },
      { id: "d3", label: "20 Des", range: "20 Des 2026", net: 3.6, cost: 0.31 },
      { id: "d4", label: "21 Des", range: "21 Des 2026", net: 4.2, cost: 0.35 },
      { id: "d5", label: "22 Des", range: "22 Des 2026", net: 3.9, cost: 0.33 },
      { id: "d6", label: "23 Des", range: "23 Des 2026", net: 5.2, cost: 0.41 },
      { id: "d7", label: "24 Des", range: "24 Des 2026", net: 4.6, cost: 0.38 },
    ],
  },
  "30d": {
    note: "1–24 Des 2026",
    yLabels: ["24 jt", "16 jt", "8 jt", "0"],
    maxVal: 24,
    points: [
      { id: "w1", label: "Minggu 1", range: "01–07 Des 2026", net: 15.8, cost: 1.42 },
      { id: "w2", label: "Minggu 2", range: "08–14 Des 2026", net: 17.4, cost: 1.58 },
      { id: "w3", label: "Minggu 3", range: "15–21 Des 2026", net: 16.5, cost: 1.5 },
      { id: "w4", label: "Minggu 4", range: "22–24 Des 2026", net: 23.4, cost: 1.95 },
    ],
  },
  "90d": {
    note: "Okt–Des 2026",
    yLabels: ["80 jt", "55 jt", "30 jt", "0"],
    maxVal: 80,
    points: [
      { id: "q1", label: "Okt", range: "Oktober 2026", net: 56.4, cost: 5.1 },
      { id: "q2", label: "Nov", range: "November 2026", net: 64.2, cost: 5.85 },
      { id: "q3", label: "Des", range: "Desember 2026", net: 73.2, cost: 6.45 },
    ],
  },
};

export type Komoditas = {
  name: string;
  volume: string;
  avgPrice: string;
  net: string;
  share: string;
  pct: number;
  dot: string;
  bar: string;
};

export const KOMODITAS: Komoditas[] = [
  {
    name: "Cabai Rawit Merah",
    volume: "1.120 kg",
    avgPrice: "Rp39.200/kg",
    net: "Rp38.450.000",
    share: "52,6%",
    pct: 88,
    dot: "bg-[#3F7F20]",
    bar: "bg-gradient-to-r from-[#3F7F20] to-[#57A530]",
  },
  {
    name: "Kentang Granola",
    volume: "1.250 kg",
    avgPrice: "Rp16.000/kg",
    net: "Rp17.850.000",
    share: "24,4%",
    pct: 54,
    dot: "bg-[#252C24]",
    bar: "bg-[#252C24]",
  },
  {
    name: "Bawang Merah",
    volume: "370 kg",
    avgPrice: "Rp28.500/kg",
    net: "Rp9.530.000",
    share: "13,0%",
    pct: 40,
    dot: "bg-[#374631]",
    bar: "bg-[#374631]",
  },
  {
    name: "Tomat Sayur",
    volume: "680 kg",
    avgPrice: "Rp12.000/kg",
    net: "Rp7.320.000",
    share: "10,0%",
    pct: 32,
    dot: "bg-[#ACB3AB]",
    bar: "bg-[#ACB3AB]",
  },
];

export const PILIHAN_KOMODITAS = [
  "Cabai Rawit Merah",
  "Kentang Granola",
  "Tomat Sayur",
  "Bawang Merah",
];

export type Transaksi = {
  id: string;
  commodity: string;
  volume: string;
  buyer: string;
  gross: number;
  cost: number;
  net: number;
  status: StatusPembayaran;
  date: string;
  shipment: string;
  channel: string;
};

export const TRANSAKSI: Transaksi[] = [
  {
    id: "#OFF-0010",
    commodity: "Kentang Granola",
    volume: "1.000 kg",
    buyer: "PT Segar Nusantara · Jakarta",
    gross: 16000000,
    cost: 1150000,
    net: 14850000,
    status: "DP 50% Terbayar",
    date: "23 Des 2026",
    shipment: "#SHP-0011",
    channel: "AI Agent · Negosiasi",
  },
  {
    id: "#OFF-0009",
    commodity: "Cabai Rawit Merah",
    volume: "500 kg",
    buyer: "Distributor A · Pasar Induk Caringin",
    gross: 19500000,
    cost: 450000,
    net: 19050000,
    status: "Lunas",
    date: "21 Des 2026",
    shipment: "#SHP-0010",
    channel: "Buyer Network",
  },
  {
    id: "#OFF-0008",
    commodity: "Tomat Sayur",
    volume: "420 kg",
    buyer: "CV Tani Makmur · Bandung",
    gross: 5040000,
    cost: 380000,
    net: 4660000,
    status: "Lunas",
    date: "18 Des 2026",
    shipment: "#SHP-0009",
    channel: "WhatsApp Bisnis",
  },
  {
    id: "#OFF-0007",
    commodity: "Bawang Merah",
    volume: "370 kg",
    buyer: "UD Agro Jaya · Bekasi",
    gross: 10545000,
    cost: 720000,
    net: 9825000,
    status: "Lunas",
    date: "14 Des 2026",
    shipment: "#SHP-0008",
    channel: "AI Agent · Buyer Network",
  },
  {
    id: "#OFF-0006",
    commodity: "Cabai Rawit Merah",
    volume: "620 kg",
    buyer: "PD Sumber Segar · Bandung",
    gross: 24800000,
    cost: 920000,
    net: 23880000,
    status: "Lunas",
    date: "09 Des 2026",
    shipment: "#SHP-0007",
    channel: "Buyer Network",
  },
];

export function formatRp(n: number) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function saringKomoditas(nama: string) {
  return nama === "all" ? KOMODITAS : KOMODITAS.filter((k) => k.name === nama);
}

export function saringTransaksi(status: FilterStatus, komoditas: string) {
  return TRANSAKSI.filter((t) => {
    const cocokStatus = status === "all" || t.status === status;
    const cocokKomoditas = komoditas === "all" || t.commodity === komoditas;
    return cocokStatus && cocokKomoditas;
  });
}

export type TitikKoordinat = TitikGrafik & { x: number; yNet: number; yCost: number };

export function susunGrafik(seri: SeriGrafik, idTerpilih: string) {
  const leftX = 76;
  const rightX = 602;
  const topY = 28;
  const baseY = 166;
  const chartH = baseY - topY;
  const points = seri.points;
  const stepX = points.length > 1 ? (rightX - leftX) / (points.length - 1) : 0;
  const idAktif = points.some((p) => p.id === idTerpilih)
    ? idTerpilih
    : points[points.length - 1].id;

  const titik: TitikKoordinat[] = points.map((p, idx) => ({
    ...p,
    x: Math.round(leftX + idx * stepX),
    yNet: Math.round(baseY - (p.net / seri.maxVal) * chartH),
    yCost: Math.round(baseY - (p.cost / seri.maxVal) * chartH),
  }));

  const garisNet = titik
    .map((t, i) => `${i === 0 ? "M" : "L"} ${t.x} ${t.yNet}`)
    .join(" ");
  const areaNet = `${garisNet} L ${titik[titik.length - 1].x} ${baseY} L ${titik[0].x} ${baseY} Z`;
  const garisBiaya = titik
    .map((t, i) => `${i === 0 ? "M" : "L"} ${t.x} ${t.yCost}`)
    .join(" ");
  const terpilih = titik.find((t) => t.id === idAktif) ?? titik[titik.length - 1];

  return { titik, garisNet, areaNet, garisBiaya, idTerpilih: idAktif, terpilih };
}
