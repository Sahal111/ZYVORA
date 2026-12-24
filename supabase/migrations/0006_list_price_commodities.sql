-- Daftar komoditas yang punya data harga. Dipakai server untuk memvalidasi nama komoditas dari model
-- dan untuk pilihan komoditas saat petani mengisi profil.
create or replace function list_price_commodities()
returns setof text
language sql
stable
as $$
  select distinct commodity from price_observations order by 1
$$;

revoke all on function list_price_commodities() from public, anon, authenticated;
grant execute on function list_price_commodities() to service_role;
