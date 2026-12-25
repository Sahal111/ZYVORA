-- Draf buatan agen ikut masuk prospect_offers; run_id menghubungkannya ke gerbang persetujuan. Aman dijalankan ulang.
alter table prospect_offers add column if not exists run_id uuid references agent_runs(id) on delete set null;
create index if not exists prospect_offers_run_idx on prospect_offers (run_id);
