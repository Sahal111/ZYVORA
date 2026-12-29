import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import { callTool, type ToolContext } from "./registry";

const RUN = "00000000-0000-4000-8000-000000000001";
const FID = "00000000-0000-4000-8000-0000000000f1";
const COMMODITY = "Chili (red, curly)";
const ctx: ToolContext = { farmerId: FID, runId: RUN };

type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    buyer_prospects: [{ id: 1, farmer_id: FID, name: "Pasar Induk A", commodity: COMMODITY, status: "aktif", phone: "081234567890", need_date: "2999-01-01" }],
    harvest_lots: [{ id: 1, farmer_id: FID, commodity: COMMODITY, status: "siap", volume_kg: 100000 }],
    agent_runs: [{ id: RUN, status: "running", input_text: "buat draf harga 70000" }],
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
    markets: [{ id: 1, admin1: "JAWA BARAT", admin2: "KOTA BOGOR" }],
    price_observations: [{ id: 1, commodity: COMMODITY }],
    approvals: [],
  };
  setSupabaseForTests(fakeSupabase(t));
});

const draft = (prospectId = 1, volumeKg = 1000) =>
  callTool(
    "create_offer_draft",
    { prospectId, commodity: COMMODITY, volumeKg, pricePerKg: 70000 },
    ctx,
  );

describe("penawaran agen", () => {
  it("mengabaikan mode AI lama dan tetap membuat draf", async () => {
    t.farmers[0].settings = { ai: { mode: "Analisis" } };
    const r = await draft();
    expect(r.ok).toBe(true);
    expect(t.prospect_offers).toHaveLength(1);
  });

  it("pengaturan lama tidak lagi membatasi agen", async () => {
    t.farmers[0].settings = { pref: { minVol: "800 kg", regions: "Bandung" } };
    expect((await draft(1, 100)).ok).toBe(true);
    const luar = await callTool("get_price_snapshot", { commodity: COMMODITY, admin2List: ["KOTA BOGOR"] }, ctx);
    expect(luar.ok).toBe(true);
  });

  it("prospek berkontak bisa ditawari tanpa konfirmasi kebutuhan", async () => {
    Object.assign(t.buyer_prospects[0], { status: "perlu_ditinjau", need_date: null });
    const list = await callTool("list_buyers", {}, ctx);
    expect(list).toMatchObject({ ok: true, result: { buyers: [{ prospectId: 1, volumeKg: null, needDate: null }] } });
    expect((await draft()).ok).toBe(true);
    expect(t.prospect_offers[0].need_date).toBeNull();
    expect(t.prospect_offers[0].message).not.toMatch(/tanggal/);
  });

  it("kebutuhan catatan petani dipakai sebagai belum terkonfirmasi, kecuali tanggalnya lewat", async () => {
    Object.assign(t.buyer_prospects[0], { volume_kg: 250, price_per_kg: null, need_date: null });
    expect(await callTool("list_buyers", {}, ctx)).toMatchObject({ result: { buyers: [{ volumeKg: 250, pricePerKg: null, needDate: null, kebutuhanTerkonfirmasi: false }] } });
    t.buyer_prospects[0].need_date = "2000-01-01";
    expect(await callTool("list_buyers", {}, ctx)).toMatchObject({ result: { buyers: [{ volumeKg: null, needDate: null }] } });
  });

  it("prospectId karangan ditolak dengan petunjuk memanggil list_buyers", async () => {
    for (const prospectId of [16962380582846464, 999]) {
      const r = await callTool("create_offer_draft", { prospectId, commodity: COMMODITY, volumeKg: 100, pricePerKg: 30000 }, ctx);
      expect(r).toMatchObject({ ok: false, error: expect.stringContaining("list_buyers") });
    }
  });

  it("tidak berminat atau tanpa kontak tidak bisa ditawari", async () => {
    for (const ubah of [{ status: "tidak_berminat" }, { status: "aktif", phone: null }]) {
      Object.assign(t.buyer_prospects[0], ubah);
      expect(await callTool("list_buyers", {}, ctx)).toMatchObject({ result: { buyers: [] } });
      expect((await draft()).ok).toBe(false);
    }
  });

  it("mode AI lama tidak melewati gerbang persetujuan pengiriman", async () => {
    t.farmers[0].settings = { ai: { mode: "Analisis" } };
    expect((await draft()).ok).toBe(true);
    const r = await callTool("send_offer", { offerId: 1 }, ctx);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Menunggu persetujuan petani/);
    expect(t.approvals).toHaveLength(1);
    expect(t.approvals[0].status).toBe("pending");
    expect(t.prospect_offers[0].status).toBe("persetujuan");
  });
});
