# TASKS.md

> Terakhir diperbarui: 25 Desember 2026. Status mencerminkan **kode dan bukti hari ini**, bukan niat.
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
| T-033 | Uji cuaca tidak lagi bergantung pada jam sistem: uji `callTool` membekukan `Date` ke fixture (`vi.useFakeTimers({ toFake: ["Date"] })`); validasi produksi tidak dilonggarkan dan tidak ada `skip` | `src/agent/tools/weather.test.ts`; `npm test` 80 dari 80 lolos dan `npx tsc --noEmit` bersih (keluaran pemilik, 23 Des 2026 12:38) |
| T-047 | Multi-komoditas: harga dan opsi tool tidak lagi dibatasi cabai. Impor dataset WFP penuh (27 komoditas, 222 pasar), fungsi `list_price_commodities()` (migrasi 0006), validasi opsi dinamis `assertKnownOptions` di `callTool`, tool `get_farmer_profile`, harga minimal per komoditas dari `farmer_crops` | `src/agent/tools/options.ts`, `src/agent/registry.ts`, `supabase/migrations/0006_list_price_commodities.sql`. Keluaran pemilik (24 Des 2026): impor 345.339 observasi dari 347.002 baris CSV, rentang 2016-07-15 sampai 2026-11-15; `list_price_commodities()` mengembalikan 27 baris; run agen live mendaftar 27 komoditas dan menanyakan komoditas petani |
| T-048 | Batas run harian per akun: `POST /api/runs` mengembalikan 429 bila jumlah run hari ini (hari WIB) sudah mencapai batas. Bawaan 20, dapat diubah lewat `DAILY_RUN_LIMIT` | `src/api/handlers.ts`, `scripts/serve_api.ts`, uji di `handlers.test.ts`. Dilengkapi T-057 agar atomik. Melindungi kuota Gemini bersama |
| T-049 | Agen membaca `farmers.settings`: `pref.minVol` membatasi volume draf, `pref.regions` membatasi `admin2List` tool dan pembeli; `get_farmer_profile` mengembalikan `preferences`. Mode AI lama diabaikan dan tidak mengubah gerbang persetujuan | Kode sumber dan tes regresi di `src/agent/tools/context.ts`, `src/agent/tools/offers.ts`, `src/agent/preferences.test.ts`. Hasil uji terbaru setelah penghapusan mode belum dijalankan. Radius dan prioritas pembeli belum ditegakkan (radius butuh data jarak pembeli) |
| T-050 | Nilai awal preferensi Pengaturan: `minVol` dan `regions` kosong sampai diisi; komoditas prioritas hanya dari `crops` aktif dan kosong bila tidak ada (tanpa fallback `Cabai Rawit`) | `src/components/Pengaturan.tsx`, `src/app/dasbor/pengaturan/page.tsx`; `CHANGELOG.md`. 154 uji lolos (19 file), `tsc --noEmit` bersih (24 Des 2026). Belum diuji di browser/Supabase nyata |
| T-051 | Nomor telepon Pengaturan memakai `profil.phone` sebagai cadangan bila nomor akun kosong | `src/app/dasbor/pengaturan/page.tsx`; `CHANGELOG.md`. 154 uji lolos (19 file), `tsc --noEmit` bersih (24 Des 2026). Belum diuji di browser/Supabase nyata |
| T-054 | **Selesai di source (25 Des 2026).** Keputusan approval, update penawaran, dan status run atomik lewat RPC `decide_approval_tx`; kegagalan update penawaran membatalkan seluruh transaksi | Migrasi `0025_decide_approval_tx.sql`, tes gerbang, 164 tes lulus, `tsc --noEmit` bersih. Penerapan migrasi di Supabase belum diverifikasi |
| T-055 | **Selesai di source (25 Des 2026).** Input kebutuhan petani tidak mengaktifkan buyer; status `aktif` lama dinormalkan menjadi `berminat` dan tidak dikirim sebagai demand agen | `src/lib/prospek.ts`, `src/lib/prospek.test.ts`, label Buyer Network. Jalur konfirmasi buyer dan evidence belum tersedia |
| T-056 | **Selesai di source (25 Des 2026).** Persetujuan penawaran tidak lagi dicatat sebagai terkirim; status `disetujui` + `approved_at` dipisah dari `terkirim` + `sent_at` yang diisi hanya lewat aksi manual petani | Migrasi `0026_offer_approved_status.sql`, `src/lib/prospek.ts`, aksi/UI Jaringan Pembeli dan Penawaran, `src/agent/tools/offers.ts`, prompt agen, tes terkait; 170 uji lulus, `tsc --noEmit` bersih. Penerapan migrasi di Supabase dan uji browser belum diverifikasi |
| T-057 | **Selesai di source (25 Des 2026).** Batas run harian ditegakkan atomik saat run dibuat, sehingga permintaan bersamaan tidak dapat melewati batas | Migrasi `0027_create_run_daily_limit.sql` (RPC dengan advisory lock per akun + hari WIB), `src/api/handlers.ts`, `src/test/fakeSupabase.ts`, uji permintaan bersamaan di `handlers.test.ts`; 171 uji lulus, `tsc --noEmit` bersih. Penerapan migrasi di Supabase dan uji dengan Postgres/Supabase nyata belum diverifikasi |

