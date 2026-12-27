-- Tanggal tanam per komoditas-lahan: batas awal hitungan panen musim ini. Aman dijalankan ulang.
-- Kolom `cycle` (teks lama) dibiarkan.
alter table farmer_plantings add column if not exists planted_on date;
