/**
 * ZYVORA · AgriTrade Agent
 * T-016: server HTTP lokal tipis di atas src/api/handlers.ts, untuk mencoba endpoint dengan curl
 * sebelum Next.js dipasang (T-017). Hanya mendengarkan 127.0.0.1.
 *
 * Pemakaian: npm run api   (port dari API_PORT, bawaan 3001)
 *   curl -s localhost:3001/api/runs -d '{"inputText":"..."}'
 *   curl -s localhost:3001/api/runs/<runId>
 *   curl -s localhost:3001/api/approvals/<approvalId> -d '{"decision":"approve"}'
 * Perlu env yang sama dengan `npm run agent`, ditambah SUPABASE_ANON_KEY, dan header `Authorization: Bearer <token akses>` pada setiap permintaan (sejak T-032).
 */
import "dotenv/config";
import { createServer } from "node:http";
import type { ThinkingLevel } from "@google/genai";
import { createApi } from "../src/api/handlers";
import { farmerFromRequest } from "../src/lib/auth";
import { geminiModel } from "../src/agent/gemini";
import { systemPrompt } from "../src/agent/prompt";

const apiKey = process.env.GEMINI_API_KEY;
const primary = process.env.GEMINI_MODEL;
if (!apiKey || !primary)
  throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
const fallback = process.env.GEMINI_FALLBACK_MODEL;

const api = createApi({
  dailyRunLimit: Number(process.env.DAILY_RUN_LIMIT) || undefined,
  farmer: farmerFromRequest, // butuh header Authorization: Bearer <token akses Supabase> (lihat README)
  model: () =>
    geminiModel({
      apiKey,
      models: fallback ? [primary, fallback] : [primary],
      system: systemPrompt(),
      thinking: process.env.GEMINI_THINKING as ThinkingLevel | undefined,
    }),
});

const port = Number(process.env.API_PORT ?? 3001);
createServer(async (inc, out) => {
  const chunks: Buffer[] = [];
  for await (const c of inc) chunks.push(c as Buffer);
  const req = new Request(`http://localhost${inc.url}`, {
    method: inc.method,
    headers: inc.headers as Record<string, string>, // tanpa ini header Authorization tidak sampai ke handler
    body: inc.method === "POST" ? Buffer.concat(chunks) : undefined,
  });
  const path = new URL(req.url).pathname.split("/").filter(Boolean);
  let res: Response;
  if (req.method === "POST" && path.join("/") === "api/runs")
    res = await api.postRun(req);
  else if (
    req.method === "GET" &&
    path[0] === "api" &&
    path[1] === "runs" &&
    path[2]
  )
    res = await api.getRun(req, path[2]);
  else if (
    req.method === "POST" &&
    path[0] === "api" &&
    path[1] === "approvals" &&
    path[2]
  )
    res = await api.postApproval(req, path[2]);
  else res = Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  out.writeHead(res.status, { "content-type": "application/json" });
  out.end(await res.text());
}).listen(port, "127.0.0.1", () =>
  console.log(`API lokal di http://127.0.0.1:${port}`),
);