Total uji otomatis: **171** di 21 berkas. Lolos semua pada 25 Des 2026 (`npm test`), `npx tsc --noEmit` bersih. Sebelumnya: 170 di 21 berkas.

## 2. Sedang dikerjakan (IN PROGRESS)

| ID | Keadaan |
|---|---|
| T-017 | Sebagian (24 Des 2026). Ada di kode: route `src/app/api/runs`, `runs/[id]`, `approvals/[id]` memasang handler T-016 lewat `src/api/instance.ts` (cek Origin untuk POST, `maxDuration` 300); halaman `/dasbor/ai-agent` (`AgenLive.tsx`) dengan kolom tanya, langkah agen, tabel peringkat, jawaban, dan kartu persetujuan (setujui, sesuaikan harga, tolak). 109 uji lolos, `tsc` bersih, `next build` lolos di sandbox dengan font Google di-stub. **Belum terbukti:** satu alur penuh di browser dengan Supabase dan Gemini sungguhan, batas durasi fungsi di deployment (O-25). Halaman dasbor lain (`/dasbor`, analisis, panen, jaringan) masih data contoh |
| T-032b | Sebagian. Kode selesai dan lolos uji dengan tiruan Supabase: 401 tanpa sesi, 404 untuk run atau persetujuan milik akun lain, `createRun` menyimpan `user_id`. Belum: uji lintas akun pada DB nyata, CSRF (NEEDS VERIFICATION), penyegaran token (sesi habis setelah sekitar 1 jam) |
| T-044 | Sebagian (24 Des 2026, DEC-039). Ada di kode: pendaftaran dan masuk di `/masuk` (`?daftar=1`), konfirmasi surel, formulir profil `/profil` (nama, telepon, provinsi dan kabupaten dari tabel `markets`, desa, komoditas dengan volume dan harga minimal, persetujuan data), migrasi 0005 dan 0007 (`save_farmer_profile`, atomik), Identitas berbasis `farmers.id`; Informasi Usaha Tani (7 kolom `farmers` lewat migrasi 0012, aksi `simpanUsaha`/`saveFarmProfile`); Data Lahan (`farmer_lands` lewat migrasi 0013, aksi `simpanLahan`/`saveLand`, dibaca `getProfile` dan `getFarmerProfile`); Preferensi Pengaturan (`farmers.settings` lewat migrasi 0014, aksi `simpanPengaturan`/`saveSettings`, tipe `notif`, `pref`, `privasi` tanpa OTP atau pengaturan mode AI, hanya field yang diubah petani yang disimpan; BMKG dari server dan tidak diambil bila izin lokasi dimatikan; agen menegakkan wilayah tujuan dan minimum volume lewat T-049); daftar komoditas pengguna baru kosong (tanpa tiga komoditas contoh/localStorage `profil-demo`); klaim OTP dan kartu Sesi Perangkat dummy dihapus dari tab Kata Sandi & Akun; ringkasan `Kesepakatan Penjualan` menghitung `approvals` milik pengguna berstatus `approved`/`edited` dan `Riwayat Panen` menampilkan `—`; ubah kata sandi (`gantiSandiAkun`, aksi `ubahSandi`, `hasPassword` pada sesi; sandi lama diverifikasi ke Supabase Auth, akun Google-only ditolak). 154 uji lolos (19 file), `tsc --noEmit` bersih (24 Des 2026). **Belum terbukti:** alur penuh di browser (daftar, surel konfirmasi, masuk, isi profil, dasbor, ubah sandi, simpan pengaturan), migrasi 0012, 0013, dan 0014 di Supabase, pengaturan SMTP dan "Confirm email" di Supabase (NEEDS VERIFICATION), kebijakan retensi dan opt-out (O-20), sumber daftar desa (O-24) |
| T-052 | IN PROGRESS. Simpan patch `farmers.settings` secara atomik dan hentikan loop autosave. Migrasi `0015_save_farmer_settings_merge.sql` mengunci baris petani lalu menggabungkan patch JSONB; `saveSettings` memanggil RPC. Log web menunjukkan `revalidatePath` memicu POST berulang; pemanggilannya dihapus. Pemilik mencoba ulang halaman; mode AI kemudian diketahui masih tersimpan sebagai preferensi lama dan sudah dicabut lewat T-053. Uji otomatis belum dijalankan; penerapan migrasi di Supabase belum diverifikasi |
| T-053 | Pengaturan mode kerja AI dihapus dari UI dan kontrak `farmers.settings`; backend mengabaikan nilai `ai` lama agar tidak membatasi pembuatan draf. Gerbang persetujuan pengiriman tetap ditegakkan. Tes regresi ditambahkan/diubah; belum dijalankan |

