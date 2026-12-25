/**
 * ZYVORA · AgriTrade Agent
 * T-014: jalankan agen sungguhan (Gemini + Supabase) dari terminal, termasuk gerbang persetujuan.
 *
 * Pemakaian:
 *   npm run agent -- ask "pertanyaan petani"
 *   npm run agent -- decide <approvalId> approve
 *   npm run agent -- decide <approvalId> reject
 *   npm run agent -- decide <approvalId> edit <hargaPerKg>
 * Perlu GEMINI_API_KEY, GEMINI_MODEL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY di .env.
 * Opsional: GEMINI_FALLBACK_MODEL, GEMINI_THINKING, FARMER_NAME.
 * Menulis ke database sungguhan (agent_runs, agent_steps, prospect_offers, approvals).
 */
import "dotenv/config";
import type { ThinkingLevel } from "@google/genai";
import { decideApproval, type Decision } from "../src/agent/approvals";
import { geminiModel } from "../src/agent/gemini";
import { systemPrompt } from "../src/agent/prompt";
import { createRun, runAgent } from "../src/agent/runner";
import { getSupabase } from "../src/lib/supabase";
import { farmerIdByName } from "../src/agent/tools/context";

const FARMER_NAME = process.env.FARMER_NAME ?? "Pak Dedi (dummy)";

function model() {
  const apiKey = process.env.GEMINI_API_KEY;
  const primary = process.env.GEMINI_MODEL;
  if (!apiKey || !primary)
    throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
  const fallback = process.env.GEMINI_FALLBACK_MODEL;
  return geminiModel({
    apiKey,
    models: fallback ? [primary, fallback] : [primary],
    system: systemPrompt(),
    thinking: process.env.GEMINI_THINKING as ThinkingLevel | undefined,
  });
}

async function show(runId: string, out: Awaited<ReturnType<typeof runAgent>>) {
  const { data } = await getSupabase()
    .from("agent_steps")
    .select("seq,kind,tool_name,latency_ms")
    .eq("run_id", runId)
    .order("seq", { ascending: true });
  console.log(`\nRun ${runId}`);
  for (const s of data ?? [])
    console.log(
      `  ${s.seq}. ${s.kind}${s.tool_name ? " " + s.tool_name : ""}${s.latency_ms != null ? ` (${s.latency_ms} ms)` : ""}`,
    );
  console.log(`Status: ${out.status}`);
  if (out.status === "completed") console.log("\nJawaban:\n" + out.text);
  if (out.status === "failed") console.log("Galat: " + out.error);
  if (out.status === "awaiting_approval") {
    console.log("Menunggu persetujuan petani. Lanjutkan dengan:");
    for (const id of out.approvalIds)
      console.log(
        `  npm run agent -- decide ${id} approve   (atau reject, atau edit <harga>)`,
      );
  }
}

async function main() {
  const [cmd, a, b, c] = process.argv.slice(2);
  if (cmd === "ask" && a) {
    const runId = await createRun(a);
    await show(runId, await runAgent(runId, await farmerIdByName(FARMER_NAME), model()));
  } else if (cmd === "decide" && a && b) {
        const { data, error } = await getSupabase()
          .from("approvals")
          .select("run_id,params")
          .eq("id", a)
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (!data)
          throw new Error(
            "approvalId tidak ditemukan. Pakai id dari baris 'decide' yang dicetak skrip, bukan offerId.",
          );
    console.log("Isi yang diputuskan:", JSON.stringify(data.params));
    const d: Decision =
      b === "edit"
        ? { decision: "edit", pricePerKg: Number(c) }
        : { decision: b === "approve" ? "approve" : "reject" };
    if (b !== "approve" && b !== "reject" && b !== "edit")
      throw new Error("keputusan harus approve, reject, atau edit");
    await decideApproval(a, d);
    if (d.decision === "reject")
      return console.log("Ditolak. Run berstatus rejected.");
    await show(data.run_id, await runAgent(data.run_id, await farmerIdByName(FARMER_NAME), model()));
  } else {
    throw new Error(
      'Pemakaian: npm run agent -- ask "..." | decide <approvalId> approve|reject|edit [harga]',
    );
  }
}

main().catch((e) => {
  console.error("\nGALAT:", e.message);
  process.exit(1);
});
