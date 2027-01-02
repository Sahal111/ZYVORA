import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Content } from "@google/genai";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import type { Model } from "../agent/runner";
import type { AuthFarmer } from "../lib/auth";
import { createApi } from "./handlers";

const FARMER = "Pak Dedi (dummy)";
const FID = "00000000-0000-4000-8000-0000000000f1";

const ME: AuthFarmer = {
  id: FID,
  name: FARMER,
  admin2: "TASIKMALAYA",
  userId: "user-1",
};
const OTHER: AuthFarmer = {
  id: "00000000-0000-4000-8000-0000000000f2",
  name: "Bu Lain (dummy)",
  admin2: "KOTA BOGOR",
  userId: "user-2",
};
type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

beforeEach(() => {
  t = {
    buyer_prospects: [{ id: 1, farmer_id: FID, name: "Pasar Induk A", commodity: "Chili (red, curly)", status: "aktif", phone: "081234567890", need_date: "2999-01-01" }],
    harvest_lots: [{ id: 1, farmer_id: FID, commodity: "Chili (red, curly)", status: "siap", volume_kg: 100000 }],
    buyers: [{ id: 1, name: "Pasar Induk A" }],
    price_observations: [{ id: 1, commodity: "Chili (red, curly)" }],
    farmers: [
      {
        id: FID,
        name: FARMER,
        admin2: "TASIKMALAYA",
        adm4_code: null,
        min_price_idr: 50000,
      },
    ],
  };
  setSupabaseForTests(fakeSupabase(t));
});

const call = (name: string, args: unknown): Content => ({
  role: "model",
  parts: [
    {
      functionCall: { name, args: args as Record<string, unknown> },
      thoughtSignature: "rahasia",
    } as any,
  ],
});
const say = (text: string): Content => ({ role: "model", parts: [{ text }] });
const offerIdFrom = (h: Content[]) =>
  (h.at(-1)!.parts![0].functionResponse!.response as any).output
    .offerId as number;

