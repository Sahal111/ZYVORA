# TASKS.md

> Terakhir diperbarui: 23 Desember 2026. Status mencerminkan **kode dan bukti hari ini**, bukan niat.
> Status: `DONE` | `IN PROGRESS` | `TODO` | `BLOCKED` | `NEEDS VERIFICATION`
> `DONE` setara `IMPLEMENTED`. TODO di sini berstatus PROPOSED. Uji live pada bukti lama tidak diulang pada 23 Des.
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
| T-010 | Verifikasi BMKG: panggilan nyata, fixture, `adm4_code` demo | `curl -sL` ke `api.bmkg.go.id/publik/prakiraan-cuaca?adm4=32.06.24.2002` menghasilkan 7.883 byte, disimpan di `src/test/fixtures/bmkg_32.06.24.2002.json` (commit `c2fbbdb`), `lokasi.desa` = Singaparna. Kueri Supabase: `farmers.adm4_code` = `32.06.24.2002` (20 Des 2026) |
| T-026 | Sinkronkan `seed.sql` dengan database (harga minimal 50.000, `adm4_code`) | `seed.sql` memuat 50000 dan `32.06.24.2002`; kueri `select name, adm4_code, min_price_idr from farmers` mengembalikan nilai yang sama |
| T-013 | Verifikasi Gemini: function calling, model, latensi, batas laju | `npm run gemini` (20 Des 2026): `gemini-3.1-flash-lite` memilih `get_price_snapshot` dengan argumen benar; 4 dari 5 percobaan menampilkan hasil (satu galat tidak tercatat); putaran 1: 453-1.799 ms, putaran 2: 892-1.322 ms. Lihat DATA.md bagian 7 dan DEC-021 |
| T-012 | Registri tool: skema zod, `enum` wilayah dan komoditas, tingkat risiko di kode, deklarasi Gemini dari skema zod | `src/agent/registry.ts` dan `registry.test.ts`: 24 uji lolos (`npm test`, 20 Des 2026); `npm run gemini` memanggil tool asli |
| T-031 | Tool `estimate_net_return`: peringkat kota dengan harga, ongkos (pembeli yang muat volume), dan harga minimal petani dari server | `src/agent/tools/ranking.ts`; 28 uji lolos (`npm test`, 21 Des 2026); `npm run gemini` memakai tool ini |
| T-015 | Gerbang persetujuan di server: `callTool` meminta persetujuan untuk tool berisiko tinggi, `create_offer_draft`, `send_offer` simulasi + `outbox`, `decideApproval`, migrasi 0002 | `src/agent/approvals.ts`, `src/agent/tools/offers.ts`, `src/agent/gate.test.ts` (17 uji). Migrasi 0002 dijalankan di Supabase ("Success. No rows returned"). Uji sungguhan di Supabase (21 Des 2026): `approve` menulis 1 baris `outbox` dengan `offer_id` penawaran yang disetujui; `edit 65000` menghasilkan `outbox.payload.pricePerKg` = 65000; `reject` membuat run `rejected` dan `outbox` tetap berisi 2 baris; keputusan kedua pada persetujuan yang sama ditolak ("Persetujuan sudah diputuskan") |
| T-014 | Agent runner: loop maks. 12 panggilan model, state di `agent_runs`/`agent_steps` (giliran model disimpan utuh), berhenti saat menunggu persetujuan dan dilanjutkan dari database, retry SDK, model cadangan, timeout | `src/agent/runner.ts`, `gemini.ts`, `prompt.ts`, `scripts/run_agent.ts` (13 uji; `npm test`: 58 lolos). Uji sungguhan (21 Des 2026, `npm run agent`): run `147b952e-4de3-44a8-b120-17e851063ef6` berhenti di `awaiting_approval` dengan 8 langkah, lalu selesai (10 langkah) setelah `approve`; latensi per giliran model 0,5 sampai 8,6 detik, satu run sekitar 15 sampai 18 detik |
| T-011 | Tool `get_weather_forecast`: lokasi dari profil petani, cache `weather_cache` (TTL 3 jam), pakai cache lama berlabel bila BMKG gagal, atribusi BMKG, hari dilabeli `hari ini`/`besok`/`lusa` oleh server | `src/agent/tools/weather.ts` dan `weather.test.ts` (10 uji); `npm test`: 68 lolos, `npx tsc --noEmit` bersih (22 Des 2026). Uji sungguhan: run `72341601...` memanggil BMKG langsung (1.099 ms), run `a475d94a...` dari cache (422 ms, jawaban menyebut "data cache"), baris `weather_cache` untuk `32.06.24.2002` ada di Supabase. Uji ulang setelah perbaikan tanggal (run `f77c80f9-5ad1-40d3-8058-993fed7036ba`): besok = Rabu 23 Des, lusa = Kamis 24 Des. Jalur cache lama saat BMKG mati baru diuji dengan klien tiruan |
| T-016 | Handler HTTP `POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id` (Request/Response standar, siap dipasang di route handler Next.js), server lokal `npm run api` untuk uji dengan curl | `src/api/handlers.ts`, `handlers.test.ts` (9 uji), `scripts/serve_api.ts`; `npm test`: 77 lolos, `npx tsc --noEmit` bersih (22 Des 2026). Uji sungguhan dengan curl (22 Des 2026): run `273bc17f-b0c8-47c4-8ab3-1a641c355368` berhenti di `awaiting_approval` (13 detik), `GET` menampilkan persetujuan `pending`, `approve` menyelesaikan run, `approve` kedua ditolak. Pemasangan di Next.js ada di T-017 |
| T-030 | `tsconfig.json` dan `@types/node` | `npx tsc --noEmit` tanpa galat (21 Des 2026) |

