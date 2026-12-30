// Agen proaktif. Pemakaian: PROAKTIF_USER_IDS="uid1,uid2" npm run proaktif
// Hanya akun yang ada di daftar (persetujuan petani). ID = User UID di Supabase Authentication.
import "dotenv/config";
import { jalankanProaktif } from "../src/agent/proaktif";
import { modelAgen } from "../src/api/instance";

async function main() {
  const ids = (process.env.PROAKTIF_USER_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!ids.length) return console.log("PROAKTIF_USER_IDS kosong; tidak ada yang dikerjakan.");
  const model = modelAgen();
  for (const id of new Set(ids)) {
    // Satu akun yang gagal tidak menghentikan yang lain. Log Actions bisa dibaca orang lain: ID dipotong.
    try {
      const r = await jalankanProaktif(id, model, Number(process.env.DAILY_RUN_LIMIT) || undefined);
      console.log(`${id.slice(0, 8)}: ${r.status} (${r.alasan})`);
      if (r.status === "failed") process.exitCode = 1;
    } catch (e) {
      console.error(`${id.slice(0, 8)}:`, e instanceof Error ? e.message : e);
      process.exitCode = 1;
    }
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
