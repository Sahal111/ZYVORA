-- ZYVORA · AgriTrade Agent
-- Data SINTETIS untuk demo. Simpan sebagai: supabase/seed.sql
-- Jalankan SETELAH 0001_init.sql. Aman dijalankan ulang (idempotent).
-- Semua nama adalah fiktif dan diberi label (dummy). Jangan pakai data nyata.

-- Petani demo (nama kota/kab harus sama dengan kolom admin2 pada data harga)
insert into farmers (name, admin2, adm4_code, min_price_idr)
values ('Pak Dedi (dummy)', 'TASIKMALAYA', '32.06.24.2002', 50000)   -- harga minimal: ASUMSI; adm4_code Desa Singaparna terverifikasi BMKG
on conflict (name) do nothing;

-- Pembeli dummy. transport_cost_per_kg adalah ASUMSI (tampilkan sebagai asumsi di UI).
insert into buyers (name, type, admin2, min_volume_kg, max_volume_kg, transport_cost_per_kg) values
  ('Pasar Induk Segar Priangan (dummy)', 'pasar_induk', 'KOTA BANDUNG',       200, 5000,  800),
  ('Katering Sinar Pagi (dummy)',        'katering',    'KOTA BANDUNG',        50,  500,  800),
  ('Warung Sambal Jaya (dummy)',         'restoran',    'KOTA BANDUNG',        20,  200,  800),
  ('Pasar Induk Nusantara Timur (dummy)','pasar_induk', 'KOTA JAKARTA TIMUR', 500, 8000, 1500),
  ('Katering Rasa Ibu (dummy)',          'katering',    'KOTA JAKARTA TIMUR', 100, 1000, 1500),
  ('Grosir Cabai Bogor Makmur (dummy)',  'pasar_induk', 'KOTA BOGOR',         200, 3000, 1200),
  ('Restoran Pedas Mantap (dummy)',      'restoran',    'KOTA BOGOR',          20,  300, 1200),
  ('Koperasi Tani Sejahtera (dummy)',    'pasar_induk', 'KOTA TASIKMALAYA',   100, 2000,  300)
on conflict (name) do nothing;

-- Parameter asumsi (bisa diubah dari halaman Pengaturan). Lihat PROJECT.md bagian 8.5.
insert into app_settings (key, value, note) values
  ('shrinkage_pct',    '0.05', 'ASUMSI: susut bobot 5%'),
  ('wholesale_factor', '0.8',  'ASUMSI: harga grosir = harga eceran x 0,8 (dipakai hanya jika data grosir/produsen tidak ada)'),
  ('spike_threshold',  '0.2',  'ASUMSI: lonjakan harga jika naik >= 20% dibanding rata-rata 2 bulan sebelumnya'),
  ('price_round_to',   '500',  'Pembulatan harga usulan ke kelipatan Rp500')
on conflict (key) do update set value = excluded.value, note = excluded.note;
