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

export type Rute = { asal: string; tujuan: string; jarakKm: number | null };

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
  destination?: string;
  transport?: string;
  docs?: DokumenBukti;
  timeline?: RiwayatStatus[];
};

export type DataJadwal = {
  calendarEvents: AcaraKalender[];
  harvestSchedules: JadwalPanen[];
  prepOrders: PersiapanPesanan[];
  activeShipments: PengirimanAktif[];
  historyShipments: RiwayatPengiriman[];
  versi?: string | null; // updated_at baris tersimpan, untuk menolak simpan dari data usang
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

export type Kesepakatan = { id: number; buyer: string; commodity: string; volume: number; needDate: string | null };

export const idKesepakatan = (id: number) => `#OFF-${String(id).padStart(4, "0")}`;

// Persiapan dan pengiriman milik kesepakatan yang sudah dibatalkan dibuang dari jadwal.
function buangBatal(data: DataJadwal, sepakat: Kesepakatan[]): DataJadwal {
  const berlaku = new Set(sepakat.map((k) => idKesepakatan(k.id)));
  const batal = (x: { dealId: string }) => x.dealId.startsWith("#OFF-") && !berlaku.has(x.dealId);
  const hilang = new Set([...data.prepOrders, ...data.activeShipments].filter(batal).map((x) => x.id));
  return {
    ...data,
    prepOrders: data.prepOrders.filter((x) => !batal(x)),
    activeShipments: data.activeShipments.filter((x) => !batal(x)),
    calendarEvents: data.calendarEvents.filter((e) => !hilang.has(e.refId)),
  };
}

// Kesepakatan yang belum ada di jadwal menjadi persiapan pesanan.
export function gabungKesepakatan(simpanan: DataJadwal, sepakat: Kesepakatan[]): DataJadwal {
  const data = buangBatal(simpanan, sepakat);
  const ada = new Set([...data.prepOrders, ...data.activeShipments, ...data.historyShipments].map((x) => x.dealId));
  // isiStok di sini juga membetulkan data tersimpan yang sudah tercentang semua.
  const hasil = { ...data, prepOrders: data.prepOrders.map(tanpaTahapPanen).map(isiStok), calendarEvents: [...data.calendarEvents] };
  for (const k of sepakat) {
    const dealId = idKesepakatan(k.id);
    if (ada.has(dealId)) continue;
    const id = `ORD-${String(k.id).padStart(4, "0")}`;
    hasil.prepOrders.push({
      id, dealId, buyer: k.buyer, commodity: k.commodity, grade: "-", totalVol: k.volume, readyVol: 0, pendingVol: k.volume,
      sortir: "-", packing: "-", storage: "-", deadline: k.needDate ?? "-", status: "Belum dimulai",
      steps: ["Sortir", "Timbang", "Kemas", "Siap muat"].map((label) => ({ label, done: false })),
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

// Stok sudah dipastikan saat "Sepakat", jadi tahap "Panen" pada data tersimpan lama dibuang.
function tanpaTahapPanen(order: PersiapanPesanan): PersiapanPesanan {
  const steps = order.steps.filter((s) => s.label !== "Panen");
  if (steps.length === order.steps.length) return order;
  return { ...order, steps, status: statusPersiapan(steps.filter((s) => s.done).length) };
}

function isiStok(order: PersiapanPesanan): PersiapanPesanan {
  if (!order.steps.every((s) => s.done)) return order;
  return { ...order, readyVol: order.totalVol, pendingVol: 0 };
}

export function statusPersiapan(jumlahSelesai: number): string {
  if (jumlahSelesai === 4) return "Siap dikirim";
  if (jumlahSelesai >= 2) return "Dalam persiapan";
  if (jumlahSelesai > 0) return "Sebagian siap";
  return "Belum dimulai";
}

export function hitungKpi(data: DataJadwal) {
  const { prepOrders, activeShipments } = data;
  return {
    dalamPersiapan: prepOrders.filter((o) => ["Dalam persiapan", "Sebagian siap"].includes(o.status)).length,
    sedangBerjalan: activeShipments.filter((s) => s.status === "Dalam perjalanan").length,
    tungguKonfirmasi: activeShipments.filter((s) => s.status === "Tiba di tujuan").length,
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

// Status dihitung ulang dari bukti "tiba" dan centang, jadi bisa naik maupun turun.
function statusPengiriman(s: PengirimanAktif): string {
  if (!["Dalam perjalanan", "Tiba di tujuan", "Diterima pembeli"].includes(s.status)) return s.status;
  if (s.status !== "Tiba di tujuan" && !s.timeline.some((t) => t.text === "Tiba di tujuan")) return "Dalam perjalanan";
  return s.docs.handoverProof && s.docs.buyerConfirm ? "Diterima pembeli" : "Tiba di tujuan";
}

export function ubahBuktiPengiriman(data: DataJadwal, id: string, kunci: KunciBukti, nilai: boolean): DataJadwal {
  return {
    ...data,
    activeShipments: data.activeShipments.map((s) => {
      if (s.id !== id) return s;
      const baru = { ...s, docs: { ...s.docs, [kunci]: nilai } };
      return { ...baru, status: statusPengiriman(baru) };
    }),
  };
}

export function kirimPesanan(
  data: DataJadwal,
  id: string,
  tanggal: string,
  angkut?: {
    transport: string;
    biaya: number;
    asal?: string;
    tujuan?: string;
    eta?: string;
  },
): DataJadwal {
  const order = data.prepOrders.find((o) => o.id === id);
  if (!order || !order.steps.every((s) => s.done)) return data;
  const shipmentId = id.replace("ORD", "SHP");
  const kirim: PengirimanAktif = {
    id: shipmentId,
    dealId: order.dealId,
    buyer: order.buyer,
    commodity: order.commodity,
    volume: `${order.totalVol} kg`,
    origin: angkut?.asal || order.storage,
    destination: angkut?.tujuan || order.buyer,
    departDate: labelTanggal(tanggal, true),
    etaDate: angkut?.eta ? labelTanggal(angkut.eta, true) : "-",
    transport: angkut?.transport.trim() || "-",
    cost:
      angkut?.transport === "Diambil pembeli"
        ? "Rp0"
        : angkut && angkut.biaya > 0
          ? `Rp${angkut.biaya.toLocaleString("id-ID")}`
          : "-",
    status: "Dalam perjalanan",
    docs: {
      prePhoto: false,
      loadPhoto: false,
      handoverProof: false,
      buyerConfirm: false,
    },
    timeline: [
      { time: labelTanggal(tanggal, true), text: "Dikirim oleh petani" },
    ],
  };
  return {
    ...data,
    prepOrders: data.prepOrders.filter((o) => o.id !== id),
    activeShipments: [kirim, ...data.activeShipments],
    calendarEvents: data.calendarEvents.map((e) =>
      e.refType === "persiapan" && e.refId === id
        ? {
            ...e,
            day: Number(tanggal.slice(8, 10)),
            dateLabel: labelTanggal(tanggal),
            title: `Pengiriman ${order.dealId}`,
            type: "Pengiriman",
            status: kirim.status,
            refType: "pengiriman",
            refId: shipmentId,
          }
        : e,
    ),
  };
}

// Penerimaan dicatat petani: nama penerima dan catatan wajib, hanya setelah barang tiba.
export function terimaPembeli(data: DataJadwal, id: string, tanggal: string, nama: string, catatan: string): DataJadwal {
  const s = data.activeShipments.find((x) => x.id === id);
  if (s?.status !== "Tiba di tujuan" || !nama.trim() || !catatan.trim()) return data;
  const d = ubahBuktiPengiriman(ubahBuktiPengiriman(data, id, "handoverProof", true), id, "buyerConfirm", true);
  const text = `Diterima ${nama.trim().slice(0, 80)}: ${catatan.trim().slice(0, 300)}`;
  return { ...d, activeShipments: d.activeShipments.map((x) => (x.id === id ? { ...x, timeline: [...x.timeline, { time: labelTanggal(tanggal, true), text }] } : x)) };
}

export function tandaiTiba(data: DataJadwal, id: string, tanggal: string): DataJadwal {
  return {
    ...data,
    activeShipments: data.activeShipments.map((s) => {
      if (s.id !== id || s.status !== "Dalam perjalanan") return s;
      const tiba = { ...s, status: "Tiba di tujuan", timeline: [...s.timeline, { time: labelTanggal(tanggal, true), text: "Tiba di tujuan" }] };
      // Bukti bisa sudah dicentang sebelum barang ditandai tiba.
      return { ...tiba, status: statusPengiriman(tiba) };
    }),
  };
}

export function selesaikanPengiriman(data: DataJadwal, id: string, tanggal: string): DataJadwal {
  const s = data.activeShipments.find((x) => x.id === id);
  if (!s || s.status !== "Diterima pembeli") return data;
  const [, bulan, tahun] = labelTanggal(tanggal, true).split(" ");
  const arsip: RiwayatPengiriman = {
    id: s.id, dealId: s.dealId, period: `${bulan} ${tahun}`, buyer: s.buyer, commodity: s.commodity, volume: s.volume,
    shipDate: s.departDate, recvDate: labelTanggal(tanggal, true), cost: Number(s.cost.replace(/\D/g, "")), status: s.status,
    proof: [...s.timeline].reverse().find((t) => t.text.startsWith("Diterima "))?.text ?? "Serah terima & konfirmasi pembeli", origin: s.origin, destination: s.destination, transport: s.transport, docs: s.docs, timeline: s.timeline,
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

export type LotJadwal = { id: number; commodity: string; location: string; status: string; volume_kg: number; harvest_date: string; actual_date: string | null };

const STATUS_PANEN: Record<string, string> = { perencanaan: "Direncanakan", menunggu: "Menunggu panen", siap: "Selesai dipanen", selesai: "Selesai dipanen" };

// Jadwal panen dibaca dari Data Panen. Entri manual lama (id bukan LOT-) tetap dipertahankan.
export function gabungPanen(data: DataJadwal, lots: LotJadwal[]): DataJadwal {
  const panen: JadwalPanen[] = lots.map((l) => ({
    id: `LOT-${l.id}`, commodity: l.commodity, location: l.location, area: "-",
    estDate: labelTanggal(l.harvest_date, true), estVol: `${l.volume_kg} kg`,
    actDate: l.actual_date ? labelTanggal(l.actual_date, true) : "—",
    actVol: l.actual_date ? `${l.volume_kg} kg` : "—",
    status: STATUS_PANEN[l.status] ?? l.status,
  }));
  const acara: AcaraKalender[] = lots.map((l, i) => {
    const tanggal = l.actual_date ?? l.harvest_date;
    return {
      id: `CAL-LOT-${l.id}`, day: Number(tanggal.slice(8, 10)), dateLabel: labelTanggal(tanggal),
      title: `Panen ${l.commodity}`, commodity: l.commodity, volume: `${l.volume_kg} kg`, location: l.location,
      type: "Panen", status: panen[i].status, refType: "panen", refId: `LOT-${l.id}`,
    };
  });
  return {
    ...data,
    harvestSchedules: [...panen, ...data.harvestSchedules.filter((h) => !h.id.startsWith("LOT-"))],
    calendarEvents: [...data.calendarEvents.filter((e) => !e.id.startsWith("CAL-LOT-")), ...acara],
  };
}

export function buatDetail(data: DataJadwal, ref: string): DetailJadwal | null {
  const [tipe, id] = ref.split(":");
  const dasar: DetailJadwal = {
    title: `Detail #${id}`,
    eyebrow: "Detail Aktivitas",
    pesanan: { kesepakatan: "-", pembeli: "-", komoditas: "-", volume: "-" },
    jadwal: { panen: "-", persiapan: "-", pengambilan: "-", pengiriman: "-" },
    distribusi: { asal: "-", tujuan: "-", transport: "-", biaya: "-" },
    docs: { prePhoto: false, loadPhoto: false, handoverProof: false, buyerConfirm: false },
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
      jadwal: { panen: "Selesai", persiapan: "Selesai", pengambilan: s.departDate, pengiriman: s.etaDate && s.etaDate !== "-" ? `${s.departDate} (ETA ${s.etaDate})` : s.departDate },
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
      pesanan: {
        kesepakatan: "Perencanaan Lahan",
        pembeli: "Stok Internal Petani",
        komoditas: h.commodity,
        volume: h.actVol === "—" ? `Est. ${h.estVol}` : `Aktual: ${h.actVol}`,
      },
      jadwal: {
        panen: h.estDate,
        persiapan:
          h.actVol === "—"
            ? "Menyusul setelah panen"
            : "Menunggu pesanan pembeli",
        pengambilan: "—",
        pengiriman: "—",
      },
      distribusi: { asal: h.location, tujuan: "-", transport: "-", biaya: "-" },
      docs: {
        prePhoto: h.status === "Selesai dipanen",
        loadPhoto: false,
        handoverProof: false,
        buyerConfirm: false,
      },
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
      distribusi: { asal: p.storage, tujuan: p.buyer, transport: "-", biaya: "Diisi saat kirim" },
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
      distribusi: { asal: r.origin ?? "-", tujuan: r.destination ?? r.buyer, transport: r.transport ?? "-", biaya: r.cost ? `Rp${r.cost.toLocaleString("id-ID")}` : "-" },
      // Arsip lama belum menyimpan riwayat: susun dari yang tercatat saja.
      timeline: r.timeline ?? (r.status === "Diterima pembeli" ? [{ time: r.shipDate, text: "Dikirim oleh petani" }, { time: r.recvDate, text: r.proof }] : null),
      docs: r.docs ?? { prePhoto: true, loadPhoto: true, handoverProof: r.status === "Diterima pembeli", buyerConfirm: r.status === "Diterima pembeli" },
    };
  }

  return null;
}

// Tab Jadwal & Pengiriman tempat pesanan berada, dari nilai statusKirim.
export const tabKirim = (posisi: string | null) =>
  !posisi || posisi === "Barang disiapkan" ? "persiapan" : posisi === "Selesai" ? "riwayat" : "pengiriman";

// Tanggal barang benar-benar dikirim; yang belum dikirim tidak ada di sini.
export function tanggalKirim(data: DataJadwal) {
  return new Map<string, string>([
    ...data.activeShipments.map((s) => [s.dealId, s.departDate] as [string, string]),
    ...data.historyShipments.map((r) => [r.dealId ?? r.id, r.shipDate] as [string, string]),
  ]);
}

// Posisi barang tiap kesepakatan, untuk halaman Penawaran dan Laporan.
export function statusKirim(data: DataJadwal) {
  return new Map<string, string>([
    ...data.prepOrders.map((o) => [o.dealId, "Barang disiapkan"] as [string, string]),
    ...data.activeShipments.map((s) => [s.dealId, s.status === "Dalam perjalanan" ? "Sedang diantar" : s.status] as [string, string]),
    ...data.historyShipments.map((r) => [r.dealId ?? r.id, "Selesai"] as [string, string]),
  ]);
}
