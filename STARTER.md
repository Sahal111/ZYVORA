# STARTER.md: Cara memakai berkas starter ZYVORA

> **DEPRECATED (23 Des 2026):** panduan penyiapan awal, disimpan sebagai riwayat. Bagian "Langkah berikutnya" dan rujukan nomor bagian `PROJECT.md` sudah usang. Gunakan [README.md](README.md) dan [TASKS.md](docs/development/TASKS.md).

> Diperbarui 20 Des 2026: istilah *Secret key*, syarat Node 22. Skrip `npm run import`, `npm run demo`, dan `npm test` tersedia di `package.json`. Dokumentasi lengkap proyek: [README.md](README.md).

Isi paket ini:

| Berkas | Simpan sebagai | Fungsi |
|---|---|---|
| `0001_init.sql` | `supabase/migrations/0001_init.sql` | Membuat 11 tabel + mengaktifkan RLS |
| `seed.sql` | `supabase/seed.sql` | Data **sintetis**: 1 petani, 8 pembeli, parameter asumsi |
| `import_prices.ts` | `scripts/import_prices.ts` | Memasukkan CSV harga (format WFP/HDX) ke database |
| `.env.example` | `.env.example` | Contoh variabel lingkungan |
| `PROJECT.md` | `PROJECT.md` | Dokumen panduan (acuan tim dan AI agent) |

Semua berkas sudah diuji: SQL dijalankan di Postgres tiruan (migrasi, seed dua kali, RLS, constraint), dan skrip impor dijalankan dengan `--dry-run` pada data uji `cabai_2024.csv` (3.451 baris, 219 pasar, angka sesuai analisis).

---

## Langkah 1: Siapkan folder proyek

Di folder repo kalian (boleh repo kosong dulu):

```
repo/
├─ PROJECT.md
├─ .env.example
├─ data/                        <- dataset harga penuh (.csv.gz)
├─ scripts/import_prices.ts
└─ supabase/
   ├─ migrations/0001_init.sql
   └─ seed.sql
```

Jangan commit CSV mentah 50 MB. Yang masuk repo: `data/wfp_food_prices_idn.csv.gz` dan data uji kecil `src/test/fixtures/cabai_2024.csv`.

Buat/lengkapi `.gitignore` agar rahasia tidak ikut ter-commit:

```
.env
node_modules/
```

## Langkah 2: Buat proyek Supabase

1. Masuk ke supabase.com, buat project baru (simpan password database).
2. Buka **SQL Editor**, tempel seluruh isi `0001_init.sql`, klik **Run**. Harus sukses tanpa galat.
3. Tempel seluruh isi `seed.sql`, klik **Run**.
4. Cek di **Table Editor**: tabel `buyers` berisi 8 baris, `farmers` 1 baris, `app_settings` 4 baris.

## Langkah 3: Isi `.env`

1. Salin `.env.example` menjadi `.env`.
2. Dari Supabase: **Project Settings -> API**. Salin **Project URL** ke `SUPABASE_URL` dan **Secret key** (`sb_secret_...`, dulu bernama *service_role*) ke `SUPABASE_SERVICE_ROLE_KEY`. Nama variabelnya sengaja tidak diganti. **Jangan** memakai Publishable key.

**Peringatan:** Secret key melewati semua pengamanan. Hanya untuk server dan skrip. Jangan di-commit, jangan ditempel di chat, jangan dipakai di kode browser. Kalau bocor, buat ulang kuncinya di dashboard Supabase.

## Langkah 4: Pasang dependensi skrip

Perlu **Node.js 22** (Node 20 gagal; `nvm install 22 && nvm use 22`). Di folder repo:

```bash
npm init -y
npm i @supabase/supabase-js csv-parse dotenv
npm i -D tsx typescript @types/node
```

(Kalau nanti proyek Next.js dibuat di repo yang sama, dependensi ini cukup digabung ke `package.json`-nya.)

## Langkah 5: Uji dulu tanpa menyentuh database

```bash
npx tsx scripts/import_prices.ts src/test/fixtures/cabai_2024.csv --dry-run
```

