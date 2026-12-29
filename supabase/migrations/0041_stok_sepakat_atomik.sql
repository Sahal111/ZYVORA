-- F07: dua "Sepakat" bersamaan tidak boleh melampaui stok. Cek di aplikasi tidak atomik; ini penjaga terakhirnya.
-- Aturannya sama dengan stokBebas di src/lib/panen.ts: lot "selesai" menyerap kesepakatan lebih dulu, sisanya lot "siap".
-- Aman dijalankan ulang.
create or replace function cek_stok_sepakat() returns trigger language plpgsql as $$
declare
  v_siap numeric;
  v_selesai numeric;
  v_sepakat numeric;
  v_komoditas text := lower(trim(new.commodity));
begin
  -- Satu petani satu antrean; kueri di bawah melihat kesepakatan yang baru saja di-commit.
  perform pg_advisory_xact_lock(hashtextextended('sepakat:' || new.farmer_id::text, 0));
  select coalesce(sum(volume_kg) filter (where status = 'siap'), 0),
         coalesce(sum(volume_kg) filter (where status = 'selesai'), 0)
    into v_siap, v_selesai
    from harvest_lots
   where farmer_id = new.farmer_id and lower(trim(commodity)) = v_komoditas;
  select coalesce(sum(volume_kg), 0) into v_sepakat
    from prospect_offers
   where farmer_id = new.farmer_id and status = 'kesepakatan' and id <> new.id
     and lower(trim(commodity)) = v_komoditas;
  if new.volume_kg > v_siap - greatest(0, v_sepakat - v_selesai) then
    raise exception 'stok_tidak_cukup';
  end if;
  return new;
end;
$$;

drop trigger if exists prospect_offers_cek_stok on prospect_offers;
create trigger prospect_offers_cek_stok
  before update of status on prospect_offers
  for each row when (new.status = 'kesepakatan' and old.status is distinct from 'kesepakatan')
  execute function cek_stok_sepakat();
