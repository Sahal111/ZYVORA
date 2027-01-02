// Data halaman Penawaran, Laporan, dan Data Panen untuk agen. Hanya membaca.
import { muatPanen, ringkasPanen, statusTampil } from "../../lib/panen";
import { getSupabase } from "../../lib/supabase";

export async function getOfferHistory(farmerId: string) {
  const db = getSupabase();
  const [tawar, beli] = await Promise.all([
    db
      .from("prospect_offers")
      .select("id,prospect_id,commodity,volume_kg,price_per_kg,counter_price,reply_message,status,created_at,approved_at,sent_at")
      .eq("farmer_id", farmerId)
      .order("id", { ascending: false }),
    db.from("buyer_prospects").select("id,name").eq("farmer_id", farmerId),
  ]);
  const galat = tawar.error ?? beli.error;
  if (galat) throw new Error(galat.message);
  const nama = new Map((beli.data ?? []).map((b) => [b.id, b.name]));
  const semua = (tawar.data ?? []).map((o) => ({
    pembeli: nama.get(o.prospect_id) ?? null,
    komoditas: o.commodity,
    volumeKg: Number(o.volume_kg),
    // Harga akhir memakai tawaran balik pembeli bila ada (migrasi 0023).
    hargaPerKg: Number(o.counter_price ?? o.price_per_kg),
    status: o.status,
    balasanPembeli: o.reply_message ?? null,
    dibuat: o.created_at ?? null,
    disetujui: o.approved_at ?? null,
    dikirim: o.sent_at ?? null,
  }));
  // Total dihitung di sini: model dilarang menghitung uang sendiri.
  const jumlahPerStatus: Record<string, number> = {};
  for (const o of semua) jumlahPerStatus[o.status] = (jumlahPerStatus[o.status] ?? 0) + 1;
  const sepakat = semua.filter((o) => o.status === "kesepakatan");
  return {
    jumlahPerStatus,
    totalSepakat: {
      volumeKg: sepakat.reduce((n, o) => n + o.volumeKg, 0),
      nilaiRp: sepakat.reduce((n, o) => n + o.volumeKg * o.hargaPerKg, 0),
    },
    // shortcut: 30 terbaru supaya konteks model tetap kecil; tambah saringan bila petani butuh yang lebih lama.
    penawaran: semua.slice(0, 30),
  };
}

export async function getHarvestData(farmerId: string) {
  const lots = await muatPanen(farmerId);
  return {
    ringkasan: ringkasPanen(lots),
    jumlahLot: lots.length,
    lot: lots.slice(-30).map((l) => ({
      komoditas: l.commodity,
      lokasi: l.location,
      status: statusTampil(l),
      mutu: l.grade,
      volumeKg: l.volume_kg,
      terjualKg: l.dialokasikan,
      pembeli: l.pembeli,
      jadwalPanen: l.harvest_date,
      tanggalDipetik: l.actual_date,
    })),
  };
}
