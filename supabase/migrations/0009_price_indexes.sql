-- Indeks untuk halaman Analisis Pasar (mencegah statement timeout). Aman dijalankan ulang.
create index if not exists price_obs_level_date_idx
  on price_observations (commodity, level, obs_date desc) include (admin2, price_idr, source);
create index if not exists price_obs_level_region_idx
  on price_observations (commodity, level, admin2, obs_date desc) include (price_idr);
analyze price_observations;
