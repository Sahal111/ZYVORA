-- Batas run harian per akun ditegakkan saat run dibuat, bukan cek-lalu-tulis terpisah.
create index if not exists agent_runs_user_created_idx
  on agent_runs (user_id, created_at desc);

create or replace function create_run_daily_limit(
  p_user_id uuid,
  p_input_text text,
  p_limit integer
) returns uuid
language plpgsql
as $$
declare
  v_day date;
  v_start timestamptz;
  v_count bigint;
  v_id uuid;
begin
  if p_user_id is null or p_input_text is null or p_limit is null or p_limit < 0 then
    raise exception 'invalid_run_request';
  end if;

  v_day := (now() at time zone 'Asia/Jakarta')::date;
  v_start := (v_day::timestamp at time zone 'Asia/Jakarta');

  -- Kunci transaksi per akun + hari WIB: permintaan bersamaan mengantre sebelum menghitung.
  perform pg_advisory_xact_lock(
    hashtextextended(p_user_id::text || ':' || v_day::text, 0)
  );

  select count(*) into v_count
    from agent_runs
   where user_id = p_user_id
     and created_at >= v_start;
  if v_count >= p_limit then
    return null;
  end if;

  insert into agent_runs (user_id, input_text, status)
  values (p_user_id, p_input_text, 'running')
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function create_run_daily_limit(uuid, text, integer)
  from public, anon, authenticated;
grant execute on function create_run_daily_limit(uuid, text, integer)
  to service_role;
