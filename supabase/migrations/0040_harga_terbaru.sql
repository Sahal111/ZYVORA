-- Tabel referensi harga (Analisis Pasar) dalam satu kueri: harga eceran pada tanggal terbaru tiap komoditas per wilayah.
-- Mengembalikan jsonb supaya tidak terpotong batas 1000 baris PostgREST. Aman dijalankan ulang.
create or replace function harga_terbaru(p_komoditas text[], p_wilayah text[])
returns jsonb
language sql
stable
as $$
  select coalesce(jsonb_agg(to_jsonb(h)), '[]'::jsonb) from (
    select commodity as komoditas, admin2 as wilayah, round(avg(price_idr)) as harga, obs_date as tanggal, min(source) as sumber
    from (
      select commodity, admin2, price_idr, obs_date, source,
             max(obs_date) over (partition by commodity, admin2) as terbaru
      from price_observations
      where level = 'retail' and commodity = any(p_komoditas) and admin2 = any(p_wilayah)
    ) x
    where obs_date = terbaru
    group by commodity, admin2, obs_date
  ) h
$$;

revoke all on function harga_terbaru(text[], text[]) from public, anon, authenticated;
grant execute on function harga_terbaru(text[], text[]) to service_role;
