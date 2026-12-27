-- Penawaran yang sudah sepakat adalah riwayat: pembeli yang sama boleh ditawari lagi untuk komoditas itu.
-- Aman dijalankan ulang.
drop index if exists prospect_offers_current_komoditas_uniq;
create unique index if not exists prospect_offers_terbuka_uniq
  on prospect_offers (prospect_id, commodity) where is_current and status not in ('ditolak', 'kesepakatan');
