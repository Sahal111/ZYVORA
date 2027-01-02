import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import * as prospek from "../lib/prospek";
import { decideApproval, hashParams } from "./approvals";
import { TOOLS, callTool, type ToolContext } from "./registry";
import { sendOffer } from "./tools/offers";

const RUN = "00000000-0000-4000-8000-000000000001";
const OTHER_RUN = "00000000-0000-4000-8000-000000000002";
const OFFER = 1;
const FID = "00000000-0000-4000-8000-0000000000f1";
const ctx: ToolContext = { farmerId: FID, runId: RUN };

type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    buyer_prospects: [{ id: 1, farmer_id: FID, name: "Pasar Induk A", commodity: "Chili (red, curly)", status: "aktif", phone: "081234567890", need_date: "2999-01-01" }],
    harvest_lots: [{ id: 1, farmer_id: FID, commodity: "Chili (red, curly)", status: "siap", volume_kg: 100000 }],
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
    prospect_offers: [
      {
        id: OFFER,
        farmer_id: FID,
        prospect_id: 1,
        run_id: RUN,
        commodity: "Chili (red, curly)",
        volume_kg: 2000,
        price_per_kg: 70000,
        need_date: "2999-01-01",
        message: "halo",
        status: "persetujuan",
        is_current: true,
      },
    ],
    approvals: [],
  };
  setSupabaseForTests(fakeSupabase(t));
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
    expect(t.prospect_offers.filter((o) => o.status === "disetujui" || o.status === "terkirim")).toHaveLength(0);
    expect(t.prospect_offers[0].status).toBe("persetujuan");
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

  it("disetujui: penawaran berstatus disetujui tetapi belum terkirim, run berjalan lagi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    expect(t.agent_runs[0].status).toBe("running");
    const r = await send();
    expect(r.ok).toBe(true);
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(1);
    expect(t.prospect_offers.filter((o) => o.status === "terkirim")).toHaveLength(0);
    expect(t.prospect_offers[0].status).toBe("disetujui");
    expect(t.prospect_offers[0].approved_at).toBeTruthy();
    expect(t.prospect_offers[0].sent_at ?? null).toBeNull();
  });

  it("tidak bisa disetujui dua kali", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    await send();
    const again = await send();
    expect(again.ok).toBe(false);
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(1);
  });

  it("ditolak: tidak disetujui, tidak diminta ulang, run rejected", async () => {
    await decideApproval(await awaitingId(), { decision: "reject" });
    expect(t.agent_runs[0].status).toBe("rejected");
    const r = await send();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.awaitingApprovalId).toBeUndefined();
    expect(t.prospect_offers.filter((o) => o.status === "disetujui" || o.status === "terkirim")).toHaveLength(0);
    expect(t.approvals).toHaveLength(1);
  });

  it("isi penawaran berubah setelah disetujui: persetujuan batal, minta lagi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    t.prospect_offers[0].price_per_kg = 10000; // diubah setelah disetujui
    const r = await send();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.awaitingApprovalId).toBeTruthy();
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);
    expect(t.approvals).toHaveLength(2);
  });

  it("diedit petani: harga baru tersimpan di penawaran dan itulah yang disetujui", async () => {
    await decideApproval(await awaitingId(), {
      decision: "edit",
      pricePerKg: 65000,
    });
    expect(t.prospect_offers[0].price_per_kg).toBe(65000);
    expect(t.approvals[0].status).toBe("edited");
    const r = await send();
    expect(r.ok).toBe(true);
    expect(t.prospect_offers[0].price_per_kg).toBe(65000);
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

  it("kegagalan memperbarui penawaran membatalkan seluruh keputusan", async () => {
    const id = await awaitingId();
    t.prospect_offers[0].status = "disetujui";
    await expect(decideApproval(id, { decision: "reject" })).rejects.toThrow(
      "offer_changed_before_decision",
    );
    expect(t.approvals[0].status).toBe("pending");
    expect(t.agent_runs[0].status).toBe("awaiting_approval");
  });

  it("penawaran sudah ditutup trigger: tetap bisa ditolak, tidak bisa diedit", async () => {
    const id = await awaitingId();
    t.prospect_offers[0].status = "ditolak";
    await expect(decideApproval(id, { decision: "edit", pricePerKg: 1000 })).rejects.toThrow("offer_changed_before_decision");
    await decideApproval(id, { decision: "reject" });
    expect(t.approvals[0].status).toBe("rejected");
    expect(t.agent_runs[0].status).toBe("rejected");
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

  it("sudah disetujui di halaman Penawaran: agen tidak memprosesnya lagi", async () => {
    await decideApproval(await awaitingId(), { decision: "approve" });
    t.prospect_offers[0].status = "disetujui";
    expect((await send()).ok).toBe(false);
  });
});

describe("sendOffer (T-034): pagar sendiri, di luar gerbang", () => {
  it("tanpa persetujuan: ditolak, tidak ada yang ditulis", async () => {
    await expect(sendOffer(OFFER, RUN, ctx.farmerId)).rejects.toThrow(
      /Persetujuan tidak cocok/,
    );
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);
    expect(t.prospect_offers[0].status).toBe("persetujuan");
  });

});

describe("create_offer_draft", () => {
  const args = {
    prospectId: 1,
    commodity: "Chili (red, curly)",
    volumeKg: 2000,
    pricePerKg: 40000,
  };
  it("menulis draft di run ini dan menandai harga di bawah minimal petani", async () => {
    t.agent_runs[0].input_text = "buat draf 2000 kg harga 40.000";
    const r = await callTool("create_offer_draft", args, ctx);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result).toMatchObject({ belowFarmerMin: true, priceSource: "petani", buyer: "Pasar Induk A" });
    expect(t.prospect_offers[1]).toMatchObject({ run_id: RUN, status: "persetujuan", price_per_kg: 40000 });
    expect(t.prospect_offers[1].message).toContain("40.000");
  });
  it("menolak harga karangan dan estimasi usang; menerima estimasi segar, format singkat, dan harga minimal", async () => {
    t.agent_runs[0].input_text = "buat draf 2000 kg cabai";
    t.agent_steps = [
      {
        run_id: RUN,
        seq: 1,
        kind: "tool_result",
        tool_name: "estimate_net_return",
        result: { response: { output: { commodity: "Chili (red, curly)", usang: true, ranking: [{ suggestedPrice: 60000 }] } } },
      },
    ];
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 88888 }, ctx)).toMatchObject({
      ok: false,
      error: expect.stringContaining("tidak berasal dari"),
    });
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 60000 }, ctx)).toMatchObject({
      ok: false,
      error: expect.stringContaining("tidak berasal dari"),
    });
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 2000 }, ctx)).toMatchObject({
      ok: false,
      error: expect.stringContaining("tidak berasal dari"),
    });
    expect(t.prospect_offers).toHaveLength(1);

    t.agent_steps[0].result.response.output.usang = false;
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 60000 }, ctx)).toMatchObject({
      ok: true,
      result: { priceSource: "estimasi" },
    });
    // Satu kota lama tidak membatalkan kota lain yang datanya masih baru.
    Object.assign(t.agent_steps[0].result.response.output, {
      usang: true,
      ranking: [{ suggestedPrice: 61000, usang: true }, { suggestedPrice: 62000, usang: false }],
    });
    t.prospect_offers.length = 1;
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 61000 }, ctx)).toMatchObject({ ok: false });
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 62000 }, ctx)).toMatchObject({
      ok: true,
      result: { priceSource: "estimasi" },
    });
    t.agent_runs[0].input_text = "tawarkan harga 40rb/kg";
    expect(await callTool("create_offer_draft", args, ctx)).toMatchObject({
      ok: true,
      result: { priceSource: "petani" },
    });
    expect(await callTool("create_offer_draft", { ...args, pricePerKg: 50000 }, ctx)).toMatchObject({
      ok: true,
      result: { priceSource: "minimal" },
    });
  });
  it("estimasi Cabai Merah Keriting sah untuk draf Cabai Merah, bukan untuk komoditas lain", async () => {
    t.agent_runs[0].input_text = "buat draf cabai";
    t.buyer_prospects[0].commodity = "Cabai Merah";
    t.agent_steps = [{ run_id: RUN, seq: 1, kind: "tool_result", tool_name: "estimate_net_return",
      result: { response: { output: { commodity: "Cabai Merah Keriting", usang: false, ranking: [{ suggestedPrice: 61000 }] } } } }];
    const draf = { ...args, commodity: "Cabai Merah", volumeKg: 10, pricePerKg: 61000 };
    const r = await callTool("create_offer_draft", draf, ctx);
    expect(r.ok ? "" : r.error).not.toContain("tidak berasal dari");
    t.buyer_prospects[0].commodity = "Beras";
    expect(await callTool("create_offer_draft", { ...draf, commodity: "Beras" }, ctx)).toMatchObject({ ok: false });
  });
  it("komoditas beda dengan kebutuhan pembeli: ditolak sebelum draf ditulis", async () => {
    t.buyer_prospects[0].commodity = "Beras";
    const r = await callTool("create_offer_draft", args, ctx);
    expect(r).toMatchObject({ ok: false, error: expect.stringContaining("membutuhkan Beras") });
    expect(t.prospect_offers).toHaveLength(1);
  });
  it("stok tidak cukup: ditolak sebelum draf ditulis", async () => {
    t.harvest_lots = [];
    const r = await callTool("create_offer_draft", args, ctx);
    expect(r.ok).toBe(false);
    expect(t.prospect_offers).toHaveLength(1);
  });
  it("pembeli tidak ada: galat, tidak menulis apa pun", async () => {
    const r = await callTool(
      "create_offer_draft",
      { ...args, prospectId: 99 },
      ctx,
    );
    expect(r.ok).toBe(false);
    expect(t.prospect_offers).toHaveLength(1);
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

describe("list_buyers", () => {
  it("pembeli tanpa kontak tetap dikenali, dengan alasannya", async () => {
    t.buyer_prospects.push({ id: 2, farmer_id: FID, name: "test bug 3", status: "berminat", phone: null, email: null });
    const r = await callTool("list_buyers", {}, ctx);
    expect(r).toMatchObject({ result: { buyers: [{ name: "Pasar Induk A", phone: "081234567890" }], tidakBisaDitawari: [{ name: "test bug 3", alasan: "belum ada kontak" }] } });
  });
});

describe("search_buyers", () => {
  afterEach(() => vi.restoreAllMocks());

  it("memakai lokasi profil bila admin2 kosong dan mengembalikan daftar pembeli terbaru", async () => {
    const spy = vi.spyOn(prospek, "cariProspek").mockResolvedValueOnce({ ok: true, wilayah: "TASIKMALAYA" });
    const r = await callTool("search_buyers", { commodity: "Chili (red, curly)" }, ctx);
    expect(spy).toHaveBeenCalledWith(FID, "TASIKMALAYA", "Chili (red, curly)", true);
    expect(r).toMatchObject({
      ok: true,
      result: {
        wilayah: "TASIKMALAYA",
        commodity: "Chili (red, curly)",
        foundNew: true,
        buyers: [{ name: "Pasar Induk A" }],
      },
    });
  });

  it("menerima admin2 yang dikenal dan menolak wilayah tidak dikenal sebelum memanggil Apify", async () => {
    t.markets = [{ admin1: "JAWA BARAT", admin2: "KOTA BANDUNG" }];
    const spy = vi.spyOn(prospek, "cariProspek").mockResolvedValueOnce({ ok: true, wilayah: "KOTA BANDUNG" });
    const buruk = await callTool("search_buyers", { commodity: "Chili (red, curly)", admin2: "KABUPATEN BANDUNG" }, ctx);
    expect(buruk.ok).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    const ok = await callTool("search_buyers", { commodity: "Chili (red, curly)", admin2: "KOTA BANDUNG" }, ctx);
    expect(ok).toMatchObject({ ok: true, result: { wilayah: "KOTA BANDUNG", foundNew: true } });
    expect(spy).toHaveBeenCalledWith(FID, "KOTA BANDUNG", "Chili (red, curly)", false);
  });

  it("hasil kosong bukan galat; kuota/token gagal diteruskan sebagai galat", async () => {
    vi.spyOn(prospek, "cariProspek")
      .mockResolvedValueOnce({ ok: false, galat: "Tidak ada calon pembeli baru ditemukan." })
      .mockResolvedValueOnce({ ok: false, galat: "Batas 5 pencarian per hari sudah tercapai. Coba lagi besok." });
    const kosong = await callTool("search_buyers", { commodity: "Chili (red, curly)" }, ctx);
    expect(kosong).toMatchObject({ ok: true, result: { foundNew: false, note: "Tidak ada calon pembeli baru ditemukan.", buyers: [{ name: "Pasar Induk A" }] } });
    const habis = await callTool("search_buyers", { commodity: "Chili (red, curly)" }, ctx);
    expect(habis).toMatchObject({ ok: false, error: expect.stringContaining("Batas 5") });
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

describe("draf dari giliran sebelumnya", () => {
  const UID = "user-1";
  beforeEach(() => {
    t.agent_runs = [
      { id: OTHER_RUN, user_id: UID, status: "completed" },
      { id: RUN, user_id: UID, status: "running", parsed: { lanjutanDari: OTHER_RUN } },
    ];
    t.prospect_offers[0].run_id = OTHER_RUN;
  });

  it("list_buyers memberi offerId, send_offer tetap menunggu persetujuan", async () => {
    const list = await callTool("list_buyers", {}, ctx);
    expect(list).toMatchObject({ ok: true, result: { buyers: [{ drafObrolanIni: [{ offerId: OFFER }] }] } });
    await decideApproval(await awaitingId(), { decision: "approve" });
    expect(t.prospect_offers[0]).toMatchObject({ run_id: RUN, status: "persetujuan" });
    expect((await send()).ok).toBe(true);
    expect(t.prospect_offers[0].status).toBe("disetujui");
    expect(await callTool("list_buyers", {}, ctx)).toMatchObject({ result: { buyers: [{ drafObrolanIni: [{ offerId: OFFER, status: "disetujui" }] }] } });
  });

  it("harga dari pesan petani di giliran sebelumnya tetap sah", async () => {
    t.agent_runs[0].input_text = "jual 100 kg harga 88.000";
    t.agent_runs[1].input_text = "ke Pasar Induk A aja";
    t.prospect_offers = [];
    const r = await callTool("create_offer_draft", { prospectId: 1, commodity: "Chili (red, curly)", volumeKg: 100, pricePerKg: 88000 }, ctx);
    expect(r).toMatchObject({ ok: true, result: { priceSource: "petani" } });
  });

  it("draf dari obrolan lain diambil: kartu lama ditutup, kartu baru menunggu tombol petani", async () => {
    t.agent_runs[1].parsed = { lanjutanDari: null };
    t.agent_runs[0].status = "awaiting_approval";
    t.approvals.push({ id: "a", run_id: OTHER_RUN, action: "send_offer", status: "pending", params: { offerId: OFFER } });
    expect((await send()).ok).toBe(false);
    expect(t.prospect_offers[0]).toMatchObject({ run_id: RUN, status: "persetujuan" });
    expect(t.approvals[0].status).toBe("rejected");
    expect(t.agent_runs[0].status).toBe("rejected");
    expect(t.approvals[1]).toMatchObject({ run_id: RUN, status: "pending" });
  });

  it("stok kurang: kartu lama tidak ditutup", async () => {
    t.approvals.push({ id: "a", run_id: OTHER_RUN, action: "send_offer", status: "pending", params: { offerId: OFFER } });
    t.prospect_offers[0].volume_kg = 10_000_000;
    expect((await send()).ok).toBe(false);
    expect(t.approvals[0].status).toBe("pending");
    expect(t.prospect_offers[0].run_id).toBe(OTHER_RUN);
  });

  it("list_buyers bisa disaring per komoditas", async () => {
    expect(await callTool("list_buyers", { komoditas: "Beras" }, ctx)).toMatchObject({ ok: true, result: { buyers: [] } });
  });

  it.each([
    ["run milik akun lain", () => (t.agent_runs[0].user_id = "user-2")],
  ])("%s: draf tidak dipindah", async (_n, siapkan) => {
    siapkan();
    expect((await send()).ok).toBe(false);
    expect(t.prospect_offers[0].run_id).toBe(OTHER_RUN);
  });
});
