-- Batas "Susun Pesan" (Gemini) per akun petani per hari WIB, ditegakkan atomik. Pola sama dengan 0028.
create table if not exists offer_draft_calls (
  id bigint generated always as identity primary key,
  farmer_id uuid not null references farmers(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists offer_draft_calls_farmer_created_idx
  on offer_draft_calls (farmer_id, created_at);
alter table offer_draft_calls enable row level security;

create or replace function claim_offer_draft(p_farmer_id uuid, p_limit integer)
returns boolean
language plpgsql
as $$
declare
  v_start timestamptz := (((now() at time zone 'Asia/Jakarta')::date)::timestamp at time zone 'Asia/Jakarta');
begin
  perform pg_advisory_xact_lock(hashtextextended('offer_draft:' || p_farmer_id::text, 0));
  if (select count(*) from offer_draft_calls
       where farmer_id = p_farmer_id and created_at >= v_start) >= p_limit then
    return false;
  end if;
  insert into offer_draft_calls (farmer_id) values (p_farmer_id);
  return true;
end;
$$;

revoke all on function claim_offer_draft(uuid, integer) from public, anon, authenticated;
grant execute on function claim_offer_draft(uuid, integer) to service_role;
