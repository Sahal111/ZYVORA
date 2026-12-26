export type DokumenBukti = {
  prePhoto: boolean;
  loadPhoto: boolean;
  handoverProof: boolean;
  buyerConfirm: boolean;
};

export type KunciBukti = keyof DokumenBukti;

export type JenisKalender =
  | "Panen"
  | "Kesiapan"
  | "Persiapan"
  | "Pengambilan"
  | "Pengiriman"
  | "Penerimaan";

export type AcaraKalender = {
  id: string;
  day: number;
  dateLabel: string;
  title: string;
  commodity: string;
  volume: string;
  location: string;
  type: JenisKalender;
  status: string;
  refType: "panen" | "persiapan" | "pengiriman" | "riwayat";
  refId: string;
};

export type JadwalPanen = {
  id: string;
  commodity: string;
  location: string;
  area: string;
  estDate: string;
  estVol: string;
  actDate: string;
  actVol: string;
  status: string;
};

export type TahapanPersiapan = { label: string; done: boolean };

export type PersiapanPesanan = {
  id: string;
  dealId: string;
  buyer: string;
  commodity: string;
  grade: string;
  totalVol: number;
  readyVol: number;
  pendingVol: number;
  sortir: string;
  packing: string;
  storage: string;
  deadline: string;
  status: string;
  steps: TahapanPersiapan[];
};

export type RiwayatStatus = { time: string; text: string };

export type PengirimanAktif = {
  id: string;
  dealId: string;
  buyer: string;
  commodity: string;
  volume: string;
  origin: string;
  destination: string;
  departDate: string;
  etaDate: string;
  transport: string;
  cost: string;
  status: string;
  docs: DokumenBukti;
  timeline: RiwayatStatus[];
};

export type RiwayatPengiriman = {
  id: string;
  period: string;
  buyer: string;
  commodity: string;
  volume: string;
  shipDate: string;
  recvDate: string;
  cost: number;
  status: string;
  proof: string;
  dealId?: string;
  origin?: string;
  transport?: string;
  docs?: DokumenBukti;
};

export type DataJadwal = {
  calendarEvents: AcaraKalender[];
  harvestSchedules: JadwalPanen[];
  prepOrders: PersiapanPesanan[];
  activeShipments: PengirimanAktif[];
  historyShipments: RiwayatPengiriman[];
};

export type DetailJadwal = {
  title: string;
  eyebrow: string;
  pesanan: { kesepakatan: string; pembeli: string; komoditas: string; volume: string };
  jadwal: { panen: string; persiapan: string; pengambilan: string; pengiriman: string };
  distribusi: { asal: string; tujuan: string; transport: string; biaya: string };
  docs: DokumenBukti;
  timeline: RiwayatStatus[] | null;
  shipmentId: string | null;
};

export type InputJadwal = {
  komoditas: string;
  lokasi: string;
  tanggal: string;
  volume: number;
};

export const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const BULAN_SINGKAT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function labelTanggal(tanggal: string, singkat = false): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  return `${hari} ${(singkat ? BULAN_SINGKAT : NAMA_BULAN)[bulan - 1]} ${tahun}`;
}

export function geserBulan(bulanTahun: string, langkah: number): string {
  const [tahun, bulan] = bulanTahun.split("-").map(Number);
  const tanggal = new Date(Date.UTC(tahun, bulan - 1 + langkah, 1));
  return `${tanggal.getUTCFullYear()}-${String(tanggal.getUTCMonth() + 1).padStart(2, "0")}`;
}

