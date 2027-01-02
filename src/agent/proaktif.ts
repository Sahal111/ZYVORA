// Agen proaktif: dipicu jadwal, bukan chat. Saringan di sini tanpa AI supaya kuota Gemini tidak terbuang;
// sisanya loop agen biasa, jadi send_offer tetap berhenti di persetujuan petani.
import { muatPanen, stokBebas } from "../lib/panen";
import { getSupabase } from "../lib/supabase";
import { runAgent, type Model } from "./runner";
import { getFarmerMinPrice } from "./tools/context";
import { AWALAN_OTOMATIS } from "./tools/offers";

const kecil = (s: unknown) => String(s).trim().toLowerCase();

async function baca<T>(q: PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data ?? [];
}

// Awal hari ini menurut WIB, sama dengan create_run_daily_limit.
function awalHariWib(now = Date.now()) {
  const wib = 7 * 3600e3;
  return new Date(Math.floor((now + wib) / 86400e3) * 86400e3 - wib).toISOString();
}

// Komoditas yang layak dikerjakan hari ini, atau alasan dilewati.
export async function saring(farmerId: string, userId: string): Promise<{ komoditas: string } | { lewati: string }> {
  const db = getSupabase();
  const menunggu = await baca(db.from("agent_runs").select("id").eq("user_id", userId).eq("status", "awaiting_approval"));
  // Run yang penawarannya sudah ditutup (mis. pembeli tidak berminat) tidak boleh menahan agen selamanya.
  const tertahan = menunggu.length
    ? await baca(db.from("prospect_offers").select("id").in("run_id", menunggu.map((r: any) => r.id)).eq("status", "persetujuan"))
    : [];
  if (tertahan.length) return { lewati: "masih ada persetujuan yang menunggu" };
  const hariIni = await baca<{ input_text: string; status: string }>(
    db.from("agent_runs").select("input_text,status").eq("user_id", userId).gte("created_at", awalHariWib()),
  );
  // Run gagal tidak dihitung, supaya bisa diulang lewat tombol Run workflow.
  if (hariIni.some((r) => r.input_text.startsWith(AWALAN_OTOMATIS) && r.status !== "failed"))
    return { lewati: "sudah dikerjakan hari ini" };

  const lots = await muatPanen(farmerId);
  const stok = stokBebas(lots);
  const pembeli = await baca<{ commodity: string; status: string; phone: string | null; email: string | null }>(
    db.from("buyer_prospects").select("commodity,status,phone,email").eq("farmer_id", farmerId),
  );
  const terbuka = await baca<{ commodity: string }>(
    db.from("prospect_offers").select("commodity").eq("farmer_id", farmerId).eq("is_current", true)
      .in("status", ["persetujuan", "disetujui", "terkirim", "negosiasi"]),
  );
  for (const komoditas of new Set(lots.map((l) => l.commodity))) {
    const k = kecil(komoditas);
    if (!((stok.get(k) ?? 0) > 0)) continue;
    if (terbuka.some((o) => kecil(o.commodity) === k)) continue;
    if (!pembeli.some((p) => kecil(p.commodity) === k && p.status !== "tidak_berminat" && (p.phone || p.email))) continue;
    // Tanpa harga minimal, atau komoditas dinonaktifkan, draf pasti ditolak.
    if ((await getFarmerMinPrice(farmerId, komoditas, false).catch(() => null)) == null) continue;
    return { komoditas };
  }
  return { lewati: "tidak ada stok siap dengan pembeli berkontak tanpa penawaran terbuka" };
}

// Semua petani berakun ikut, kecuali yang mematikannya di Profil. `hanya` (PROAKTIF_USER_IDS) membatasi saat uji.
export async function peserta(hanya: string[] = []) {
  // shortcut: satu kali ambil dibatasi 1000 baris oleh Supabase; tambah paging bila petani mendekati itu.
  const rows = await baca<{ user_id: string | null; settings: { ai?: { proaktif?: boolean } } | null }>(
    getSupabase().from("farmers").select("user_id,settings"),
  );
  return rows.flatMap((r) =>
    r.user_id && r.settings?.ai?.proaktif !== false && (!hanya.length || hanya.includes(r.user_id)) ? [r.user_id] : [],
  );
}

export type BeriTahu = (email: string, komoditas: string) => Promise<unknown>;

// Draf sudah tersimpan: email yang gagal tidak boleh menggagalkan run. Galat tidak dicetak utuh karena bisa memuat alamat.
async function kabari(userId: string, komoditas: string, kirim: BeriTahu) {
  try {
    const { data, error } = await getSupabase().auth.admin.getUserById(userId);
    if (error) throw error;
    const email = data.user?.email;
    if (!email) return "akun tanpa email";
    await kirim(email, komoditas);
    return "email terkirim";
  } catch (e) {
    return `email gagal: ${(e as { code?: string }).code ?? "tidak diketahui"}`;
  }
}

export async function jalankanProaktif(userId: string, model: () => Model, batasHarian = 20, kirim?: BeriTahu) {
  const db = getSupabase();
  const { data: petani, error } = await db.from("farmers").select("id").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!petani) return { status: "dilewati", alasan: "akun petani tidak ditemukan" };
  const s = await saring(petani.id, userId);
  if ("lewati" in s) return { status: "dilewati", alasan: s.lewati };

  const { data: runId, error: e } = await db.rpc("create_run_daily_limit", {
    p_user_id: userId,
    p_input_text: `${AWALAN_OTOMATIS} Stok ${s.komoditas} saya siap. Cek harga dan cuaca, pilih pembeli yang cocok, buat satu draf penawaran, lalu ajukan untuk dikirim. Bila estimasi harga usang, pakai harga pembeli atau harga minimal saya. Jangan mencari pembeli baru.`,
    p_limit: batasHarian,
  });
  if (e) throw new Error(e.message);
  if (!runId) return { status: "dilewati", alasan: "batas pertanyaan harian tercapai" };
  // null = obrolan baru, supaya percakapan petani sebelumnya tidak ikut terbawa.
  const { error: e2 } = await db.from("agent_runs").update({ parsed: { lanjutanDari: null } }).eq("id", runId);
  if (e2) throw new Error(e2.message);

  const hasil = await runAgent(runId as string, petani.id, model());
  if (hasil.status === "failed") return { status: hasil.status, alasan: hasil.error };
  const email = hasil.status === "awaiting_approval" && kirim ? `, ${await kabari(userId, s.komoditas, kirim)}` : "";
  return { status: hasil.status, alasan: s.komoditas + email };
}