### 2.1 Halaman UI yang tersedia hari ini (diverifikasi pada kode, HEAD `d49a13d`, 24 Des 2026)

Tidak ada direktori `src/app/api/`. Halaman dasbor belum memanggil API apa pun; angka, grafik, dan daftar di dalamnya adalah data contoh tetap di kode.

| Halaman | Berkas | Keadaan nyata |
|---|---|---|
| `/` | `src/app/page.tsx` | Landing statis (desain baru). Tidak memanggil API |
| `/masuk` | `src/app/masuk/` | Masuk sungguhan lewat `signInWithPassword`, cookie `zy_session`. Akun tanpa profil petani diarahkan ke `/profil` |
| `/masuk?daftar=1` | `src/app/masuk/actions.ts` (`daftar`) | Pendaftaran `signUp` (sandi minimal 8). Bila konfirmasi surel aktif, pengguna diminta mengecek surel; bila tidak, langsung ke `/profil` |
| `/profil` | `src/app/profil/` | Formulir profil petani nyata; menyimpan lewat `saveProfile` (`save_farmer_profile`). Identitas dari sesi, bukan dari formulir |
| `/dasbor` | `src/app/dasbor/page.tsx`, `layout.tsx` | Dilindungi `requireFarmer()`. Isi berupa data contoh tetap |
|| `/dasbor/ai-agent` | `src/app/dasbor/ai-agent/page.tsx`, `src/components/ai-agent/AgenLive.tsx` | Tersambung ke `/api/runs`, `/api/runs/:id`, dan `/api/approvals/:id`. Tidak ada data contoh. `AiAgent.tsx`, `Peta.tsx`, `PanelAnalitik.tsx` |

**Halaman target (rancangan, belum ada):** tampilan tanya agen yang tersambung, kartu persetujuan aktif, linimasa langkah dari `agent_steps`, tabel peringkat dari `tool_result`, dan riwayat run.

