import { afterEach, expect, it, vi } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { kirimPesanan, perbaruiTahapanPersiapan, selesaikanPengiriman, tandaiTiba, ubahBuktiPengiriman } from "./jadwal";
import { muatJadwal, simpanJadwalDb } from "./jadwalDb";
import { setSupabaseForTests } from "./supabase";

afterEach(() => vi.useRealTimers());

const pakai = () => {
  const t = {
    prospect_offers: [{ id: 1, farmer_id: "f", commodity: "Cabai", volume_kg: 10, need_date: "2999-01-01", status: "kesepakatan" }],
    harvest_lots: [{ id: 1, farmer_id: "f", commodity: "Cabai", location: "A", status: "siap", volume_kg: 10, harvest_date: "2026-01-01", actual_date: "2026-01-01" }],
  };
  setSupabaseForTests(fakeSupabase(t, { farmer_schedules: "farmer_id" }));
};

it("G5: data buatan aplikasi diterima di tiap tahap, baris cacat ditolak", async () => {
  pakai();
  let d = await muatJadwal("f");
  expect((await simpanJadwalDb("f", { ...d, prepOrders: [{ id: "x" }] }, null)).ok).toBe(false);
  for (let i = 0; i < 5; i++) d = perbaruiTahapanPersiapan(d, "ORD-0001", i, true);
  d = kirimPesanan(d, "ORD-0001", "2026-12-27", { transport: "Pikap", biaya: 1000 });
  let r = await simpanJadwalDb("f", d, null);
  expect(r.ok).toBe(true);
  d = tandaiTiba(d, "SHP-0001", "2026-12-28");
  d = ubahBuktiPengiriman(ubahBuktiPengiriman(d, "SHP-0001", "handoverProof", true), "SHP-0001", "buyerConfirm", true);
  d = selesaikanPengiriman(d, "SHP-0001", "2026-12-28");
  expect(d.historyShipments).toHaveLength(1);
  r = await simpanJadwalDb("f", d, r.ok ? r.versi : null);
  expect(r.ok).toBe(true);
});

it("G6: simpan dari data usang ditolak", async () => {
  pakai();
  vi.useFakeTimers({ now: new Date("2026-12-27T00:00:00Z") });
  const d = await muatJadwal("f");
  const awal = await simpanJadwalDb("f", d, null);
  const v = awal.ok ? awal.versi : null;
  vi.advanceTimersByTime(1000);
  expect((await simpanJadwalDb("f", d, v)).ok).toBe(true); // tab pertama
  expect((await simpanJadwalDb("f", d, v)).ok).toBe(false); // tab kedua, versi lama
  expect((await simpanJadwalDb("f", d, null)).ok).toBe(false);
});