Total uji otomatis: **80**. Lolos semua pada 22 Des 2026 (keluaran pemilik); pada **23 Des 2026: 79 lolos, 1 gagal** (`weather.test.ts`, fixture kedaluwarsa; T-033). `npx tsc --noEmit` bersih.

## 2. Sedang dikerjakan (IN PROGRESS)

| ID | Keadaan |
|---|---|
| T-017 | Sebagian: Next.js + Tailwind terpasang; halaman `/`, `/masuk`, `/dasbor` masih mock dengan data hardcoded dan tombol nonaktif. Belum memanggil API |

## 3. Belum dikerjakan (TODO)

Prioritas: P0 sebelum hal lain, P1 berikutnya, P2 kemudian. Fase mengacu [ROADMAP.md](ROADMAP.md).

### 3.1 Fase 0 dan Competition MVP

| ID | Prio | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|
| T-033 | P0 | Perbaiki uji cuaca yang bergantung tanggal (atur waktu uji) | 80/80 lolos tanpa melonggarkan validasi produksi atau `skip` | |
| T-032 | P0 | Login akun demo, sesi cookie, ownership (DEC-026, DEC-030) | Dua akun tidak bisa saling membaca atau memutus approval; CSRF diuji | Spike cookie/refresh |
| T-017 | P0 | Route `src/app/api`, sambungkan UI, kartu persetujuan, linimasa | Alur tanya sampai setuju jalan dari browser; angka dari `tool_result`. Route tidak diekspos publik sebelum T-032 | T-016 |
| T-034 | P0 | `sendOffer` transaksional dan cek ulang hash | Gagal kirim tidak meninggalkan state setengah; tidak ada kirim ganda | |
| T-018 | P1 | Deploy Vercel; env produksi; batas waktu fungsi | Alur utama sukses 3 kali berturut-turut | T-017, T-032 |
| T-019 | P1 | Skenario gagal (cuaca gagal, harga di bawah minimal, ditolak) | Tiap skenario teruji | T-015 |
| T-020 | P1 | Verifikasi BAPANAS; impor bila ada (`level='producer'`, tanpa angka 0) | Keputusan tercatat di DATA.md | |
| T-021 | P1 | README final, `LICENSE`, `.env.example` | 9 bagian README lomba | T-018 |
| T-022 | P1 | Proposal, poster + QR, Surat Orisinalitas | Sesuai COMPETITION.md | |
| T-023 | P1 | Video demo satu take | 90 detik-3 menit, min. 720p | T-018 |
| T-024 | P1 | Daftar tim (batas 4 Jan); unggah (target 5 Jan) | Status diterima; berkas terunggah | |
| T-025 | P2 | Migrasi `GRANT` (nomor migrasi berikutnya; lihat DATABASE.md bagian 5) | Skema dapat dibuat ulang | Verifikasi live |
| T-028 | P2 | Persiapan Final (pitch deck, video cadangan) | | Lolos Preliminary |

### 3.2 Product Vision Fase 1-4 (tidak wajib untuk lomba)

