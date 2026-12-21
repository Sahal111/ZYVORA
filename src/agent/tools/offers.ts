import { getSupabase } from "../../lib/supabase";
import { getFarmer } from "./context";

export function requireRun(runId?: string) {
  if (!runId)
    throw new Error("Tool ini hanya bisa dijalankan di dalam sebuah run");
  return runId;
}

// ---------- TOOL: create_offer_draft (risiko SEDANG: tulis DB, belum keluar) ----------
export async function createOfferDraft(
  input: {
    buyerId: number;
    commodity: string;
    volumeKg: number;
    pricePerKg: number;
  },
  runId: string,
  farmerName: string,
) {
  const db = getSupabase();
  const buyer = await db
    .from("buyers")
    .select("id,name")
    .eq("id", input.buyerId)
    .single();
  if (buyer.error) throw new Error(`Pembeli ${input.buyerId} tidak ada`);
  const { data, error } = await db
    .from("offers")
    .insert({
      run_id: runId,
      buyer_id: input.buyerId,
      commodity: input.commodity,
      volume_kg: input.volumeKg,
      price_per_kg: input.pricePerKg,
      status: "draft",
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  const farmer = await getFarmer(farmerName);
  return {
    offerId: data.id as string,
    buyer: buyer.data.name as string,
    ...input,
    status: "draft",
    belowFarmerMin: input.pricePerKg < farmer.min_price_idr,
  };
}

// Penawaran harus milik run ini: model tidak bisa mengirim penawaran run lain.
async function loadOffer(offerId: string, runId: string) {
  const db = getSupabase();
  const o = await db
    .from("offers")
    .select("status,buyer_id,commodity,volume_kg,price_per_kg")
    .eq("id", offerId)
    .eq("run_id", runId)
    .single();
  if (o.error) throw new Error("Penawaran tidak ditemukan di run ini");
  const b = await db
    .from("buyers")
    .select("name")
    .eq("id", o.data.buyer_id)
    .single();
  if (b.error) throw new Error(b.error.message);
  const status = o.data.status as string;
  if (status !== "draft")
    throw new Error(
      `Penawaran berstatus ${status}; hanya draft yang bisa dikirim`,
    );
  return {
    offerId,
    buyerId: Number(o.data.buyer_id),
    buyerName: b.data.name as string,
    commodity: o.data.commodity as string,
    volumeKg: Number(o.data.volume_kg),
    pricePerKg: Number(o.data.price_per_kg),
  };
}

// Isi yang dilihat dan disetujui petani. Diambil dari database, bukan dari model; hash-nya dikunci di gerbang.
export async function offerApprovalParams(
  offerId: string,
  runId: string,
  farmerName: string,
) {
  const offer = await loadOffer(offerId, runId);
  const farmer = await getFarmer(farmerName);
  return { ...offer, farmerMinPrice: farmer.min_price_idr };
}

// ---------- TOOL: send_offer (risiko TINGGI: hanya dipanggil setelah gerbang meloloskan) ----------
// shortcut: tanpa transaksi dan tanpa cek ulang hash saat kirim, aman selama satu run dijalankan satu proses;
// naikkan ke fungsi SQL (RPC) bila run paralel. Unik outbox.offer_id mencegah kirim ganda.
export async function sendOffer(offerId: string, runId: string) {
  const offer = await loadOffer(offerId, runId);
  const db = getSupabase();
  const ins = await db
    .from("outbox")
    .insert({
      offer_id: offerId,
      channel: "whatsapp_simulasi",
      payload: offer,
    });
  if (ins.error)
    throw new Error(
      `Gagal menulis outbox (mungkin sudah terkirim): ${ins.error.message}`,
    );
  const upd = await db
    .from("offers")
    .update({ status: "sent", sent_at: new Date().toISOString() })
    .eq("id", offerId);
  if (upd.error) throw new Error(upd.error.message);
  return { sent: true, simulated: true, ...offer };
}
