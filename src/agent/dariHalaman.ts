import { GALAT_ANGKA, hariIni, pesanCocok, pesanPenawaran } from "../lib/prospek";
import { getSupabase } from "../lib/supabase";
import { cekStok } from "../lib/panen";
import { decideApproval, type Params } from "./approvals";
import { runAgent, type Model } from "./runner";

type Hasil = { ok: true } | { ok: false; galat: string };

// Draf agen yang persetujuannya masih menunggu. null = draf biasa, halaman memakai jalurnya sendiri.
export async function drafAgen(
  farmerId: string,
  filter: { id: number } | { prospect_id: number },
) {
  const db = getSupabase();
  let q = db
    .from("prospect_offers")
    .select("id,run_id,need_date")
    .eq("farmer_id", farmerId)
    .eq("is_current", true)
    .eq("status", "persetujuan");
  q =
    "id" in filter
      ? q.eq("id", filter.id)
      : q.eq("prospect_id", filter.prospect_id);
  // Lewat pembeli saja bisa ada beberapa draf (beda komoditas): pakai komoditas pembeli.
  if ("prospect_id" in filter) {
    const { data: p } = await db
      .from("buyer_prospects")
      .select("commodity")
      .eq("id", filter.prospect_id)
      .eq("farmer_id", farmerId)
      .maybeSingle();
    if (p?.commodity) q = q.eq("commodity", p.commodity);
  }
  const { data: o, error } = await q.maybeSingle();
  if (error) throw new Error(error.message);
  if (!o?.run_id) return null;
  const { data, error: e2 } = await db
    .from("approvals")
    .select("id,params")
    .eq("run_id", o.run_id)
    .eq("action", "send_offer")
    .eq("status", "pending");
  if (e2) throw new Error(e2.message);
  const a = ((data ?? []) as { id: string; params: Params }[]).find(
    (x) => Number(x.params.offerId) === Number(o.id),
  );
  return a ? { offer: o, approval: a } : null;
}

// Setujui dari halaman = keputusan di kartu agen: catat di approvals, lalu lanjutkan run (send_offer yang mengubah penawaran).
export async function setujuiDrafAgen(
  farmerId: string,
  draf: NonNullable<Awaited<ReturnType<typeof drafAgen>>>,
  pesan: string,
  nilai: { volume_kg: string; price_per_kg: string } | undefined,
  model: () => Model,
): Promise<Hasil> {
  const { offer, approval: a } = draf;
  const teks = pesan.trim();
  if (!teks || teks.length > 1000)
    return { ok: false, galat: "Pesan kosong atau terlalu panjang." };
  const harga = nilai
    ? Number(nilai.price_per_kg)
    : Number(a.params.pricePerKg);
  if (!Number.isFinite(harga) || harga <= 0)
    return { ok: false, galat: "Isi harga (lebih dari 0)." };
  // shortcut: volume tidak bisa diubah (decide_approval_tx tidak menulis volume_kg); perlu migrasi bila dibutuhkan.
  if (nilai && Number(nilai.volume_kg) !== Number(a.params.volumeKg))
    return {
      ok: false,
      galat:
        "Volume draf agen tidak bisa diubah. Tolak, lalu minta agen membuat draf baru.",
    };
  if (offer.need_date && offer.need_date < hariIni())
    return {
      ok: false,
      galat: "Tanggal penawaran sudah lewat. Tolak, lalu buat draf baru.",
    };
  // Cek stok lebih awal sebelum validasi teks pesan agar pengguna tidak diminta memperbaiki draf yang stoknya kurang.
  const kurang = await cekStok(
    farmerId,
    String(a.params.commodity),
    Number(a.params.volumeKg),
  );
  if (kurang) return { ok: false, galat: kurang };
  // Halaman mengirim pesan lama saat hanya harga yang diubah: susun ulang supaya angkanya cocok.
  const pesanBaru =
    teks === a.params.message && harga !== Number(a.params.pricePerKg)
      ? pesanPenawaran({
          ...(a.params as Parameters<typeof pesanPenawaran>[0]),
          pricePerKg: harga,
        })
      : teks;
  if (!pesanCocok(pesanBaru, Number(a.params.volumeKg), harga))
    return { ok: false, galat: GALAT_ANGKA(Number(a.params.volumeKg), harga) };
  const berubah =
    harga !== Number(a.params.pricePerKg) || pesanBaru !== a.params.message;
  await decideApproval(
    a.id,
    berubah
      ? { decision: "edit", pricePerKg: harga, message: pesanBaru }
      : { decision: "approve" },
  );
  await runAgent(offer.run_id, farmerId, model());
  const { data, error } = await getSupabase()
    .from("prospect_offers")
    .select("status")
    .eq("id", offer.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.status === "disetujui"
    ? { ok: true }
    : {
        ok: false,
        galat:
          "Keputusan tercatat, tetapi penawaran gagal disetujui. Periksa di halaman AI Agent.",
      };
}

// Tolak dari halaman = tolak di kartu agen. Bila masih ada persetujuan lain, run dilanjutkan sampai menunggu lagi.
export async function tolakDrafAgen(
  farmerId: string,
  draf: NonNullable<Awaited<ReturnType<typeof drafAgen>>>,
  model: () => Model,
) {
  if (await decideApproval(draf.approval.id, { decision: "reject" }))
    await runAgent(draf.offer.run_id, farmerId, model());
}