const DATA_AWAL: DataJadwal = {
  calendarEvents: [
    { id: "CAL-01", day: 24, dateLabel: "24 Desember 2026", title: "Pengiriman #SHP-0012 Berangkat", commodity: "Cabai Rawit Merah", volume: "500 kg", location: "Garut -> Bandung", type: "Pengiriman", status: "Dalam perjalanan", refType: "pengiriman", refId: "SHP-0012" },
    { id: "CAL-02", day: 24, dateLabel: "24 Desember 2026", title: "Sortir & Kemas #ORD-0012", commodity: "Cabai Rawit Merah", volume: "500 kg", location: "Gudang Garut Blok A", type: "Persiapan", status: "Dalam persiapan", refType: "persiapan", refId: "ORD-0012" },
    { id: "CAL-03", day: 24, dateLabel: "24 Desember 2026", title: "Pengambilan #SHP-0013 oleh Armada", commodity: "Tomat Sayur", volume: "200 kg", location: "Garut — Blok C", type: "Pengambilan", status: "Siap dikirim", refType: "pengiriman", refId: "SHP-0013" },
    { id: "CAL-04", day: 25, dateLabel: "25 Desember 2026", title: "Panen Tomat Sayur", commodity: "Tomat Sayur", volume: "450 kg", location: "Garut — Blok C", type: "Panen", status: "Siap dipanen", refType: "panen", refId: "HVT-001" },
    { id: "CAL-05", day: 25, dateLabel: "25 Desember 2026", title: "Perkiraan Tiba #SHP-0012", commodity: "Cabai Rawit Merah", volume: "500 kg", location: "Bandung, Jawa Barat", type: "Penerimaan", status: "Dalam perjalanan", refType: "pengiriman", refId: "SHP-0012" },
    { id: "CAL-06", day: 26, dateLabel: "26 Desember 2026", title: "Kesiapan Stok Bawang Merah", commodity: "Bawang Merah", volume: "300 kg", location: "Gudang Garut Blok B", type: "Kesiapan", status: "Sebagian siap", refType: "persiapan", refId: "ORD-0011" },
    { id: "CAL-07", day: 27, dateLabel: "27 Desember 2026", title: "Pengambilan Pesanan #ORD-0011", commodity: "Bawang Merah", volume: "300 kg", location: "Garut -> Bekasi", type: "Pengambilan", status: "Dijadwalkan", refType: "pengiriman", refId: "SHP-0014" },
    { id: "CAL-08", day: 28, dateLabel: "28 Desember 2026", title: "Panen Cabai Rawit", commodity: "Cabai Rawit Merah", volume: "500 kg", location: "Garut — Blok A", type: "Panen", status: "Mendekati jadwal", refType: "panen", refId: "HVT-002" },
    { id: "CAL-09", day: 28, dateLabel: "28 Desember 2026", title: "Batas Kesiapan #ORD-0012", commodity: "Cabai Rawit Merah", volume: "500 kg", location: "Gudang Garut Blok A", type: "Kesiapan", status: "Dalam persiapan", refType: "persiapan", refId: "ORD-0012" },
    { id: "CAL-10", day: 30, dateLabel: "30 Desember 2026", title: "Panen Bawang Merah", commodity: "Bawang Merah", volume: "600 kg", location: "Garut — Blok B", type: "Panen", status: "Direncanakan", refType: "panen", refId: "HVT-003" },
    { id: "CAL-11", day: 22, dateLabel: "22 Desember 2026", title: "Panen Kentang Granola Selesai", commodity: "Kentang Granola", volume: "1.000 kg", location: "Garut — Cikajang", type: "Panen", status: "Selesai dipanen", refType: "panen", refId: "HVT-004" },
    { id: "CAL-12", day: 23, dateLabel: "23 Desember 2026", title: "Pengiriman #SHP-0011 Tiba", commodity: "Kentang Granola", volume: "1.000 kg", location: "Jakarta Timur", type: "Penerimaan", status: "Tiba di tujuan", refType: "pengiriman", refId: "SHP-0011" },
  ],
  harvestSchedules: [
    { id: "HVT-001", commodity: "Tomat Sayur", location: "Garut — Blok C", area: "0,6 ha", estDate: "25 Des 2026", estVol: "450 kg", actDate: "—", actVol: "—", status: "Siap dipanen" },
    { id: "HVT-002", commodity: "Cabai Rawit", location: "Garut — Blok A", area: "0,8 ha", estDate: "28 Des 2026", estVol: "500 kg", actDate: "—", actVol: "—", status: "Mendekati jadwal" },
    { id: "HVT-003", commodity: "Bawang Merah", location: "Garut — Blok B", area: "0,7 ha", estDate: "30 Des 2026", estVol: "600 kg", actDate: "—", actVol: "—", status: "Direncanakan" },
    { id: "HVT-004", commodity: "Kentang Granola", location: "Garut — Cikajang", area: "1,2 ha", estDate: "22 Des 2026", estVol: "1.000 kg", actDate: "22 Des 2026", actVol: "980 kg", status: "Selesai dipanen" },
    { id: "HVT-005", commodity: "Cabai Merah Keriting", location: "Garut — Blok D", area: "0,5 ha", estDate: "26 Des 2026", estVol: "400 kg", actDate: "—", actVol: "—", status: "Tertunda" },
  ],
  prepOrders: [
    {
      id: "ORD-0012",
      dealId: "#OFF-0012",
      buyer: "Distributor A · Pasar Induk Caringin",
      commodity: "Cabai Rawit Merah",
      grade: "Grade A · Petik Pagi",
      totalVol: 500,
      readyVol: 300,
      pendingVol: 200,
      sortir: "Sortir ukuran & bebas busuk (60%)",
      packing: "Keranjang ventilasi 25 kg",
      storage: "Gudang Garut Blok A",
      deadline: "28 Desember 2026",
      status: "Dalam persiapan",
      steps: [
        { label: "Panen selesai", done: true },
        { label: "Pemeriksaan kualitas", done: true },
        { label: "Sortir hasil panen", done: true },
        { label: "Pengemasan", done: false },
        { label: "Siap diserahkan", done: false },
      ],
    },
    {
      id: "ORD-0011",
      dealId: "#OFF-0011",
      buyer: "Distributor B · UD Berkah Bumi",
      commodity: "Bawang Merah",
      grade: "Grade B · Kering Askip",
      totalVol: 300,
      readyVol: 200,
      pendingVol: 100,
      sortir: "Pembersihan kulit luar & ukuran seragam",
      packing: "Karung jaring 20 kg",
      storage: "Gudang Garut Blok B",
      deadline: "27 Desember 2026",
      status: "Sebagian siap",
      steps: [
        { label: "Panen selesai", done: true },
        { label: "Pemeriksaan kualitas", done: true },
        { label: "Sortir hasil panen", done: false },
        { label: "Pengemasan", done: false },
        { label: "Siap diserahkan", done: false },
      ],
    },
    {
      id: "ORD-0013",
      dealId: "#OFF-0014",
      buyer: "Distributor C · CV Tani Makmur",
      commodity: "Tomat Sayur",
      grade: "Grade A · Segar",
      totalVol: 200,
      readyVol: 200,
      pendingVol: 0,
      sortir: "Selesai 100%",
      packing: "Peti kayu berlapis kertas",
      storage: "Area Muat Garut",
      deadline: "24 Desember 2026",
      status: "Siap dikirim",
      steps: [
        { label: "Panen selesai", done: true },
        { label: "Pemeriksaan kualitas", done: true },
        { label: "Sortir hasil panen", done: true },
        { label: "Pengemasan", done: true },
        { label: "Siap diserahkan", done: true },
      ],
    },
  ],
  activeShipments: [
    {
      id: "SHP-0012",
      dealId: "#OFF-0012",
      buyer: "Distributor A · Pasar Induk Caringin",
      commodity: "Cabai Rawit Merah",
      volume: "500 kg",
      origin: "Garut, Jawa Barat",
      destination: "Bandung, Jawa Barat",
      departDate: "24 Desember 2026",
      etaDate: "25 Desember 2026",
      transport: "Pick-up L300 · D 8412 XY",
      cost: "Rp450.000",
      status: "Dalam perjalanan",
      docs: { prePhoto: true, loadPhoto: true, handoverProof: false, buyerConfirm: false },
      timeline: [
        { time: "23 Des · 16:00", text: "Dijadwalkan dari kesepakatan #OFF-0012" },
        { time: "24 Des · 06:30", text: "Barang selesai dimuat (Foto muat tersimpan)" },
        { time: "24 Des · 07:15", text: "Dalam perjalanan menuju Bandung" },
      ],
    },
    {
      id: "SHP-0011",
      dealId: "#OFF-0010",
      buyer: "PT Segar Nusantara",
      commodity: "Kentang Granola",
      volume: "1.000 kg",
      origin: "Garut, Jawa Barat",
      destination: "Jakarta Timur, DKI Jakarta",
      departDate: "22 Desember 2026",
      etaDate: "23 Desember 2026",
      transport: "Truk Engkel Box · B 9120 KPA",
      cost: "Rp950.000",
      status: "Tiba di tujuan",
      docs: { prePhoto: true, loadPhoto: true, handoverProof: true, buyerConfirm: false },
      timeline: [
        { time: "22 Des · 08:00", text: "Berangkat dari Garut" },
        { time: "23 Des · 09:40", text: "Tiba di gudang PT Segar Nusantara" },
        { time: "23 Des · 10:05", text: "Menunggu konfirmasi penerimaan pembeli" },
      ],
    },
    {
      id: "SHP-0013",
      dealId: "#OFF-0014",
      buyer: "Distributor C · CV Tani Makmur",
      commodity: "Tomat Sayur",
      volume: "200 kg",
      origin: "Garut, Jawa Barat",
      destination: "Tasikmalaya, Jawa Barat",
      departDate: "24 Desember 2026",
      etaDate: "24 Desember 2026",
      transport: "GrandMax Box · Z 8201 DA",
      cost: "Rp260.000",
      status: "Siap dikirim",
      docs: { prePhoto: true, loadPhoto: false, handoverProof: false, buyerConfirm: false },
      timeline: [{ time: "24 Des · 08:00", text: "Persiapan selesai, menunggu armada" }],
    },
    {
      id: "SHP-0009",
      dealId: "#OFF-0011",
      buyer: "Distributor B · UD Berkah Bumi",
      commodity: "Bawang Merah",
      volume: "300 kg",
      origin: "Garut, Jawa Barat",
      destination: "Bekasi, Jawa Barat",
      departDate: "21 Desember 2026",
      etaDate: "22 Desember 2026",
      transport: "Pick-up Box · D 8821 ZP",
      cost: "Rp520.000",
      status: "Bermasalah",
      docs: { prePhoto: true, loadPhoto: true, handoverProof: false, buyerConfirm: false },
      timeline: [
        { time: "21 Des · 09:00", text: "Berangkat dari Garut" },
        { time: "21 Des · 17:30", text: "Kendala cuaca & jalan macet di Cileunyi" },
      ],
    },
  ],
  historyShipments: [
    { id: "SHP-0008", period: "Des 2026", buyer: "PT Segar Nusantara", commodity: "Kentang Granola", volume: "800 kg", shipDate: "15 Des 2026", recvDate: "16 Des 2026", cost: 780000, status: "Diterima pembeli", proof: "Lengkap (Foto + TTD)" },
    { id: "SHP-0007", period: "Des 2026", buyer: "Distributor A · Pasar Induk Caringin", commodity: "Cabai Rawit Merah", volume: "400 kg", shipDate: "10 Des 2026", recvDate: "11 Des 2026", cost: 390000, status: "Diterima pembeli", proof: "Lengkap (Foto + TTD)" },
    { id: "SHP-0006", period: "Nov 2026", buyer: "CV Tani Makmur", commodity: "Tomat Sayur", volume: "250 kg", shipDate: "24 Nov 2026", recvDate: "24 Nov 2026", cost: 220000, status: "Diterima pembeli", proof: "Lengkap (Foto + TTD)" },
    { id: "SHP-0005", period: "Nov 2026", buyer: "UD Berkah Bumi", commodity: "Bawang Merah", volume: "180 kg", shipDate: "18 Nov 2026", recvDate: "—", cost: 180000, status: "Dibatalkan", proof: "Dibatalkan sebelum muat" },
  ],
};

