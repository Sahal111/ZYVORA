import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import { decideApproval, hashParams } from "./approvals";
import { TOOLS, callTool, type ToolContext } from "./registry";
import { sendOffer } from "./tools/offers";

const RUN = "00000000-0000-4000-8000-000000000001";
const OTHER_RUN = "00000000-0000-4000-8000-000000000002";
const OFFER = "11111111-1111-4111-8111-111111111111";
const FID = "00000000-0000-4000-8000-0000000000f1";
const ctx: ToolContext = { farmerId: FID, runId: RUN };

type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    agent_runs: [{ id: RUN, status: "running" }],
    buyers: [{ id: 1, name: "Pasar Induk A" }],
    price_observations: [{ id: 1, commodity: "Chili (red, curly)" }],
    farmers: [
      {
        id: FID,
        name: "Pak Dedi (dummy)",
        admin2: "TASIKMALAYA",
        adm4_code: null,
        min_price_idr: 50000,
      },
    ],
    offers: [
      {
        id: OFFER,
        run_id: RUN,
        buyer_id: 1,
        commodity: "Chili (red, curly)",
        volume_kg: 2000,
        price_per_kg: 70000,
        status: "draft",
      },
    ],
    approvals: [],
    outbox: [],
  };
  setSupabaseForTests(fakeSupabase(t, { outbox: "offer_id" }));
});

const send = (c: ToolContext = ctx) =>
  callTool("send_offer", { offerId: OFFER }, c);
const awaitingId = async () => {
  const r = await send();
  if (r.ok || !r.awaitingApprovalId)
    throw new Error("harus menunggu persetujuan");
  return r.awaitingApprovalId;
};

describe("gerbang persetujuan send_offer", () => {
  it("tanpa persetujuan: berhenti, tidak ada outbox, run awaiting_approval", async () => {
    const r = await send();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.awaitingApprovalId).toBeTruthy();
    expect(t.outbox).toHaveLength(0);
    expect(t.offers[0].status).toBe("draft");
    expect(t.agent_runs[0].status).toBe("awaiting_approval");
    expect(t.approvals).toHaveLength(1);
    expect(t.approvals[0]).toMatchObject({
      status: "pending",
      action: "send_offer",
      risk: "high",
    });
    expect(t.approvals[0].params).toMatchObject({
      pricePerKg: 70000,
      farmerMinPrice: 50000,
      buyerName: "Pasar Induk A",
    });
  });

  it("dipanggil lagi saat menunggu: tidak membuat persetujuan kedua", async () => {
    const id = await awaitingId();
    const r = await send();
    expect(r.ok === false && r.awaitingApprovalId).toBe(id);
    expect(t.approvals).toHaveLength(1);
  });

  it("disetujui: terkirim ke outbox, penawaran sent, run berjalan lagi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    expect(t.agent_runs[0].status).toBe("running");
    const r = await send();
    expect(r.ok).toBe(true);
    expect(t.outbox).toHaveLength(1);
    expect(t.outbox[0]).toMatchObject({
      offer_id: OFFER,
      channel: "whatsapp_simulasi",
    });
    expect(t.offers[0].status).toBe("sent");
  });

  it("tidak bisa terkirim dua kali", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    await send();
    const again = await send();
    expect(again.ok).toBe(false);
    expect(t.outbox).toHaveLength(1);
  });

  it("ditolak: tidak terkirim, tidak diminta ulang, run rejected", async () => {
    await decideApproval(await awaitingId(), { decision: "reject" });
    expect(t.agent_runs[0].status).toBe("rejected");
    const r = await send();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.awaitingApprovalId).toBeUndefined();
    expect(t.outbox).toHaveLength(0);
    expect(t.approvals).toHaveLength(1);
  });

  it("isi penawaran berubah setelah disetujui: persetujuan batal, minta lagi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    t.offers[0].price_per_kg = 10000; // diubah setelah disetujui
    const r = await send();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.awaitingApprovalId).toBeTruthy();
    expect(t.outbox).toHaveLength(0);
    expect(t.approvals).toHaveLength(2);
  });

  it("diedit petani: harga baru tersimpan di penawaran dan itulah yang terkirim", async () => {
    await decideApproval(await awaitingId(), {
      decision: "edit",
      pricePerKg: 65000,
    });
    expect(t.offers[0].price_per_kg).toBe(65000);
    expect(t.approvals[0].status).toBe("edited");
    const r = await send();
    expect(r.ok).toBe(true);
    expect(t.outbox[0].payload.pricePerKg).toBe(65000);
  });

  it("edit dengan harga tidak sah ditolak", async () => {
    const id = await awaitingId();
    await expect(
      decideApproval(id, { decision: "edit", pricePerKg: 0 }),
    ).rejects.toThrow();
    await expect(
      decideApproval(id, { decision: "edit", pricePerKg: NaN }),
    ).rejects.toThrow();
    expect(t.approvals[0].status).toBe("pending");
  });

  it("keputusan kedua pada persetujuan yang sama ditolak", async () => {
    const id = await awaitingId();
    await decideApproval(id, { decision: "approve" });
    await expect(decideApproval(id, { decision: "reject" })).rejects.toThrow(
      /sudah diputuskan/,
    );
  });

  it("penawaran milik run lain tidak bisa dikirim", async () => {
    const r = await send({ ...ctx, runId: OTHER_RUN });
    expect(r.ok).toBe(false);
    expect(t.approvals).toHaveLength(0);
  });

  it("tanpa runId: ditolak", async () => {
    const r = await send({ farmerId: ctx.farmerId });
    expect(r.ok).toBe(false);
    expect(t.approvals).toHaveLength(0);
  });

  it("pagar terakhir: outbox sudah berisi penawaran ini, kirim gagal dan penawaran tetap draft", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    t.outbox.push({ offer_id: OFFER });
    const r = await send();
    expect(r.ok).toBe(false);
    expect(t.offers[0].status).toBe("draft");
    expect(t.outbox).toHaveLength(1);
  });
});

