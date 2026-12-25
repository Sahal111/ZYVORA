-- Riwayat penawaran: satu prospek bisa punya banyak penawaran. Isi kebutuhan disalin saat penawaran dibuat.
-- Aman dijalankan ulang. Kolom offer_* lama di buyer_prospects dibiarkan, tidak dipakai lagi.
create table if not exists prospect_offers (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers(id) on delete cascade,
  prospect_id bigint not null references buyer_prospects(id) on delete cascade,
  commodity text not null,
  volume_kg numeric not null check (volume_kg > 0),
  price_per_kg numeric not null check (price_per_kg > 0),
  need_date date,
  message text not null,
  status text not null check (status in ('persetujuan', 'terkirim', 'negosiasi', 'kesepakatan', 'ditolak')),
  sent_at timestamptz,
  is_current boolean not null default true,  -- false: dibuat untuk kebutuhan yang sudah diganti
  created_at timestamptz not null default now()
);
-- Pagar kirim ganda: satu penawaran berlaku per prospek.
create unique index if not exists prospect_offers_current_uniq
  on prospect_offers (prospect_id) where is_current and status <> 'ditolak';
alter table prospect_offers enable row level security;
grant all on prospect_offers to service_role;

-- Kebutuhan berubah: penawaran yang belum final batal, yang sudah sepakat tetap jadi riwayat.
create or replace function close_prospect_offers() returns trigger language plpgsql as $$
begin
  update prospect_offers
     set is_current = false,
         status = case when status = 'kesepakatan' then status else 'ditolak' end
   where prospect_id = new.id and is_current;
  return new;
end;
$$;
drop trigger if exists buyer_prospects_need_changed on buyer_prospects;
create trigger buyer_prospects_need_changed
  after update of volume_kg, need_date, price_per_kg on buyer_prospects
  for each row when ((old.volume_kg, old.need_date, old.price_per_kg)
    is distinct from (new.volume_kg, new.need_date, new.price_per_kg))
  execute function close_prospect_offers();

-- Pindahkan penawaran yang sudah ada.
insert into prospect_offers (farmer_id, prospect_id, commodity, volume_kg, price_per_kg, need_date, message, status, sent_at)
select farmer_id, id, commodity, volume_kg, price_per_kg, need_date, coalesce(offer_message, ''), offer_status, offer_sent_at
  from buyer_prospects p
 where offer_status is not null and volume_kg is not null and price_per_kg is not null
   and not exists (select 1 from prospect_offers o where o.prospect_id = p.id);