export function buatDataJadwalAwal(): DataJadwal {
  return structuredClone(DATA_AWAL);
}

export type Kesepakatan = { id: number; buyer: string; commodity: string; volume: number; needDate: string | null };

// Kesepakatan yang belum ada di jadwal menjadi persiapan pesanan.
export function gabungKesepakatan(data: DataJadwal, sepakat: Kesepakatan[]): DataJadwal {
  const ada = new Set([...data.prepOrders, ...data.activeShipments, ...data.historyShipments].map((x) => x.dealId));
  // isiStok di sini juga membetulkan data tersimpan yang sudah tercentang semua.
  const hasil = { ...data, prepOrders: data.prepOrders.map(isiStok), calendarEvents: [...data.calendarEvents] };
  for (const k of sepakat) {
    const dealId = `#OFF-${String(k.id).padStart(4, "0")}`;
    if (ada.has(dealId)) continue;
    const id = `ORD-${String(k.id).padStart(4, "0")}`;
    hasil.prepOrders.push({
      id, dealId, buyer: k.buyer, commodity: k.commodity, grade: "-", totalVol: k.volume, readyVol: 0, pendingVol: k.volume,
      sortir: "-", packing: "-", storage: "-", deadline: k.needDate ?? "-", status: "Belum dimulai",
      steps: ["Panen", "Sortir", "Timbang", "Kemas", "Siap muat"].map((label) => ({ label, done: false })),
    });
    if (k.needDate) {
      const day = Number(k.needDate.slice(8, 10));
      hasil.calendarEvents.push({
        id: `CAL-${id}`, day, dateLabel: labelTanggal(k.needDate), title: `Persiapan ${dealId}`, commodity: k.commodity,
        volume: `${k.volume} kg`, location: k.buyer, type: "Persiapan", status: "Belum dimulai", refType: "persiapan", refId: id,
      });
    }
  }
  return hasil;
}

