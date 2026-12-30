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

// Kejadian nyata selama run, untuk tampilan langsung. Audit tetap di agent_steps.
export type AgentEvent =
  | { type: "run"; runId: string }
  | { type: "model" }
  | { type: "tool"; id: number; name: string; args: unknown }
  | { type: "tool_result"; id: number; name: string; output?: unknown; error?: string }
  | { type: "approval"; id: number; name: string };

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
function replay(input: string, steps: Step[], sebelum: Content[]) {
  const history: Content[] = [...sebelum, { role: "user", parts: [{ text: input }] }];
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

// Memori percakapan: pertanyaan dan jawaban run sebelumnya milik petani yang sama, sebagai teks saja.
// Dibatasi 3 run dalam 30 menit supaya angka lama tidak ikut terbawa. Dipatok ke waktu run ini, jadi sama saat dilanjutkan.
// Balasan di obrolan (parsed.lanjutanDari) menelusuri rantai obrolan itu, berapa pun umurnya.
async function rantaiObrolan(userId: string, id: string | undefined) {
  const runs: { id: string; input_text: string; status: string }[] = [];
  while (id && runs.length < 6) {
    const { data, error } = await getSupabase()
      .from("agent_runs")
      .select("id,input_text,status,parsed")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) break;
    runs.push(data);
    id = data.parsed?.lanjutanDari;
  }
  return runs; // terbaru dulu, seperti kueri di bawah
}

async function percakapanSebelumnya(userId: string | null | undefined, sampai: string, lanjutanDari?: string | null): Promise<Content[]> {
  if (!userId || lanjutanDari === null) return [];
  const db = getSupabase();
  const { data: runs, error } = lanjutanDari
    ? { data: await rantaiObrolan(userId, lanjutanDari), error: null }
    : await db
    .from("agent_runs")
    .select("id,input_text,status")
    .eq("user_id", userId)
    .gte("created_at", new Date(Date.parse(sampai) - 30 * 60_000).toISOString())
    .lt("created_at", sampai)
    .order("created_at", { ascending: false })
    .limit(3);
  if (error) throw new Error(error.message);
  if (!runs?.length) return [];
  const { data: pesan, error: e } = await db
    .from("agent_steps")
    .select("run_id,seq,result")
    .in("run_id", runs.map((r) => r.id))
    .eq("kind", "message")
    .order("seq", { ascending: true });
  if (e) throw new Error(e.message);
  return [...runs].reverse().flatMap((r): Content[] => {
    const jawaban = (pesan ?? [])
      .filter((p) => p.run_id === r.id)
      .map((p) => textOf(p.result as Content))
      .filter(Boolean)
      .at(-1);
    return [
      { role: "user", parts: [{ text: r.input_text }] },
      { role: "model", parts: [{ text: jawaban ?? `(Tanpa jawaban; status: ${r.status}.)` }] },
    ];
  });
}

async function finish(
  runId: string,
  status: "completed" | "failed" | "awaiting_approval",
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
  farmerId: string,
  model: Model,
  onEvent?: (e: AgentEvent) => void,
): Promise<RunOutcome> {
  // Tampilan yang gagal (mis. klien menutup halaman) tidak boleh menggagalkan run.
  const lapor = (e: AgentEvent) => {
    try {
      onEvent?.(e);
    } catch {}
  };
  const db = getSupabase();
  const { data: run, error } = await db
    .from("agent_runs")
    .select("input_text,status,user_id,created_at,parsed")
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
  const ctx = { farmerId, runId };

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
    const sebelum = await percakapanSebelumnya(run.user_id, run.created_at, run.parsed?.lanjutanDari);
    while (true) {
      const st = replay(run.input_text, steps, sebelum);

      if (st.pending.length) {
        const results = await Promise.all(
          st.pending.map(async ({ call, index: id }) => {
            const name = call.name ?? "";
            lapor({ type: "tool", id, name, args: call.args });
            const t0 = Date.now();
            const r = await callTool(name, call.args, ctx);
            const ms = Date.now() - t0;
            if (r.ok) lapor({ type: "tool_result", id, name, output: r.result });
            else if (r.awaitingApprovalId) lapor({ type: "approval", id, name });
            else lapor({ type: "tool_result", id, name, error: r.error });
            return { r, ms };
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
        if (waiting.length) {
          await finish(runId, "awaiting_approval");
          return { status: "awaiting_approval", approvalIds: waiting };
        }
        continue;
      }

      if (st.final) {
        const text = textOf(st.final);
        await finish(runId, "completed");
        return { status: "completed", text };
      }
      if (st.modelCalls >= MAX_MODEL_CALLS)
        throw new Error(`Melebihi batas ${MAX_MODEL_CALLS} panggilan model`);

      lapor({ type: "model" });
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
