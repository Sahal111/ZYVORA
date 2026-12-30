import { beforeEach, expect, it } from "vitest";
import { setSupabaseForTests } from "../lib/supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { jalankanProaktif, saring } from "./proaktif";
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
  ["persetujuan menunggu", () => t.agent_runs.push({ id: "x", user_id: UID, status: "awaiting_approval", input_text: "a", created_at: "2000-01-01" })],
])("dilewati: %s", async (_n, ubah) => {
  ubah();
  setSupabaseForTests(fakeSupabase(t));
  expect(await saring(FID, UID)).toHaveProperty("lewati");
});

it("run otomatis tidak bisa memanggil Apify", async () => {
  t.agent_runs.push({ id: "r1", input_text: "[Otomatis] jual" });
  const r = await callTool("search_buyers", { commodity: K }, { farmerId: FID, runId: "r1" });
  expect(r).toMatchObject({ ok: false, error: expect.stringContaining("otomatis") });
});
