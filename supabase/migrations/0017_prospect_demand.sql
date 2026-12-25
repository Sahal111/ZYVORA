-- Kebutuhan yang dikonfirmasi petani ke calon pembeli (status 'aktif'). Volume memakai volume_kg yang sudah ada.
alter table buyer_prospects add column if not exists need_date date;
alter table buyer_prospects add column if not exists price_per_kg numeric check (price_per_kg > 0);