| Halaman | Berkas | Keadaan nyata |
|---|---|---|
| `/` | `src/app/page.tsx` | Landing statis. Tombol "Coba sebagai petani demo" menuju `/masuk`. Memakai komponen `PapanHarga` dengan angka contoh. Tidak memanggil API |
| `/masuk` | `src/app/masuk/page.tsx` | Form email dan sandi dengan `<form action="/dasbor">`. Tidak memeriksa akun, tidak membuat sesi |
| `/dasbor` | `src/app/dasbor/page.tsx` dan `layout.tsx` | Mock. Cuaca, langkah agen, dan panel persetujuan berisi data contoh (uji 20 sampai 22 Des 2026). Kolom tanya dan tombol persetujuan `disabled`. Menu samping (Beranda, Tanya agen, Persetujuan, Riwayat run) semuanya menaut ke `/dasbor`; itu bukan halaman terpisah. Nama pada panel samping adalah teks tetap "Pak Dedi (dummy)" |

**Halaman target (rancangan, belum ada):** tampilan tanya agen yang tersambung, kartu persetujuan aktif, linimasa langkah dari `agent_steps`, tabel peringkat dari `tool_result`, dan riwayat run. Rancangan "tiga halaman" lama di jadwal COMPETITION.md adalah target, bukan implementasi. Entri menu "Tanya agen", "Persetujuan", dan "Riwayat run" hari ini hanya label, belum halaman.

## 3. Belum dikerjakan (TODO)

Setiap tugas punya dua prioritas yang sengaja dipisahkan:

- **Prio Produk:** urutan pengembangan menurut visi jangka panjang Zyvoplan dan kepentingannya bagi alur utama produk. Tidak berubah hanya karena jadwal lomba.
- **Prio Lomba:** apa yang benar-benar diperlukan untuk demonstrasi kompetisi (Competition MVP). Nilai: P0 (wajib sebelum hal lain), P1 (wajib berikutnya), P2 (jika waktu ada), Opsional (boleh didemokan bila waktu cukup, tidak wajib), dan Tidak wajib. Lingkup final Competition MVP masih OPEN (O-19).

Sebuah fitur boleh penting bagi produk tetapi tidak wajib untuk lomba (contoh: panen dan matching). Menurunkan Prio Lomba tidak menurunkan Prio Produk. Fase mengacu [ROADMAP.md](ROADMAP.md).

### 3.1 Fase 0 dan Competition MVP

