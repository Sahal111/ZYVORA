-- Foto profil: bucket privat, hanya server (secret key) yang membaca dan menulis. Satu file per akun.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-profil', 'foto-profil', false, 1048576, array['image/jpeg'])
on conflict (id) do nothing;
