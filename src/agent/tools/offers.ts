import { getSupabase } from "../../lib/supabase";
import { cekStok } from "../../lib/panen";
import { hariIni, pesanPenawaran, tanggalButuh } from "../../lib/prospek";
import { findApproval, hashParams } from "../approvals";
import { getFarmer, getFarmerMinPrice } from "./context";

export function requireRun(runId?: string) {
  if (!runId)
    throw new Error("Tool ini hanya bisa dijalankan di dalam sebuah run");
  return runId;
}

const KOLOM = "id,name,type,location,commodity,volume_kg,price_per_kg,need_date,status,phone,email";

async function pembeliMilik(farmerId: string, prospectId: number) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select(KOLOM)
    .eq("id", prospectId)
    .eq("farmer_id", farmerId)
    .neq("status", "tidak_berminat")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || !(data.phone || data.email))
    throw new Error(`Pembeli ${prospectId} tidak bisa ditawari (tidak berminat atau belum ada kontak)`);
  return { id: data.id as number, name: data.name as string, commodity: String(data.commodity), need_date: tanggalButuh(data) };
}

// ---------- TOOL: list_buyers ----------
export async function listOfferableBuyers(farmerId: string) {
  const { data, error } = await getSupabase()
    .from("buyer_prospects")
    .select(KOLOM)
    .eq("farmer_id", farmerId);
  if (error) throw new Error(error.message);
  const bisa = (p: { status: string; phone: string | null; email: string | null }) =>
    p.status !== "tidak_berminat" && Boolean(p.phone || p.email);
  return {
    // Ikut dikirim supaya model tahu pembeli yang disebut petani ada, dan tidak menggantinya dengan yang lain.
    tidakBisaDitawari: (data ?? []).filter((p) => !bisa(p)).map((p) => ({
      name: p.name as string,
      alasan: p.status === "tidak_berminat" ? "tidak berminat" : "belum ada kontak",
    })),
    buyers: (data ?? []).filter(bisa).map((p) => {
      const needDate = tanggalButuh(p);
      return {
        prospectId: p.id,
        name: p.name,
        type: p.type,
        location: p.location,
        commodity: p.commodity,
        // null = belum diketahui; jangan ditebak sebagai kebutuhan pembeli.
        volumeKg: needDate ? Number(p.volume_kg) : null,
        pricePerKg: needDate ? Number(p.price_per_kg) : null,
        needDate,
      };
    }),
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
  const buyer = await pembeliMilik(farmerId, input.prospectId);
  if (buyer.commodity.trim().toLowerCase() !== input.commodity.trim().toLowerCase())
    throw new Error(`Pembeli ${buyer.name} membutuhkan ${buyer.commodity}, bukan ${input.commodity}`);
  const minPrice = await getFarmerMinPrice(farmerId, input.commodity);
  // Aturan stok yang sama dengan saat disetujui, supaya tidak ada draf yang mustahil disetujui.
  const kurang = await cekStok(farmerId, input.commodity, input.volumeKg);
  if (kurang) throw new Error(kurang);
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
  if (o.need_date && o.need_date < hariIni())
    throw new Error("Tanggal kebutuhan penawaran sudah lewat; buat penawaran baru");
  const kurang = await cekStok(farmerId, o.commodity, Number(o.volume_kg));
  if (kurang) throw new Error(kurang);
  const buyer = await pembeliMilik(farmerId, Number(o.prospect_id));
  const farmer = await getFarmer(farmerId);
  const offer = {
    offerId,
    buyerName: buyer.name,
    farmerName: String(farmer.name).replace(/\s*\(.*\)$/, ""),
    commodity: o.commodity as string,
    volumeKg: Number(o.volume_kg),
    pricePerKg: Number(o.price_per_kg),
    needDate: o.need_date as string | null,
    message: o.message as string,
  };
  const farmerMinPrice = await getFarmerMinPrice(farmerId, offer.commodity);
  return { ...offer, farmerMinPrice };
}

// Isi yang dilihat dan disetujui petani. Diambil dari database, bukan dari model; hash-nya dikunci di gerbang.
export const offerApprovalParams = loadOffer;

// ---------- TOOL: send_offer (risiko TINGGI: hanya dipanggil setelah gerbang meloloskan) ----------
// Hanya mencatat persetujuan; pesan belum terkirim dan petani sendiri yang mengirim lewat WhatsApp atau email.
export async function sendOffer(
  offerId: number,
  runId: string,
  farmerId: string,
) {
  const offer = await loadOffer(offerId, runId, farmerId);
  const approval = await findApproval(runId, "send_offer", hashParams(offer));
  if (approval?.status !== "approved" && approval?.status !== "edited")
    throw new Error("Persetujuan tidak cocok dengan isi penawaran saat ini");
  // Satu update bersyarat: isi berubah atau sudah diproses di tempat lain = tidak ada baris yang berubah.
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .update({ status: "disetujui", approved_at: new Date().toISOString(), sent_at: null })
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
