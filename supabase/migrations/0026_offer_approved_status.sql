-- Persetujuan petani dan pengiriman manual adalah dua kejadian berbeda.
alter table prospect_offers add column if not exists approved_at timestamptz;

alter table prospect_offers drop constraint if exists prospect_offers_status_check;

-- Sebelum migrasi ini, status 'terkirim' hanya berarti petani menyetujui draf;
-- aplikasi tidak pernah mengirim pesan. Kembalikan ke status yang jujur.
update prospect_offers
   set approved_at = sent_at,
       sent_at = null,
       status = 'disetujui'
 where status = 'terkirim'
   and approved_at is null;

alter table prospect_offers add constraint prospect_offers_status_check
  check (status in ('persetujuan', 'disetujui', 'terkirim', 'negosiasi', 'kesepakatan', 'ditolak'));