// Model tiruan: satu skrip untuk seluruh uji; hitungan giliran dibagi antar panggilan model().
function api(turns: ((h: Content[]) => Content)[], dailyRunLimit?: number) {
  let n = 0;
  const model: Model = async (h) => {
    const turn = turns[n++];
    if (!turn) throw new Error("skrip model habis");
    return turn(h);
  };
  let current: AuthFarmer | null = ME;
  const farmer = vi.fn(async () => current);
  return {
    ...createApi({ farmer, model: () => model, dailyRunLimit }),
    farmer,
    as: (f: AuthFarmer | null) => (current = f),
  };
}
const offerFlow = () => [
  () =>
    call("create_offer_draft", {
      prospectId: 1,
      commodity: "Chili (red, curly)",
      volumeKg: 2000,
      pricePerKg: 70000,
    }),
  (h: Content[]) => call("send_offer", { offerId: offerIdFrom(h) }),
  () => say("Disetujui, belum dikirim."),
];
const post = (body: unknown) =>
  new Request("http://x/api", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const ID = "00000000-0000-4000-8000-000000000000";

describe("POST /api/runs", () => {
  it("menjalankan agen dan mengembalikan runId dan hasil", async () => {
    const a = api([() => say("Halo, Pak.")]);
    const res = await a.postRun(post({ inputText: "halo" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      runId: t.agent_runs[0].id,
      status: "completed",
      text: "Halo, Pak.",
    });
    expect(a.farmer).toHaveBeenCalledTimes(1);
    expect(t.agent_runs[0].user_id).toBe("user-1");
  });

  it("balasan obrolan: tersimpan untuk obrolan sendiri, 404 untuk milik orang lain", async () => {
    const a = api([() => say("satu"), () => say("dua")]);
    const { runId } = await (await a.postRun(post({ inputText: "halo" }))).json();
    a.as(OTHER);
    expect((await a.postRun(post({ inputText: "intip", lanjutanDari: runId }))).status).toBe(404);
    expect(t.agent_runs).toHaveLength(1);
    a.as(ME);
    const balas = await (await a.postRun(post({ inputText: "lanjut", lanjutanDari: runId }))).json();
    const lihat = await (await a.getRun(new Request("http://x"), balas.runId)).json();
    expect(lihat.run.lanjutanDari).toBe(runId);
  });

  it("batas harian per akun: run ke-3 ditolak 429; run kemarin dan milik akun lain tidak dihitung", async () => {
    const now = new Date().toISOString();
    t.agent_runs = [
      { id: "r1", user_id: "user-1", created_at: now },
      { id: "r2", user_id: "user-1", created_at: now },
      { id: "r0", user_id: "user-1", created_at: "2020-01-01T00:00:00.000Z" },
      { id: "rx", user_id: "user-2", created_at: now },
    ];
    const a = api([() => say("ok")], 2);
    const res = await a.postRun(post({ inputText: "halo" }));
    expect(res.status).toBe(429);
    expect(t.agent_runs).toHaveLength(4);
    a.as(OTHER);
    expect((await a.postRun(post({ inputText: "halo" }))).status).toBe(200);
  });

  it("batas harian atomik: permintaan bersamaan tidak bisa melewati batas", async () => {
    const a = api([() => say("ok")], 1);
    const statuses = await Promise.all([
      a.postRun(post({ inputText: "pertama" })).then((r) => r.status),
      a.postRun(post({ inputText: "kedua" })).then((r) => r.status),
    ]);
    expect(statuses.sort()).toEqual([200, 429]);
    expect(t.agent_runs).toHaveLength(1);
  });

  it("body tidak sah: 400 dan tidak ada run dibuat", async () => {
    const a = api([]);
    for (const b of [
      "bukan json",
      {},
      { inputText: "   " },
      { inputText: "x".repeat(1001) },
      { inputText: 5 },
    ]) {
      expect((await a.postRun(post(b))).status).toBe(400);
    }
    expect(t.agent_runs ?? []).toHaveLength(0);
  });

  it("nama petani dari body diabaikan", async () => {
    const a = api([() => say("ok")]);
    await a.postRun(
      post({ inputText: "halo", farmerName: "Orang Lain", farmer: "x" }),
    );
    expect(t.agent_runs[0].user_id).toBe("user-1"); // dari sesi, bukan dari body
  });

  it("galat tak terduga: 500 dengan pesan umum, tanpa bocor isi galat", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const a = api([
      () => {
        throw new Error("rahasia internal");
      },
    ]);
    const res = await a.postRun(post({ inputText: "halo" }));
    expect(res.status).toBe(200); // galat model ditangkap runner: run failed, bukan 500
    expect(await res.json()).toMatchObject({ status: "failed" });
    setSupabaseForTests({
      rpc: () => {
        throw new Error("db mati: kunci rahasia");
      },
    } as any);
    const res2 = await a.postRun(post({ inputText: "halo" }));
    expect(res2.status).toBe(500);
    expect(JSON.stringify(await res2.json())).not.toContain("rahasia");
    spy.mockRestore();
  });
});

describe("alur persetujuan lewat HTTP", () => {
  it("berhenti di gerbang, GET menampilkan persetujuan, approve melanjutkan sampai selesai", async () => {
    const a = api(offerFlow());
    const first = await (
      await a.postRun(post({ inputText: "kirim penawaran harga 70000" }))
    ).json();
    expect(first.status).toBe("awaiting_approval");
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);

    const view = await (
      await a.getRun(new Request("http://x"), first.runId)
    ).json();
    expect(view.run.status).toBe("awaiting_approval");
    expect(view.approvals).toHaveLength(1);
    expect(view.approvals[0]).toMatchObject({
      id: first.approvalIds[0],
      action: "send_offer",
      status: "pending",
    });
    expect(view.offers).toHaveLength(1);
    // giliran model tidak bocor: tidak ada thought signature, hanya teks dan nama tool
    expect(JSON.stringify(view)).not.toContain("rahasia");
    expect(view.steps[0]).toMatchObject({
      kind: "message",
      toolCalls: ["create_offer_draft"],
    });

    const done = await a.postApproval(
      post({ decision: "approve" }),
      first.approvalIds[0],
    );
    expect(done.status).toBe(200);
    expect(await done.json()).toEqual({
      runId: first.runId,
      status: "completed",
      text: "Disetujui, belum dikirim.",
    });
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(1);
    expect(t.prospect_offers.filter((o) => o.status === "terkirim")).toHaveLength(0);
    expect(t.prospect_offers[0].sent_at ?? null).toBeNull();

    const after = await (
      await a.getRun(new Request("http://x"), first.runId)
    ).json();
    expect(after.offers[0].status).toBe("disetujui");
    expect(after.approvals[0].status).toBe("approved");
  });

  it("edit harga: yang dikirim memakai harga baru", async () => {
    const a = api(offerFlow());
    const first = await (await a.postRun(post({ inputText: "kirim harga 70000" }))).json();
    const res = await a.postApproval(
      post({ decision: "edit", pricePerKg: 65000 }),
      first.approvalIds[0],
    );
    expect(res.status).toBe(200);
    expect(t.prospect_offers[0].price_per_kg).toBe(65000);
  });

  it("reject: run rejected, tidak ada pengiriman, model tidak dipanggil lagi", async () => {
    const a = api(offerFlow().slice(0, 2));
    const first = await (await a.postRun(post({ inputText: "kirim harga 70000" }))).json();
    const res = await a.postApproval(
      post({ decision: "reject" }),
      first.approvalIds[0],
    );
    expect(await res.json()).toEqual({
      runId: first.runId,
      status: "rejected",
    });
    expect(t.prospect_offers.filter((o) => o.status === "disetujui" || o.status === "terkirim")).toHaveLength(0);
    expect(t.agent_runs[0].status).toBe("rejected");
  });

  it("keputusan kedua pada persetujuan yang sama: 409", async () => {
    const a = api(offerFlow());
    const first = await (await a.postRun(post({ inputText: "kirim harga 70000" }))).json();
    await a.postApproval(post({ decision: "approve" }), first.approvalIds[0]);
    const again = await a.postApproval(
      post({ decision: "reject" }),
      first.approvalIds[0],
    );
    expect(again.status).toBe(409);
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(1);
  });

  it("stok berkurang sebelum persetujuan: 409 tanpa mengubah status approval", async () => {
    const a = api(offerFlow());
    const first = await (await a.postRun(post({ inputText: "kirim harga 70000" }))).json();
    t.harvest_lots[0].volume_kg = 500;
    const res = await a.postApproval(post({ decision: "approve" }), first.approvalIds[0]);
    expect(res.status).toBe(409);
    expect(t.approvals[0].status).toBe("pending");
    expect(t.prospect_offers[0].status).toBe("persetujuan");
  });

  it("masukan tidak sah dan id tidak dikenal", async () => {
    const a = api([]);
    expect(
      (await a.postApproval(post({ decision: "approve" }), "bukan-uuid"))
        .status,
    ).toBe(400);
    expect((await a.postApproval(post({ decision: "hapus" }), ID)).status).toBe(
      400,
    );
    expect((await a.postApproval(post({ decision: "edit" }), ID)).status).toBe(
      400,
    );
    expect(
      (await a.postApproval(post({ decision: "edit", pricePerKg: -1 }), ID))
        .status,
    ).toBe(400);
    expect(
      (await a.postApproval(post({ decision: "approve" }), ID)).status,
    ).toBe(404);
    expect((await a.getRun(new Request("http://x"), ID)).status).toBe(404);
    expect((await a.getRun(new Request("http://x"), "x")).status).toBe(400);
  });
});

