import { beforeEach, describe, expect, it } from "vitest";
import type { Content } from "@google/genai";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "../lib/supabase";
import { decideApproval } from "./approvals";
import { MAX_MODEL_CALLS, createRun, runAgent, type Model } from "./runner";

const FARMER = "Pak Dedi (dummy)";
const FID = "00000000-0000-4000-8000-0000000000f1";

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
      thoughtSignature: "sig-" + name,
    } as any,
  ],
});
const say = (text: string): Content => ({ role: "model", parts: [{ text }] });

// Model tiruan: giliran ke-n mengembalikan skrip ke-n. Riwayat yang diterima dicatat untuk diperiksa.
function scripted(turns: ((history: Content[]) => Content)[]) {
  const seen: Content[][] = [];
  const model: Model = async (history) => {
    seen.push(structuredClone(history));
    const turn = turns[seen.length - 1];
    if (!turn) throw new Error("skrip model habis");
    return turn(history);
  };
  return { model, seen };
}

// offerId dibaca dari hasil tool di riwayat, seperti yang dilakukan model sungguhan.
const offerIdFrom = (h: Content[]) =>
  (h.at(-1)!.parts![0].functionResponse!.response as any).output
    .offerId as number;

const draftArgs = {
  prospectId: 1,
  commodity: "Chili (red, curly)",
  volumeKg: 2000,
  pricePerKg: 70000,
};
const offerFlow = () =>
  scripted([
    () => call("create_offer_draft", draftArgs),
    (h) => call("send_offer", { offerId: offerIdFrom(h) }),
    () => say("Penawaran disetujui, belum dikirim."),
  ]);

