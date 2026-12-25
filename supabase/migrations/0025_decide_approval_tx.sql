-- Keputusan approval, perubahan penawaran, dan status run harus berhasil atau gagal bersama.
create or replace function decide_approval_tx(
  p_id uuid,
  p_status text,
  p_params_hash text,
  p_decided_params jsonb,
  p_decided_at timestamptz,
  p_run_status text,
  p_offer_id bigint,
  p_offer_patch jsonb
) returns void
language plpgsql
as $$
declare
  v_run_id uuid;
  v_action text;
  v_rows integer;
begin
  if p_status not in ('approved', 'edited', 'rejected')
     or p_run_status not in ('running', 'rejected') then
    raise exception 'invalid_approval_decision';
  end if;

  update approvals
     set status = p_status,
         params_hash = coalesce(p_params_hash, params_hash),
         decided_params = p_decided_params,
         decided_at = p_decided_at
   where id = p_id and status = 'pending'
   returning run_id, action into v_run_id, v_action;
  if not found then
    raise exception 'approval_already_decided';
  end if;

  if p_offer_patch is not null then
    if v_action <> 'send_offer' or p_offer_id is null then
      raise exception 'invalid_approval_offer';
    end if;
    update prospect_offers
       set status = coalesce(p_offer_patch->>'status', status),
           price_per_kg = coalesce((p_offer_patch->>'price_per_kg')::numeric, price_per_kg),
           message = coalesce(p_offer_patch->>'message', message)
     where id = p_offer_id and status = 'persetujuan';
    get diagnostics v_rows = row_count;
    if v_rows <> 1 then
      raise exception 'offer_changed_before_decision';
    end if;
  end if;

  update agent_runs
     set status = p_run_status, updated_at = p_decided_at
   where id = v_run_id;
  if not found then
    raise exception 'approval_run_not_found';
  end if;
end;
$$;

revoke all on function decide_approval_tx(uuid, text, text, jsonb, timestamptz, text, bigint, jsonb)
  from public, anon, authenticated;
grant execute on function decide_approval_tx(uuid, text, text, jsonb, timestamptz, text, bigint, jsonb)
  to service_role;
