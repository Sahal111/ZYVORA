-- Komoditas per lahan. Harga minimal tetap satu per komoditas di farmer_crops. Aman dijalankan ulang.
create table if not exists farmer_plantings (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references farmers(id) on delete cascade,
  land_id uuid not null references farmer_lands(id) on delete cascade,
  commodity text not null,
  variety text,
  cycle text,
  est_volume_kg numeric check (est_volume_kg is null or est_volume_kg >= 0),
  created_at timestamptz not null default now(),
  unique (land_id, commodity)
);
create index if not exists farmer_plantings_farmer_idx on farmer_plantings (farmer_id);
alter table farmer_plantings enable row level security;
grant all on farmer_plantings to service_role;

-- Pindahkan data lama. Perkiraan volume hanya ke lahan pertama agar jumlahnya tidak berlipat.
insert into farmer_plantings (farmer_id, land_id, commodity, variety, cycle, est_volume_kg)
select l.farmer_id, l.id, l.commodity, c.variety, c.cycle,
       case when row_number() over (partition by l.farmer_id, l.commodity order by l.created_at, l.id) = 1
            then c.est_volume_kg end
  from farmer_lands l
  left join farmer_crops c on c.farmer_id = l.farmer_id and c.commodity = l.commodity
 where l.commodity is not null
on conflict (land_id, commodity) do nothing;

-- Kolom lama dibiarkan (tidak dihapus), hanya tidak wajib lagi.
alter table farmer_lands alter column commodity drop not null;
-- Dikosongkan supaya menjalankan ulang tidak menghidupkan lagi komoditas yang sudah dihapus.
update farmer_lands set commodity = null where commodity is not null;
