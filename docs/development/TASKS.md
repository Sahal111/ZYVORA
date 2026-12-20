# TASKS.md

> Terakhir diperbarui: 20 Desember 2026. Status mencerminkan **kode dan bukti hari ini**, bukan niat.
> Status: `DONE` | `IN PROGRESS` | `TODO` | `BLOCKED` | `NEEDS VERIFICATION`
> Aturan: **DONE hanya jika ada bukti** (kolom Bukti). Terkait: [ROADMAP.md](ROADMAP.md) | [PROJECT.md](../../PROJECT.md) | [COMPETITION.md](../COMPETITION.md)

## 1. Selesai (DONE)

| ID | Tugas | Bukti |
|---|---|---|
| T-001 | Pilih ide dan lingkup (AgriTrade, cabai, Tasikmalaya → Bandung/Jakarta Timur/Bogor) | Disepakati pemilik di percakapan; dicatat di DEC-001, DEC-007 |
| T-002 | Skema database 11 tabel + RLS (`0001_init.sql`) | Kueri di Supabase SQL Editor mengembalikan data; impor sukses |
| T-003 | Seed data dummy (1 petani, 8 pembeli, 4 pengaturan) | `npm run demo` membaca petani, pembeli, dan pengaturan dari Supabase |
| T-004 | Impor 3.451 observasi harga cabai (`scripts/import_prices.ts`) | Keluaran: "Selesai. 3451 observasi dari 219 pasar"; kueri SQL: 5 kota cocok dengan nilai uji |
| T-005 | Fungsi hitung murni: `roundToNearest`, `detectSpike`, `rankDestinations` | 9 uji lolos (`src/lib/pricing.test.ts`) |
| T-006 | Fungsi tool baca: `getPriceSnapshot`, `getPriceTrend`, `listBuyers`, `getSettings`, `getFarmer` | 6 uji lolos (`src/agent/tools/tools.test.ts`) dan `npm run demo` pada Supabase asli |
| T-007 | Klien Supabase tiruan untuk uji (`src/test/fakeSupabase.ts`) | Dipakai oleh `tools.test.ts` |
| T-029 | Audit riwayat Git: `.env` tidak pernah ter-commit, tidak ada `sb_secret` di riwayat, `node_modules` tidak terlacak, repo kecil (232 KiB) | Keluaran `git log --all -- .env` (kosong), `git log -S"sb_secret"` (kosong), `git ls-files \| grep -c node_modules` (0), `git count-objects -vH` (20 Des 2026) |
| T-008 | Set dokumentasi (dokumen ini dan pendampingnya) | Dipasang di repo; arsip `docs/archive/PROJECT_GUIDE_v1.md` terbaca oleh `diff` pemilik (20 Des 2026) |

Total uji otomatis: **15 lolos** (keluaran `npm test` pemilik proyek, 20 Des 2026).

## 2. Sedang dikerjakan (IN PROGRESS)

| ID | Tugas | Sudah | Sisa |
|---|---|---|---|
| T-010 | Verifikasi BMKG (**P0**) | Endpoint `api.bmkg.go.id/publik/prakiraan-cuaca?adm4=` dan bentuk respons terbaca dari repo resmi; kode wilayah Tasikmalaya diambil dari daftar terbuka; kandidat demo `32.06.24.2002` (DATA.md bagian 6) | **Panggilan nyata dari komputer pemilik** dan cocokkan `lokasi.desa`; simpan respons ke `src/test/fixtures/`; isi `farmers.adm4_code` |
| T-013 | Verifikasi Gemini (**P0**) | Paket `@google/genai`, daftar model stabil, bentuk function calling terbaca dari dokumentasi resmi (DATA.md bagian 7) | Buat kunci di AI Studio, lihat batas gratis nyata, uji satu panggilan function calling, putuskan API (O-4, DEC-018) |

## 3. Belum dikerjakan (TODO), urut prioritas

| ID | Prioritas | Tugas | Bergantung pada |
|---|---|---|---|
| T-011 | **P0** | Tool `get_weather_forecast` + cache `weather_cache` + label "data cache" saat gagal + atribusi BMKG | T-010 |
| T-012 | **P0** | Registri tool: skema zod per tool, tingkat risiko di kode, nama snake_case untuk LLM; bungkus fungsi yang ada | |
| T-014 | **P0** | Agent runner: parse perintah, rencana sub-task, loop maks. 12 langkah, state di `agent_runs`/`agent_steps`, retry/backoff | T-012, T-013 |
| T-015 | **P0** | `executeTool()` + **gerbang persetujuan** (cek `approvals`, `params_hash`), `create_offer_draft`, `send_offer` simulasi + `outbox` + uji gerbang | T-012, T-014 |
| T-016 | P1 | Route handler `/api/runs`, `/api/approvals/:id` | T-014, T-015 |
| T-017 | P1 | Inisialisasi Next.js + Tailwind/shadcn; tiga halaman; kartu persetujuan; linimasa langkah; audit log | T-016 |
| T-018 | P1 | Deploy Vercel; env produksi; uji alur utama 3 kali berturut-turut | T-017 |
| T-019 | P1 | Skenario gagal teruji: cuaca gagal (cache), harga di bawah minimal, pengguna menolak | T-015 |
| T-020 | P1 | Verifikasi BAPANAS (harga produsen cabai Jawa Barat); jika ada, impor sebagai `source='bapanas'`, `level='producer'` (skrip baru, jangan memasukkan angka 0) | |
| T-021 | P1 | README final (kredensial demo, URL deploy), `LICENSE`, `.env.example` lengkap | T-018 |
| T-022 | P1 | Proposal PDF, poster 1080×1350 + QR, Surat Orisinalitas (deklarasi AI dari `AI_USAGE.md`) | |
| T-023 | P1 | Video demo satu take (90 dtk-3 mnt, min. 720p) | T-018 |
| T-024 | P1 | Daftar tim di dashboard (batas 4 Jan 2027); unggah semua berkas sebelum 6 Jan 23.59 WIB (target 5 Jan) | |
| T-025 | P2 | Migrasi `0002_grants.sql` (lihat DATABASE.md bagian 5) | |
| T-026 | P2 | Sinkronkan `seed.sql` (harga minimal 50.000) dan `PROJECT_GUIDE_v1` yang sudah diarsipkan tidak perlu diubah | |
| T-030 | P2 | Buat `tsconfig.json` (belum ada) agar `tsc --noEmit` bisa dijalankan; Next.js akan membuatnya sendiri saat diinisialisasi | |
| T-028 | P2 | Persiapan Final jika lolos: pitch deck (daftar library + lisensi + deklarasi AI), video cadangan | |

