/**
 * ZYVORA · AgriTrade Agent
 * T-013: uji function calling Gemini (generateContent) dengan loop kecil, tanpa database.
 *
 * Pemakaian:  npm run gemini
 * Perlu GEMINI_API_KEY dan GEMINI_MODEL di .env.
 * Opsional: GEMINI_THINKING=MINIMAL|LOW|MEDIUM|HIGH untuk membatasi "berpikir" model (lebih cepat).
 *
 * Yang dibuktikan: model memilih tool, kita mengirim hasil tool sebagai pesan baru,
 * model melanjutkan atau memanggil tool lagi. Itu sama dengan loop runner nanti,
 * dengan state di tangan kita (DEC-005, DEC-018). Hasil tool di sini DUMMY.
 */
import "dotenv/config";
import {
  GoogleGenAI,
  Type,
  createPartFromFunctionResponse,
  createUserContent,
  type Content,
  type ThinkingLevel,
} from "@google/genai";

const MAX_ROUNDS = 4;

const getPriceSnapshot = {
  name: "get_price_snapshot",
  description: "Harga eceran terbaru cabai per kota/kabupaten.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      commodity: {
        type: Type.STRING,
        description: "Contoh: Chili (red, curly)",
      },
      admin2List: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "Contoh: KOTA BANDUNG",
      },
    },
    required: ["commodity", "admin2List"],
  },
};

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model)
    throw new Error("GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env");
  const level = process.env.GEMINI_THINKING as ThinkingLevel | undefined;

  const ai = new GoogleGenAI({ apiKey });
  const config = {
    tools: [{ functionDeclarations: [getPriceSnapshot] }],
    ...(level && { thinkingConfig: { thinkingLevel: level } }),
  };
  console.log(`Model: ${model} | thinking: ${level ?? "bawaan"}\n`);

  const contents: Content[] = [
    createUserContent(
      "Berapa harga cabai merah keriting di Bandung dan Bogor sekarang?",
    ),
  ];

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const t0 = Date.now();
    const res = await ai.models.generateContent({ model, contents, config });
    const u = res.usageMetadata;
    console.log(
      `Putaran ${round}: ${Date.now() - t0} ms | token prompt ${u?.promptTokenCount}, jawaban ${u?.candidatesTokenCount}, thinking ${u?.thoughtsTokenCount}`,
    );

    const calls = res.functionCalls;
    if (!calls?.length) {
      console.log("\nJawaban akhir:", res.text);
      return;
    }

    // Content model dikirim balik apa adanya (jangan diubah; bisa memuat thought signature).
    const modelTurn = res.candidates?.[0]?.content;
    if (!modelTurn) throw new Error("Respons model tidak memuat content");
    contents.push(modelTurn);

    const parts = calls.map((c) => {
      console.log(`  tool: ${c.name} args: ${JSON.stringify(c.args)}`);
      const cities = (c.args?.admin2List as string[] | undefined) ?? [];
      const output = {
        dummy: true,
        prices: cities.map((admin2) => ({ admin2, avgPrice: 90000 })),
      };
      return createPartFromFunctionResponse(c.id ?? "", c.name ?? "", {
        output,
      });
    });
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
