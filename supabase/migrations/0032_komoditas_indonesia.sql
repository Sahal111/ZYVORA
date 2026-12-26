-- Nama komoditas Inggris (WFP) -> Indonesia di semua tabel. Aman dijalankan ulang.
-- Sekaligus merapikan huruf besar/kecil isian manual, mis. "beras" -> "Beras".
-- Satu blok DO: semua berhasil atau semua batal, tanpa tabel sementara.
set statement_timeout = 0;

do $$
declare
  c record;
  peta jsonb := '{
  "Chili (bird''s eye, green)": "Cabai Rawit Hijau",
  "Chili (bird''s eye, red)": "Cabai Rawit Merah",
  "Chili (bird''s eye)": "Cabai Rawit",
  "Chili (red, curly)": "Cabai Merah Keriting",
  "Chili (red, large)": "Cabai Merah Besar",
  "Chili (red)": "Cabai Merah",
  "Eggs": "Telur",
  "Eggs (broiler)": "Telur Ayam Ras",
  "Garlic": "Bawang Putih",
  "Garlic (medium)": "Bawang Putih Ukuran Sedang",
  "Meat (beef, first quality)": "Daging Sapi Kualitas 1",
  "Meat (beef, second quality)": "Daging Sapi Kualitas 2",
  "Meat (beef)": "Daging Sapi",
  "Meat (chicken, broiler)": "Daging Ayam Ras",
  "Meat (chicken)": "Daging Ayam",
  "Oil (vegetable, bulk)": "Minyak Goreng Curah",
  "Oil (vegetable, packaged)": "Minyak Goreng Kemasan",
  "Oil (vegetable)": "Minyak Goreng",
  "Onions (shallot, medium)": "Bawang Merah Ukuran Sedang",
  "Onions (shallot)": "Bawang Merah",
  "Rice": "Beras",
  "Rice (high quality)": "Beras Kualitas Tinggi",
  "Rice (low quality)": "Beras Kualitas Rendah",
  "Rice (medium quality)": "Beras Kualitas Medium",
  "Sugar": "Gula",
  "Sugar (local)": "Gula Lokal",
  "Sugar (premium)": "Gula Premium"
}';
begin
  for c in select col.table_name, col.column_name from information_schema.columns col
    join information_schema.tables t using (table_schema, table_name)
    where col.table_schema = 'public' and t.table_type = 'BASE TABLE' and col.column_name in ('commodity', 'main_commodity')
  loop
    execute format('update public.%I x set %I = p.value from jsonb_each_text($1) p
      where lower(trim(x.%I)) in (lower(p.key), lower(p.value)) and x.%I <> p.value',
      c.table_name, c.column_name, c.column_name, c.column_name) using peta;
  end loop;
end $$;