describe("runAgent", () => {
  it("bentrok nomor urut dengan proses lain tidak menandai run gagal", async () => {
    setSupabaseForTests(fakeSupabase(t, { agent_steps: "seq" }));
    const runId = await createRun("tes");
    const model: Model = async () => {
      (t.agent_steps ??= []).push({ run_id: runId, seq: 1 });
      return say("ok");
    };
    expect((await runAgent(runId, FID, model)).status).toBe("failed");
    expect(t.agent_runs[0].status).toBe("running");
  });

  it("jawaban lanjutan membawa percakapan sebelumnya milik petani yang sama saja", async () => {
    const lama = (id: string, user_id: string, input_text: string, menit: number) => ({
      id, user_id, input_text, status: "completed", created_at: new Date(Date.now() - menit * 60_000).toISOString(),
    });
    t.agent_runs = [
      lama("a", "u1", "tawarkan ke Toko", 5),
      lama("b", "u2", "milik orang lain", 4),
      lama("c", "u1", "sudah basi", 90),
      { ...lama("d", "u1", "yang kedua saja", 0), status: "running" },
    ];
    t.agent_steps = [{ run_id: "a", seq: 1, kind: "message", result: say("Toko A atau Toko B?") }];
    const { model, seen } = scripted([() => say("Baik.")]);
    await runAgent("d", FID, model);
    expect(seen[0].map((c) => c.parts![0].text)).toEqual(["tawarkan ke Toko", "Toko A atau Toko B?", "yang kedua saja"]);
  });

  it("obrolan baru tidak membawa percakapan sebelumnya", async () => {
    const run = (id: string, status: string, parsed: unknown, menit: number) => ({
      id, user_id: "u1", input_text: id, status, parsed, created_at: new Date(Date.now() - menit * 60_000).toISOString(),
    });
    t.agent_runs = [run("lama", "completed", null, 5), run("baru", "running", { lanjutanDari: null }, 0)];
    t.agent_steps = [];
    const { model, seen } = scripted([() => say("Baik.")]);
    await runAgent("baru", FID, model);
    expect(seen[0].map((c) => c.parts![0].text)).toEqual(["baru"]);
  });

  it("balasan obrolan membawa rantainya walau sudah lama, tanpa bocor milik orang lain", async () => {
    const lama = (id: string, user_id: string, input_text: string, induk?: string) => ({
      id, user_id, input_text, status: "completed", parsed: induk ? { lanjutanDari: induk } : null,
      created_at: new Date(Date.now() - 86_400_000).toISOString(),
    });
    t.agent_runs = [
      lama("x", "u2", "milik orang lain"),
      lama("a", "u1", "harga cabai", "x"),
      lama("b", "u1", "kalau 100 kg?", "a"),
      { ...lama("c", "u1", "jadi ke mana?", "b"), status: "running", created_at: new Date().toISOString() },
    ];
    t.agent_steps = [];
    const { model, seen } = scripted([() => say("Baik.")]);
    await runAgent("c", FID, model);
    expect(seen[0].filter((c) => c.role === "user").map((c) => c.parts![0].text)).toEqual(["harga cabai", "kalau 100 kg?", "jadi ke mana?"]);
  });

  it("menjawab tanpa tool: selesai dan tercatat", async () => {
    const runId = await createRun("halo");
    const { model } = scripted([() => say("Halo, Pak.")]);
    const out = await runAgent(runId, FID, model);
    expect(out).toEqual({ status: "completed", text: "Halo, Pak." });
    expect(t.agent_runs[0].status).toBe("completed");
    expect(t.agent_steps.map((s) => s.kind)).toEqual(["message"]);
  });

  it("aksi berisiko tinggi: berhenti menunggu, lalu lanjut setelah disetujui tanpa mengulang model", async () => {
    const runId = await createRun("kirim penawaran harga 70000");
    const { model, seen } = offerFlow();

    const first = await runAgent(runId, FID, model);
    expect(first.status).toBe("awaiting_approval");
    expect(t.agent_runs[0].status).toBe("awaiting_approval");
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);
    expect(seen).toHaveLength(2); // giliran 1 (draft) dan 2 (send_offer); belum ada giliran 3

    const approvalId = (first as { approvalIds: string[] }).approvalIds[0];
    await expect(runAgent(runId, FID, model)).rejects.toThrow(
      /awaiting_approval/,
    ); // belum boleh jalan sebelum diputuskan

    await decideApproval(approvalId, { decision: "approve" });
    const second = await runAgent(runId, FID, model);
    expect(second).toEqual({
      status: "completed",
      text: "Penawaran disetujui, belum dikirim.",
    });
    expect(seen).toHaveLength(3); // hanya satu giliran model baru; giliran 2 tidak diulang
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(1);
    expect(t.prospect_offers.filter((o) => o.status === "terkirim")).toHaveLength(0);
    expect(t.prospect_offers[0].status).toBe("disetujui");
    expect(t.prospect_offers[0].approved_at).toBeTruthy();
    expect(t.prospect_offers[0].sent_at ?? null).toBeNull();
    expect(t.agent_runs[0].status).toBe("completed");
    expect(t.agent_steps.map((s) => s.kind)).toEqual([
      "message",
      "tool_result",
      "message",
      "approval",
      "tool_result",
      "message",
    ]);
  });

  it("dua persetujuan dalam satu run: setelah satu disetujui, run tetap awaiting_approval", async () => {
    t.buyer_prospects.push({ ...t.buyer_prospects[0], id: 2, name: "Pasar Induk B" });
    const runId = await createRun("kirim dua penawaran harga 70000");
    const two = (name: string, args: Record<string, unknown>[]): Content => ({
      role: "model",
      parts: args.map((a) => ({ functionCall: { name, args: a } })),
    });
    const { model } = scripted([
      () => two("create_offer_draft", [draftArgs, { ...draftArgs, prospectId: 2 }]),
      (h) =>
        two(
          "send_offer",
          h.at(-1)!.parts!.map((p) => ({
            offerId: (p.functionResponse!.response as any).output.offerId,
          })),
        ),
    ]);
    const first = await runAgent(runId, FID, model);
    const [a, b] = (first as { approvalIds: string[] }).approvalIds;

    await decideApproval(a, { decision: "approve" });
    const second = await runAgent(runId, FID, model);

    expect(second).toEqual({ status: "awaiting_approval", approvalIds: [b] });
    expect(t.agent_runs[0].status).toBe("awaiting_approval");
  });

  it("dua persetujuan dalam satu run: menolak satu tidak mematikan yang lain", async () => {
    t.buyer_prospects.push({ ...t.buyer_prospects[0], id: 2, name: "Pasar Induk B" });
    const runId = await createRun("kirim dua penawaran harga 70000");
    const two = (name: string, args: Record<string, unknown>[]): Content => ({
      role: "model",
      parts: args.map((a) => ({ functionCall: { name, args: a } })),
    });
    const { model } = scripted([
      () => two("create_offer_draft", [draftArgs, { ...draftArgs, prospectId: 2 }]),
      (h) =>
        two(
          "send_offer",
          h.at(-1)!.parts!.map((p) => ({
            offerId: (p.functionResponse!.response as any).output.offerId,
          })),
        ),
      () => say("selesai"),
    ]);
    const first = await runAgent(runId, FID, model);
    const [a, b] = (first as { approvalIds: string[] }).approvalIds;

    expect(await decideApproval(a, { decision: "reject" })).toBe(true);
    expect(await runAgent(runId, FID, model)).toEqual({ status: "awaiting_approval", approvalIds: [b] });
    expect(await decideApproval(b, { decision: "approve" })).toBe(true);
    expect((await runAgent(runId, FID, model)).status).toBe("completed");
    expect(t.prospect_offers.map((o) => o.status).sort()).toEqual(["disetujui", "ditolak"]);
  });

  it("giliran model disimpan utuh dan dikirim balik apa adanya (termasuk thought signature)", async () => {
    const runId = await createRun("kirim penawaran harga 70000");
    const { model, seen } = offerFlow();
    const first = await runAgent(runId, FID, model);
    await decideApproval((first as { approvalIds: string[] }).approvalIds[0], {
      decision: "approve",
    });
    await runAgent(runId, FID, model);
    const last = seen.at(-1)!;
    expect(last[1]).toEqual(call("create_offer_draft", draftArgs));
    expect((last[1].parts![0] as any).thoughtSignature).toBe(
      "sig-create_offer_draft",
    );
    expect(last.map((c) => c.role)).toEqual([
      "user",
      "model",
      "user",
      "model",
      "user",
    ]);
  });

  it("ditolak petani: run rejected dan tidak bisa dilanjutkan", async () => {
    const runId = await createRun("kirim penawaran harga 70000");
    const { model } = offerFlow();
    const first = await runAgent(runId, FID, model);
    await decideApproval((first as { approvalIds: string[] }).approvalIds[0], {
      decision: "reject",
    });
    expect(t.agent_runs[0].status).toBe("rejected");
    await expect(runAgent(runId, FID, model)).rejects.toThrow(/rejected/);
    expect(t.prospect_offers.filter((o) => o.status === "disetujui")).toHaveLength(0);
  });

  it("galat tool (argumen sah tetapi tool tidak ada) dikembalikan ke model sebagai teks", async () => {
    const runId = await createRun("x");
    const { model, seen } = scripted([
      () => call("tool_palsu", {}),
      () => say("selesai"),
    ]);
    await runAgent(runId, FID, model);
    const resp = seen[1].at(-1)!.parts![0].functionResponse!.response as any;
    expect(resp.error).toContain("Tool tidak dikenal");
  });

  it("melebihi batas panggilan model: run gagal", async () => {
    const runId = await createRun("x");
    const { model, seen } = scripted(
      Array.from({ length: 20 }, () => () => call("tool_palsu", {})),
    );
    const out = await runAgent(runId, FID, model);
    expect(out.status).toBe("failed");
    expect(seen).toHaveLength(MAX_MODEL_CALLS);
    expect(t.agent_runs[0]).toMatchObject({ status: "failed" });
    expect(t.agent_runs[0].error).toContain(String(MAX_MODEL_CALLS));
  });

  it("model melempar galat: run failed dengan pesan galat", async () => {
    const runId = await createRun("x");
    const out = await runAgent(runId, FID, async () => {
      throw new Error("503 UNAVAILABLE");
    });
    expect(out).toEqual({ status: "failed", error: "503 UNAVAILABLE" });
    expect(t.agent_runs[0]).toMatchObject({
      status: "failed",
      error: "503 UNAVAILABLE",
    });
  });

  it("jawaban model kosong: run failed", async () => {
    const runId = await createRun("x");
    const out = await runAgent(runId, FID, async () => ({
      role: "model",
      parts: [],
    }));
    expect(out.status).toBe("failed");
  });
});