describe("sendOffer (T-034): pagar sendiri, di luar gerbang", () => {
  it("tanpa persetujuan: ditolak, tidak ada yang ditulis", async () => {
    await expect(sendOffer(OFFER, RUN, ctx.farmerId)).rejects.toThrow(
      /Persetujuan tidak cocok/,
    );
    expect(t.outbox).toHaveLength(0);
    expect(t.offers[0].status).toBe("draft");
  });

  it("isi berubah di antara cek hash dan tulis: fungsi atomik menolak, tidak setengah jadi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    const fake = fakeSupabase(t, { outbox: "offer_id" });
    const rpc = fake.rpc;
    fake.rpc = (n: string, a: any) => {
      t.offers[0].price_per_kg = 1; // diubah pihak lain tepat setelah cek hash
      return rpc(n, a);
    };
    setSupabaseForTests(fake);
    await expect(sendOffer(OFFER, RUN, ctx.farmerId)).rejects.toThrow(
      /Gagal mengirim/,
    );
    expect(t.outbox).toHaveLength(0);
    expect(t.offers[0].status).toBe("draft");
  });
});

describe("create_offer_draft", () => {
  const args = {
    buyerId: 1,
    commodity: "Chili (red, curly)",
    volumeKg: 2000,
    pricePerKg: 40000,
  };
  it("menulis draft di run ini dan menandai harga di bawah minimal petani", async () => {
    const r = await callTool("create_offer_draft", args, ctx);
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(r.result).toMatchObject({
        status: "draft",
        belowFarmerMin: true,
        buyer: "Pasar Induk A",
      });
    expect(t.offers).toHaveLength(2);
    expect(t.offers[1]).toMatchObject({
      run_id: RUN,
      status: "draft",
      price_per_kg: 40000,
    });
  });
  it("pembeli tidak ada: galat, tidak menulis apa pun", async () => {
    const r = await callTool(
      "create_offer_draft",
      { ...args, buyerId: 99 },
      ctx,
    );
    expect(r.ok).toBe(false);
    expect(t.offers).toHaveLength(1);
  });
  it("tanpa runId: ditolak", async () => {
    expect(
      (
        await callTool("create_offer_draft", args, {
          farmerId: ctx.farmerId,
        })
      ).ok,
    ).toBe(false);
  });
});

describe("registri", () => {
  it("setiap tool berisiko tinggi punya approvalParams", () => {
    for (const tool of TOOLS.filter((x) => x.risk === "high"))
      expect(tool.approvalParams).toBeTypeOf("function");
  });
  it("hash tidak bergantung urutan kunci, tetapi bergantung isi", () => {
    expect(hashParams({ a: 1, b: { c: 2, d: 3 } })).toBe(
      hashParams({ b: { d: 3, c: 2 }, a: 1 }),
    );
    expect(hashParams({ a: 1 })).not.toBe(hashParams({ a: 2 }));
  });
});
