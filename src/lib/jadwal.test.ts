import { describe, expect, it } from "vitest";
import {
  buatDetail,
  geserBulan,
  hitungKpi,
  perbaruiTahapanPersiapan,
  statusPersiapan,
  gabungPanen,
  ubahBuktiPengiriman,
  tandaiTiba,
  gabungKesepakatan,
  type DataJadwal,
} from "./jadwal";

// Data contoh khusus uji.
const buatData = (): DataJadwal => ({
  calendarEvents: [
    { id: "CAL-01", day: 24, dateLabel: "24 Desember 2026", title: "Pengiriman #SHP-0012", commodity: "Cabai", volume: "500 kg", location: "Bandung", type: "Pengiriman", status: "Dalam perjalanan", refType: "pengiriman", refId: "SHP-0012" },
  ],
  harvestSchedules: [
    { id: "HVT-001", commodity: "Tomat", location: "Blok C", area: "0,6 ha", estDate: "25 Des 2026", estVol: "450 kg", actDate: "—", actVol: "—", status: "Siap dipanen" },
    { id: "HVT-002", commodity: "Kentang", location: "Blok A", area: "1,2 ha", estDate: "22 Des 2026", estVol: "1.000 kg", actDate: "22 Des 2026", actVol: "980 kg", status: "Selesai dipanen" },
  ],
  prepOrders: [
    {
      id: "ORD-0012", dealId: "#OFF-0012", buyer: "Pembeli A", commodity: "Cabai", grade: "Grade A", totalVol: 500, readyVol: 300, pendingVol: 200,
      sortir: "-", packing: "-", storage: "Gudang A", deadline: "28 Desember 2026", status: "Dalam persiapan",
      steps: [true, true, false, false].map((done, i) => ({ label: `Tahap ${i + 1}`, done })),
    },
  ],
  activeShipments: [
    pengiriman("SHP-0012", "Dalam perjalanan", false),
    pengiriman("SHP-0011", "Tiba di tujuan", true),
    pengiriman("SHP-0009", "Bermasalah", false),
  ],
  historyShipments: [
    { id: "SHP-0005", period: "Nov 2026", buyer: "Pembeli B", commodity: "Bawang Merah", volume: "180 kg", shipDate: "18 Nov 2026", recvDate: "—", cost: 180000, status: "Dibatalkan", proof: "Dibatalkan sebelum muat" },
  ],
});

function pengiriman(id: string, status: string, handoverProof: boolean): DataJadwal["activeShipments"][number] {
  return {
    id, dealId: id.replace("SHP", "#OFF"), buyer: "Pembeli A", commodity: "Cabai", volume: "500 kg", origin: "Garut", destination: "Bandung",
    departDate: "24 Desember 2026", etaDate: "25 Desember 2026", transport: "Pick-up", cost: "Rp450.000", status,
    docs: { prePhoto: true, loadPhoto: true, handoverProof, buyerConfirm: false },
    timeline: [{ time: "24 Des", text: "Berangkat" }],
  };
}

describe("jadwal pengiriman", () => {
  it("menghitung KPI", () => {
    expect(hitungKpi(buatData())).toEqual({
      dalamPersiapan: 1,
      sedangBerjalan: 1,
      tungguKonfirmasi: 1,
    });
  });

  it("menentukan status persiapan dari jumlah tahapan selesai", () => {
    expect(statusPersiapan(0)).toBe("Belum dimulai");
    expect(statusPersiapan(1)).toBe("Sebagian siap");
    expect(statusPersiapan(2)).toBe("Dalam persiapan");
    expect(statusPersiapan(4)).toBe("Siap dikirim");
  });

  it("memperbarui tahapan persiapan dan statusnya", () => {
    const hasil = perbaruiTahapanPersiapan(buatData(), "ORD-0012", 2, true);
    const order = hasil.prepOrders.find((o) => o.id === "ORD-0012");
    expect(order?.steps[2].done).toBe(true);
    expect(order?.status).toBe("Dalam persiapan");
    expect(hitungKpi(hasil).dalamPersiapan).toBe(1);
  });

  it("status pengiriman menjadi diterima setelah dua bukti terakhir lengkap", () => {
    let data = buatData();
    data = ubahBuktiPengiriman(data, "SHP-0011", "buyerConfirm", true);
    expect(data.activeShipments.find((s) => s.id === "SHP-0011")?.status).toBe("Diterima pembeli");
    expect(hitungKpi(data).tungguKonfirmasi).toBe(0);
  });

  it("jadwal panen mengikuti Data Panen tanpa menggandakan entri", () => {
    const lot = { id: 3, commodity: "Tomat", location: "Blok A", status: "menunggu", volume_kg: 120, harvest_date: "2027-01-05", actual_date: null };
    const d = gabungPanen(gabungPanen(buatData(), [lot]), [lot]);
    expect(d.harvestSchedules.filter((h) => h.id === "LOT-3")).toHaveLength(1);
    expect(d.harvestSchedules.find((h) => h.id === "LOT-3")?.status).toBe("Menunggu panen");
    expect(d.harvestSchedules.length).toBe(buatData().harvestSchedules.length + 1);
    expect(d.calendarEvents.find((e) => e.id === "CAL-LOT-3")?.dateLabel).toContain("2027");
    expect(gabungPanen(d, []).harvestSchedules).toEqual(buatData().harvestSchedules);
  });

  it("menyusun detail pengiriman lengkap dengan bukti dan riwayat status", () => {
    const detail = buatDetail(buatData(), "pengiriman:SHP-0012");
    expect(detail?.title).toBe("Pengiriman #SHP-0012");
    expect(detail?.shipmentId).toBe("SHP-0012");
    expect(detail?.timeline).toHaveLength(1);
    expect(detail?.docs.buyerConfirm).toBe(false);
    const tanpaEta = buatData();
    tanpaEta.activeShipments[0].etaDate = "-";
    expect(buatDetail(tanpaEta, "pengiriman:SHP-0012")?.jadwal.pengiriman).toBe("24 Desember 2026");
    expect(buatDetail(buatData(), "panen:HVT-002")?.docs.prePhoto).toBe(true);
    const arsip = buatDetail(buatData(), "riwayat:SHP-0005");
    expect(arsip?.distribusi.biaya).toBe("Rp180.000");
    expect(arsip?.docs.buyerConfirm).toBe(false);
    expect(arsip?.eyebrow).toBe("Status Akhir: Dibatalkan");
  });
});

