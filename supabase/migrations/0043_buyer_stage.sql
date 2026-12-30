-- Tahap pembeli: Prospect -> Qualified -> Verified -> Active. Tahap dihitung dari kolom bukti ini,
-- jadi Active otomatis turun ke Verified saat permintaan kedaluwarsa. Aman dijalankan ulang.
alter table buyer_prospects add column if not exists qualified_at timestamptz;
alter table buyer_prospects add column if not exists qualified_note text;
alter table buyer_prospects add column if not exists verified_at timestamptz;
alter table buyer_prospects add column if not exists verify_method text;
alter table buyer_prospects add column if not exists verify_note text;
alter table buyer_prospects add column if not exists demand_kg numeric check (demand_kg > 0);
alter table buyer_prospects add column if not exists demand_until date;
alter table buyer_prospects add column if not exists demand_note text;

alter table buyer_prospects drop constraint if exists buyer_verified_butuh_bukti;
alter table buyer_prospects add constraint buyer_verified_butuh_bukti check (
  verified_at is null or (qualified_at is not null and verify_method is not null and verify_note is not null));
alter table buyer_prospects drop constraint if exists buyer_demand_butuh_verified;
alter table buyer_prospects add constraint buyer_demand_butuh_verified check (
  demand_kg is null or (verified_at is not null and demand_until is not null and demand_note is not null));

-- Kontak berubah = verifikasi tidak berlaku lagi. Tidak berminat = permintaan batal.
create or replace function reset_tahap_pembeli() returns trigger language plpgsql as $$
begin
  if new.phone is distinct from old.phone or new.email is distinct from old.email then
    new.verified_at := null; new.verify_method := null; new.verify_note := null;
  end if;
  if new.verified_at is null or new.status = 'tidak_berminat' then
    new.demand_kg := null; new.demand_until := null; new.demand_note := null;
  end if;
  return new;
end $$;
drop trigger if exists buyer_reset_tahap on buyer_prospects;
create trigger buyer_reset_tahap before update on buyer_prospects
  for each row execute function reset_tahap_pembeli();
