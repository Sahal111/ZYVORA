-- Data Lahan petani pada profil. Aman dijalankan ulang.
create table if not exists farmer_lands (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references farmers(id) on delete cascade,
  name text not null,
  location text not null,
  area_ha numeric not null check (area_ha > 0),
  commodity text not null,
  ownership text not null,
  coords text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists farmer_lands_farmer_idx
  on farmer_lands (farmer_id, created_at);

alter table farmer_lands enable row level security;
