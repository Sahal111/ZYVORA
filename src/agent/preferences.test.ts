import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import { callTool, type ToolContext } from "./registry";

const RUN = "00000000-0000-4000-8000-000000000001";
const FID = "00000000-0000-4000-8000-0000000000f1";
const OFFER = "11111111-1111-4111-8111-111111111111";
const COMMODITY = "Chili (red, curly)";
const ctx: ToolContext = { farmerId: FID, runId: RUN };

type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    agent_runs: [{ id: RUN, status: "running" }],
    farmers: [
      {
        id: FID,
        name: "Pak Dedi (dummy)",
        admin2: "TASIKMALAYA",
        adm4_code: null,
        min_price_idr: 50000,
        settings: null,
      },
    ],
    farmer_crops: [
      {
        farmer_id: FID,
        commodity: COMMODITY,
        est_volume_kg: 2000,
        min_price_idr: 50000,
        active: true,
      },
    ],
    buyers: [
      {
        id: 1,
        name: "Pasar Induk Bandung",
        admin2: "KOTA BANDUNG",
        min_volume_kg: 100,
        max_volume_kg: 5000,
        transport_cost_per_kg: 800,
      },
      {
        id: 2,
        name: "Pasar Induk Bogor",
        admin2: "KOTA BOGOR",
        min_volume_kg: 100,
        max_volume_kg: 5000,
        transport_cost_per_kg: 900,
      },
    ],
    price_observations: [{ id: 1, commodity: COMMODITY }],
    offers: [],
    approvals: [],
    outbox: [],
  };
  setSupabaseForTests(fakeSupabase(t, { outbox: "offer_id" }));
});

const draft = (buyerId = 1, volumeKg = 1000) =>
  callTool(
    "create_offer_draft",
    { buyerId, commodity: COMMODITY, volumeKg, pricePerKg: 70000 },
    ctx,
  );

describe("pengaturan petani dipakai agen", () => {
  it("mengabaikan mode AI lama dan tetap membuat draf", async () => {
    t.farmers[0].settings = { ai: { mode: "Analisis" } };
    const r = await draft();
    expect(r.ok).toBe(true);
    expect(t.offers).toHaveLength(1);
  });

    it("preferensi penjualan sampai ke agen", async () => {
      t.farmers[0].settings = { pref: { terms: "Bayar tunai" } };
      const profil = await callTool("get_farmer_profile", {}, ctx);
      expect(profil).toMatchObject({
        ok: true,
        result: { preferences: { terms: "Bayar tunai", channel: "WhatsApp" } },
      });
    });

    it("minimum volume menolak draf di bawah batas", async () => {
      t.farmers[0].settings = { pref: { minVol: "800 kg" } };
      const kecil = await draft(1, 500);
      expect(kecil.ok).toBe(false);
      if (!kecil.ok) expect(kecil.error).toMatch(/minimum volume/);
      expect(t.offers).toHaveLength(0);
      expect((await draft(1, 800)).ok).toBe(true);
      expect(t.offers).toHaveLength(1);
    });

  it("wilayah tujuan membatasi tool dan pembeli", async () => {
    t.farmers[0].settings = { pref: { regions: "Bandung" } };
    const luar = await callTool(
      "list_buyers",
      { admin2List: ["KOTA BOGOR"], volumeKg: 1000 },
      ctx,
    );
    expect(luar.ok).toBe(false);
    if (!luar.ok) expect(luar.error).toMatch(/preferensi tujuan/);
    expect(
      (
        await callTool(
          "list_buyers",
          { admin2List: ["KOTA BANDUNG"], volumeKg: 1000 },
          ctx,
        )
      ).ok,
    ).toBe(true);
    expect((await draft(2)).ok).toBe(false);
    expect((await draft(1)).ok).toBe(true);
    const profil = await callTool("get_farmer_profile", {}, ctx);
    expect(profil.ok).toBe(true);
    if (profil.ok)
      expect(profil.result).toMatchObject({
        destinationRegions: ["KOTA BANDUNG"],
        preferences: {
          regions: "Bandung",
          minVolumeKg: null,
        },
      });
  });

  it("mode AI lama tidak melewati gerbang persetujuan pengiriman", async () => {
    t.farmers[0].settings = { ai: { mode: "Analisis" } };
    t.offers.push({
      id: OFFER,
      run_id: RUN,
      buyer_id: 1,
      commodity: COMMODITY,
      volume_kg: 1000,
      price_per_kg: 70000,
      status: "draft",
    });
    const r = await callTool("send_offer", { offerId: OFFER }, ctx);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Menunggu persetujuan petani/);
    expect(t.approvals).toHaveLength(1);
    expect(t.approvals[0].status).toBe("pending");
    expect(t.offers[0].status).toBe("draft");
  });
});
