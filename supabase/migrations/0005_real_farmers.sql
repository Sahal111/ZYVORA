-- Petani dan buyer nyata (DEC-039). Aman dijalankan ulang.
-- 1) Identitas petani memakai farmers.id; nama boleh sama antar petani.
alter table farmers drop constraint if exists farmers_name_key;

-- 2) Profil petani nyata. min_price_idr tetap ada untuk data lama; harga minimal baru ada per komoditas (farmer_crops).
alter table farmers alter column min_price_idr drop not null;
alter table farmers add column if not exists admin1 text;
alter table farmers add column if not exists village text;
alter table farmers add column if not exists phone text;
alter table farmers add column if not exists is_real boolean not null default false;
alter table farmers add column if not exists consent_at timestamptz;      -- persetujuan data pribadi petani

create table if not exists farmer_crops (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references farmers(id) on delete cascade,
  commodity text not null,           -- persis seperti price_observations.commodity
  est_volume_kg numeric check (est_volume_kg is null or est_volume_kg >= 0),
  min_price_idr numeric not null check (min_price_idr > 0),
  created_at timestamptz not null default now(),
  unique (farmer_id, commodity)
);
create index if not exists farmer_crops_farmer_idx on farmer_crops (farmer_id);
alter table farmer_crops enable row level security;

-- 3) Kontak dan persetujuan buyer. Pengiriman nyata hanya ke buyer dengan consent_at terisi.
alter table buyers add column if not exists email text;
alter table buyers add column if not exists whatsapp text;
alter table buyers add column if not exists is_real boolean not null default false;
alter table buyers add column if not exists consent_at timestamptz;
alter table buyers add column if not exists consent_note text;   -- sumber persetujuan, bukan salinan percakapan