function isiStok(order: PersiapanPesanan): PersiapanPesanan {
  if (!order.steps.every((s) => s.done)) return order;
  return { ...order, readyVol: order.totalVol, pendingVol: 0 };
}

export function statusPersiapan(jumlahSelesai: number): string {
  if (jumlahSelesai === 5) return "Siap dikirim";
  if (jumlahSelesai >= 3) return "Dalam persiapan";
  if (jumlahSelesai > 0) return "Sebagian siap";
  return "Belum dimulai";
}

export function hitungKpi(data: DataJadwal) {
  const { harvestSchedules, prepOrders, activeShipments } = data;
  return {
    panenMendatang: harvestSchedules.filter((h) => h.status !== "Selesai dipanen" && h.status !== "Dibatalkan").length,
    mendekatiPanen: harvestSchedules.filter((h) => ["Siap dipanen", "Mendekati jadwal"].includes(h.status)).length,
    dalamPersiapan: prepOrders.filter((o) => ["Dalam persiapan", "Sebagian siap"].includes(o.status)).length,
    sedangBerjalan: activeShipments.filter((s) => s.status === "Dalam perjalanan").length,
    tungguKonfirmasi: activeShipments.filter((s) => s.status === "Tiba di tujuan").length,
    bermasalah: activeShipments.filter((s) => ["Bermasalah", "Dibatalkan"].includes(s.status)).length,
  };
}

