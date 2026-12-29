-- Simpan tanaman per lahan dalam satu transaksi: harga, tanaman, dan total perkiraan.
create or replace function save_planting(
  p_farmer_id uuid,
  p_land_id uuid,
  p_commodity text,
  p_min_price numeric,
  p_variety text,
  p_planted_on date,
  p_est_volume numeric
) returns void
language plpgsql
as $$
begin
  if not exists (select 1 from farmer_lands where id = p_land_id and farmer_id = p_farmer_id) then
    raise exception 'lahan_bukan_milik';
  end if;

  insert into farmer_crops (farmer_id, commodity, min_price_idr)
  values (p_farmer_id, p_commodity, p_min_price)
  on conflict (farmer_id, commodity) do update set min_price_idr = excluded.min_price_idr;

  insert into farmer_plantings (farmer_id, land_id, commodity, variety, planted_on, est_volume_kg)
  values (p_farmer_id, p_land_id, p_commodity, p_variety, p_planted_on, p_est_volume)
  on conflict (land_id, commodity) do update
    set variety = excluded.variety, planted_on = excluded.planted_on, est_volume_kg = excluded.est_volume_kg;

  update farmer_crops
     set est_volume_kg = (select sum(est_volume_kg) from farmer_plantings
                           where farmer_id = p_farmer_id and commodity = p_commodity)
   where farmer_id = p_farmer_id and commodity = p_commodity;
end;
$$;

revoke all on function save_planting(uuid, uuid, text, numeric, text, date, numeric)
  from public, anon, authenticated;
grant execute on function save_planting(uuid, uuid, text, numeric, text, date, numeric)
  to service_role;
