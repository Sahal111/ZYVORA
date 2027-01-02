import { beforeEach, expect, it, vi } from "vitest";
import { setSupabaseForTests } from "../lib/supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { jalankanProaktif, peserta, saring } from "./proaktif";
import { callTool } from "./registry";

const FID = "00000000-0000-4000-8000-0000000000f1";
const UID = "00000000-0000-4000-8000-0000000000a1";
const K = "Chili (red, curly)";
let t: Record<string, Record<string, any>[]>;

beforeEach(() => {
  t = {
    farmers: [{ id: FID, user_id: UID, name: "Pak Dedi", min_price_idr: 50000 }],
    harvest_lots: [{ id: 1, farmer_id: FID, commodity: K, status: "siap", volume_kg: 500 }],
    buyer_prospects: [{ id: 1, farmer_id: FID, commodity: K, status: "aktif", phone: "081234567890" }],
    prospect_offers: [],
    agent_runs: [],
    price_observations: [{ id: 1, commodity: K }],
  };
  setSupabaseForTests(fakeSupabase(t));
});

const jawab = () => async () => ({ role: "model", parts: [{ text: "ok" }] });

it("stok + pembeli berkontak = dikerjakan sekali sehari, ditandai [Otomatis]", async () => {
  expect((await jalankanProaktif(UID, jawab)).status).toBe("completed");
  expect(t.agent_runs[0].input_text).toMatch(/^\[Otomatis\]/);
  expect((await jalankanProaktif(UID, jawab)).status).toBe("dilewati");
  expect(t.agent_runs).toHaveLength(1);
});

it("run gagal boleh diulang", async () => {
  const gagal = () => async () => {
    throw new Error("kuota");
  };
  expect((await jalankanProaktif(UID, gagal)).status).toBe("failed");
  expect((await jalankanProaktif(UID, jawab)).status).toBe("completed");
});

it.each([
  ["stok habis", () => (t.harvest_lots = [])],
  ["pembeli tanpa kontak", () => (t.buyer_prospects[0].phone = null)],
  ["penawaran masih terbuka", () => t.prospect_offers.push({ farmer_id: FID, commodity: K, is_current: true, status: "terkirim" })],
  ["persetujuan menunggu", () => {
    t.agent_runs.push({ id: "x", user_id: UID, status: "awaiting_approval", input_text: "a", created_at: "2000-01-01" });
    t.prospect_offers.push({ farmer_id: FID, run_id: "x", commodity: "lain", status: "persetujuan" });
  }],
])("dilewati: %s", async (_n, ubah) => {
  ubah();
  setSupabaseForTests(fakeSupabase(t));
  expect(await saring(FID, UID)).toHaveProperty("lewati");
});

it("persetujuan yang penawarannya sudah ditutup tidak menahan agen", async () => {
  t.agent_runs.push({ id: "x", user_id: UID, status: "awaiting_approval", input_text: "a", created_at: "2000-01-01" });
  t.prospect_offers.push({ farmer_id: FID, run_id: "x", commodity: K, is_current: true, status: "ditolak" });
  expect(await saring(FID, UID)).toHaveProperty("komoditas");
});

it("run otomatis tidak bisa memanggil Apify", async () => {
  t.agent_runs.push({ id: "r1", input_text: "[Otomatis] jual" });
  const r = await callTool("search_buyers", { commodity: K }, { farmerId: FID, runId: "r1" });
  expect(r).toMatchObject({ ok: false, error: expect.stringContaining("otomatis") });
});

it("email hanya saat menunggu persetujuan; gagal kirim tidak menggagalkan run", async () => {
  const db = fakeSupabase(t);
  db.auth = { admin: { getUserById: async () => ({ data: { user: { email: "a@b.c" } }, error: null }) } };
  setSupabaseForTests(db);
  const kirim = vi.fn().mockRejectedValue(Object.assign(new Error("x"), { code: "EAUTH" }));
  expect((await jalankanProaktif(UID, jawab, 20, kirim)).status).toBe("completed");
  expect(kirim).not.toHaveBeenCalled();

  t.agent_runs.length = 0;
  t.prospect_offers.length = 0;
  let giliran = 0;
  const ajukan = () => async () => {
    if (giliran++) return { role: "model", parts: [{ text: "menunggu" }] };
    const run = t.agent_runs[0].id;
    t.prospect_offers.push({ id: 1, farmer_id: FID, prospect_id: 1, run_id: run, commodity: K, volume_kg: 100, price_per_kg: 60000, message: "halo", status: "persetujuan", is_current: true });
    return { role: "model", parts: [{ functionCall: { name: "send_offer", args: { offerId: 1 } } }] };
  };
  const r = await jalankanProaktif(UID, ajukan, 20, kirim);
  expect(r).toEqual({ status: "awaiting_approval", alasan: `${K}, email gagal: EAUTH` });
  expect(kirim).toHaveBeenCalledWith("a@b.c", K);
});

it("peserta: semua petani berakun, kecuali yang mematikan", async () => {
  t.farmers.push(
    { id: "2", user_id: "b", settings: { ai: { proaktif: false } } },
    { id: "3", user_id: "c", settings: { privasi: { lokasi: false } } },
    { id: "4", user_id: null },
  );
  setSupabaseForTests(fakeSupabase(t));
  expect(await peserta()).toEqual([UID, "c"]);
  expect(await peserta(["b", "c"])).toEqual(["c"]);
});
