-- Preferensi halaman Pengaturan per petani. Aman dijalankan ulang.
alter table farmers add column if not exists settings jsonb;