export function perbaruiTahapanPersiapan(data: DataJadwal, id: string, indeks: number, selesai: boolean): DataJadwal {
  return {
    ...data,
    prepOrders: data.prepOrders.map((order) => {
      if (order.id !== id) return order;
      const steps = order.steps.map((step, i) => (i === indeks ? { ...step, done: selesai } : step));
      const status = statusPersiapan(steps.filter((s) => s.done).length);
      return isiStok({ ...order, steps, status, readyVol: 0, pendingVol: order.totalVol });
    }),
  };
}

export function ubahBuktiPengiriman(data: DataJadwal, id: string, kunci: KunciBukti, nilai: boolean): DataJadwal {
  return {
    ...data,
    activeShipments: data.activeShipments.map((s) => {
      if (s.id !== id) return s;
      const docs = { ...s.docs, [kunci]: nilai };
      return { ...s, docs, status: docs.handoverProof && docs.buyerConfirm ? "Diterima pembeli" : s.status };
    }),
  };
}

export function kirimPesanan(data: DataJadwal, id: string, tanggal: string): DataJadwal {
  const order = data.prepOrders.find((o) => o.id === id);
  if (!order || !order.steps.every((s) => s.done)) return data;
  const shipmentId = id.replace("ORD", "SHP");
  const kirim: PengirimanAktif = {
    id: shipmentId, dealId: order.dealId, buyer: order.buyer, commodity: order.commodity, volume: `${order.totalVol} kg`,
    origin: order.storage, destination: order.buyer, departDate: labelTanggal(tanggal, true), etaDate: "-", transport: "-", cost: "-",
    status: "Dalam perjalanan",
    docs: { prePhoto: false, loadPhoto: false, handoverProof: false, buyerConfirm: false },
    timeline: [{ time: labelTanggal(tanggal, true), text: "Dikirim oleh petani" }],
  };
  return {
    ...data,
    prepOrders: data.prepOrders.filter((o) => o.id !== id),
    activeShipments: [kirim, ...data.activeShipments],
    calendarEvents: data.calendarEvents.map((e) =>
      e.refType === "persiapan" && e.refId === id
        ? { ...e, day: Number(tanggal.slice(8, 10)), dateLabel: labelTanggal(tanggal), title: `Pengiriman ${order.dealId}`, type: "Pengiriman", status: kirim.status, refType: "pengiriman", refId: shipmentId }
        : e,
    ),
  };
}

