-- Gabungkan patch settings di bawah row lock agar request bersamaan tidak saling menghapus.
create or replace function save_farmer_settings(
  p_user_id uuid,
  p_settings jsonb
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
  v_settings jsonb;
  v_key text;
begin
  if jsonb_typeof(p_settings) is distinct from 'object' then
    raise exception 'settings_must_be_object';
  end if;

  select id, coalesce(settings, '{}'::jsonb)
    into v_id, v_settings
    from farmers
   where user_id = p_user_id
   for update;
  if not found then return null; end if;

  foreach v_key in array array['notif', 'ai', 'pref', 'privasi'] loop
    if p_settings ? v_key then
      if jsonb_typeof(p_settings->v_key) is distinct from 'object' then
        raise exception 'settings_section_must_be_object';
      end if;
      v_settings := jsonb_set(
        v_settings,
        array[v_key],
        coalesce(v_settings->v_key, '{}'::jsonb) || (p_settings->v_key),
        true
      );
    end if;
  end loop;

  update farmers set settings = v_settings where id = v_id;
  return v_id;
end;
$$;

revoke all on function save_farmer_settings(uuid, jsonb) from public, anon, authenticated;
grant execute on function save_farmer_settings(uuid, jsonb) to service_role;