describe("sesi dan kepemilikan (T-032)", () => {
  it("tanpa sesi: 401 di ketiga endpoint, tidak ada run dibuat dan model tidak dipanggil", async () => {
    const a = api([]);
    a.as(null);
    expect((await a.postRun(post({ inputText: "halo" }))).status).toBe(401);
    expect((await a.getRun(new Request("http://x"), ID)).status).toBe(401);
    expect(
      (await a.postApproval(post({ decision: "approve" }), ID)).status,
    ).toBe(401);
    expect(t.agent_runs ?? []).toHaveLength(0);
  });

  it("run dan persetujuan milik orang lain: 404 dan tidak berubah", async () => {
    const a = api(offerFlow());
    const first = await (await a.postRun(post({ inputText: "kirim harga 70000" }))).json();
    a.as(OTHER);
    expect((await a.getRun(new Request("http://x"), first.runId)).status).toBe(
      404,
    );
    const res = await a.postApproval(
      post({ decision: "approve" }),
      first.approvalIds[0],
    );
    expect(res.status).toBe(404);
    expect(t.approvals[0].status).toBe("pending");
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);
    a.as(ME); // pemilik tetap bisa
    expect((await a.getRun(new Request("http://x"), first.runId)).status).toBe(
      200,
    );
  });

  it("GET: run 'running' lebih dari 10 menit dianggap gagal", async () => {
    const a = api([() => say("Halo.")]);
    const { runId } = await (await a.postRun(post({ inputText: "halo" }))).json();
    const status = async (menit: number) => {
      Object.assign(t.agent_runs[0], { status: "running", updated_at: new Date(Date.now() - menit * 60_000).toISOString() });
      return (await (await a.getRun(new Request("http://x"), runId)).json()).run.status;
    };
    expect(await status(9)).toBe("running");
    expect(await status(11)).toBe("failed");
  });

  it("galat mentah run tidak sampai ke klien", async () => {
    const a = api([]); // skrip model kosong: model() melempar "skrip model habis"
    const hasil = await (await a.postRun(post({ inputText: "halo" }))).json();
    const lihat = await (await a.getRun(new Request("http://x"), hasil.runId)).json();
    expect(hasil.status).toBe("failed");
    expect(t.agent_runs[0].error).toBe("skrip model habis");
    expect(JSON.stringify([hasil, lihat])).not.toContain("skrip model");
  });

  it("GET tidak membocorkan user_id pemilik", async () => {
    const a = api([() => say("Halo.")]);
    const { runId } = await (
      await a.postRun(post({ inputText: "halo" }))
    ).json();
    const view = await (await a.getRun(new Request("http://x"), runId)).json();
    expect(JSON.stringify(view)).not.toContain("user-1");
  });
});

describe("POST /api/runs dengan NDJSON", () => {
  it("mengalirkan kejadian tool yang nyata, ditutup baris hasil", async () => {
    const a = api([() => call("get_farmer_profile", {}), () => say("Siap.")]);
    const res = await a.postRun(
      new Request("http://x/api", {
        method: "POST",
        headers: { accept: "application/x-ndjson" },
        body: JSON.stringify({ inputText: "halo" }),
      }),
    );
    const baris = (await res.text()).trim().split("\n").map((b) => JSON.parse(b));
    expect(baris.map((b) => b.type)).toEqual(["run", "model", "tool", "tool_result", "model", "hasil"]);
    expect(baris.at(-1)).toMatchObject({ status: "completed", text: "Siap." });
    expect(JSON.stringify(baris)).not.toContain("rahasia");
  });
});
