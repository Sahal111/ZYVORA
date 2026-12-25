import { afterEach, expect, it, vi } from "vitest";
import { cariProspek, kirimPenawaranProspek, konfirmasiKebutuhanProspek, simpanKontakProspek, ubahPenawaranProspek, ubahStatusProspek } from "./prospek";

const upsert = vi.fn(async () => ({ error: null }));
const eq = vi.fn();
const update = vi.fn(() => ({ eq: (...a: unknown[]) => (eq(...a), { eq: async (...b: unknown[]) => (eq(...b), { error: null }) }) }));
vi.mock("./supabase", () => ({ getSupabase: () => ({ from: () => ({ upsert, update }) }) }));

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
