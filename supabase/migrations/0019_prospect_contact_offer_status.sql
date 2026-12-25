-- Kontak usaha yang dipublikasikan, dan tahap penawaran untuk halaman Penawaran.
alter table buyer_prospects add column if not exists phone text;
alter table buyer_prospects add column if not exists email text;
alter table buyer_prospects add column if not exists offer_status text
  check (offer_status in ('persetujuan', 'terkirim', 'negosiasi', 'kesepakatan', 'ditolak'));
update buyer_prospects set offer_status = 'terkirim' where offer_sent_at is not null and offer_status is null;
