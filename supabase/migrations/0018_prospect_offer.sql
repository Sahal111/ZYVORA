-- Penawaran ke pembeli aktif. Pengiriman masih simulasi: hanya dicatat, tidak ada pesan keluar.
alter table buyer_prospects add column if not exists offer_message text;
alter table buyer_prospects add column if not exists offer_sent_at timestamptz;
