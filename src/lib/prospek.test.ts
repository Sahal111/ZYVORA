import { afterEach, expect, it, vi } from "vitest";
import { drafPenawaranProspek, pesanPenawaran, cariProspek, daftarProspek, tambahProspek, kirimPenawaranProspek, konfirmasiKebutuhanProspek, simpanKontakProspek, tanggalButuh, ubahPenawaranProspek, ubahStatusProspek } from "./prospek";

const upsert = vi.fn(() => ({ select: async () => ({ data: [{ id: 1 }], error: null }) }));
const eq = vi.fn();
const update = vi.fn(() => ({ eq: (...a: unknown[]) => (eq(...a), { eq: async (...b: unknown[]) => (eq(...b), { error: null }) }) }));
const from = vi.fn((_t: string) => ({ upsert, update }));
vi.mock("./supabase", () => ({ getSupabase: () => ({ from }) }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("menyimpan hasil Google Maps dan melewati yang tanpa nama", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  vi.stubGlobal("fetch", async () => Response.json([{ title: "Grosir A", address: "Bogor" }, {}]));
  expect(await cariProspek(1, "Kota Bogor", "Cabai")).toEqual({ ok: true });
  expect(upsert).toHaveBeenCalledTimes(1);
  expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ name: "Grosir A", type: "Usaha" }), expect.anything());
});

it("mengubah status hanya milik petani itu dan menolak status lain", async () => {
  expect(await ubahStatusProspek(1, 7, "aktif")).toEqual({ ok: false });
  expect(update).not.toHaveBeenCalled();
  expect(await ubahStatusProspek(1, 7, "berminat")).toEqual({ ok: true });
  expect(eq.mock.calls).toEqual([["id", 7], ["farmer_id", 1]]);
});

it("menolak kebutuhan yang tidak lengkap sebelum menyentuh database", async () => {
  update.mockClear();
  for (const k of [{}, { volume_kg: "0", need_date: "2027-01-05", price_per_kg: "1" }, { volume_kg: "1", need_date: "besok", price_per_kg: "1" }, { volume_kg: "1", need_date: "2020-01-01", price_per_kg: "1" }])
    expect((await konfirmasiKebutuhanProspek(1, 7, k)).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("kebutuhan yang dicatat petani tetap berminat, belum aktif", async () => {
  const q: any = { eq: () => q, in: () => q, select: async () => ({ data: [{ id: 7 }], error: null }) };
  update.mockReturnValueOnce(q);
  const nilai = { volume_kg: "100", need_date: "2999-01-01", price_per_kg: "20000" };
  expect(await konfirmasiKebutuhanProspek(1, 7, nilai)).toEqual({ ok: true });
  expect(update).toHaveBeenCalledWith({ ...nilai, volume_kg: 100, price_per_kg: 20000, status: "berminat" });
  expect(tanggalButuh({ status: "aktif", need_date: "2999-01-01" })).toBeNull();
});

it("tidak menyimpan penawaran kosong", async () => {
  update.mockClear();
  expect((await kirimPenawaranProspek(1, 7, "   ")).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("menolak tahap penawaran liar dan kontak tidak sah", async () => {
  update.mockClear();
  for (const ke of ["terkirim", "constructor", "aktif"]) expect((await ubahPenawaranProspek(1, 7, ke)).ok).toBe(false);
  expect((await simpanKontakProspek(1, 7, { phone: "abc", email: "" })).ok).toBe(false);
  expect((await simpanKontakProspek(1, 7, { phone: "", email: "bukan-email" })).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("tahap penawaran diubah di tabel riwayat, bukan di prospek", async () => {
  from.mockClear();
  const q: any = { update: () => q, eq: () => q, in: () => q, select: async () => ({ data: [{ id: 3 }], error: null }) };
  from.mockReturnValueOnce(q);
  expect(await ubahPenawaranProspek(1, 3, "kesepakatan")).toEqual({ ok: true });
  expect(from).toHaveBeenCalledWith("prospect_offers");
});

it("status aktif lama tanpa bukti konfirmasi tidak dianggap aktif", async () => {
  const baris = (need_date: string) => ({ status: "aktif", need_date, prospect_offers: [] });
  const q: any = { select: () => q, eq: () => q, order: async () => ({ data: [baris("2020-01-01"), baris("2999-01-01")], error: null }) };
  from.mockReturnValueOnce(q);
  expect((await daftarProspek(1)).map((p) => p.status)).toEqual(["berminat", "berminat"]);
});

it("prospek ganda ditandai bukan baru", async () => {
  upsert.mockReturnValueOnce({ select: async () => ({ data: [], error: null }) });
  const isi = { name: "A", type: "Grosir", location: "Bogor", commodity: "Cabai", volume_kg: "1", source: "x" };
  expect(await tambahProspek(1, isi)).toEqual({ ok: true, baru: false });
});

it("negosiasi menyimpan balasan dan harga tawar, dan menolak tanpa balasan", async () => {
  from.mockClear();
  expect((await ubahPenawaranProspek(1, 3, "negosiasi")).ok).toBe(false);
  expect((await ubahPenawaranProspek(1, 3, "negosiasi", { reply_message: "x", counter_price: "-1" })).ok).toBe(false);
  expect(from).not.toHaveBeenCalled();
  const ubah = vi.fn();
  const q: any = { update: (v: unknown) => (ubah(v), q), eq: () => q, in: () => q, select: async () => ({ data: [{ id: 3 }], error: null }) };
  from.mockReturnValueOnce(q);
  expect((await ubahPenawaranProspek(1, 3, "negosiasi", { reply_message: "Bisa 30rb?", counter_price: "30000" })).ok).toBe(true);
  expect(ubah).toHaveBeenCalledWith({ status: "negosiasi", reply_message: "Bisa 30rb?", counter_price: 30000 });
});

it("penawaran wajib punya volume dan harga positif, dan pesan tanpa tanggal tetap wajar", async () => {
  from.mockClear();
  for (const n of [{}, { volume_kg: "0", price_per_kg: "1" }, { volume_kg: "1", price_per_kg: "-1" }]) {
    expect((await drafPenawaranProspek(1, 7, "Budi", n)).ok).toBe(false);
    expect((await kirimPenawaranProspek(1, 7, "halo", n)).ok).toBe(false);
  }
  expect(from).not.toHaveBeenCalled();
  const pesan = pesanPenawaran({ buyerName: "A", farmerName: "B", commodity: "Beras", volumeKg: 10, pricePerKg: 12000, needDate: null });
  expect(pesan).toContain("/kg. Apakah");
});
