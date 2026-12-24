-- Informasi Usaha Tani pada profil petani. Aman dijalankan ulang.
alter table farmers
  add column if not exists farm_name text,
  add column if not exists farm_type text,
  add column if not exists farm_role text,
  add column if not exists farm_since smallint check (farm_since is null or farm_since between 1900 and 2100),
  add column if not exists farm_scale text,
  add column if not exists main_commodity text,
  add column if not exists farm_desc text;