| ID | Prio Produk | Prio Lomba | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|---|
| T-032a | P0 | P0 | **DONE (23 Des 2026).** Autentikasi dasar: halaman masuk (`signInWithPassword`, kunci anon), token di cookie `httpOnly` `zy_session` (`secure` di produksi, `sameSite=lax`, `maxAge` = `expires_in`, sekitar 1 jam, tanpa refresh token), keluar, verifikasi token di server pada setiap request (DEC-030) | Terbukti: tanpa sesi 401; token palsu 401; `POST /api/runs` dengan Bearer token selesai (`completed`, run `ca471367…`, 23 Des 17:39); login benar/salah di browser; 88 uji lolos, `tsc` bersih. Sesi habis ditangani (401, masuk ulang). Tidak ada token di `localStorage`. | Spike cookie/refresh: refresh token tidak dibuat (batas sadar, sesi ±1 jam) |
| T-032b | P0 | P0 | **IN PROGRESS.** Kode selesai dan lulus uji dengan DB palsu (handler 404 untuk objek akun lain, `user_id` tidak bocor). **Belum terbukti:** uji lintas akun pada DB nyata dan uji CSRF. Nomor ini belum boleh DONE. Otorisasi dan kepemilikan: identitas petani dari sesi (`farmers.user_id`), cek kepemilikan `agent_runs` dan `approvals` di server | Dua akun tidak bisa saling membaca atau memutus approval (objek milik akun lain mengembalikan 404); identitas tidak pernah dari body atau argumen model (DEC-023); uji lintas akun lulus; CSRF diuji | T-032a (DONE), T-016 |
| T-017 | P0 | P0 | Route `src/app/api/` yang memasang handler T-016, UI tersambung (kolom tanya, kartu persetujuan, linimasa langkah, tabel peringkat) | Lihat bagian 3.1.1 | T-016, T-032a, T-032b, T-034 |
| T-034 | P0 | P0 | **DONE (23 Des 2026).** `sendOffer` transaksional dan cek ulang hash: fungsi SQL `send_offer_tx` (migrasi 0004) mengubah penawaran dan menulis `outbox` dalam satu transaksi, hanya jika penawaran masih `draft` dan isinya sama dengan yang disetujui; `sendOffer` mencari ulang persetujuan dengan hash isi terkini sebelum menulis | Terbukti: 90 uji lolos; SQL diuji di Postgres 16 (harga beda, kirim ganda, insert gagal ikut membatalkan update, `anon` ditolak); run live `19d605ff…` (23 Des 18:01) dengan Supabase dan Gemini sungguhan berstatus `completed`, penawaran `sent`, `outbox` terisi | |
| T-018 | P1 | P1 | Deploy Vercel; env produksi; batas waktu fungsi | Alur utama sukses 3 kali berturut-turut | T-017 |
| T-019 | P1 | P1 | Skenario gagal (cuaca gagal, harga di bawah minimal, ditolak) | Tiap skenario teruji | T-015 |
| T-020 | P1 | P1 | Verifikasi BAPANAS; impor bila ada (`level='producer'`, tanpa angka 0) | Keputusan tercatat di DATA.md | |
| T-021 | P1 | P1 | README final, `LICENSE`, `.env.example` | 9 bagian README lomba | T-018 |
| T-022 | P1 | P1 | Proposal, poster + QR, Surat Orisinalitas | Sesuai COMPETITION.md | |
| T-023 | P1 | P1 | Video demo satu take | 90 detik-3 menit, min. 720p | T-018 |
| T-024 | P1 | P1 | Daftar tim (batas 4 Jan); unggah (target 5 Jan) | Status diterima; berkas terunggah | |
| T-025 | P2 | P2 | Migrasi `GRANT` (nomor migrasi berikutnya; lihat DATABASE.md bagian 5) | Skema dapat dibuat ulang | Verifikasi live |
| T-028 | P2 | P2 | Persiapan Final (pitch deck, video cadangan) | | Lolos Preliminary |

#### 3.1.1 T-017: alasan P0, dependensi, dan acceptance criteria

**Alasan teknis P0.** Hari ini seluruh alur agen (runner, gerbang persetujuan, simulasi kirim) hanya bisa dijalankan dari skrip dan dari server lokal `npm run api`. Tidak ada route di `src/app/api/`, dan dasbor adalah mock dengan kolom tanya dan tombol persetujuan nonaktif. Tanpa T-017 tidak ada alur yang dapat didemonstrasikan dari browser, dan tiga tugas wajib lomba bergantung padanya secara langsung: T-018 (deploy; Vercel hanya menjalankan route Next.js), T-023 (video direkam dari versi yang ter-deploy), dan T-021 (README memuat tautan dan akun demo). T-017 juga menjadi satu-satunya jalan agar penilaian terbesar lomba (alur agen dan kendali manusia) tampil di antarmuka.

**Dependensi.**
- T-016 (selesai): handler `postRun`, `getRun`, `postApproval` di `src/api/handlers.ts`.
- T-032a dan T-032b: route tidak boleh diekspos publik sebelum ada sesi dan cek kepemilikan. Handler memakai kunci Secret Supabase yang melewati RLS, sehingga route tanpa auth dapat dipakai siapa pun untuk memicu panggilan Gemini (kuota 500 permintaan per hari dipakai bersama) dan menyetujui atau menolak penawaran.
- T-034: endpoint persetujuan memicu `sendOffer`; transaksi dan cek ulang hash harus ada sebelum endpoint itu terbuka bagi pengguna.
- Tidak bergantung pada T-033, tetapi baseline uji hijau diperlukan sebelum menyatakan T-017 selesai.

