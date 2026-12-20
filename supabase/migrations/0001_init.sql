-- ZYVORA · AgriTrade Agent
-- Migrasi awal. Simpan sebagai: supabase/migrations/0001_init.sql
-- Jalankan di Supabase: SQL Editor -> tempel seluruh isi berkas ini -> Run.

-- ---------------------------------------------------------------
-- Data harga
-- ---------------------------------------------------------------
create table if not exists markets (
  id bigint generated always as identity primary key,
  name text not null,
  admin1 text,                 -- provinsi
  admin2 text,                 -- kabupaten/kota
  latitude double precision,
  longitude double precision,
  unique (name, admin2)
);

create table if not exists price_observations (
  id bigint generated always as identity primary key,
  obs_date date not null,
  market_id bigint references markets(id),
  admin1 text,
  admin2 text,
  commodity text not null,
  level text not null check (level in ('retail', 'wholesale', 'producer')),
  price_idr numeric not null check (price_idr > 0),
  unit text not null default 'KG',
  priceflag text,              -- actual | aggregate
  source text not null,        -- wfp_hdx | bapanas | pihps_manual
  retrieved_on date
);

create index if not exists price_obs_lookup_idx
  on price_observations (commodity, admin2, obs_date);
create index if not exists price_obs_source_idx
  on price_observations (source);

-- ---------------------------------------------------------------
-- Data sintetis (petani, pembeli) dan pengaturan asumsi
-- ---------------------------------------------------------------
create table if not exists farmers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,                -- akun demo (auth.users), boleh kosong dulu
  name text not null unique,
  admin2 text not null,
  adm4_code text,              -- kode wilayah tingkat IV untuk BMKG (TODO-VERIFIKASI)
  min_price_idr numeric not null
);

create table if not exists buyers (
  id bigint generated always as identity primary key,
  name text not null unique,
  type text,                   -- pasar_induk | katering | restoran
  admin2 text not null,
  min_volume_kg numeric,
  max_volume_kg numeric,
  transport_cost_per_kg numeric  -- ASUMSI
);

create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  note text
);

create table if not exists weather_cache (
  adm4_code text primary key,
  fetched_at timestamptz not null,
  payload jsonb not null
);

-- ---------------------------------------------------------------
-- Agen: run, langkah (audit log), penawaran, persetujuan, outbox
-- ---------------------------------------------------------------
create table if not exists agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  input_text text not null,
  parsed jsonb,
  status text not null check (status in
    ('running', 'awaiting_approval', 'completed', 'rejected', 'failed')),
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists agent_steps (
  id bigint generated always as identity primary key,
  run_id uuid not null references agent_runs(id) on delete cascade,
  seq int not null,
  kind text not null check (kind in
    ('plan', 'tool_call', 'tool_result', 'message', 'approval')),
  tool_name text,
  args jsonb,
  result jsonb,
  latency_ms int,
  created_at timestamptz not null default now(),
  unique (run_id, seq)
);

create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references agent_runs(id) on delete cascade,
  buyer_id bigint references buyers(id),
  commodity text,
  volume_kg numeric,
  price_per_kg numeric,
  status text not null check (status in
    ('draft', 'pending_approval', 'sent', 'cancelled')),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists offers_run_idx on offers (run_id);

create table if not exists approvals (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references agent_runs(id) on delete cascade,
  action text not null,        -- mis. 'send_offer'
  risk text not null,
  params jsonb not null,
  params_hash text not null,   -- hash parameter; berubah = persetujuan batal
  status text not null check (status in
    ('pending', 'approved', 'edited', 'rejected')),
  decided_params jsonb,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists approvals_run_idx on approvals (run_id, status);

create table if not exists outbox (   -- pengiriman SIMULASI, bukan WhatsApp sungguhan
  id bigint generated always as identity primary key,
  offer_id uuid references offers(id) on delete cascade,
  channel text,
  payload jsonb,
  sent_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Keamanan: RLS aktif di semua tabel.
-- Tanpa kebijakan (policy), akses lewat anon/authenticated DITOLAK.
-- Server (route handler Next.js) memakai service role key dan melewati RLS.
-- Kunci service role TIDAK BOLEH dipakai di browser.
-- ---------------------------------------------------------------
alter table markets             enable row level security;
alter table price_observations  enable row level security;
alter table farmers             enable row level security;
alter table buyers              enable row level security;
alter table app_settings        enable row level security;
alter table weather_cache       enable row level security;
alter table agent_runs          enable row level security;
alter table agent_steps         enable row level security;
alter table offers              enable row level security;
alter table approvals           enable row level security;
alter table outbox              enable row level security;
