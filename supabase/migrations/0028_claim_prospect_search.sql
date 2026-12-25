-- Batas pencarian prospek berbayar (Apify) per akun petani per hari WIB, ditegakkan atomik.
create table if not exists prospect_searches (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists prospect_searches_farmer_created_idx
  on prospect_searches (farmer_id, created_at);
alter table prospect_searches enable row level security;

create or replace function claim_prospect_search(p_farmer_id uuid, p_limit integer)
returns boolean
language plpgsql
as $$
declare
  v_start timestamptz := (((now() at time zone 'Asia/Jakarta')::date)::timestamp at time zone 'Asia/Jakarta');
begin
  -- Kunci per akun: permintaan bersamaan mengantre sebelum menghitung.
  perform pg_advisory_xact_lock(hashtextextended('prospect_search:' || p_farmer_id::text, 0));
  if (select count(*) from prospect_searches
       where farmer_id = p_farmer_id and created_at >= v_start) >= p_limit then
    return false;
  end if;
  insert into prospect_searches (farmer_id) values (p_farmer_id);
  return true;
end;
$$;

revoke all on function claim_prospect_search(uuid, integer) from public, anon, authenticated;
grant execute on function claim_prospect_search(uuid, integer) to service_role;
