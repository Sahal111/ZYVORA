# TECH_STACK.md

> Terakhir diperbarui: 20 Desember 2026.
> **Versi:** seluruh nomor versi berasal dari keluaran `npm ls --depth=0` dan `package.json` pemilik proyek (20 Desember 2026), kecuali kolom lisensi (lihat catatan di bawah tabel).
> Terkait: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) | [DECISIONS.md](../decisions/DECISIONS.md)

## 1. Bahasa dan runtime

| Teknologi | Versi | Keterangan |
|---|---|---|
| TypeScript | **7.1.2** (terbukti) | Dijalankan langsung dengan `tsx`. tsconfig.json di root (strict, commonjs, 21 Des 2026) |
| Node.js | **22.24.0** (terbukti: keluaran `nvm`) | Wajib ≥ 22. Node 20 gagal (DEC-010) |
| npm | **10.9.9** (terbukti) | |
| Sistem modul | CommonJS (tanpa `"type": "module"`) | Tidak ada top-level `await` |

## 2. Dependensi yang terpasang (AKTUAL)

| Paket | Jenis | Fungsi | Lisensi* |
|---|---|---|---|
| `@supabase/supabase-js` 2.109.0 | runtime | Klien Supabase | MIT |
| `csv-parse` 7.0.3 | runtime | Membaca CSV | MIT |
| `dotenv` 18.0.10 | runtime | Memuat `.env` | BSD-2-Clause |
| `tsx` 4.23.16 | dev | Menjalankan TypeScript | MIT |
| `typescript` 7.1.2 | dev | Pengecekan tipe | Apache-2.0 |
| `@types/node` 26.20.8 | dev | Tipe Node | MIT |
| `vitest` 4.1.12 | dev | Pengujian | MIT |
| `@google/genai` 3.12.0 | runtime | Klien Gemini (function calling) | Apache-2.0* |
| zod 4.6.7 | runtime | Validasi argumen tool | MIT |

\*Lisensi dibaca dari `node_modules` di lingkungan penyusun dokumen (sandbox), bukan dari komputer pemilik. Lisensi suatu paket stabil lintas versi, tetapi **verifikasi ulang** sebelum menyusun daftar library untuk proposal/pitch deck (wajib memuat daftar library utama beserta lisensinya).

## 3. Dependensi RENCANA (belum terpasang)

| Teknologi | Fungsi | Status |
|---|---|---|
| Next.js (App Router) | UI + route handler dalam satu repo | Rencana |
| Tailwind CSS, shadcn/ui, Recharts | UI | Rencana |


Aturan: tambah dependensi hanya setelah persetujuan pemilik (lihat [AGENTS.md](../../AGENTS.md) bagian 3.4).

## 4. Database

| Item | Nilai |
|---|---|
| Engine | PostgreSQL via **Supabase** (paket FREE, proyek "ZYVORA", lingkungan `main`/PRODUCTION; terbukti dari tangkapan layar) |
| Akses | `@supabase/supabase-js` dengan Secret key (`sb_secret_...`) di sisi server |
| Migrasi | Berkas SQL manual di `supabase/migrations/`, dijalankan lewat SQL Editor (tanpa Supabase CLI) |
| Risiko operasional | Proyek gratis dapat dijeda bila tidak aktif; harus aktif sampai 30 Januari 2027. NEEDS VERIFICATION kebijakan terkini |

## 5. Infrastruktur, alat, dan layanan eksternal

| Layanan/alat | Peran | Status |
|---|---|---|
| Supabase | DB | Aktif |
| Git + GitHub | Versi kontrol | Remote `origin`: https://github.com/Sahal111/ZYVORA.git (terverifikasi). Publik (clone tanpa login berhasil, 20 Des 2026) |
| nvm | Manajemen versi Node | Digunakan |
| Vercel | Deploy | Rencana |
| Gemini API | LLM | Terverifikasi lewat uji (20 Des 2026); belum dipakai di aplikasi |
| BMKG API | Cuaca | Aktif (T-011) |

## 6. Alasan pemilihan teknologi (yang dapat dibuktikan)

| Pilihan | Alasan tercatat | Sumber |
|---|---|---|
| PostgreSQL/Supabase | Keputusan pemilik proyek | DEC-003 |
| TypeScript satu bahasa | Rekomendasi: cocok untuk dua orang | DEC-003 |
| Supabase **Secret key** | Pengganti `service_role` pada dashboard Supabase terbaru; RLS tanpa kebijakan menolak kunci publik | DEC-009, DEC-012 |
| Node 22 | `supabase-js` terbaru butuh WebSocket bawaan (galat nyata terjadi di Node 20) | DEC-010 |
| Gemini (`gemini-3.1-flash-lite`) | Lomba diselenggarakan GDGoC; free tier tersedia (batas: DATA.md bagian 7); model lite dipilih karena latensi sekitar 1-2 detik per panggilan pada uji | DEC-021 |
| `vitest` + klien tiruan | Uji cepat tanpa jaringan | DEC-015 |

## 7. Catatan versi

Versi terpasang diambil dari `npm ls --depth=0` (20 Des 2026) dan tercantum di bagian 2. `package.json` memakai rentang `^` (mis. `^2.109.0`); versi persis dikunci oleh `package-lock.json` (ada di repo). TypeScript 7 adalah versi mayor baru: bila muncul perilaku `tsc` yang tidak terduga, cek catatan rilisnya sebelum menyalahkan kode.
