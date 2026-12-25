-- Balasan dan harga tawar pembeli saat negosiasi. Harga akhir = coalesce(counter_price, price_per_kg).
-- Aman dijalankan ulang.
alter table prospect_offers add column if not exists reply_message text;
alter table prospect_offers add column if not exists counter_price numeric check (counter_price > 0);
