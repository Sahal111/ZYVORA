-- T-034: kirim penawaran secara atomik. Update penawaran dan tulis outbox dalam satu transaksi.
-- Update hanya berhasil bila penawaran masih draft DAN isinya sama dengan yang disetujui petani
-- (pembeli, komoditas, volume, harga); selain itu seluruhnya dibatalkan.
create or replace function send_offer_tx(
  p_offer_id uuid,
  p_run_id uuid,
  p_buyer_id bigint,
  p_commodity text,
  p_volume numeric,
  p_price numeric,
  p_payload jsonb
) returns void
language plpgsql
as $$
begin
  update offers
     set status = 'sent', sent_at = now()
   where id = p_offer_id
     and run_id = p_run_id
     and status = 'draft'
     and buyer_id = p_buyer_id
     and commodity = p_commodity
     and volume_kg = p_volume
     and price_per_kg = p_price;
  if not found then
    raise exception 'offer_changed_or_not_draft';
  end if;
  insert into outbox (offer_id, channel, payload)
  values (p_offer_id, 'whatsapp_simulasi', p_payload);
end;
$$;

-- Hanya server (service role) yang boleh memanggil.
revoke all on function send_offer_tx(uuid, uuid, bigint, text, numeric, numeric, jsonb)
  from public, anon, authenticated;
grant execute on function send_offer_tx(uuid, uuid, bigint, text, numeric, numeric, jsonb)
  to service_role;
