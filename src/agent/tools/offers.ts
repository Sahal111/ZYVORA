import { getSupabase } from "../../lib/supabase";
import { wilayahDiizinkan } from "../../lib/settings";
import { findApproval, hashParams } from "../approvals";
import { getAgentPreferences, getFarmerMinPrice } from "./context";
import { knownRegions } from "./options";

export function requireRun(runId?: string) {
  if (!runId)
    throw new Error("Tool ini hanya bisa dijalankan di dalam sebuah run");
  return runId;
}

async function pastikanSesuaiPreferensi(
  farmerId: string,
  volumeKg: number,
  buyerAdmin2: string,
) {
  const pref = await getAgentPreferences(farmerId);
  if (pref.mode === "Analisis")
    throw new Error(
      "Mode AI Agent 'Analisis Pasar Saja' tidak mengizinkan penawaran; ubah ke Asistif di Pengaturan",
    );
  if (pref.minVolumeKg != null && volumeKg < pref.minVolumeKg)
    throw new Error(
      `Volume penawaran ${volumeKg} kg di bawah minimum volume petani ${pref.minVolumeKg} kg`,
    );
  const boleh = wilayahDiizinkan(pref.regions, await knownRegions());
  if (boleh && !boleh.includes(buyerAdmin2))
    throw new Error(
      `Pembeli di ${buyerAdmin2} di luar wilayah tujuan petani (${pref.regions})`,
    );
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
  farmerId: string,
) {
  const db = getSupabase();
  const buyer = await db
    .from("buyers")
    .select("id,name,admin2")
    .eq("id", input.buyerId)
    .single();
  if (buyer.error) throw new Error(`Pembeli ${input.buyerId} tidak ada`);
  await pastikanSesuaiPreferensi(
    farmerId,
    input.volumeKg,
    buyer.data.admin2 as string,
  );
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
  const minPrice = await getFarmerMinPrice(farmerId, input.commodity);
  return {
    offerId: data.id as string,
    buyer: buyer.data.name as string,
    ...input,
    status: "draft",
    belowFarmerMin: input.pricePerKg < minPrice,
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
    .select("name,admin2")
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
    buyerAdmin2: b.data.admin2 as string,
    commodity: o.data.commodity as string,
    volumeKg: Number(o.data.volume_kg),
    pricePerKg: Number(o.data.price_per_kg),
  };
}

// Isi yang dilihat dan disetujui petani. Diambil dari database, bukan dari model; hash-nya dikunci di gerbang.
export async function offerApprovalParams(
  offerId: string,
  runId: string,
  farmerId: string,
) {
  const { buyerAdmin2, ...offer } = await loadOffer(offerId, runId);
  await pastikanSesuaiPreferensi(farmerId, offer.volumeKg, buyerAdmin2);
  const farmerMinPrice = await getFarmerMinPrice(farmerId, offer.commodity);
  return { ...offer, farmerMinPrice };
}

// ---------- TOOL: send_offer (risiko TINGGI: hanya dipanggil setelah gerbang meloloskan) ----------
// Cek ulang hash persetujuan tepat sebelum kirim, lalu tulis atomik lewat fungsi SQL send_offer_tx (migrasi 0004):
// update penawaran hanya jika isinya masih sama dengan yang dicek, dan outbox ditulis dalam transaksi yang sama.
export async function sendOffer(
  offerId: string,
  runId: string,
  farmerId: string,
) {
  const { buyerAdmin2, ...offer } = await loadOffer(offerId, runId);
  await pastikanSesuaiPreferensi(farmerId, offer.volumeKg, buyerAdmin2);
  const farmerMinPrice = await getFarmerMinPrice(farmerId, offer.commodity);
  const approval = await findApproval(
    runId,
    "send_offer",
    hashParams({ ...offer, farmerMinPrice }),
  );
  if (approval?.status !== "approved" && approval?.status !== "edited")
    throw new Error("Persetujuan tidak cocok dengan isi penawaran saat ini");
  const { error } = await getSupabase().rpc("send_offer_tx", {
    p_offer_id: offerId,
    p_run_id: runId,
    p_buyer_id: offer.buyerId,
    p_commodity: offer.commodity,
    p_volume: offer.volumeKg,
    p_price: offer.pricePerKg,
    p_payload: offer,
  });
  if (error)
    throw new Error(
      `Gagal mengirim (penawaran berubah atau sudah terkirim): ${error.message}`,
    );
  return { sent: true, simulated: true, ...offer };
}
