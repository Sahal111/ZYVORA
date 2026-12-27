-- ZYVORA · AgriTrade Agent
-- Data SINTETIS untuk demo. Simpan sebagai: supabase/seed.sql
-- Jalankan SETELAH 0001_init.sql. Aman dijalankan ulang (idempotent).
-- Semua nama adalah fiktif dan diberi label (dummy). Jangan pakai data nyata.

-- Petani demo (nama kota/kab harus sama dengan kolom admin2 pada data harga)
insert into farmers (name, admin2, adm4_code, min_price_idr)
select 'Pak Dedi (dummy)', 'TASIKMALAYA', '32.06.24.2002', 50000   -- harga minimal: ASUMSI; adm4_code Desa Singaparna terverifikasi BMKG
where not exists (select 1 from farmers where name = 'Pak Dedi (dummy)');

-- Parameter asumsi (bisa diubah dari halaman Pengaturan). Lihat PROJECT.md bagian 8.5.
insert into app_settings (key, value, note) values
  ('shrinkage_pct',    '0.05', 'ASUMSI: susut bobot 5%'),
  ('wholesale_factor', '0.8',  'ASUMSI: harga grosir = harga eceran x 0,8 (dipakai hanya jika data grosir/produsen tidak ada)'),
  ('spike_threshold',  '0.2',  'ASUMSI: lonjakan harga jika naik >= 20% dibanding rata-rata 2 bulan sebelumnya'),
  ('price_round_to',   '500',  'Pembulatan harga usulan ke kelipatan Rp500')
on conflict (key) do update set value = excluded.value, note = excluded.note;
