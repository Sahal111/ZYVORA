-- Satu penawaran hanya boleh punya satu baris outbox: pagar terakhir terhadap kirim ganda (T-015, temuan audit #4).
-- Aman dijalankan ulang. 0001_init.sql tidak diubah.
create unique index if not exists outbox_offer_id_uniq on outbox (offer_id);