## 4. Bug dan keterbatasan yang diketahui

| ID | Area | Deskripsi | Dampak |
|---|---|---|---|
| B-01 | `detectSpike` | Memakai **dua titik data sebelumnya**, bukan dua bulan kalender; tidak memeriksa bulan bolong | Aman untuk cabai merah keriting (Jul-Nov berurutan). Berisiko untuk komoditas yang bulannya bolong |
| B-02 | `getPriceSnapshot` | Tanggal terbaru dipilih dari semua wilayah yang diminta; wilayah yang datanya berhenti lebih awal dilaporkan `missing` meski punya data lama | Perlu diketahui agen saat menjelaskan "tidak ada data" |
| B-03 | `demo_tools.ts` | Ongkos angkut dirata-rata dari **semua** pembeli di kota, bukan hanya yang muat volume | Peringkat demo indikatif; agen nyata sebaiknya memilih pembeli dulu |
| B-04 | `import_prices.ts` | Hapus-lalu-masukkan **tidak transaksional**: jika gagal di tengah, data lama sudah terhapus | Ulangi impor sampai sukses |
| B-05 | `import_prices.ts` | Membuat klien Supabase sendiri (tidak lewat `getSupabase()`) | Duplikasi kecil |
| B-06 | Uji | `tools.test.ts` membaca `data/cabai_2024.csv` relatif ke direktori kerja: jalankan `npm test` dari **root repo**. Uji ikut gagal bila isi CSV berubah (disengaja: mengunci nilai uji) | |
| B-07 | Uji | Klien tiruan tidak menjamin perilaku PostgREST sama persis | Verifikasi dengan `npm run demo` |
| B-08 | Data | `farmers.adm4_code` kosong (kandidat `32.06.24.2002`, belum diuji) | Menghalangi T-011 |
| B-09 | Seed | `seed.sql` berisi harga minimal 55.000 sedangkan DB 50.000 (DEC-011) | Membuat ulang DB dari nol memberi nilai berbeda |

## 5. Technical debt

- Tidak ada validasi input (zod) pada fungsi tool.
- Nama tool agen belum ada (hanya fungsi TypeScript).
- Tidak ada CI. Pengecekan tipe (`tsc`) hanya dijalankan manual; keberadaan `tsconfig.json` di repo: **NEEDS VERIFICATION**.
- Belum ada penulis untuk 6 tabel agen; belum ada uji integrasi ke Supabase asli selain `npm run demo`.

## 6. NEEDS VERIFICATION (hal yang belum dicek)

| Item | Cara cek |
|---|---|
| Daftar tim sudah dilakukan? | Menu Status Tim di dashboard lomba |
| Repo benar-benar publik (pemilik menyatakan publik) | Buka https://github.com/Sahal111/ZYVORA tanpa login |
| Pernyataan `GRANT` dijalankan atau tidak | Lihat DATABASE.md bagian 5 |
| `.env.example` ada di repo? (berkas tersembunyi tidak tampil di `ls`) | `ls -a` |
| Lisensi dataset HDX/WFP | Halaman dataset, bagian License |
| Panggilan nyata BMKG dan Gemini | T-010, T-013 |
| Nama ketua dan anggota ke-2; cek merek "Zyvora" | Pemilik proyek |

**Sudah terverifikasi (20 Des 2026):** skrip `package.json` (`test`, `demo`, `import`), versi dependensi, `package-lock.json` ada, `tsconfig.json` **tidak ada**, struktur direktori `src/ scripts/ supabase/ data/ docs/`, remote Git, `.gitignore` memuat `.env` dan `node_modules/`, riwayat Git bersih dari rahasia.

## 7. Tugas berikutnya (rekomendasi urutan kerja)

1. Selesaikan T-010 (uji panggilan BMKG) dan T-013 (uji panggilan Gemini): keduanya tinggal uji dari komputer pemilik.
2. T-012 (registri tool + zod), lalu T-011.
3. T-014 dan T-015 (runner + gerbang): inti penilaian, kerjakan sebelum UI.
