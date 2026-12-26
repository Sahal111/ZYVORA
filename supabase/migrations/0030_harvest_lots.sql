-- Lot panen milik petani (halaman Data Panen). Aman dijalankan ulang.
create table if not exists harvest_lots (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers(id) on delete cascade,
  commodity text not null,
  location text not null,
  status text not null check (status in ('perencanaan', 'menunggu', 'siap', 'selesai')),
  grade text not null,
  volume_kg numeric not null check (volume_kg > 0),
  harvest_date date not null,   -- jadwal (estimasi)
  actual_date date,             -- terisi setelah dipetik
  created_at timestamptz not null default now()
);
create index if not exists harvest_lots_farmer_idx on harvest_lots (farmer_id);
alter table harvest_lots enable row level security;
grant all on harvest_lots to service_role;
