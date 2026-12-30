// Agen proaktif. Pemakaian: PROAKTIF_USER_IDS="uid1,uid2" npm run proaktif
// Hanya akun yang ada di daftar (persetujuan petani). ID = User UID di Supabase Authentication.
import "dotenv/config";
import { createTransport } from "nodemailer";
import { jalankanProaktif, type BeriTahu } from "../src/agent/proaktif";
import { modelAgen } from "../src/api/instance";

// Tanpa SMTP_USER dan SMTP_PASS (App Password Gmail), agen tetap jalan tanpa email.
function pengirim(): BeriTahu | undefined {
  const { SMTP_USER: user, SMTP_PASS: pass, APP_URL } = process.env;
  if (!user || !pass) return undefined;
  const smtp = createTransport({ service: "gmail", auth: { user, pass } });
  const tautan = APP_URL ? `\n${APP_URL.replace(/\/$/, "")}/dasbor/ai-agent\n` : "";
  return (to, komoditas) =>
    smtp.sendMail({
      from: `Zyvoplan <${user}>`,
      to,
      subject: `Draf penawaran ${komoditas} menunggu persetujuan Anda`,
      text: `Agen Zyvoplan menyiapkan draf penawaran ${komoditas}. Belum ada yang dikirim ke pembeli.\n\nPeriksa lalu setujui atau tolak di halaman AI Agent.\n${tautan}`,
    });
}

async function main() {
  const ids = (process.env.PROAKTIF_USER_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!ids.length) return console.log("PROAKTIF_USER_IDS kosong; tidak ada yang dikerjakan.");
  const model = modelAgen();
  const kirim = pengirim();
  for (const id of new Set(ids)) {
    // Satu akun yang gagal tidak menghentikan yang lain. Log Actions bisa dibaca orang lain: ID dipotong.
    try {
      const r = await jalankanProaktif(id, model, Number(process.env.DAILY_RUN_LIMIT) || undefined, kirim);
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
