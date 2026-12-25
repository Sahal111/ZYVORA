-- Pembeli "tidak_berminat": penawaran yang belum final ditolak, kesepakatan tetap. Aman dijalankan ulang.
create or replace function reject_open_offers() returns trigger language plpgsql as $$
begin
  update prospect_offers set status = 'ditolak'
   where prospect_id = new.id and status not in ('kesepakatan', 'ditolak');
  return new;
end;
$$;
drop trigger if exists buyer_prospects_not_interested on buyer_prospects;
create trigger buyer_prospects_not_interested
  after update of status on buyer_prospects
  for each row when (new.status = 'tidak_berminat')
  execute function reject_open_offers();

-- Data yang sudah terlanjur.
update prospect_offers o set status = 'ditolak'
  from buyer_prospects p
 where p.id = o.prospect_id and p.status = 'tidak_berminat' and o.status not in ('kesepakatan', 'ditolak');
