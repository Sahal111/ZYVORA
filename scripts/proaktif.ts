// Agen proaktif. Pemakaian: PROAKTIF_USER_IDS="uid1,uid2" npm run proaktif
// Hanya akun yang ada di daftar (persetujuan petani). ID = User UID di Supabase Authentication.
import "dotenv/config";
import { createTransport } from "nodemailer";
import { jalankanProaktif, type BeriTahu } from "../src/agent/proaktif";
import { modelAgen } from "../src/api/instance";

// Email memakai tabel dan style inline karena Gmail mengabaikan sebagian besar CSS lain.
function htmlEmail(komoditas: string, url: string) {
  const k = komoditas.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const tombol = url
    ? `<a href="${url}" style="display:inline-block;background:#3D8B40;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:8px">Periksa draf</a>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F8F5;padding:24px 12px;font-family:Arial,sans-serif">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border:1px solid #E5E8E3;border-radius:12px">
<tr><td style="background:#161917;color:#ffffff;padding:18px 24px;border-radius:12px 12px 0 0;font-size:20px;font-weight:bold">Zyvoplan</td></tr>
<tr><td style="padding:24px;color:#161917;font-size:15px;line-height:1.6">
<p style="margin:0 0 12px;font-size:19px;font-weight:bold">Draf penawaran ${k} siap diperiksa</p>
<p style="margin:0 0 20px">Agen menyiapkan draf ini untuk Anda. <b>Belum ada yang dikirim ke pembeli</b> sebelum Anda menyetujuinya.</p>
${tombol}
<p style="margin:24px 0 0;font-size:12px;color:#525652">Anda menerima email ini karena akun Anda terdaftar di agen otomatis Zyvoplan.</p>
</td></tr></table>
</td></tr></table>`;
}

// Tanpa SMTP_USER dan SMTP_PASS (App Password Gmail), agen tetap jalan tanpa email.
function pengirim(): BeriTahu | undefined {
  const { SMTP_USER: user, SMTP_PASS: pass, APP_URL } = process.env;
  if (!user || !pass) return undefined;
  const smtp = createTransport({ service: "gmail", auth: { user, pass } });
  const url = APP_URL ? `${APP_URL.replace(/\/$/, "")}/dasbor/ai-agent` : "";
  return (to, komoditas) =>
    smtp.sendMail({
      from: `Zyvoplan <${user}>`,
      to,
      subject: `Draf penawaran ${komoditas} menunggu persetujuan Anda`,
      text: `Agen Zyvoplan menyiapkan draf penawaran ${komoditas}. Belum ada yang dikirim ke pembeli.\n\nPeriksa lalu setujui atau tolak di halaman AI Agent.\n${url}`,
      html: htmlEmail(komoditas, url),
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