**Acceptance criteria.**
1. Route `POST /api/runs`, `GET /api/runs/[id]`, dan `POST /api/approvals/[id]` ada di `src/app/api/`, memakai handler T-016 tanpa menduplikasi logika gerbang.
2. Tanpa sesi sah semua route mengembalikan 401; run atau approval milik akun lain mengembalikan 404 (bergantung T-032b).
3. Dari browser: pengguna masuk, mengetik pertanyaan, melihat linimasa langkah dari `agent_steps`, melihat kartu persetujuan dengan parameter penawaran, lalu menyetujui, mengubah, atau menolak, dan hasilnya tampil. Keputusan kedua pada approval yang sama ditolak dengan pesan yang jelas.
4. Semua angka uang dan peringkat pada UI berasal dari `tool_result` (DEC-008), bukan dari teks model dan bukan dari data hardcoded.
5. Status pengiriman ditulis jujur sebagai simulasi (outbox), tidak sebagai pengiriman nyata.
6. Keadaan kosong, memuat, dan galat tampil (misalnya kuota model habis atau BMKG gagal); data contoh dan banner "Tampilan contoh" dihapus dari `/dasbor`.
7. Satu run memakan sekitar 15 sampai 18 detik (DEC-028); batas waktu fungsi untuk route ini ditetapkan di T-018. Batas durasi fungsi pada deployment nyata **NEEDS VERIFICATION** (O-25); jangan berasumsi sebelum konfigurasi deployment dan paket diperiksa.
8. `npm test` tetap hijau dan `npx tsc --noEmit` bersih; ada uji route atau handler untuk kasus 401, 404, dan keputusan ganda.

### 3.2 Product Vision Fase 1-4

Fase ini tidak seluruhnya wajib untuk lomba. Kolom Prio Lomba menunjukkan apa yang diperlukan untuk demonstrasi; lingkup final menunggu O-19.