Hasil yang benar harus menampilkan, antara lain:

```
Baris CSV           : 3451
Pasar unik          : 219
Rentang tanggal     : 2024-01-15 s.d. 2026-11-15
  KOTA BANDUNG         94.075
  KOTA JAKARTA TIMUR   66.075
  KOTA BOGOR           72.500
  KOTA TASIKMALAYA     71.250
  TASIKMALAYA          77.500
```

Kalau angkanya berbeda, berhenti dan periksa file CSV-nya.

## Langkah 6: Impor ke Supabase

```bash
npx tsx scripts/import_prices.ts data/wfp_food_prices_idn.csv --retrieved=2026-12-24
```

Aman dijalankan ulang: data dari sumber `wfp_hdx` dihapus lalu dimasukkan lagi. Kolom `retrieved_on` mencatat tanggal pengambilan data (dipakai di proposal).

## Langkah 7: Verifikasi di database

Di SQL Editor, jalankan:

```sql
select admin2, round(avg(price_idr)) as rata_rata
from price_observations
where commodity = 'Chili (red, curly)'
  and obs_date = '2026-11-15'
  and admin2 in ('KOTA BANDUNG','KOTA JAKARTA TIMUR','KOTA BOGOR',
                 'KOTA TASIKMALAYA','TASIKMALAYA')
group by admin2
order by 2;
```

Hasil yang benar: Jakarta Timur 66.075, Kota Tasikmalaya 71.250, Bogor 72.500, Tasikmalaya 77.500, Bandung 94.075.

Cek jumlah baris: `select count(*) from price_observations;` harus **3451**.

---

## Kalau ada masalah

| Gejala | Penyebab umum | Solusi |
|---|---|---|
| `SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diisi` | `.env` belum ada/kosong | Salin `.env.example` jadi `.env`, isi nilainya |
| `Gagal upsert markets: ...` | Migrasi belum dijalankan | Jalankan `0001_init.sql` dulu |
| `Gagal upsert markets: ... no unique or exclusion constraint` | Tabel `markets` dibuat versi lama | Hapus tabel lalu jalankan ulang `0001_init.sql` |
| `Invalid API key` | Salah menyalin kunci | Salin ulang **Secret key** (bukan Publishable key) |
| `Node.js 20 detected without native WebSocket support` | Memakai Node 20 | `nvm install 22 && nvm use 22`, ulangi perintah |
| `permission denied for table ...` | Kunci salah jenis, atau peran `service_role` belum punya hak | Cek jenis kunci; jika benar, jalankan pernyataan `GRANT` di `docs/technical/DATABASE.md` bagian 5 |
| `Cannot find module 'csv-parse/sync'` | Dependensi belum terpasang | Ulangi Langkah 4 |
| Baris CSV tidak 3451 | File yang dipakai bukan `cabai_2024.csv` hasil saringan | Gunakan file saringan, atau saring ulang sesuai panduan sebelumnya |

## Mengimpor data lain nanti

Skrip ini membaca format kolom WFP/HDX. Untuk data BAPANAS (jika dipakai), jangan memakai skrip ini apa adanya. Buat skrip terpisah yang mengisi `source = 'bapanas'` dan `level` sesuai tingkat (`producer`, `wholesale`, `retail`), dan **jangan memasukkan angka 0 sebagai harga** (artinya data kosong).

## Langkah berikutnya (urutan kerja)

1. Buat proyek Next.js + TypeScript di repo yang sama.
2. Tulis tool baca di `src/agent/tools/`: `get_price_snapshot`, `get_price_trend`, `list_buyers`, `estimate_net_return`, masing-masing dengan uji vitest. Nilai uji harga ada di `PROJECT.md` bagian 8.2.
3. Lanjut ke loop agen dan gerbang persetujuan (bagian 7 di `PROJECT.md`).

Saat memakai AI agent untuk menulis kode, minta ia membaca `PROJECT.md` terlebih dulu, dan catat bantuannya di `docs/AI_USAGE.md`.
