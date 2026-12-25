import { getSupabase } from "../../lib/supabase";
import { hariIni, pesanPenawaran } from "../../lib/prospek";
import { findApproval, hashParams } from "../approvals";
import { getAgentPreferences, getFarmer, getFarmerMinPrice } from "./context";

export function requireRun(runId?: string) {
  if (!runId)
    throw new Error("Tool ini hanya bisa dijalankan di dalam sebuah run");
  return runId;
}

// Lokasi pembeli milik petani berupa teks bebas, jadi hanya minimum volume yang diperiksa.
async function pastikanVolume(farmerId: string, volumeKg: number) {
  const { minVolumeKg } = await getAgentPreferences(farmerId);
  if (minVolumeKg != null && volumeKg < minVolumeKg)
    throw new Error(
      `Volume penawaran ${volumeKg} kg di bawah minimum volume petani ${minVolumeKg} kg`,
    );
}

// Pembeli dari halaman Jaringan Pembeli yang kebutuhannya sudah dikonfirmasi dan jadwalnya belum lewat.
async function pembeliAktif(farmerId: string, prospectId: number) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select("id,name,need_date")
    .eq("id", prospectId)
    .eq("farmer_id", farmerId)
    .eq("status", "aktif")
    .gte("need_date", hariIni())
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error(`Pembeli ${prospectId} bukan pembeli aktif`);
  return data as { id: number; name: string; need_date: string };
}

// ---------- TOOL: list_buyers ----------
export async function listActiveBuyers(farmerId: string) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select("id,name,type,location,commodity,volume_kg,price_per_kg,need_date")
    .eq("farmer_id", farmerId)
    .eq("status", "aktif")
    .gte("need_date", hariIni());
  if (error) throw new Error(error.message);
  return {
    buyers: (data ?? []).map((p) => ({
      prospectId: p.id,
      name: p.name,
      type: p.type,
      location: p.location,
      commodity: p.commodity,
      volumeKg: Number(p.volume_kg),
      pricePerKg: Number(p.price_per_kg),
      needDate: p.need_date,
    })),
  };
}

// ---------- TOOL: create_offer_draft (risiko SEDANG: tulis DB, belum keluar) ----------
export async function createOfferDraft(
  input: {
    prospectId: number;
    commodity: string;
    volumeKg: number;
    pricePerKg: number;
  },
  runId: string,
  farmerId: string,
) {
  const buyer = await pembeliAktif(farmerId, input.prospectId);
  await pastikanVolume(farmerId, input.volumeKg);
  const minPrice = await getFarmerMinPrice(farmerId, input.commodity);
  const farmer = await getFarmer(farmerId);
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .insert({
      farmer_id: farmerId,
      prospect_id: buyer.id,
      run_id: runId,
      commodity: input.commodity,
      volume_kg: input.volumeKg,
      price_per_kg: input.pricePerKg,
      need_date: buyer.need_date,
      message: pesanPenawaran({
        ...input,
        buyerName: buyer.name,
        farmerName: String(farmer.name).replace(/\s*\(.*\)$/, ""),
        needDate: buyer.need_date,
      }),
      status: "persetujuan",
      is_current: true,
    })
    .select("id")
    .single();
  if (error)
    throw new Error(
      `Draf tidak tersimpan (mungkin pembeli ini sudah punya penawaran di halaman Penawaran): ${error.message}`,
    );
  return {
    offerId: Number(data.id),
    buyer: buyer.name,
    ...input,
    status: "persetujuan",
    belowFarmerMin: input.pricePerKg < minPrice,
  };
}

// Penawaran harus milik run ini: model tidak bisa mengirim penawaran run lain.
async function loadOffer(offerId: number, runId: string, farmerId: string) {
  const { data: o, error } = await getSupabase()
    .from("prospect_offers")
    .select("prospect_id,status,commodity,volume_kg,price_per_kg,need_date,message")
    .eq("id", offerId)
    .eq("run_id", runId)
    .eq("farmer_id", farmerId)
    .maybeSingle();
  if (error || !o) throw new Error("Penawaran tidak ditemukan di run ini");
  if (o.status !== "persetujuan")
    throw new Error(
      `Penawaran berstatus ${o.status}; hanya yang menunggu persetujuan bisa disetujui`,
    );
  const buyer = await pembeliAktif(farmerId, Number(o.prospect_id));
  const farmer = await getFarmer(farmerId);
  const offer = {
    offerId,
    buyerName: buyer.name,
    farmerName: String(farmer.name).replace(/\s*\(.*\)$/, ""),
    commodity: o.commodity as string,
    volumeKg: Number(o.volume_kg),
    pricePerKg: Number(o.price_per_kg),
    needDate: o.need_date as string,
    message: o.message as string,
  };
  await pastikanVolume(farmerId, offer.volumeKg);
  const farmerMinPrice = await getFarmerMinPrice(farmerId, offer.commodity);
  return { ...offer, farmerMinPrice };
}

// Isi yang dilihat dan disetujui petani. Diambil dari database, bukan dari model; hash-nya dikunci di gerbang.
export const offerApprovalParams = loadOffer;

// ---------- TOOL: send_offer (risiko TINGGI: hanya dipanggil setelah gerbang meloloskan) ----------
// Hanya menandai disetujui; petani sendiri yang mengirim lewat WhatsApp atau email.
export async function sendOffer(
  offerId: number,
  runId: string,
  farmerId: string,
) {
  const offer = await loadOffer(offerId, runId, farmerId);
  const approval = await findApproval(runId, "send_offer", hashParams(offer));
  if (approval?.status !== "approved" && approval?.status !== "edited")
    throw new Error("Persetujuan tidak cocok dengan isi penawaran saat ini");
  // Satu update bersyarat: isi berubah atau sudah disetujui di tempat lain = tidak ada baris yang berubah.
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .update({ status: "terkirim", sent_at: new Date().toISOString() })
    .eq("id", offerId)
    .eq("run_id", runId)
    .eq("farmer_id", farmerId)
    .eq("status", "persetujuan")
    .eq("is_current", true)
    .eq("price_per_kg", offer.pricePerKg)
    .eq("volume_kg", offer.volumeKg)
    .eq("message", offer.message)
    .select("id");
  if (error || !data?.length)
    throw new Error("Gagal menyetujui (penawaran berubah atau sudah diproses)");
  return {
    approved: true,
    delivered: false,
    note: "Petani mengirim pesannya sendiri lewat WhatsApp atau email di halaman Penawaran.",
    ...offer,
  };
}
