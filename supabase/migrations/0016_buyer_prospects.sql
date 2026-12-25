-- Prospek pembeli milik tiap petani. Prospek BUKAN pembeli aktif: tidak dipakai untuk penawaran.
create table if not exists buyer_prospects (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers(id) on delete cascade,
  name text not null,
  type text not null,
  location text not null,
  commodity text not null,
  volume_kg numeric check (volume_kg > 0),
  source text not null,
  status text not null default 'perlu_ditinjau',
  created_at timestamptz not null default now(),
  unique (farmer_id, name, location)
);
alter table buyer_prospects enable row level security;
