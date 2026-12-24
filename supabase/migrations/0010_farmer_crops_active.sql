-- Komoditas bisa dinonaktifkan petani; agen hanya memakai yang aktif. Aman dijalankan ulang.
alter table farmer_crops add column if not exists active boolean not null default true;

create or replace function save_farmer_profile(
  p_user_id uuid,
  p_profile jsonb,
  p_crops jsonb
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
begin
  select id into v_id from farmers where user_id = p_user_id;
  if v_id is null then
    insert into farmers (user_id, name, admin1, admin2, village, phone, adm4_code, is_real, consent_at)
    values (
      p_user_id, p_profile->>'name', p_profile->>'admin1', p_profile->>'admin2',
      p_profile->>'village', p_profile->>'phone', nullif(p_profile->>'adm4_code', ''), true, now()
    )
    returning id into v_id;
  else
    update farmers
       set name = p_profile->>'name', admin1 = p_profile->>'admin1', admin2 = p_profile->>'admin2',
           village = p_profile->>'village', phone = p_profile->>'phone',
           adm4_code = nullif(p_profile->>'adm4_code', '')
     where id = v_id;
  end if;

  -- Hapus hanya yang sudah tidak ada; sisanya di-upsert agar status `active` tidak hilang.
  delete from farmer_crops
   where farmer_id = v_id
     and commodity not in (select c->>'commodity' from jsonb_array_elements(p_crops) as c);
  insert into farmer_crops (farmer_id, commodity, est_volume_kg, min_price_idr)
  select v_id, c->>'commodity', nullif(c->>'est_volume_kg', '')::numeric, (c->>'min_price_idr')::numeric
    from jsonb_array_elements(p_crops) as c
  on conflict (farmer_id, commodity) do update
    set est_volume_kg = excluded.est_volume_kg, min_price_idr = excluded.min_price_idr;
  return v_id;
end;
$$;

revoke all on function save_farmer_profile(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function save_farmer_profile(uuid, jsonb, jsonb) to service_role;
