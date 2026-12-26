import { z } from "zod";
import { gabungKesepakatan, gabungPanen, type DataJadwal } from "./jadwal";
import { getSupabase } from "./supabase";

// shortcut: satu JSON per petani, simpan terakhir menang; pecah jadi tabel bila ada dua pengguna per data atau butuh laporan SQL.
const daftar = z.array(z.looseObject({ id: z.string() })).max(500);
const Data = z.object({ calendarEvents: daftar, harvestSchedules: daftar, prepOrders: daftar, activeShipments: daftar, historyShipments: daftar });

export async function muatJadwal(farmerId: string | number): Promise<DataJadwal> {
  const db = getSupabase();
  const [simpanan, sepakat, lot] = await Promise.all([
    db.from("farmer_schedules").select("data").eq("farmer_id", farmerId).maybeSingle(),
    db.from("prospect_offers").select("id,commodity,volume_kg,need_date,buyer_prospects(name)").eq("farmer_id", farmerId).eq("status", "kesepakatan").order("id"),
    db.from("harvest_lots").select("id,commodity,location,status,volume_kg,harvest_date,actual_date").eq("farmer_id", farmerId).order("harvest_date"),
  ]);
  // Gagal baca tidak boleh tampil sebagai data kosong: simpan berikutnya akan menimpa.
  const galat = simpanan.error ?? sepakat.error ?? lot.error;
  if (galat) throw new Error(galat.message);
  const data = (simpanan.data?.data as DataJadwal) ?? { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  return gabungKesepakatan(gabungPanen(data, (lot.data ?? []).map((l: any) => ({ ...l, id: Number(l.id), volume_kg: Number(l.volume_kg) }))), (sepakat.data ?? []).map((o: any) => ({
    id: o.id, commodity: o.commodity, volume: Number(o.volume_kg), needDate: o.need_date, buyer: o.buyer_prospects?.name ?? "-",
  })));
}

export async function simpanJadwalDb(farmerId: string | number, raw: unknown) {
  const d = Data.safeParse(raw);
  if (!d.success) return { ok: false as const };
  const { error } = await getSupabase().from("farmer_schedules").upsert({ farmer_id: farmerId, data: d.data, updated_at: new Date().toISOString() });
  return { ok: !error };
}
