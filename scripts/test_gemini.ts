/**
 * ZYVORA · AgriTrade Agent
 * T-013 + T-012: uji function calling Gemini dengan registri tool asli dan Supabase sungguhan.
 *
 * Pemakaian:  npm run gemini
 * Perlu GEMINI_API_KEY, GEMINI_MODEL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY di .env.
 * Opsional: GEMINI_THINKING=MINIMAL|LOW|MEDIUM|HIGH untuk membatasi "berpikir" model.
 *
 * Ini loop agen paling sederhana: model memilih tool, callTool() memvalidasi (zod) dan
 * menjalankannya, hasil (atau galat validasi) dikirim kembali ke model. State ada di tangan kita.
 * Belum ada persetujuan manusia dan belum ada tulis ke database (T-014, T-015).
 */
import "dotenv/config";
import {
  GoogleGenAI,
  createPartFromFunctionResponse,
  createUserContent,
  type Content,
  type ThinkingLevel,
} from "@google/genai";
import { callTool, geminiDeclarations } from "../src/agent/registry";
import { farmerIdByName } from "../src/agent/tools/context";

const MAX_ROUNDS = 6;
const QUESTION =
  "Saya petani di Tasikmalaya, akan panen 2000 kg cabai merah keriting minggu depan. " +
    "Bandingkan Bandung, Jakarta Timur, dan Bogor: kota mana yang paling menguntungkan dan berapa harga usulan, " +
  "apakah harga sedang melonjak, dan siapa pembeli yang muat volume saya.";
let CTX: { farmerId: string }; // identitas dari sesi, bukan dari model
const SYSTEM =
  "Kamu asisten penjualan panen cabai untuk petani. Gunakan hanya angka dari tool. " +
  "Jika data tidak ada, katakan tidak ada. Harga adalah harga eceran, bukan harga yang diterima petani.";

async function main() {
  CTX = { farmerId: await farmerIdByName("Pak Dedi (dummy)") };
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model)
    throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
  const level = process.env.GEMINI_THINKING as ThinkingLevel | undefined;

  const ai = new GoogleGenAI({ apiKey });
  const config = {
    systemInstruction: SYSTEM,
    tools: [{ functionDeclarations: geminiDeclarations() }],
    ...(level && { thinkingConfig: { thinkingLevel: level } }),
  };
  console.log(`Model: ${model} | thinking: ${level ?? "bawaan"}\n`);

  const contents: Content[] = [createUserContent(QUESTION)];

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const t0 = Date.now();
    const res = await ai.models.generateContent({ model, contents, config });
    const u = res.usageMetadata;
    console.log(
      `Putaran ${round}: ${Date.now() - t0} ms | token prompt ${u?.promptTokenCount}, jawaban ${u?.candidatesTokenCount}, thinking ${u?.thoughtsTokenCount}`,
    );

    const calls = res.functionCalls;
    if (!calls?.length) {
      console.log("\nJawaban akhir:\n" + res.text);
      return;
    }

    // Content model dikirim balik apa adanya (jangan diubah; bisa memuat thought signature).
    const modelTurn = res.candidates?.[0]?.content;
    if (!modelTurn) throw new Error("Respons model tidak memuat content");
    contents.push(modelTurn);

    const parts = await Promise.all(
      calls.map(async (c) => {
                const r = await callTool(c.name ?? "", c.args, CTX);
        console.log(`  tool: ${c.name} args: ${JSON.stringify(c.args)}`);
        console.log(
          `    -> ${r.ok ? "ok " + JSON.stringify(r.result).slice(0, 140) : "GALAT " + r.error}`,
        );
        return createPartFromFunctionResponse(
          c.id ?? "",
          c.name ?? "",
          r.ok ? { output: r.result } : { error: r.error },
        );
      }),
    );
    contents.push(createUserContent(parts));
  }
  console.log(
    `\nBerhenti: melewati ${MAX_ROUNDS} putaran tanpa jawaban akhir.`,
  );
}

main().catch((e) => {
  console.error("\nGALAT:", e.message);
  process.exit(1);
});
