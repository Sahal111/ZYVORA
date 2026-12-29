import type { SupabaseClient } from "@supabase/supabase-js";

// "2026-02-30" lolos regex tanggal tetapi bukan tanggal; Date menggesernya ke bulan berikutnya, jadi tidak sama lagi.
export const isRealDate = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

// Supabase tidak punya transaksi dari klien JS. Urutan yang dipakai: catat id terbesar, masukkan baris baru
// (id baru selalu lebih besar), lalu hapus baris lama dari sumber yang sama (id <= catatan).
// Gagal saat memasukkan: baris baru dibatalkan dan data lama tetap utuh.
// shortcut: di antara memasukkan dan menghapus, pembaca melihat data ganda sesaat (rata-rata tidak berubah); cukup untuk impor manual satu orang.
export async function replaceSource(
  db: SupabaseClient,
  table: string,
  source: string,
  rows: Record<string, unknown>[],
  batch: number,
  onProgress?: (done: number) => void,
) {
  const last = await db
    .from(table)
    .select("id")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (last.error)
    throw new Error(`Gagal membaca id terakhir: ${last.error.message}`);
  const maxId: number = last.data?.id ?? 0;

  for (let i = 0; i < rows.length; i += batch) {
    const { error } = await db.from(table).insert(rows.slice(i, i + batch));
    if (error) {
      const undo = await db
        .from(table)
        .delete()
        .eq("source", source)
        .gt("id", maxId);
      throw new Error(
        `Gagal insert (batch ${i / batch + 1}): ${error.message}. ` +
          (undo.error
            ? `Pembatalan juga gagal (${undo.error.message}); hapus manual baris source=${source} dengan id > ${maxId}.`
            : "Baris baru dibatalkan, data lama utuh."),
      );
    }
    onProgress?.(Math.min(i + batch, rows.length));
  }

  const del = await db
    .from(table)
    .delete()
    .eq("source", source)
    .lte("id", maxId);
  if (del.error)
    throw new Error(
      `Data baru sudah masuk tetapi data lama gagal dihapus: ${del.error.message}. Jalankan impor lagi atau hapus baris source=${source} dengan id <= ${maxId}.`,
    );
}

// Untuk data harian: riwayat tetap, hanya (tanggal, wilayah) yang dikirim ulang yang diganti.
// Baris baru dimasukkan dulu supaya kegagalan tidak menghilangkan data.
export async function upsertByDate(
  db: SupabaseClient,
  table: string,
  source: string,
  rows: { obs_date: string; admin2: string }[],
  batch: number,
) {
  const ids: number[] = [];
  for (let i = 0; i < rows.length; i += batch) {
    const { data, error } = await db.from(table).insert(rows.slice(i, i + batch)).select("id");
    if (error) {
      if (ids.length) await db.from(table).delete().in("id", ids);
      throw new Error(`Gagal insert (batch ${i / batch + 1}): ${error.message}`);
    }
    ids.push(...(data ?? []).map((r) => Number(r.id)));
  }
  if (!ids.length) return;
  const minBaru = ids.reduce((m, x) => Math.min(m, x));

  for (const tanggal of new Set(rows.map((r) => r.obs_date))) {
    const { error } = await db.from(table).delete()
      .eq("source", source)
      .eq("obs_date", tanggal)
      .in("admin2", [...new Set(rows.filter((r) => r.obs_date === tanggal).map((r) => r.admin2))])
      .lt("id", minBaru);
    if (error) throw new Error(`Data baru masuk tetapi duplikat gagal dihapus (${tanggal}): ${error.message}`);
  }
}

// Isi BAPANAS_PROVINCES (dipisah koma); kosong berarti Jawa Barat agar biaya Apify tidak naik diam-diam.
export const daftarProvinsi = (isi?: string) => {
  const d = (isi ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  return d.length ? d : ["Jawa Barat"];
};
