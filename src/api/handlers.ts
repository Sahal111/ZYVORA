import { z } from "zod";
import { decideApproval } from "../agent/approvals";
import {
  createRun,
  runAgent,
  type Model,
  type RunOutcome,
} from "../agent/runner";
import type { AuthFarmer } from "../lib/auth";
import { getSupabase } from "../lib/supabase";

// Handler HTTP (T-016, T-032) memakai Request/Response standar (cocok dengan route handler Next.js App Router),
// jadi bisa diuji tanpa framework. Petani datang dari sesi (deps.farmer), model dari deps.model; body tidak pernah menentukan keduanya.
// Run dan persetujuan hanya bisa dilihat dan diputuskan oleh pemiliknya; milik orang lain dijawab 404, bukan 403, supaya keberadaannya tidak bocor.
export type ApiDeps = {
  farmer: (req: Request) => Promise<AuthFarmer | null>;
  dailyRunLimit?: number;
  model: () => Model;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });
const fail = (status: number, error: string) => json({ error }, status);
const UNAUTH = () => fail(401, "Perlu masuk terlebih dahulu");

const RunBody = z.object({ inputText: z.string().trim().min(1).max(1000) });
const DecisionBody = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject") }),
  z.object({ decision: z.literal("edit"), pricePerKg: z.number().positive() }),
]);
const Id = z.uuid();

async function body<T>(req: Request, schema: z.ZodType<T>) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}

// Galat tak terduga dicatat di server; klien hanya menerima pesan umum.
function serverError(e: unknown) {
  console.error(e);
  return fail(500, "Terjadi galat di server");
}

// Melindungi kuota Gemini dari satu akun; hari dihitung menurut WIB.
const DEFAULT_DAILY_RUN_LIMIT = 20;
async function countRunsToday(userId: string) {
  const wib = 7 * 3600e3;
  const start = new Date(Math.floor((Date.now() + wib) / 86400e3) * 86400e3 - wib);
  const { data, error } = await getSupabase()
    .from("agent_runs")
    .select("id")
    .eq("user_id", userId)
    .gte("created_at", start.toISOString());
  if (error) throw new Error(error.message);
  return data?.length ?? 0;
}

export function createApi(deps: ApiDeps) {
  // POST /api/runs  { inputText }
  async function postRun(req: Request) {
    try {
      const farmer = await deps.farmer(req);
      if (!farmer) return UNAUTH();
      const b = await body(req, RunBody);
      if (!b)
        return fail(400, "inputText wajib diisi (1 sampai 1000 karakter)");
      const limit = deps.dailyRunLimit ?? DEFAULT_DAILY_RUN_LIMIT;
      const today = await countRunsToday(farmer.userId);
      if (today >= limit)
        return fail(429, `Batas ${limit} pertanyaan per hari sudah tercapai. Coba lagi besok.`);
      const runId = await createRun(b.inputText, farmer.userId);
      const out = await runAgent(runId, farmer.id, deps.model());
      return json({ runId, ...out });
    } catch (e) {
      return serverError(e);
    }
  }

  // GET /api/runs/:id
  async function getRun(req: Request, id: string) {
    if (!Id.safeParse(id).success) return fail(400, "id run tidak sah");
    try {
      const farmer = await deps.farmer(req);
      if (!farmer) return UNAUTH();
      const db = getSupabase();
      const { data: found, error } = await db
        .from("agent_runs")
        .select("id,input_text,status,error,created_at,updated_at,user_id")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!found || found.user_id !== farmer.userId)
        return fail(404, "Run tidak ditemukan");
      const { user_id: _pemilik, ...run } = found;
      const [steps, offers, approvals] = await Promise.all([
        db
          .from("agent_steps")
          .select("seq,kind,tool_name,args,result,latency_ms")
          .eq("run_id", id)
          .order("seq", { ascending: true }),
        db.from("offers").select("*").eq("run_id", id),
        db
          .from("approvals")
          .select("id,action,risk,params,status,decided_params,decided_at")
          .eq("run_id", id),
      ]);
      for (const r of [steps, offers, approvals])
        if (r.error) throw new Error(r.error.message);
      const offerIds = (offers.data ?? []).map((o: any) => o.id);
      const outbox = offerIds.length
        ? await db.from("outbox").select("*").in("offer_id", offerIds)
        : { data: [], error: null };
      if (outbox.error) throw new Error(outbox.error.message);
      return json({
        run,
        // Isi giliran model (thought signature dan sebagainya) tidak dikirim ke klien; UI membaca angka dari tool_result (DEC-008).
        steps: (steps.data ?? []).map((s: any) =>
          s.kind === "message"
            ? {
                seq: s.seq,
                kind: s.kind,
                latency_ms: s.latency_ms,
                text: (s.result?.parts ?? [])
                  .flatMap((p: any) => (p.text && !p.thought ? [p.text] : []))
                  .join(""),
                toolCalls: (s.result?.parts ?? []).flatMap((p: any) =>
                  p.functionCall ? [p.functionCall.name] : [],
                ),
              }
            : s,
        ),
        offers: offers.data,
        approvals: approvals.data,
        outbox: outbox.data,
      });
    } catch (e) {
      return serverError(e);
    }
  }

  // POST /api/approvals/:id  { decision: "approve" | "reject" | "edit", pricePerKg? }
  async function postApproval(req: Request, id: string) {
    if (!Id.safeParse(id).success) return fail(400, "id persetujuan tidak sah");
    try {
      const farmer = await deps.farmer(req);
      if (!farmer) return UNAUTH();
      const b = await body(req, DecisionBody);
      if (!b)
        return fail(
          400,
          "decision harus approve, reject, atau edit (edit butuh pricePerKg > 0)",
        );
      const db = getSupabase();
      const { data: a, error } = await db
        .from("approvals")
        .select("run_id")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      const owner = a
        ? await db
            .from("agent_runs")
            .select("user_id")
            .eq("id", a.run_id)
            .maybeSingle()
        : null;
      if (owner?.error) throw new Error(owner.error.message);
      if (!a || owner?.data?.user_id !== farmer.userId)
        return fail(404, "Persetujuan tidak ditemukan");
      try {
        await decideApproval(id, b);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "";
        if (msg.startsWith("Persetujuan sudah diputuskan"))
          return fail(409, msg);
        throw e;
      }
      if (b.decision === "reject")
        return json({ runId: a.run_id, status: "rejected" });
      const out: RunOutcome = await runAgent(
        a.run_id,
        farmer.id,
        deps.model(),
      );
      return json({ runId: a.run_id, ...out });
    } catch (e) {
      return serverError(e);
    }
  }

  return { postRun, getRun, postApproval };
}
