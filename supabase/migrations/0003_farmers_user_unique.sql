-- Satu akun demo hanya boleh tertaut ke satu petani (login mencari petani lewat farmers.user_id).
create unique index if not exists farmers_user_id_uniq on farmers (user_id) where user_id is not null;