export function selesaikanPengiriman(data: DataJadwal, id: string, tanggal: string): DataJadwal {
  const s = data.activeShipments.find((x) => x.id === id);
  if (!s || s.status !== "Diterima pembeli") return data;
  const [, bulan, tahun] = labelTanggal(tanggal, true).split(" ");
  const arsip: RiwayatPengiriman = {
    id: s.id, dealId: s.dealId, period: `${bulan} ${tahun}`, buyer: s.buyer, commodity: s.commodity, volume: s.volume,
    shipDate: s.departDate, recvDate: labelTanggal(tanggal, true), cost: Number(s.cost.replace(/\D/g, "")), status: s.status,
    proof: "Serah terima & konfirmasi pembeli", origin: s.origin, transport: s.transport, docs: s.docs,
  };
  return {
    ...data,
    activeShipments: data.activeShipments.filter((x) => x.id !== id),
    historyShipments: [arsip, ...data.historyShipments],
    calendarEvents: data.calendarEvents.map((e) =>
      e.refType === "pengiriman" && e.refId === id
        ? { ...e, day: Number(tanggal.slice(8, 10)), dateLabel: labelTanggal(tanggal), title: `Diterima ${s.dealId}`, type: "Penerimaan", status: s.status, refType: "riwayat" }
        : e,
    ),
  };
}

export function tambahJadwalPanen(data: DataJadwal, input: InputJadwal): { data: DataJadwal; day: number } {
  const day = Number(input.tanggal.slice(8, 10)) || 29;
  const id = `HVT-${String(data.harvestSchedules.length + 1).padStart(3, "0")}`;
  const calId = `CAL-${String(data.calendarEvents.length + 1).padStart(2, "0")}`;
  return {
    day,
    data: {
      ...data,
      harvestSchedules: [
        {
          id,
          commodity: input.komoditas,
          location: input.lokasi,
          area: "0,5 ha",
          estDate: labelTanggal(input.tanggal, true),
          estVol: `${input.volume} kg`,
          actDate: "—",
          actVol: "—",
          status: "Direncanakan",
        },
        ...data.harvestSchedules,
      ],
      calendarEvents: [
        ...data.calendarEvents,
        {
          id: calId,
          day,
          dateLabel: labelTanggal(input.tanggal),
          title: `Panen ${input.komoditas}`,
          commodity: input.komoditas,
          volume: `${input.volume} kg`,
          location: input.lokasi,
          type: "Panen",
          status: "Direncanakan",
          refType: "panen",
          refId: id,
        },
      ],
    },
  };
}

