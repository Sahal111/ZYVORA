-- Satu penawaran berlaku per pembeli per komoditas (dulu per pembeli). Aman dijalankan ulang.
drop index if exists prospect_offers_current_uniq;
create unique index if not exists prospect_offers_current_komoditas_uniq
  on prospect_offers (prospect_id, commodity) where is_current and status <> 'ditolak';
