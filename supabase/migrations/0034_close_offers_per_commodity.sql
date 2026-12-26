-- Kebutuhan berubah hanya membatalkan penawaran komoditas itu, bukan semua komoditas pembeli (lihat 0031).
-- Aman dijalankan ulang. Trigger dari 0020 tetap dipakai; hanya fungsinya yang diganti.
create or replace function close_prospect_offers() returns trigger language plpgsql as $$
begin
  update prospect_offers
     set is_current = false,
         status = case when status = 'kesepakatan' then status else 'ditolak' end
   where prospect_id = new.id and is_current and lower(commodity) = lower(new.commodity);
  return new;
end;
$$;
