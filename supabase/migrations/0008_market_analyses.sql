-- Riwayat analisis pasar per petani. Aman dijalankan ulang.
create table if not exists market_analyses (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references farmers(id) on delete cascade,
  commodity text not null,
  region text not null,
  retail_price numeric not null check (retail_price > 0),
  price_date date not null,
  note text not null check (char_length(note) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists market_analyses_farmer_idx on market_analyses (farmer_id, created_at desc);
alter table market_analyses enable row level security;
