-- Pembeli yang sama boleh dicatat untuk komoditas lain (G10). Aman dijalankan ulang.
alter table buyer_prospects drop constraint if exists buyer_prospects_farmer_id_name_location_key;
create unique index if not exists buyer_prospects_komoditas_uniq
  on buyer_prospects (farmer_id, name, location, commodity);
