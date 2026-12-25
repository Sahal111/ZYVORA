-- Data halaman Jadwal & Pengiriman, satu baris per petani. Aman dijalankan ulang.
create table if not exists farmer_schedules (
  farmer_id uuid primary key references farmers(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table farmer_schedules enable row level security;
grant all on farmer_schedules to service_role;
