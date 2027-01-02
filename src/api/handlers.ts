import { z } from "zod";
import { decideApproval } from "../agent/approvals";
import {
  runAgent,
  type AgentEvent,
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

const RunBody = z.object({ inputText: z.string().trim().min(1).max(1000), lanjutanDari: z.uuid().nullable().optional() });
const DecisionBody = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject") }),
  z.object({ decision: z.literal("edit"), pricePerKg: z.number().positive() }),
]);
const Id = z.uuid();
// Jauh di atas batas 300 detik route: run 'running' yang lebih lama berarti prosesnya sudah mati.
const BATAS_RUN_MS = 10 * 60_000;
// Galat mentah tetap tersimpan di database dan log; klien hanya menerima pesan umum.
const PESAN_GAGAL = "agen tidak bisa menyelesaikan tugas";
const tanpaDetail = (o: RunOutcome): RunOutcome => (o.status === "failed" ? { ...o, error: PESAN_GAGAL } : o);

async function body<T>(req: Request, schema: z.ZodType<T>) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}

// Klien yang meminta NDJSON menerima kejadian run satu per baris, ditutup dengan baris "hasil".
// Klien lain tetap menerima satu JSON seperti biasa.
async function balas(
  req: Request,
  kerja: (lapor?: (e: AgentEvent) => void) => Promise<object>,
) {
  if (!req.headers.get("accept")?.includes("application/x-ndjson"))
    return json(await kerja());
  const enc = new TextEncoder();
  const isi = new ReadableStream({
    async start(c) {
      const kirim = (e: object) => {
        try {
          c.enqueue(enc.encode(JSON.stringify(e) + "\n"));
        } catch {} // klien sudah pergi; run tetap diselesaikan
      };
      try {
        kirim({ ...(await kerja(kirim)), type: "hasil" });
      } catch (e) {
        console.error(e);
        kirim({ type: "galat", error: "Terjadi galat di server" });
      }
      try {
        c.close();
      } catch {}
    },
  });
  return new Response(isi, {
    headers: { "content-type": "application/x-ndjson", "cache-control": "no-store, no-transform" },
  });
}

// Galat tak terduga dicatat di server; klien hanya menerima pesan umum.
function serverError(e: unknown) {
  console.error(e);
  return fail(500, "Terjadi galat di server");
}

// Melindungi kuota Gemini dari satu akun; hari dihitung menurut WIB.
const DEFAULT_DAILY_RUN_LIMIT = 20;

export function createApi(deps: ApiDeps) {
  // POST /api/runs  { inputText }
  async function postRun(req: Request) {
    try {
      const farmer = await deps.farmer(req);
      if (!farmer) return UNAUTH();
      const b = await body(req, RunBody);
      if (!b)
        return fail(400, "inputText wajib diisi (1 sampai 1000 karakter)");
      // Diperiksa sebelum kuota terpakai: hanya obrolan milik sendiri yang bisa dilanjutkan.
      if (b.lanjutanDari) {
        const { data: induk, error: e } = await getSupabase().from("agent_runs").select("user_id").eq("id", b.lanjutanDari).maybeSingle();
        if (e) throw new Error(e.message);
        if (induk?.user_id !== farmer.userId) return fail(404, "Obrolan tidak ditemukan");
      }
      const limit = deps.dailyRunLimit ?? DEFAULT_DAILY_RUN_LIMIT;
      const { data: runId, error } = await getSupabase().rpc("create_run_daily_limit", {
        p_user_id: farmer.userId,
        p_input_text: b.inputText,
        p_limit: limit,
      });
      if (error) throw new Error(error.message);
      if (!runId)
        return fail(429, `Batas ${limit} pertanyaan per hari sudah tercapai. Coba lagi besok.`);
      // null = obrolan baru; disimpan supaya agen tidak membawa percakapan 30 menit terakhir.
      if (b.lanjutanDari !== undefined) {
        const { error: e } = await getSupabase().from("agent_runs").update({ parsed: { lanjutanDari: b.lanjutanDari } }).eq("id", runId);
        if (e) throw new Error(e.message);
      }
      return await balas(req, async (lapor) => {
        lapor?.({ type: "run", runId: runId as string });
        const out = await runAgent(runId as string, farmer.id, deps.model(), lapor);
        return { runId, ...tanpaDetail(out) };
      });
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
        .select("id,input_text,status,error,created_at,updated_at,user_id,parsed")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!found || found.user_id !== farmer.userId)
        return fail(404, "Run tidak ditemukan");
      const { user_id: _pemilik, parsed, ...run } = found;
      if (run.error) run.error = PESAN_GAGAL;
      // Hanya tampilan, database tidak diubah. Umur dihitung dari updated_at karena run bisa dilanjutkan lama setelah dibuat.
      if (run.status === "running" && Date.now() - Date.parse(run.updated_at) > BATAS_RUN_MS) {
        run.status = "failed";
        run.error = "proses server terhenti sebelum selesai";
      }
      const [steps, offers, approvals] = await Promise.all([
        db
          .from("agent_steps")
          .select("seq,kind,tool_name,args,result,latency_ms")
          .eq("run_id", id)
          .order("seq", { ascending: true }),
        db
          .from("prospect_offers")
          .select("id,commodity,volume_kg,price_per_kg,message,status,sent_at,buyer_prospects(phone,email)")
          .eq("run_id", id),
        db
          .from("approvals")
          .select("id,action,risk,params,status,decided_params,decided_at")
          .eq("run_id", id),
      ]);
      for (const r of [steps, offers, approvals])
        if (r.error) throw new Error(r.error.message);
      return json({
        run: { ...run, lanjutanDari: parsed?.lanjutanDari ?? null },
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
      let lanjut: boolean;
      try {
        lanjut = await decideApproval(id, b);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "";
        if (msg.startsWith("Persetujuan sudah diputuskan"))
          return fail(409, msg);
        // Data lama: penawaran sudah diubah tanpa lewat approvals.
        if (msg.includes("offer_changed_before_decision"))
          return fail(409, "Penawaran sudah berubah. Cek halaman Penawaran.");
        if (msg.startsWith("Stok siap jual") || msg.startsWith("Gagal memeriksa stok"))
          return fail(409, msg);
        throw e;
      }
      if (!lanjut)
        return json({ runId: a.run_id, status: "rejected" });
      return await balas(req, async (lapor) => {
        const out: RunOutcome = await runAgent(a.run_id, farmer.id, deps.model(), lapor);
        return { runId: a.run_id, ...tanpaDetail(out) };
      });
    } catch (e) {
      return serverError(e);
    }
  }

  return { postRun, getRun, postApproval };
}