| ID | Fase | Prio Produk | Prio Lomba | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|---|---|
| T-035 | 0 | P0 (desain) | Tidak wajib | Putuskan approval (O-9), `outbox` (O-10), skema network | Entri di DECISIONS.md | Pemilik |
| T-036 | 1 | P0 | Opsional (O-19) | Buyer lifecycle (`prospect → qualified → verified → active`), prospect, dan evidence; seed sintetis eksplisit. Fondasi Buyer Network (DEC-032) | Tidak bisa `verified` tanpa evidence; tidak ada jalur ke `active` selain demand terkonfirmasi (T-046); setiap mutasi memeriksa kepemilikan di server (AGENTS.md 3.2a.6); data sintetis dan nyata dibedakan secara eksplisit | T-035, O-11, T-032a, T-032b |
| T-037 | 1 | P0 | Opsional (O-19) | Supply-demand matching (`src/lib/matching.ts`, murni dan deterministik) dan alokasi atomik. Panen dan demand dipisah ke T-045 dan T-046 | Matching dihitung backend dan AI hanya menjelaskan; tiap match punya alasan; hanya demand terkonfirmasi yang masih berlaku dan panen milik petani yang bersangkutan yang ikut; tidak bisa over-allocate (uji paralel); alokasi idempoten; persetujuan manusia untuk alokasi mengikuti AGENTS.md 3.2.8, sedangkan mekanisme dan siapa yang menyetujui alokasi (termasuk alokasi parsial) belum diputuskan (O-9, O-15: **OPEN**); data sintetis tidak masuk matching nyata | T-036, T-045, T-046, T-032a, T-032b |
| T-038 | 2 | P1 | Tidak wajib | Discovery + Buyer Intelligence | Sumber wajib; tidak bisa membuat `active`; duplikat digabung; URL internal ditolak | T-036, O-12 |
| T-039 | 2 | P1 | Opsional (O-19) | Direct Outreach dan Invitation (simulasi), riwayat hubungan | Tanpa approval tidak terkirim; simulasi tidak menyentuh provider | T-036, O-9 |
| T-040 | 3 | P2 | Tidak wajib | Buyer Portal; jalur konfirmasi demand mandiri oleh buyer (melengkapi konfirmasi lewat operator di T-046) | Buyer hanya akses miliknya; undangan sekali pakai | T-032a, T-032b, T-043, T-046, T-037, T-039 |
| T-041 | 3-4 | P2 | Tidak wajib | Negosiasi, agreement, fulfillment | Aktif hanya jika dua pihak setuju; fulfillment tidak melebihi agreement | T-037, T-040 |
| T-042 | 4 | P2 | Tidak wajib | Email/WhatsApp live, webhook, consent/opt-out, CI, observability, rate limit | Tidak ada pesan live tanpa approval dan mode; webhook tak bertanda tangan ditolak; syarat aktivasi di AGENTS.md terpenuhi | T-039, O-18 |
| T-043 | 3 | P1 | Tidak wajib | RBAC multi-peran (petani, buyer, operator): model peran, tabel keanggotaan (misalnya `buyer_members`), pembatasan route per peran | Buyer tidak bisa mengakses data petani dan sebaliknya; peran dicek di server pada setiap route; uji lintas peran | T-032a, T-032b, O-13, O-14 |
| T-049 | 0 | P0 | OPEN (O-18) | Email nyata (DEC-040): modul `sendEmail` dengan `nodemailer` lewat SMTP Gmail, migrasi `0008` untuk kolom status `outbox`, gerbang `OUTBOUND_MODE=live` yang gagal tertutup dan diperiksa per penerima (butuh `buyers.consent_at` dan persetujuan petani per pesan), status tertinggi hanya `accepted` | Tanpa `consent_at` tidak ada email keluar; mode bawaan tetap `simulation`; kegagalan SMTP tercatat dan tidak membuat penawaran `sent`; tidak ada klaim delivered atau read; kata sandi aplikasi hanya di `.env` dan Vercel | T-034, T-044 |
| T-050 | 1 | P0 | OPEN (O-18) | Buyer nyata lewat skrip admin (tanpa pendaftaran mandiri): isi `email`, `whatsapp`, `consent_at`, `consent_note`; WhatsApp tetap simulasi sampai akun Meta siap | Tidak ada data pribadi nyata di repo atau dokumen; hanya buyer dengan consent yang bisa dihubungi | T-049 |
| T-045 | 1 | P0 | Opsional (O-19) | Manajemen panen dan supply petani: catat panen, estimasi panen dibedakan dari volume tersedia | Estimasi panen tidak dihitung sebagai volume tersedia; volume tidak negatif (check constraint); petani hanya bisa membaca dan mengubah panennya sendiri (uji lintas akun); data sintetis berlabel dan tidak masuk matching nyata | T-035, T-032a, T-032b |
| T-046 | 1 | P0 | Opsional (O-19) | Demand dan konfirmasi kebutuhan buyer: catat demand, masa berlaku, dan konfirmasi. Sementara, konfirmasi dilakukan lewat operator atau onboarding terbantu (assisted); jalur konfirmasi final **OPEN** (O-13, O-14) | Demand hanya berlaku setelah dikonfirmasi; punya masa berlaku, dan demand kedaluwarsa tidak ikut dihitung; buyer hanya bisa `active` bila ada demand terkonfirmasi yang masih berlaku; konfirmasi tercatat dengan aktor dan waktu di audit log; demand dari data sintetis tidak masuk matching nyata | T-036, T-035, O-13, O-14 |

**Catatan 30 Des 2026 (T-036, T-037, T-046, sebagian):** tahap Prospect/Qualified/Verified/Active dicatat manual oleh petani (belum ada operator), dan pencocokan volume serta jarak garis lurus untuk pembeli Active (`src/lib/matching.ts`, migrasi `0043`). Belum ada: alokasi atomik, matching untuk penawaran, riwayat verifikasi, uji pada Supabase asli. Permintaan mengisi volume penawaran, berkurang saat Sepakat, dan kembali bila dibatalkan (migrasi `0044`).