| ID | Fase | Prio | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|---|
| T-035 | 0 | P0 (desain) | Putuskan approval (O-9), `outbox` (O-10), skema network | Entri di DECISIONS.md | Pemilik |
| T-036 | 1 | P1 | Lifecycle buyer, prospect, evidence; seed sintetis eksplisit | Tidak bisa `verified` tanpa evidence | T-035, O-11 |
| T-037 | 1 | P1 | Panen, demand, `matching.ts`, alokasi atomik | Tidak bisa over-allocate (uji paralel); tanpa demand tidak `active`; tiap match punya alasan | T-036, T-032 |
| T-038 | 2 | P1 | Discovery + Buyer Intelligence | Sumber wajib; tidak bisa membuat `active`; duplikat digabung; URL internal ditolak | T-036, O-12 |
| T-039 | 2 | P1 | Direct Outreach dan Invitation (simulasi), riwayat hubungan | Tanpa approval tidak terkirim; simulasi tidak menyentuh provider | T-036, O-9 |
| T-040 | 3 | P2 | Buyer Portal, konfirmasi demand | Buyer hanya akses miliknya; undangan sekali pakai | T-032, T-037, T-039 |
| T-041 | 3-4 | P2 | Negosiasi, agreement, fulfillment | Aktif hanya jika dua pihak setuju; fulfillment tidak melebihi agreement | T-037, T-040 |
| T-042 | 4 | P2 | Email/WhatsApp live, webhook, consent/opt-out, CI, observability, rate limit | Tidak ada pesan live tanpa approval dan mode; webhook tak bertanda tangan ditolak | T-039, O-18 |

## 4. Bug dan keterbatasan yang diketahui

| ID | Area | Deskripsi | Dampak |
|---|---|---|---|
| B-01 | `detectSpike` | Memakai **dua titik data sebelumnya**, bukan dua bulan kalender; tidak memeriksa bulan bolong | Aman untuk cabai merah keriting (Jul-Nov berurutan). Berisiko untuk komoditas yang bulannya bolong |
| B-02 | `getPriceSnapshot` | Tanggal terbaru dipilih dari semua wilayah yang diminta; wilayah yang datanya berhenti lebih awal dilaporkan `missing` meski punya data lama | Perlu diketahui agen saat menjelaskan "tidak ada data" |
| B-04 | `import_prices.ts` | Tidak transaksional (klien JS tidak punya transaksi). Baris baru dimasukkan dulu, baru baris lama dihapus; gagal saat memasukkan membatalkan baris baru. Data ganda terlihat sesaat di antara dua langkah, dan bila penghapusan lama gagal, jalankan impor ulang | Perbaikan audit #2 (22 Des 2026) |
| B-05 | `import_prices.ts` | Membuat klien Supabase sendiri (tidak lewat `getSupabase()`) | Duplikasi kecil |
| B-06 | Uji | `tools.test.ts` membaca `data/cabai_2024.csv` relatif ke direktori kerja: jalankan `npm test` dari **root repo**. Uji ikut gagal bila isi CSV berubah (disengaja: mengunci nilai uji) | |
| B-07 | Uji | Klien tiruan tidak menjamin perilaku PostgREST sama persis | Verifikasi dengan `npm run demo` |
| B-08 | `weather.test.ts` | Bergantung tanggal sistem terhadap fixture 20-22 Des | 1 uji gagal (T-033) |
| B-09 | API | Tanpa autentikasi dan pemeriksaan kepemilikan | Jangan diekspos publik (T-032) |
| B-10 | `sendOffer` | Tidak transaksional | State bisa tidak konsisten (T-034) |


## 5. Technical debt

- Tidak ada CI. Pengecekan tipe (`npx tsc --noEmit`) dan uji (`npm test`) dijalankan manual.
- Belum ada uji integrasi ke Supabase asli selain `npm run demo`.

## 6. NEEDS VERIFICATION (hal yang belum dicek)

| Item | Cara cek |
|---|---|
| Daftar tim sudah dilakukan? | Menu Status Tim di dashboard lomba |
| Pernyataan `GRANT` dijalankan atau tidak | Lihat DATABASE.md bagian 5 |
| Lisensi dataset HDX/WFP | Halaman dataset, bagian License |
| Nama ketua dan anggota ke-2; cek merek "Zyvora" | Pemilik proyek |

**Sudah terverifikasi (20 Des 2026):** skrip `package.json` (`test`, `demo`, `import`), versi dependensi, `package-lock.json` ada, `tsconfig.json` ada (21 Des 2026), struktur direktori `src/ scripts/ supabase/ data/ docs/`, remote Git, `.gitignore` memuat `.env` dan `node_modules/`, riwayat Git bersih dari rahasia, repo publik (clone tanpa login berhasil), `.env.example` ada di repo, fixture BMKG nyata di `src/test/fixtures/bmkg_32.06.24.2002.json`, dan `farmers.adm4_code` terisi di Supabase.

## 7. Tugas berikutnya (rekomendasi urutan kerja)

1. T-033 (baseline hijau).
2. T-032 dan T-034 (keamanan).
3. T-017 lalu T-018 (atur batas waktu fungsi; satu run sekitar 15-18 detik).
4. Dokumen lomba (T-021 s.d. T-024).