it("kesepakatan masuk persiapan sekali saja", async () => {
  const { gabungKesepakatan } = await import("./jadwal");
  const kosong = { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  const k = [{ id: 9, buyer: "tes F", commodity: "beras", volume: 50, needDate: "2026-12-25" }];
  const satu = gabungKesepakatan(kosong, k);
  expect(satu.prepOrders[0]).toMatchObject({ dealId: "#OFF-0009", totalVol: 50 });
  expect(satu.calendarEvents[0].day).toBe(25);
  expect(gabungKesepakatan(satu, k).prepOrders).toHaveLength(1);
  const januari = gabungKesepakatan(kosong, [{ ...k[0], id: 10, needDate: "2027-01-10" }]);
  expect(januari.calendarEvents[0].dateLabel).toBe("10 Januari 2027");
});

it("alur kirim sampai riwayat, tanpa membuat ulang pesanan", async () => {
  const { gabungKesepakatan, kirimPesanan, selesaikanPengiriman } = await import("./jadwal");
  const kosong = { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  const k = [{ id: 9, buyer: "tes F", commodity: "beras", volume: 50, needDate: "2026-12-28" }];
  let d = gabungKesepakatan(kosong, k);
  expect(kirimPesanan(d, "ORD-0009", "2026-12-26").activeShipments).toHaveLength(0);
  for (let i = 0; i < 4; i++) d = perbaruiTahapanPersiapan(d, "ORD-0009", i, true);
  expect(d.prepOrders[0]).toMatchObject({ readyVol: 50, pendingVol: 0 });
  expect(perbaruiTahapanPersiapan(d, "ORD-0009", 0, false).prepOrders[0]).toMatchObject({ readyVol: 0, pendingVol: 50 });
  d = kirimPesanan(d, "ORD-0009", "2026-12-26");
  d = tandaiTiba(d, "SHP-0009", "2026-12-27");
  d = ubahBuktiPengiriman(d, "SHP-0009", "handoverProof", true);
  d = ubahBuktiPengiriman(d, "SHP-0009", "buyerConfirm", true);
  d = selesaikanPengiriman(d, "SHP-0009", "2026-12-27");
  d = gabungKesepakatan(d, k);
  expect([d.prepOrders.length, d.activeShipments.length, d.historyShipments.length]).toEqual([0, 0, 1]);
  expect(buatDetail(d, `${d.calendarEvents[0].refType}:${d.calendarEvents[0].refId}`)?.pesanan.kesepakatan).toBe("#OFF-0009");
});

it("G9: centang bukti dilepas menurunkan status, dan tidak bisa loncat tanpa Tiba", () => {
  const centang = (d: DataJadwal, nilai: boolean) => ubahBuktiPengiriman(ubahBuktiPengiriman(d, "SHP-0012", "handoverProof", nilai), "SHP-0012", "buyerConfirm", nilai);
  const status = (d: DataJadwal) => d.activeShipments.find((s) => s.id === "SHP-0012")?.status;
  let d = centang(buatData(), true);
  expect(status(d)).toBe("Dalam perjalanan");
  d = tandaiTiba(d, "SHP-0012", "2026-12-27");
  expect(status(d)).toBe("Diterima pembeli");
  expect(status(ubahBuktiPengiriman(d, "SHP-0012", "buyerConfirm", false))).toBe("Tiba di tujuan");
});

it("tandaiTiba: hanya pengiriman yang sedang berjalan yang menjadi Tiba di tujuan", () => {
  const data = { harvestSchedules: [], prepOrders: [], activeShipments: [{ id: "a", status: "Dalam perjalanan", timeline: [], docs: {} }, { id: "b", status: "Diterima pembeli", timeline: [] }] } as unknown as DataJadwal;
  const hasil = ["a", "b"].reduce((d, id) => tandaiTiba(d, id, "2026-12-27"), data);
  expect(hasil.activeShipments.map((s) => s.status)).toEqual(["Tiba di tujuan", "Diterima pembeli"]);
  expect(hitungKpi(hasil).tungguKonfirmasi).toBe(1);
});

it("kesepakatan yang dibatalkan hilang dari persiapan, pengiriman, dan kalender; riwayat tetap", () => {
  const sepakat = [{ id: 1, buyer: "A", commodity: "Cabai", volume: 10, needDate: "2026-12-30" }];
  const kosong = { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] } as DataJadwal;
  const ada = gabungKesepakatan(kosong, sepakat);
  const batal = gabungKesepakatan({ ...ada, historyShipments: [{ dealId: "#OFF-0009" } as DataJadwal["historyShipments"][number]] }, []);
  expect([batal.prepOrders, batal.calendarEvents]).toEqual([[], []]);
  expect(batal.historyShipments).toHaveLength(1);
});

it("penerimaan wajib nama dan catatan, setelah tiba, dan masuk ke arsip", async () => {
  const { gabungKesepakatan, kirimPesanan, perbaruiTahapanPersiapan, tandaiTiba, terimaPembeli, selesaikanPengiriman } = await import("./jadwal");
  const kosong = { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  let d = gabungKesepakatan(kosong, [{ id: 9, buyer: "B", commodity: "Cabai", volume: 5, needDate: null }]);
  for (let i = 0; i < 4; i++) d = perbaruiTahapanPersiapan(d, "ORD-0009", i, true);
  d = kirimPesanan(d, "ORD-0009", "2026-12-26", { transport: "Diambil pembeli", biaya: 0, asal: "Lahan A", tujuan: "B, Demak" });
  expect(d.activeShipments[0]).toMatchObject({ origin: "Lahan A", destination: "B, Demak", cost: "Rp0" });
  expect(terimaPembeli(d, "SHP-0009", "2026-12-27", "Budi", "ok")).toBe(d); // belum tiba
  d = tandaiTiba(d, "SHP-0009", "2026-12-27");
  expect(terimaPembeli(d, "SHP-0009", "2026-12-27", " ", "ok")).toBe(d);
  d = selesaikanPengiriman(terimaPembeli(d, "SHP-0009", "2026-12-27", "Budi", "lengkap"), "SHP-0009", "2026-12-27");
  expect(d.historyShipments[0]).toMatchObject({ proof: "Diterima Budi: lengkap", destination: "B, Demak" });
  expect(buatDetail(d, "riwayat:SHP-0009")?.timeline?.map((t) => t.text)).toEqual(["Dikirim oleh petani", "Tiba di tujuan", "Diterima Budi: lengkap"]);
});

it("statusKirim mengikuti posisi barang", async () => {
  const { gabungKesepakatan, kirimPesanan, perbaruiTahapanPersiapan, statusKirim } = await import("./jadwal");
  const kosong = { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  let d = gabungKesepakatan(kosong, [{ id: 9, buyer: "B", commodity: "Cabai", volume: 5, needDate: null }]);
  expect(statusKirim(d).get("#OFF-0009")).toBe("Barang disiapkan");
  for (let i = 0; i < 4; i++) d = perbaruiTahapanPersiapan(d, "ORD-0009", i, true);
  expect(statusKirim(kirimPesanan(d, "ORD-0009", "2026-12-26")).get("#OFF-0009")).toBe("Sedang diantar");
  const { tanggalKirim } = await import("./jadwal");
  expect(tanggalKirim(d).has("#OFF-0009")).toBe(false);
  expect(tanggalKirim(kirimPesanan(d, "ORD-0009", "2026-12-26")).get("#OFF-0009")).toBe("26 Des 2026");
});

describe("tabKirim", () => {
  it("menunjuk tab tempat pesanan berada", async () => {
    const { tabKirim } = await import("./jadwal");
    expect([null, "Barang disiapkan", "Sedang diantar", "Tiba di tujuan", "Diterima pembeli", "Selesai"].map(tabKirim))
      .toEqual(["persiapan", "persiapan", "pengiriman", "pengiriman", "pengiriman", "riwayat"]);
  });
});

it("data lama: tahap Panen dibuang dan status dihitung ulang", () => {
  const data = buatData();
  data.prepOrders[0].steps = ["Panen", "Sortir", "Timbang", "Kemas", "Siap muat"].map((label) => ({ label, done: label !== "Panen" }));
  const [order] = gabungKesepakatan(data, [{ id: 12, buyer: "A", commodity: "Cabai", volume: 500, needDate: null }]).prepOrders;
  expect(order.steps.map((s) => s.label)).toEqual(["Sortir", "Timbang", "Kemas", "Siap muat"]);
  expect(order).toMatchObject({ status: "Siap dikirim", readyVol: 500, pendingVol: 0 });
});
