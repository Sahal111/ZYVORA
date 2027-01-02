import { createHash } from "node:crypto";
import { cekStok } from "../lib/panen";
import { GALAT_ANGKA, pesanCocok, pesanPenawaran } from "../lib/prospek";
import { getSupabase } from "../lib/supabase";

export type Params = Record<string, unknown>;

// JSON dengan kunci terurut, supaya isi yang sama selalu menghasilkan hash yang sama.
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Params;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(v);
}
export const hashParams = (p: Params) =>
  createHash("sha256").update(canonical(p)).digest("hex");

// Rantai obrolan milik petani, dari run `id` ke pendahulunya, terbaru dulu.
export async function rantaiObrolan(userId: string, id: string | undefined) {
  const runs: { id: string; input_text: string; status: string }[] = [];
  while (id && runs.length < 6) {
    const { data, error } = await getSupabase()
      .from("agent_runs")
      .select("id,input_text,status,parsed")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) break;
    runs.push(data);
    id = data.parsed?.lanjutanDari;
  }
  return runs; // terbaru dulu, seperti kueri di bawah
}

// Persetujuan terbaru untuk (run, aksi, isi). Isi berubah => hash berubah => tidak ketemu => harus minta lagi.
export async function findApproval(
  runId: string,
  action: string,
  hash: string,
) {
  const { data, error } = await getSupabase()
    .from("approvals")
    .select("id,status")
    .eq("run_id", runId)
    .eq("action", action)
    .eq("params_hash", hash)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  return (data?.[0] as { id: string; status: string } | undefined) ?? null;
}

export async function requestApproval(
  runId: string,
  action: string,
  risk: string,
  params: Params,
) {
  const db = getSupabase();
  const { data, error } = await db
    .from("approvals")
    .insert({
      run_id: runId,
      action,
      risk,
      params,
      params_hash: hashParams(params),
      status: "pending",
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  await setRunStatus(runId, "awaiting_approval");
  return data.id as string;
}

async function setRunStatus(runId: string, status: string) {
  const { error } = await getSupabase()
    .from("agent_runs")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", runId);
  if (error) throw new Error(error.message);
}

export type Decision =
  | { decision: "approve" }
  | { decision: "reject" }
  | { decision: "edit"; pricePerKg: number; message?: string }; // message hanya dari halaman Penawaran; API membuangnya

// Dipanggil route handler /api/approvals/:id (T-016) atas keputusan petani.
// "edit" mengubah harga di penawaran dan hash persetujuan, jadi yang disetujui = yang akan dikirim.
// Hasil true = run berstatus 'running' dan pemanggil wajib melanjutkannya dengan runAgent.
export async function decideApproval(id: string, d: Decision) {
  const db = getSupabase();
  const { data: a, error } = await db
    .from("approvals")
    .select("id,run_id,action,status,params")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  if (a.status !== "pending")
    throw new Error(`Persetujuan sudah diputuskan (${a.status})`);

  let patch: Params;
  let runStatus = "running";
  let edited: { price_per_kg: number; message: string } | null = null;
  if (d.decision === "reject") {
    patch = { status: "rejected" };
    // Persetujuan lain di run yang sama masih menunggu: run jangan dimatikan.
    const lain = await db.from("approvals").select("id").eq("run_id", a.run_id).eq("status", "pending");
    if (lain.error) throw new Error(lain.error.message);
    if (!(lain.data ?? []).some((x) => x.id !== id)) runStatus = "rejected";
  } else if (d.decision === "approve") {
    patch = { status: "approved", decided_params: a.params };
  } else {
    if (!Number.isFinite(d.pricePerKg) || d.pricePerKg <= 0)
      throw new Error("pricePerKg harus angka positif");
    // Harga ada di dalam pesan, jadi pesannya disusun ulang.
    const baru = { ...a.params, pricePerKg: d.pricePerKg };
    const params = { ...baru, message: d.message ?? pesanPenawaran(baru) };
    const volume = Number((baru as Params).volumeKg);
    if (d.message !== undefined && !pesanCocok(d.message, volume, d.pricePerKg))
      throw new Error(GALAT_ANGKA(volume, d.pricePerKg));
    patch = {
      status: "edited",
      params_hash: hashParams(params),
      decided_params: params,
    };
    edited = { price_per_kg: d.pricePerKg, message: params.message };
  }

  const patchOffer = edited ?? (d.decision === "reject" ? { status: "ditolak" } : null);
  if (d.decision !== "reject" && a.action === "send_offer") {
    const { data: o } = await db
      .from("prospect_offers")
      .select("farmer_id")
      .eq("id", a.params.offerId)
      .maybeSingle();
    if (o?.farmer_id) {
      const kurang = await cekStok(o.farmer_id, String(a.params.commodity), Number(a.params.volumeKg));
      if (kurang) throw new Error(kurang);
    }
  }
  const { error: e } = await db.rpc("decide_approval_tx", {
    p_id: id,
    p_status: patch.status,
    p_params_hash: typeof patch.params_hash === "string" ? patch.params_hash : null,
    p_decided_params: patch.decided_params ?? null,
    p_decided_at: new Date().toISOString(),
    p_run_status: runStatus,
    p_offer_id: patchOffer && a.action === "send_offer" ? a.params.offerId : null,
    p_offer_patch: patchOffer && a.action === "send_offer" ? patchOffer : null,
  });
  if (e?.message.includes("approval_already_decided"))
    throw new Error("Persetujuan sudah diputuskan oleh proses lain");
  if (e) throw new Error(e.message);
  return runStatus === "running";
}
