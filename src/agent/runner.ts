import type { Content, FunctionCall } from "@google/genai";
import { getSupabase } from "../lib/supabase";
import { callTool } from "./registry";

// Model = satu panggilan ke LLM: riwayat masuk, satu giliran model keluar (teks dan/atau panggilan tool).
export type Model = (history: Content[]) => Promise<Content>;

export const MAX_MODEL_CALLS = 12;

export type RunOutcome =
  | { status: "completed"; text: string }
  | { status: "awaiting_approval"; approvalIds: string[] }
  | { status: "failed"; error: string };

type Step = { seq: number; kind: string; result: any };

export async function createRun(inputText: string, userId?: string) {
  const { data, error } = await getSupabase()
    .from("agent_runs")
    .insert({
      input_text: inputText,
      status: "running",
      user_id: userId ?? null,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

const callsOf = (c: Content) =>
  (c.parts ?? []).flatMap((p) => (p.functionCall ? [p.functionCall] : []));
const textOf = (c: Content) =>
  (c.parts ?? [])
    .flatMap((p) => (p.text && !p.thought ? [p.text] : []))
    .join("")
    .trim();

// State run ada di database (agent_steps), bukan di memori, supaya run bisa berhenti menunggu
// persetujuan dan dilanjutkan oleh proses lain. Fungsi ini menyusun ulang riwayat percakapan dari catatan itu
// dan mencari panggilan tool dari giliran model terakhir yang belum punya hasil.
function replay(input: string, steps: Step[]) {
  const history: Content[] = [{ role: "user", parts: [{ text: input }] }];
  let modelCalls = 0;
  let last: Content | null = null;
  let calls: FunctionCall[] = [];
  let done = new Map<number, unknown>();
  for (const s of steps) {
    if (s.kind === "message") {
      history.push(s.result);
      modelCalls++;
      last = s.result;
      calls = callsOf(s.result);
      done = new Map();
    } else if (s.kind === "tool_result") {
      done.set(s.result.index, s.result.response);
      if (calls.length && calls.every((_, i) => done.has(i))) {
        history.push({
          role: "user",
          parts: calls.map((c, i) => ({
            functionResponse: {
              id: c.id ?? "",
              name: c.name ?? "",
              response: done.get(i) as Record<string, unknown>,
            },
          })),
        });
        calls = [];
        done = new Map();
      }
    }
  }
  const pending = calls.flatMap((c, i) =>
    done.has(i) ? [] : [{ call: c, index: i }],
  );
  return {
    history,
    modelCalls,
    pending,
    final:
      last && pending.length === 0 && callsOf(last).length === 0 ? last : null,
  };
}

async function finish(
  runId: string,
  status: "completed" | "failed",
  error?: string,
) {
  const { error: e } = await getSupabase()
    .from("agent_runs")
    .update({
      status,
      error: error ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", runId);
  if (e) throw new Error(e.message);
}

// Menjalankan (atau melanjutkan) satu run sampai selesai, gagal, atau menunggu persetujuan.
// Dipanggil sekali saat run dibuat, dan sekali lagi setelah petani menyetujui (T-016).
// shortcut: tidak ada kunci antarproses; dua pemanggilan bersamaan pada run yang sama ditolak oleh unique (run_id, seq).
export async function runAgent(
  runId: string,
  farmerName: string,
  model: Model,
): Promise<RunOutcome> {
  const db = getSupabase();
  const { data: run, error } = await db
    .from("agent_runs")
    .select("input_text,status")
    .eq("id", runId)
    .single();
  if (error) throw new Error(error.message);
  if (run.status !== "running")
    throw new Error(
      `Run berstatus ${run.status}; hanya run 'running' yang bisa dijalankan`,
    );

  const { data: rows, error: e2 } = await db
    .from("agent_steps")
    .select("seq,kind,result")
    .eq("run_id", runId)
    .order("seq", { ascending: true });
  if (e2) throw new Error(e2.message);
  const steps: Step[] = rows ?? [];
  let seq = steps.length ? steps[steps.length - 1].seq + 1 : 1;
  const ctx = { farmerName, runId };

  async function addStep(
    kind: string,
    result: unknown,
    extra: { tool_name?: string; args?: unknown; latency_ms?: number } = {},
  ) {
    const row = { run_id: runId, seq: seq++, kind, result, ...extra };
    const { error: e } = await db.from("agent_steps").insert(row);
    if (e) throw new Error(e.message);
    steps.push({ seq: row.seq, kind, result });
  }

  try {
    while (true) {
      const st = replay(run.input_text, steps);

      if (st.pending.length) {
        const results = await Promise.all(
          st.pending.map(async ({ call }) => {
            const t0 = Date.now();
            return {
              r: await callTool(call.name ?? "", call.args, ctx),
              ms: Date.now() - t0,
            };
          }),
        );
        const waiting: string[] = [];
        for (const [k, { r, ms }] of results.entries()) {
          const { call, index } = st.pending[k];
          const meta = {
            tool_name: call.name,
            args: call.args,
            latency_ms: ms,
          };
          if (!r.ok && r.awaitingApprovalId) {
            // Tanpa baris tool_result: panggilan ini dijalankan ulang saat run dilanjutkan, setelah petani memutuskan.
            await addStep(
              "approval",
              { approvalId: r.awaitingApprovalId },
              meta,
            );
            waiting.push(r.awaitingApprovalId);
          } else {
            await addStep(
              "tool_result",
              {
                index,
                response: r.ok ? { output: r.result } : { error: r.error },
              },
              meta,
            );
          }
        }
        if (waiting.length)
          return { status: "awaiting_approval", approvalIds: waiting }; // status run sudah diatur gerbang
        continue;
      }

      if (st.final) {
        const text = textOf(st.final);
        await finish(runId, "completed");
        return { status: "completed", text };
      }
      if (st.modelCalls >= MAX_MODEL_CALLS)
        throw new Error(`Melebihi batas ${MAX_MODEL_CALLS} panggilan model`);

      const t0 = Date.now();
      const content = await model(st.history);
      await addStep("message", content, { latency_ms: Date.now() - t0 });
      if (!callsOf(content).length && !textOf(content))
        throw new Error("Jawaban model kosong");
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await finish(runId, "failed", msg);
    return { status: "failed", error: msg };
  }
}
