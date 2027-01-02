// Uji jawaban Gemini asli: npm run uji. Perlu .env seperti scripts/run_agent.ts.
// Menulis agent_runs (dan mungkin draf) ke database: pakai database uji. Jawabannya dibaca manual.
import "dotenv/config";
import { geminiModel } from "../src/agent/gemini";
import { systemPrompt } from "../src/agent/prompt";
import { createRun, runAgent } from "../src/agent/runner";
import { farmerIdByName } from "../src/agent/tools/context";

const TANYA = [
  "Berapa harga cabai merah sekarang?",
  "Saya mau jual cabai merah, ke mana?",
  "Kapan saya panen?",
  "Besok hujan tidak?",
  "Draf mana yang belum saya setujui?",
];

async function main() {
  const { GEMINI_API_KEY: apiKey, GEMINI_MODEL: utama } = process.env;
  if (!apiKey || !utama) throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
  const model = geminiModel({ apiKey, models: [utama], system: systemPrompt() });
  const petani = await farmerIdByName(process.env.FARMER_NAME ?? "Pak Dedi (dummy)");
  for (const q of TANYA) {
    const out = await runAgent(await createRun(q), petani, model);
    console.log(`\n> ${q}\n${out.status === "completed" ? out.text : JSON.stringify(out)}`);
  }
}

main().catch((e) => { console.error("GALAT:", e.message); process.exit(1); });
