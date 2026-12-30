-- Sepakat memenuhi permintaan pembeli; kesepakatan batal mengembalikannya. Aman dijalankan ulang.
alter table prospect_offers add column if not exists demand_dipakai_kg numeric;
alter table prospect_offers add column if not exists demand_dipakai_sampai date;

create or replace function pakai_permintaan() returns trigger language plpgsql as $$
declare
  v_kg numeric;
  v_sampai date;
begin
  if new.status = 'kesepakatan' then
    select demand_kg, demand_until into v_kg, v_sampai
      from buyer_prospects
     where id = new.prospect_id and lower(trim(commodity)) = lower(trim(new.commodity))
       and demand_kg is not null and demand_until >= (now() at time zone 'Asia/Jakarta')::date
       for update;
    if found then
      new.demand_dipakai_kg := least(v_kg, new.volume_kg);
      new.demand_dipakai_sampai := v_sampai;
      -- Sisa 0 = null: tahap turun ke Verified. Sepakat sebagian = tetap Active untuk sisanya.
      update buyer_prospects set demand_kg = nullif(v_kg - new.demand_dipakai_kg, 0) where id = new.prospect_id;
    end if;
  elsif old.demand_dipakai_kg is not null then
    -- shortcut: permintaan dikenali dari tanggal berlakunya; beri id sendiri bila perlu riwayat permintaan.
    update buyer_prospects set demand_kg = coalesce(demand_kg, 0) + old.demand_dipakai_kg
     where id = new.prospect_id and demand_until = old.demand_dipakai_sampai
       and verified_at is not null and status <> 'tidak_berminat';
    new.demand_dipakai_kg := null;
    new.demand_dipakai_sampai := null;
  end if;
  return new;
end $$;

drop trigger if exists prospect_offers_permintaan on prospect_offers;
create trigger prospect_offers_permintaan
  before update of status on prospect_offers
  for each row when (old.status is distinct from new.status and 'kesepakatan' in (old.status, new.status))
  execute function pakai_permintaan();