export function buatDetail(data: DataJadwal, ref: string): DetailJadwal | null {
  const [tipe, id] = ref.split(":");
  const dasar: DetailJadwal = {
    title: `Detail #${id}`,
    eyebrow: "Detail Aktivitas",
    pesanan: { kesepakatan: "#OFF-0012", pembeli: "Distributor A · Pasar Induk Caringin", komoditas: "Cabai Rawit Merah", volume: "500 kg" },
    jadwal: { panen: "28 Des 2026", persiapan: "24 Des 2026", pengambilan: "24 Des 2026", pengiriman: "24 Des 2026" },
    distribusi: { asal: "Garut, Jawa Barat", tujuan: "Bandung, Jawa Barat", transport: "Pick-up L300 · D 8412 XY", biaya: "Rp450.000" },
    docs: { prePhoto: true, loadPhoto: true, handoverProof: false, buyerConfirm: false },
    timeline: null,
    shipmentId: null,
  };

  if (tipe === "pengiriman") {
    const s = data.activeShipments.find((x) => x.id === id);
    if (!s) return null;
    return {
      ...dasar,
      title: `Pengiriman #${s.id}`,
      eyebrow: `Status: ${s.status}`,
      pesanan: { kesepakatan: s.dealId, pembeli: s.buyer, komoditas: s.commodity, volume: s.volume },
      jadwal: { panen: "Selesai", persiapan: "Selesai", pengambilan: s.departDate, pengiriman: `${s.departDate} (ETA ${s.etaDate})` },
      distribusi: { asal: s.origin, tujuan: s.destination, transport: s.transport, biaya: s.cost },
      docs: { ...s.docs },
      timeline: s.timeline,
      shipmentId: s.id,
    };
  }

  if (tipe === "panen") {
    const h = data.harvestSchedules.find((x) => x.id === id);
    if (!h) return null;
    return {
      ...dasar,
      title: `Jadwal Panen · ${h.commodity}`,
      eyebrow: `Status: ${h.status}`,
      pesanan: { kesepakatan: "Perencanaan Lahan", pembeli: "Stok Internal Petani", komoditas: h.commodity, volume: `Est. ${h.estVol} (Aktual: ${h.actVol})` },
      jadwal: { panen: h.estDate, persiapan: "Menyusul setelah panen", pengambilan: "—", pengiriman: "—" },
      distribusi: { asal: h.location, tujuan: "Gudang Sortir Garut", transport: "Angkut Lahan", biaya: "Internal" },
      docs: { prePhoto: h.status === "Selesai dipanen", loadPhoto: false, handoverProof: false, buyerConfirm: false },
    };
  }

  if (tipe === "persiapan") {
    const p = data.prepOrders.find((x) => x.id === id);
    if (!p) return null;
    return {
      ...dasar,
      title: `Persiapan Pesanan #${p.id}`,
      eyebrow: `Status: ${p.status}`,
      pesanan: { kesepakatan: p.dealId, pembeli: p.buyer, komoditas: p.commodity, volume: `${p.totalVol} kg (Siap ${p.readyVol} kg)` },
      jadwal: { panen: "Selesai", persiapan: `Batas ${p.deadline}`, pengambilan: "Menunggu siap 100%", pengiriman: "Terjadwal setelah siap" },
      distribusi: { asal: p.storage, tujuan: "Siap Muat", transport: p.packing, biaya: "Termasuk paket" },
      docs: { prePhoto: false, loadPhoto: false, handoverProof: false, buyerConfirm: false },
    };
  }

  if (tipe === "riwayat") {
    const r = data.historyShipments.find((x) => x.id === id);
    if (!r) return null;
    return {
      ...dasar,
      title: `Arsip Pengiriman #${r.id}`,
      eyebrow: `Status Akhir: ${r.status}`,
      pesanan: { kesepakatan: r.dealId ?? r.id, pembeli: r.buyer, komoditas: r.commodity, volume: r.volume },
      jadwal: { panen: "Selesai", persiapan: "Selesai", pengambilan: r.shipDate, pengiriman: `${r.shipDate} -> ${r.recvDate}` },
      distribusi: { asal: r.origin ?? "-", tujuan: r.buyer, transport: r.transport ?? "-", biaya: r.cost ? `Rp${r.cost.toLocaleString("id-ID")}` : "-" },
      docs: r.docs ?? { prePhoto: true, loadPhoto: true, handoverProof: r.status === "Diterima pembeli", buyerConfirm: r.status === "Diterima pembeli" },
    };
  }

  return null;
}
