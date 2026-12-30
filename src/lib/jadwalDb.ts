import { z } from "zod";
import { gabungKesepakatan, gabungPanen, type DataJadwal } from "./jadwal";
import { getSupabase } from "./supabase";

// shortcut: satu JSON per petani; pecah jadi tabel bila butuh laporan SQL.
const t = z.string().max(500);
const n = z.number();
const docs = z.object({ prePhoto: z.boolean(), loadPhoto: z.boolean(), handoverProof: z.boolean(), buyerConfirm: z.boolean() });
const daftar = <T extends z.ZodRawShape>(isi: T) => z.array(z.object({ id: t, ...isi })).max(500);
// Sama dengan tipe di jadwal.ts: baris cacat akan membuat halaman galat terus-menerus.
const Data = z.object({
  calendarEvents: daftar({ day: n, dateLabel: t, title: t, commodity: t, volume: t, location: t, type: z.enum(["Panen", "Kesiapan", "Persiapan", "Pengambilan", "Pengiriman", "Penerimaan"]), status: t, refType: z.enum(["panen", "persiapan", "pengiriman", "riwayat"]), refId: t }),
  harvestSchedules: daftar({ commodity: t, location: t, area: t, estDate: t, estVol: t, actDate: t, actVol: t, status: t }),
  prepOrders: daftar({ dealId: t, buyer: t, commodity: t, grade: t, totalVol: n, readyVol: n, pendingVol: n, sortir: t, packing: t, storage: t, deadline: t, status: t, steps: z.array(z.object({ label: t, done: z.boolean() })).max(20) }),
  activeShipments: daftar({ dealId: t, buyer: t, commodity: t, volume: t, origin: t, destination: t, departDate: t, etaDate: t, transport: t, cost: t, status: t, docs, timeline: z.array(z.object({ time: t, text: t })).max(100) }),
  historyShipments: daftar({ period: t, buyer: t, commodity: t, volume: t, shipDate: t, recvDate: t, cost: n, status: t, proof: t, dealId: t.optional(), origin: t.optional(), destination: t.optional(), transport: t.optional(), docs: docs.optional(), timeline: z.array(z.object({ time: t, text: t })).max(100).optional() }),
});

export async function muatJadwal(farmerId: string | number): Promise<DataJadwal> {
  const db = getSupabase();
  const [simpanan, sepakat, lot] = await Promise.all([
    db.from("farmer_schedules").select("data,updated_at").eq("farmer_id", farmerId).maybeSingle(),
    db.from("prospect_offers").select("id,commodity,volume_kg,need_date,buyer_prospects(name)").eq("farmer_id", farmerId).eq("status", "kesepakatan").order("id"),
    db.from("harvest_lots").select("id,commodity,location,status,volume_kg,harvest_date,actual_date").eq("farmer_id", farmerId).order("harvest_date"),
  ]);
  // Gagal baca tidak boleh tampil sebagai data kosong: simpan berikutnya akan menimpa.
  const galat = simpanan.error ?? sepakat.error ?? lot.error;
  if (galat) throw new Error(galat.message);
  const data = (simpanan.data?.data as DataJadwal) ?? { calendarEvents: [], harvestSchedules: [], prepOrders: [], activeShipments: [], historyShipments: [] };
  const hasil = gabungKesepakatan(gabungPanen(data, (lot.data ?? []).map((l: any) => ({ ...l, id: Number(l.id), volume_kg: Number(l.volume_kg) }))), (sepakat.data ?? []).map((o: any) => ({
    id: o.id, commodity: o.commodity, volume: Number(o.volume_kg), needDate: o.need_date, buyer: o.buyer_prospects?.name ?? "-",
  })));
  return { ...hasil, versi: (simpanan.data?.updated_at as string | undefined) ?? null };
}

// versi = updated_at saat data dimuat (null = belum pernah disimpan). Baris sudah berubah = ditolak.
export async function simpanJadwalDb(farmerId: string | number, raw: unknown, versi: string | null) {
  const d = Data.safeParse(raw);
  if (!d.success) return { ok: false as const };
  const tabel = getSupabase().from("farmer_schedules");
  const isi = { data: d.data, updated_at: new Date().toISOString() };
  const { data, error } = await (versi === null
    ? tabel.insert({ farmer_id: farmerId, ...isi })
    : tabel.update(isi).eq("farmer_id", farmerId).eq("updated_at", versi)
  ).select("updated_at");
  return !error && data?.length ? { ok: true as const, versi: data[0].updated_at as string } : { ok: false as const };
}
