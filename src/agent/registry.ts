import { z } from "zod";
import { getPriceSnapshot, getPriceTrend } from "./tools/prices";
import { getSettings, listBuyers } from "./tools/context";
import { estimateNetReturn } from "./tools/ranking";

// Lingkup dikunci (PROJECT.md bagian 6). Nilai di luar daftar ini ditolak di kode,
// karena model terbukti mengarang nama seperti "KABUPATEN BANDUNG" (DEC-021).
export const COMMODITIES = [
  "Chili (red, curly)",
  "Chili (red, large)",
] as const;
export const REGIONS = [
  "KOTA BANDUNG",
  "KOTA JAKARTA TIMUR",
  "KOTA BOGOR",
  "KOTA TASIKMALAYA",
  "TASIKMALAYA",
] as const;

const commodity = z
  .enum(COMMODITIES)
  .describe("Nama komoditas, persis seperti di daftar");
const regions = z
  .array(z.enum(REGIONS))
  .min(1)
  .describe("Kota/kabupaten, hanya nilai dari daftar");

// "risk" dibaca oleh executeTool() dan gerbang persetujuan (T-015), bukan dari keluaran model.
export type Risk = "low" | "medium" | "high";

// Identitas datang dari sesi (runner), bukan dari model, sehingga model tidak bisa memilih petani lain.
export type ToolContext = { farmerName: string };

function defineTool<S extends z.ZodType>(t: {
  name: string;
  description: string;
  risk: Risk;
  schema: S;
  run: (args: z.output<S>, ctx: ToolContext) => Promise<unknown>;
}) {
  return t;
}

export const TOOLS = [
  defineTool({
    name: "get_price_snapshot",
    description:
      "Harga eceran terbaru (Rp/kg) per kota, rata-rata semua pasar di kota itu. Kota tanpa data masuk 'missing'.",
    risk: "low",
    schema: z.object({ commodity, admin2List: regions }),
    run: (a) => getPriceSnapshot(a),
  }),
  defineTool({
    name: "get_price_trend",
    description:
      "Rata-rata harga eceran per bulan dan tanda lonjakan harga. Tanpa admin2List = semua pasar nasional " +
      "(patokan lonjakan; pakai ini kecuali pengguna menanyakan kota tertentu).",
    risk: "low",
    schema: z.object({
      commodity,
      admin2List: regions.optional(),
      months: z
        .number()
        .int()
        .min(3)
        .max(12)
        .optional()
        .describe("Jumlah bulan terakhir, bawaan 6"),
    }),
    run: async (a) =>
      getPriceTrend({ ...a, threshold: (await getSettings()).spikeThreshold }),
  }),
  defineTool({
    name: "list_buyers",
    description:
      "Daftar pembeli di kota tujuan, dengan tanda fitsVolume bila volume panen muat di rentang pembeli.",
    risk: "low",
    schema: z.object({
      admin2List: regions,
      volumeKg: z
        .number()
        .positive()
        .max(100000)
        .describe("Volume panen dalam kg"),
    }),
    run: (a) => listBuyers(a),
  }),
  defineTool({
    name: "estimate_net_return",
    description:
      "Peringkat kota tujuan menurut estimasi pendapatan bersih petani per kg dan harga usulan. INDIKATIF: memakai asumsi " +
      "susut, faktor grosir, dan ongkos angkut pembeli yang muat volume. Harga dan ongkos diambil server; jangan dikarang. " +
      "noBuyerFitsVolume = kota tanpa pembeli yang muat volume (tidak diperingkat).",
    risk: "low",
    schema: z.object({
      commodity,
      admin2List: regions,
      volumeKg: z
        .number()
        .positive()
        .max(100000)
        .describe("Volume panen dalam kg"),
    }),
    run: (a, ctx) => estimateNetReturn(a, ctx.farmerName),
  }),
];

export type ToolResult =
  | { ok: true; result: unknown }
  | { ok: false; error: string };

// Validasi argumen dari model dengan zod, lalu jalankan. Galat dikembalikan sebagai teks
// supaya runner bisa meneruskannya ke model (model dapat memperbaiki argumennya).
export async function callTool(
  name: string,
  rawArgs: unknown,
  ctx: ToolContext,
): Promise<ToolResult> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { ok: false, error: `Tool tidak dikenal: ${name}` };
  const parsed = tool.schema.safeParse(rawArgs);
  if (!parsed.success)
    return {
      ok: false,
      error: `Argumen tidak valid:\n${z.prettifyError(parsed.error)}`,
    };
  try {
    // Pemetaan nama ke tipe argumen tidak bisa dibuktikan TypeScript; zod di atas yang menjaminnya.
        return {
          ok: true,
          result: await (
            tool.run as (a: unknown, c: ToolContext) => Promise<unknown>
          )(parsed.data, ctx),
        };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// Deklarasi fungsi untuk Gemini, dibuat dari skema zod yang sama (satu sumber kebenaran).
export function geminiDeclarations() {
  return TOOLS.map((t) => {
    const parametersJsonSchema = z.toJSONSchema(t.schema) as Record<
      string,
      unknown
    >;
    delete parametersJsonSchema.$schema;
    return { name: t.name, description: t.description, parametersJsonSchema };
  });
}
