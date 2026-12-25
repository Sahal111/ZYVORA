import { createHash } from "node:crypto";
import { pesanPenawaran } from "../lib/prospek";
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
  | { decision: "edit"; pricePerKg: number };

// Dipanggil route handler /api/approvals/:id (T-016) atas keputusan petani.
// "edit" mengubah harga di penawaran dan hash persetujuan, jadi yang disetujui = yang akan dikirim.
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
    runStatus = "rejected";
  } else if (d.decision === "approve") {
    patch = { status: "approved", decided_params: a.params };
  } else {
    if (!Number.isFinite(d.pricePerKg) || d.pricePerKg <= 0)
      throw new Error("pricePerKg harus angka positif");
    // Harga ada di dalam pesan, jadi pesannya disusun ulang.
    const baru = { ...a.params, pricePerKg: d.pricePerKg };
    const params = { ...baru, message: pesanPenawaran(baru) };
    patch = {
      status: "edited",
      params_hash: hashParams(params),
      decided_params: params,
    };
    edited = { price_per_kg: d.pricePerKg, message: params.message };
  }

  // Klaim dulu dengan syarat status masih pending: dua keputusan bersamaan, hanya satu yang menang.
  const claim = await db
    .from("approvals")
    .update({ ...patch, decided_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("id");
  if (claim.error) throw new Error(claim.error.message);
  if (!claim.data?.length)
    throw new Error("Persetujuan sudah diputuskan oleh proses lain");

  // Draf tampil di halaman Penawaran: keputusan di sini harus terlihat di sana juga.
  const patchOffer = edited ?? (d.decision === "reject" ? { status: "ditolak" } : null);
  if (patchOffer && a.action === "send_offer") {
    const { error: e } = await db
      .from("prospect_offers")
      .update(patchOffer)
      .eq("id", a.params.offerId)
      .eq("status", "persetujuan");
    if (e) throw new Error(e.message); // gagal di sini aman: hash tidak cocok lagi, jadi minta persetujuan baru
  }
  await setRunStatus(a.run_id, runStatus);
}
