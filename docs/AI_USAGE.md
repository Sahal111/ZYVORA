# AI_USAGE.md: Catatan penggunaan alat AI

> **Mengapa dokumen ini penting:** guidebook lomba mewajibkan deklarasi penggunaan alat AI pada Surat Pernyataan Orisinalitas, proposal, dan pitch deck. **Penggunaan AI yang tidak dideklarasikan tergolong pelanggaran berat (diskualifikasi).** Alat AI yang diperbolehkan untuk brainstorming, dokumentasi, debugging, dan refactoring wajib dideklarasikan. Lihat [COMPETITION.md](COMPETITION.md).
>
> Setiap sesi kerja yang memakai AI menambah **satu baris**. Kolom "Ditinjau" diisi anggota tim yang memahami dan memeriksa hasilnya (dua anggota harus mampu menjelaskan kode saat Final).

| Tanggal | Alat | Bagian yang dibantu | Jenis bantuan | Ditinjau oleh |
|---|---|---|---|---|
| 2026-12-20 | Claude (Anthropic) | Pemilihan ide proyek dan penyempitan lingkup | Brainstorming | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Pencarian sumber data (PIHPS, BMKG, WFP/HDX); analisis `cabai_2024.csv`; kesimpulan tentang cakupan dan keterbatasan | Riset dan analisis data | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Panduan proyek awal (arsitektur agen, aturan, jadwal), nama tim (usulan) | Perancangan dan dokumentasi | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Skema SQL, seed, skrip impor, `.env.example` | Pembuatan kode | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | `pricing.ts`, `supabase.ts`, `prices.ts`, `context.ts`, `fakeSupabase.ts`, `demo_tools.ts`, uji vitest | Pembuatan kode | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Galat Node 20/WebSocket dan `permission denied` pada impor | Debugging | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Set dokumentasi (dokumen ini dan pendampingnya) | Dokumentasi | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Audit repo (keamanan, impor, skema) dan pembacaan seluruh dokumen | Review dan analisis | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | Pembaruan dokumen status, `seed.sql`, dan `.gitignore` | Dokumentasi | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | `scripts/test_gemini.ts` dan analisis hasil uji Gemini (model, latensi, batas laju) | Pembuatan kode dan analisis | (isi nama) |
| 2026-12-20 | Claude (Anthropic) | src/agent/registry.ts, registry.test.ts, pembaruan scripts/test_gemini.ts | Pembuatan kode | (isi nama) |
| 2026-12-21 | Claude (Anthropic) | src/agent/tools/ranking.ts, perubahan registry.ts dan registry.test.ts | Pembuatan kode | (isi nama) |
| 2026-12-21 | Claude (Anthropic) | `src/agent/approvals.ts`, `src/agent/tools/offers.ts`, `src/agent/registry.ts`, `src/agent/gate.test.ts`, `src/test/fakeSupabase.ts`, `supabase/migrations/0002_outbox_unique_offer.sql`, `tsconfig.json` | Pembuatan dan pengujian kode | (isi nama) |
| 2026-12-21 | Claude (Anthropic) | `src/agent/runner.ts`, `gemini.ts`, `prompt.ts`, `runner.test.ts`, `gemini.test.ts`, `scripts/run_agent.ts` | Pembuatan dan pengujian kode | (isi nama) |
| 2026-12-22 | Claude (Anthropic) | `src/agent/tools/weather.ts`, `weather.test.ts`, `src/agent/registry.ts`, `src/agent/prompt.ts`, `scripts/run_agent.ts`, `src/test/fakeSupabase.ts`; perbaikan label hari dan tanggal; pembaruan dokumen T-011 | Pembuatan, pengujian kode, dan dokumentasi | (isi nama) |
| 2026-12-22 | Claude (Anthropic) | `src/api/handlers.ts`, `src/api/handlers.test.ts`, `scripts/serve_api.ts`, `package.json` (skrip `api`); pembaruan dokumen T-016 | Pembuatan, pengujian kode, dan dokumentasi | (isi nama) |
| 2026-12-22 | Claude (Anthropic) | `scripts/import_prices.ts`, `src/lib/importPrices.ts`, `src/lib/importPrices.test.ts`, `.gitignore`; pembaruan dokumen audit | Pembuatan, pengujian kode, dan dokumentasi | (isi nama) |
| 2026-12-23 | opencode (deepseek-v4.1-flash-free) | Audit status repo, gap analysis buyer network, `RENCANA.md`, pembaruan `CHANGELOG.md` | Review, analisis, dan dokumentasi | (isi nama) |
| 2026-12-23 | Claude (Anthropic) | Sinkronisasi dokumentasi repository dengan `RENCANA.md` | Dokumentasi dan review | (isi nama) |
| 2026-12-23 | Claude (Anthropic) | Patch sinkronisasi dokumen: syarat aktivasi live, dua jenis prioritas, pemecahan T-032, DEC-038 (akun demo dan registrasi nyata), halaman UI aktual, temuan ketidaksesuaian RENCANA.md, bukti dokumentasi batas durasi Vercel; verifikasi daftar berkas uji, konfigurasi model Gemini, dan halaman UI pada kode | Dokumentasi dan riset | (isi nama) |
| 2026-12-23 | Claude (Anthropic) | T-033 (uji cuaca) dan T-032 (sesi login, kepemilikan run, halaman masuk) beserta uji dan pembaruan dokumen | Pembuatan kode, dokumentasi | (isi nama) |
| 2026-12-23 | Claude (Anthropic) | `supabase/migrations/0004_send_offer_tx.sql`, `src/agent/tools/offers.ts`, `src/agent/registry.ts`, `src/test/fakeSupabase.ts`, `src/agent/gate.test.ts` | `sendOffer` atomik dan cek ulang hash (T-034) | Saya jalankan migrasi dan uji, SQL diuji di Postgres, dan run live di Supabase dan Gemini sungguhan |
| 2026-12-24 | Claude (Anthropic) | `supabase/migrations/0005` sampai `0007`, `src/lib/profile.ts`, `src/lib/auth.ts`, `src/agent/tools/options.ts`, `src/agent/tools/context.ts`, `src/agent/registry.ts`, `src/api/handlers.ts`, `scripts/serve_api.ts`, `src/test/fakeSupabase.ts`, uji terkait | Pembuatan dan pengujian kode (petani nyata, multi-komoditas, batas run harian). SQL diuji di Postgres 16 | Saya jalankan migrasi dan uji, impor CSV, dan run agen live |
| 2026-12-24 | Claude (Anthropic) | Tinjauan formulir `/profil` dan pendaftaran; pembaruan `README.md`, `TASKS.md`, `ROADMAP.md`, `DATABASE.md`, `API.md`, `CHANGELOG.md` | Review dan dokumentasi | Saya menulis ulang tampilan dan menyetujui dokumen |
| 2026-12-24 | Claude (Anthropic), Claude Sonnet 5.6 | Halaman daftar sesuai desain: `src/app/masuk/`, `src/app/profil/`, `src/lib/auth.ts`, `src/lib/identitas.ts` dan uji; `CHANGELOG.md`, `DECISIONS.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama dan verifikasi) |
| 2026-12-24 | Claude (Anthropic), Claude Sonnet 5.6 | Analisis Pasar: `src/lib/analisis.ts`, `src/components/AnalisisPasar.tsx`, `src/app/dasbor/analisis-pasar/`, migrasi `0008`, uji | Pembuatan kode, pengujian, dokumentasi | (isi nama dan verifikasi) |
| 2026-12-24 | Claude (Anthropic), Claude Sonnet 5.6 | Halaman Penawaran (tampilan): `src/components/penawaran/`, `src/app/dasbor/penawaran/`, `MenuDasbor.tsx`, `globals.css`; `CHANGELOG.md` | Pembuatan kode, refactoring, pengujian, dokumentasi | (isi nama dan verifikasi) |
| 2026-12-24 | Claude (Anthropic), Claude Sonnet 5.6 | Halaman AI Agent: `src/components/ai-agent/` diubah dari HTML string (`innerHTML`) menjadi komponen React; `CHANGELOG.md`, `TASKS.md` | Refactoring, pengujian, dokumentasi | (isi nama dan verifikasi) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Halaman Profil Petani 1:1 template Stitch: `src/components/profil/ProfilPetani.tsx`, `src/app/profil/page.tsx`, `src/app/profil/actions.ts`; hapus `FormProfil.tsx`; `CHANGELOG.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Halaman Pengaturan 1:1 template Stitch: `src/components/Pengaturan.tsx`, `src/app/dasbor/pengaturan/page.tsx`, `MenuDasbor.tsx`, tautan `/profil`, `CHANGELOG.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Halaman Jadwal & Pengiriman 1:1 template Stitch: `src/components/JadwalPengiriman.tsx`, `src/lib/jadwal.ts`, `src/lib/jadwal.test.ts`, `src/app/dasbor/jadwal-pengiriman/page.tsx`, navigasi terkait, `CHANGELOG.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Halaman Laporan 1:1 template Stitch: `src/components/Laporan.tsx`, `src/lib/laporan.ts`, `src/lib/laporan.test.ts`, `src/app/dasbor/laporan/page.tsx`, navigasi terkait, `globals.css`, `CHANGELOG.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Informasi Usaha Tani ke backend: `supabase/migrations/0012_farmer_business.sql`, `src/lib/profile.ts`, `src/app/profil/actions.ts`, `src/components/profil/ProfilPetani.tsx`, `src/lib/profile.test.ts`, dokumen | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Data Lahan ke backend: `supabase/migrations/0013_farmer_lands.sql`, `src/lib/profile.ts`, `src/agent/tools/context.ts`, `src/agent/registry.ts`, `src/agent/prompt.ts`, `src/app/profil/actions.ts`, `src/components/profil/ProfilPetani.tsx`, `src/lib/profile.test.ts`, dokumen | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Audit halaman profil: hapus komoditas contoh/localStorage `profil-demo` di `src/components/profil/ProfilPetani.tsx`, `src/app/profil/page.tsx`, `CHANGELOG.md`, `TASKS.md` | Perbaikan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Ubah kata sandi: `src/lib/auth.ts`, `src/lib/auth.test.ts`, `src/app/profil/actions.ts`, `src/app/profil/page.tsx`, `src/components/profil/ProfilPetani.tsx`, `CHANGELOG.md`, `TASKS.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Audit halaman profil: hapus klaim OTP dan kartu Sesi Perangkat dummy di `src/components/profil/ProfilPetani.tsx`, `CHANGELOG.md`, `TASKS.md` | Perbaikan kode, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Permintaan penghapusan akun: `supabase/migrations/0014_deletion_requests.sql`, `src/lib/profile.ts`, `src/lib/profile.test.ts`, `src/app/profil/actions.ts`, `src/components/profil/ProfilPetani.tsx`, `CHANGELOG.md`, `TASKS.md`, `DATABASE.md` | Pembuatan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Hapus fitur Ajukan Penghapusan Akun: `supabase/migrations/0014_deletion_requests.sql` (dihapus), `src/lib/profile.ts`, `src/lib/profile.test.ts`, `src/app/profil/actions.ts`, `src/components/profil/ProfilPetani.tsx`, `src/components/Pengaturan.tsx`, `CHANGELOG.md`, `TASKS.md`, `DATABASE.md` | Penghapusan kode, pengujian, dokumentasi | (isi nama) |
| 2026-12-24 | opencode (deepseek-v4.1-flash-free) | Audit profil: kartu kesepakatan dari `approvals` milik pengguna dan `Riwayat Panen` `—` di `src/lib/profile.ts`, `src/lib/profile.test.ts`, `src/components/profil/ProfilPetani.tsx`, `CHANGELOG.md`, `TASKS.md` | Perbaikan kode, pengujian, dokumentasi | (isi nama) |

## Cara mengisi
- **Alat:** nama dan, bila diketahui, model/versi.
- **Jenis bantuan:** salah satu atau gabungan: brainstorming, dokumentasi, debugging, refactoring, pembuatan kode, riset.
- Jangan menghapus baris lama. Jika bantuan AI dipakai untuk poster, video, atau teks proposal, catat juga.
- Saat mengisi Surat Pernyataan Orisinalitas dan pitch deck, salin ringkasan dari tabel ini.