**Tiga lapisan keamanan identitas** (dibedakan agar kebutuhan dasar tidak hilang saat RBAC ditunda):

1. **Autentikasi dasar (T-032a):** membuktikan siapa penggunanya. Wajib di Competition MVP dan wajib sebelum route API dibuka.
2. **Otorisasi dan kepemilikan (T-032b):** memastikan pengguna hanya mengakses objek miliknya (run, approval, kelak panen, penawaran). Wajib di Competition MVP. Setiap fitur bisnis baru yang menyimpan data per pengguna harus lolos lapisan ini sebelum dikembangkan.
3. **RBAC multi-peran (T-043):** peran berbeda (petani, buyer, operator) dengan hak berbeda. Tidak wajib di Competition MVP; dibutuhkan sebelum Buyer Portal (T-040). Prio Produk T-043 adalah P1 (ditetapkan pemilik, 23 Des 2026).

T-044 (registrasi petani nyata) adalah kebutuhan Product Vision yang dipertahankan, bukan bagian Competition MVP (DEC-038). T-032 sebelumnya dipakai sebagai satu nomor untuk login dan kepemilikan. Rujukan "T-032" di dokumen lain (DEC-026, DEC-030, ARCHITECTURE, DIAGRAMS, README) berarti gabungan T-032a dan T-032b.

## 4. Bug dan keterbatasan yang diketahui

| ID | Area | Deskripsi | Dampak |
|---|---|---|---|
| B-01 | `detectSpike` | Memakai **dua titik data sebelumnya**, bukan dua bulan kalender; tidak memeriksa bulan bolong | Aman untuk cabai merah keriting (Jul-Nov berurutan). Berisiko untuk komoditas yang bulannya bolong |
| B-02 | `getPriceSnapshot` | Tanggal terbaru dipilih dari semua wilayah yang diminta; wilayah yang datanya berhenti lebih awal dilaporkan `missing` meski punya data lama | Perlu diketahui agen saat menjelaskan "tidak ada data" |
| B-04 | `import_prices.ts` | Tidak transaksional (klien JS tidak punya transaksi). Baris baru dimasukkan dulu, baru baris lama dihapus; gagal saat memasukkan membatalkan baris baru. Data ganda terlihat sesaat di antara dua langkah, dan bila penghapusan lama gagal, jalankan impor ulang | Perbaikan audit #2 (22 Des 2026) |
| B-05 | `import_prices.ts` | Membuat klien Supabase sendiri (tidak lewat `getSupabase()`) | Duplikasi kecil |
| B-06 | Uji | `tools.test.ts` membaca `src/test/fixtures/cabai_2024.csv` relatif ke direktori kerja: jalankan `npm test` dari **root repo**. Uji ikut gagal bila isi CSV berubah (disengaja: mengunci nilai uji) | |
| B-07 | Uji | Klien tiruan tidak menjamin perilaku PostgREST sama persis | Verifikasi dengan `npm run demo` |
| B-08 | `weather.test.ts` | Bergantung tanggal sistem terhadap fixture 20-22 Des | 1 uji gagal (T-033) |
| B-09 | API | Tanpa autentikasi dan pemeriksaan kepemilikan | Jangan diekspos publik (T-032) |
| B-10 | `sendOffer` | Tidak transaksional | **Selesai (T-034, 23 Des 2026):** atomik lewat `send_offer_tx` |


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

1. Verifikasi alur daftar sampai dasbor di browser dan pengaturan SMTP Supabase (sisa T-044).
2. T-049 (email nyata) lalu T-050 (buyer nyata).
3. T-032b (sisa: uji lintas akun nyata dan CSRF), syarat sebelum route dibuka.
4. T-017 lalu T-018 (atur batas waktu fungsi; Gemini pernah 60 detik pada panggilan pertama dan satu run penuh 1 menit 39 detik, jadi O-25 harus diuji nyata).
5. Dokumen lomba (T-021 s.d. T-024).
T-033, T-034, T-047, T-048 sudah DONE.
