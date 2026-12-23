# Patch dokumentasi 23 Desember 2026 (sebelum dan sesudah)

Dasar: repo `Sahal111/ZYVORA`, HEAD `35172ef`. Patch ini hanya mengubah dokumen. Tidak ada source code, migration, konfigurasi, dependency, atau `RENCANA.md` yang diubah. Semua teks "sesudah" ditulis dalam bahasa dokumen proyek dan siap disalin.

Daftar berkas yang diubah: `AGENTS.md`, `docs/development/TASKS.md`, `docs/development/ROADMAP.md`, `docs/decisions/DECISIONS.md`, `PROJECT.md`, `docs/COMPETITION.md`, `CHANGELOG.md`, `docs/AI_USAGE.md`.

---

## Bagian A. Laporan temuan RENCANA.md (butir 3, belum ada perubahan)

`RENCANA.md` tidak disentuh. Karena kamu minta bagian ini ditandai NEEDS VERIFICATION tanpa mengubah `RENCANA.md`, penandaannya ditaruh sebagai butir OPEN di `DECISIONS.md` (lihat bagian F). Koreksi baru diterapkan setelah kamu menyetujuinya.

### A.1 RENCANA.md bagian 23.1, daftar berkas uji

**Klaim di RENCANA.md (baris "Cakupan yang ada"):** berkas uji yang ada adalah `pricing.test.ts`, `weather.test.ts`, `offers.test.ts`, `prices.test.ts`, `estimates.test.ts`, `context.test.ts`, `ranking.test.ts`, `approvals.test.ts`, `runner.test.ts` (daftar 9 berkas).

**Kondisi aktual:** `find src scripts -name "*.test.ts"` pada HEAD `35172ef` menghasilkan sembilan berkas:

| Berkas aktual | Ada di klaim RENCANA? |
|---|---|
| `src/agent/gate.test.ts` | Tidak disebut |
| `src/agent/gemini.test.ts` | Tidak disebut |
| `src/agent/registry.test.ts` | Tidak disebut |
| `src/agent/runner.test.ts` | Disebut |
| `src/agent/tools/tools.test.ts` | Tidak disebut |
| `src/agent/tools/weather.test.ts` | Disebut |
| `src/api/handlers.test.ts` | Tidak disebut |
| `src/lib/importPrices.test.ts` | Tidak disebut |
| `src/lib/pricing.test.ts` | Disebut |

Berkas yang disebut RENCANA tetapi **tidak ada**: `offers.test.ts`, `prices.test.ts`, `estimates.test.ts`, `context.test.ts`, `ranking.test.ts`, `approvals.test.ts`. Cakupan tool harga, penawaran, estimasi, dan peringkat ada di `src/agent/tools/tools.test.ts`; cakupan gerbang persetujuan di `src/agent/gate.test.ts`.

**Yang benar menurut RENCANA dan kode:** jumlahnya sama-sama sembilan berkas dan 80 uji. Hanya nama berkasnya yang keliru. Fixture BMKG ada di `src/test/fixtures/bmkg_32.06.24.2002.json` dan tiruan database di `src/test/fakeSupabase.ts`.

**Bukti:** keluaran `find`; `npx vitest run` pada HEAD `35172ef` melaporkan satu uji cuaca gagal dan 79 lolos dari 80 (sebelum perbaikan T-033).

**Rekomendasi koreksi:** ganti baris "Cakupan yang ada" dengan sembilan nama berkas di tabel di atas. Tunggu persetujuan kamu sebelum mengubah `RENCANA.md`.

### A.2 RENCANA.md bagian 24.1, model default Gemini

**Klaim di RENCANA.md:** `src/agent/gemini.ts` memakai urutan model `GEMINI_MODELS` dengan default `gemini-2.5-flash`. Kalimat itu juga memuat frasa `normalizeArgs ai di registry`, yang tampaknya salah ketik.

**Kondisi aktual:**

- Tidak ada variabel `GEMINI_MODELS` di kode. `grep -rn "GEMINI_MODELS"` hanya menemukan baris di `RENCANA.md` itu sendiri.
- Tidak ada string `2.5-flash` di `src`, `scripts`, `.env.example`, maupun dokumen lain.
- `src/agent/gemini.ts` menerima parameter `models: string[]`. Daftar itu disusun oleh pemanggil. Di `scripts/run_agent.ts` (baris 26 dan 29) dan `scripts/serve_api.ts` (baris 20 dan 23) isinya dibaca dari `GEMINI_MODEL` (wajib) dan `GEMINI_FALLBACK_MODEL` (opsional). Jika `GEMINI_MODEL` kosong, skrip melempar galat "GEMINI_API_KEY dan GEMINI_MODEL belum diisi di .env". Jadi **tidak ada model default di kode**.
- `.env.example` baris 9 dan 11: `GEMINI_MODEL=gemini-3.1-flash-lite` dan `GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite`. Ini sesuai DEC-021.
- Fallback memang hanya untuk galat sementara. Daftar status di `gemini.ts` baris 11 adalah `408, 429, 500, 502, 503, 504, 529`, ditambah `AbortError` dan `TimeoutError`. Klaim RENCANA "503/429/5xx" benar secara garis besar tetapi tidak lengkap. Timeout panggilan 30 detik (`gemini.ts` baris 45).

**Bukti:** `src/agent/gemini.ts` baris 11 sampai 45; `scripts/run_agent.ts`; `scripts/serve_api.ts`; `.env.example`; DEC-021 di `DECISIONS.md`.

**Rekomendasi koreksi:** tulis bahwa model dibaca dari `GEMINI_MODEL` (wajib, tanpa default di kode) dan `GEMINI_FALLBACK_MODEL` (opsional); contoh nilai di `.env.example` adalah `gemini-3.1-flash-lite` dan `gemini-3.5-flash-lite`; hapus `GEMINI_MODELS` dan `gemini-2.5-flash`; hapus frasa `normalizeArgs ai di registry` (fungsi itu tidak ada di `src`). Tunggu persetujuan kamu.

Tambahan: `grep -rn normalizeArgs src` tidak menemukan apa pun, jadi `normalizeArgs` tidak ada di kode saat ini. Frasa itu sebaiknya dihapus dari RENCANA.md.

---

## Bagian B. AGENTS.md: email dan WhatsApp nyata (butir 1)

Tujuan: hapus larangan permanen, jelaskan syarat aktivasi. Teks syarat diambil dari `RENCANA.md` bagian 24.3, DEC-031, dan instruksi kamu. Tidak ada keputusan baru; izin live tetap OPEN (O-18).

### B.1 AGENTS.md bagian 3.2, aturan 5

**Sebelum:**
```
5. Pengiriman penawaran **disimulasikan** (tabel `outbox`). Jangan mengirim pesan nyata.
```

**Sesudah:**
```
5. Saat ini pengiriman penawaran **disimulasikan** (tabel `outbox`). Pesan email atau WhatsApp nyata tidak boleh dikirim sampai seluruh syarat aktivasi di bagian "Email/WhatsApp nyata" di bawah terpenuhi dan pemilik proyek memberi izin eksplisit yang tercatat di `DECISIONS.md`. Integrasi nyata adalah arah pengembangan produk (DEC-031), bukan larangan permanen.
```

### B.2 AGENTS.md, paragraf "Email/WhatsApp nyata"

**Sebelum:**
```
**Email/WhatsApp nyata:** pemilik memutuskan ini sebagai **arah produk** (DEC-031), tetapi **belum diizinkan diimplementasikan atau diaktifkan**. Aturan 3.2.5 tetap berlaku. Izin live memerlukan pembaruan eksplisit dokumen ini dan DECISIONS.md, pengesahan lingkup lomba, persetujuan per pesan, consent/opt-out, verifikasi webhook, idempotensi, dan batas laju (OPEN, O-18).
```

**Sesudah:**
```
**Email/WhatsApp nyata:** pemilik memutuskan ini sebagai **arah pengembangan produk** (DEC-031). Mode default tetap `simulation`. Kode integrasi boleh disiapkan di belakang mode `simulation` hanya jika pemilik memintanya sebagai tugas; mode `live` tidak boleh diaktifkan sebelum semua syarat berikut terpenuhi dan terdokumentasi:

1. Konfigurasi provider lengkap: provider email dan provider WhatsApp dipilih (masih OPEN, O-12), domain pengirim, nomor bisnis, template, kredensial di `.env` server (tidak pernah di browser atau repositori), dan webhook.
2. Persyaratan keamanan terpenuhi: verifikasi tanda tangan webhook, idempotensi pengiriman, batas laju, penanganan data pribadi, dan redaksi log.
3. Consent dan opt-out untuk penerima, termasuk pencatatan dan penghormatan opt-out (kebijakan retensi masih OPEN, O-20).
4. Persetujuan manusia untuk setiap pesan keluar, ditegakkan di kode server dan tercatat di audit log, sesuai aturan 3.2.8. AI tidak boleh menyetujui atas nama petani atau buyer.
5. Status `sent`, `delivered`, dan `read` hanya berasal dari callback provider; status lokal tanpa callback tidak boleh diberi klaim lebih tinggi.
6. Izin eksplisit pemilik proyek untuk mengaktifkan mode `live`, dicatat di `DECISIONS.md` (menutup O-18), dan dokumen ini diperbarui pada saat yang sama. Untuk lomba, pengesahan lingkup juga diperlukan: tidak ada pesan nyata dikirim dalam demo atau video kecuali pemilik menyetujuinya.

Sampai semua syarat itu terpenuhi, setiap jalur kode yang menyentuh provider harus gagal tertutup (tidak mengirim) jika mode bukan `live`.
```

### B.3 DECISIONS.md, DEC-031 (kalimat Isi)

**Sebelum:**
```
- **Isi:** arah produk saja. Default tetap `simulation`; DEC-013 dan AGENTS.md 3.2.5 tetap berlaku sampai izin live dicatat (O-18). Provider **OPEN**.
```

**Sesudah:**
```
- **Isi:** email dan WhatsApp nyata adalah arah pengembangan produk. Default tetap `simulation`. Mode `live` hanya boleh diaktifkan setelah syarat aktivasi di AGENTS.md (konfigurasi provider, keamanan, consent dan opt-out, persetujuan manusia per pesan, dan izin eksplisit pemilik) terpenuhi dan dicatat (O-18). DEC-013 berlaku sebagai aturan mode sampai izin itu dicatat. Provider **OPEN** (O-12).
```

---

## Bagian C. TASKS.md: dua jenis prioritas, T-017, dan pemisahan auth (butir 2, 5, 6)

Nilai Product Priority untuk T-036 dan T-037 adalah **USULAN** dari saya, bukan keputusan. Alasannya: panen dan matching adalah inti alur produk (supply ke matching ke alokasi, DEC-032 dan PROJECT.md bagian 3.5). Nilai itu masuk daftar OPEN (O-21) menunggu persetujuan kamu. Competition Priority mengikuti O-19 (lingkup final Competition MVP, OPEN).

### C.1 TASKS.md bagian 3, paragraf pembuka

**Sebelum:**
```
Prioritas: P0 sebelum hal lain, P1 berikutnya, P2 kemudian. Fase mengacu [ROADMAP.md](ROADMAP.md).
```

**Sesudah:**
```
Setiap tugas punya dua prioritas yang sengaja dipisahkan:

- **Prio Produk:** urutan pengembangan menurut visi jangka panjang AgriTrade Agent dan kepentingannya bagi alur utama produk. Tidak berubah hanya karena jadwal lomba.
- **Prio Lomba:** apa yang benar-benar diperlukan untuk demonstrasi kompetisi (Competition MVP). Nilai: P0 (wajib sebelum hal lain), P1 (wajib berikutnya), P2 (jika waktu ada), Opsional (boleh didemokan bila waktu cukup, tidak wajib), dan Tidak wajib. Lingkup final Competition MVP masih OPEN (O-19).

Sebuah fitur boleh penting bagi produk tetapi tidak wajib untuk lomba (contoh: panen dan matching). Menurunkan Prio Lomba tidak menurunkan Prio Produk. Tanda "(USULAN)" berarti nilai itu belum dikonfirmasi pemilik. Fase mengacu [ROADMAP.md](ROADMAP.md).
```

### C.2 TASKS.md bagian 2, baris T-017 (keadaan saat ini, berdasarkan verifikasi kode)

**Sebelum:**
```
| T-017 | Sebagian: Next.js + Tailwind terpasang; halaman `/`, `/masuk`, `/dasbor` masih mock dengan data hardcoded dan tombol nonaktif. Belum memanggil API |
```

**Sesudah:**
```
| T-017 | Sebagian. Terpasang: Next.js + Tailwind dan tiga halaman mock (`/`, `/masuk`, `/dasbor`), lihat bagian 2.1. Belum ada: direktori `src/app/api/` (handler HTTP baru dapat dijalankan lewat `npm run api`), pemanggilan API dari UI, sesi login, kartu persetujuan yang aktif |

### 2.1 Halaman UI yang tersedia hari ini (diverifikasi pada kode, HEAD `35172ef`)

Hanya tiga halaman yang ada di `src/app/`: `page.tsx` (`/`), `masuk/page.tsx` (`/masuk`), dan `dasbor/page.tsx` (`/dasbor`) dengan `dasbor/layout.tsx`. Tidak ada direktori `src/app/api/`, tidak ada route lain.

| Halaman | Berkas | Keadaan nyata |
|---|---|---|
| `/` | `src/app/page.tsx` | Landing statis. Tombol "Coba sebagai petani demo" menuju `/masuk`. Memakai komponen `PapanHarga` dengan angka contoh. Tidak memanggil API |
| `/masuk` | `src/app/masuk/page.tsx` | Form email dan sandi dengan `<form action="/dasbor">`. Tidak memeriksa akun, tidak membuat sesi |
| `/dasbor` | `src/app/dasbor/page.tsx` dan `layout.tsx` | Mock. Cuaca, langkah agen, dan panel persetujuan berisi data contoh (uji 20 sampai 22 Des 2026). Kolom tanya dan tombol persetujuan `disabled`. Menu samping (Beranda, Tanya agen, Persetujuan, Riwayat run) semuanya menaut ke `/dasbor`; itu bukan halaman terpisah. Nama pada panel samping adalah teks tetap "Pak Dedi (dummy)" |

**Halaman target (rancangan, belum ada):** tampilan tanya agen yang tersambung, kartu persetujuan aktif, linimasa langkah dari `agent_steps`, tabel peringkat dari `tool_result`, dan riwayat run. Rancangan "tiga halaman" lama di jadwal COMPETITION.md adalah target, bukan implementasi. Entri menu "Tanya agen", "Persetujuan", dan "Riwayat run" hari ini hanya label, belum halaman.
```

### C.3 TASKS.md bagian 3.1, ganti seluruh tabel

**Sebelum:** tabel 3.1 (judul "Fase 0 dan Competition MVP") dengan kolom `ID | Prio | Tugas | Acceptance criteria | Bergantung pada`, berisi T-033, T-032, T-017, T-034, T-018, T-019, T-020, T-021, T-022, T-023, T-024, T-025, T-028.

**Sesudah:**
```
### 3.1 Fase 0 dan Competition MVP

| ID | Prio Produk | Prio Lomba | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|---|
| T-033 | P0 | P0 | Perbaiki uji cuaca yang bergantung tanggal (atur waktu uji) | 80/80 lolos tanpa melonggarkan validasi produksi atau `skip` | |
| T-032a | P0 | P0 | Autentikasi dasar: halaman masuk, verifikasi kredensial di server, sesi cookie `httpOnly` (`secure` di produksi, `sameSite=lax`), keluar | Tanpa sesi sah, route mutasi dan baca mengembalikan 401; tidak ada token di `localStorage`; kedaluwarsa sesi ditangani dan diuji | Spike cookie/refresh (NEEDS VERIFICATION) |
| T-032b | P0 | P0 | Otorisasi dan kepemilikan: identitas petani dari sesi (`farmers.user_id`), cek kepemilikan `agent_runs` dan `approvals` di server | Dua akun tidak bisa saling membaca atau memutus approval (objek milik akun lain mengembalikan 404); identitas tidak pernah dari body atau argumen model (DEC-023); uji lintas akun lulus; CSRF diuji | T-032a, T-016 |
| T-017 | P0 | P0 | Route `src/app/api/` yang memasang handler T-016, UI tersambung (kolom tanya, kartu persetujuan, linimasa langkah, tabel peringkat) | Lihat bagian 3.1.1 | T-016, T-032a, T-032b, T-034 |
| T-034 | P0 | P0 | `sendOffer` transaksional dan cek ulang hash | Gagal kirim tidak meninggalkan state setengah; tidak ada kirim ganda | |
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
7. Satu run memakan sekitar 15 sampai 18 detik (DEC-028); batas waktu fungsi untuk route ini ditetapkan di T-018. Batas durasi pada paket Vercel yang dipakai **NEEDS VERIFICATION** (lihat O-25).
8. `npm test` tetap hijau dan `npx tsc --noEmit` bersih; ada uji route atau handler untuk kasus 401, 404, dan keputusan ganda.
```

### C.4 TASKS.md bagian 3.2, ganti seluruh tabel

**Sebelum:** tabel 3.2 dengan kolom `ID | Fase | Prio | Tugas | Acceptance criteria | Bergantung pada`, berisi T-035 sampai T-042.

**Sesudah:**
```
### 3.2 Product Vision Fase 1-4

Fase ini tidak seluruhnya wajib untuk lomba. Kolom Prio Lomba menunjukkan apa yang diperlukan untuk demonstrasi; lingkup final menunggu O-19.

| ID | Fase | Prio Produk | Prio Lomba | Tugas | Acceptance criteria | Bergantung pada |
|---|---|---|---|---|---|---|
| T-035 | 0 | P0 (desain) | Tidak wajib | Putuskan approval (O-9), `outbox` (O-10), skema network | Entri di DECISIONS.md | Pemilik |
| T-036 | 1 | P0 (USULAN, O-21) | Opsional (O-19) | Lifecycle buyer, prospect, evidence; seed sintetis eksplisit | Tidak bisa `verified` tanpa evidence | T-035, O-11 |
| T-037 | 1 | P0 (USULAN, O-21) | Opsional (O-19) | Panen, demand, `matching.ts`, alokasi atomik | Tidak bisa over-allocate (uji paralel); tanpa demand tidak `active`; tiap match punya alasan | T-036, T-032a, T-032b |
| T-038 | 2 | P1 | Tidak wajib | Discovery + Buyer Intelligence | Sumber wajib; tidak bisa membuat `active`; duplikat digabung; URL internal ditolak | T-036, O-12 |
| T-039 | 2 | P1 | Opsional (O-19) | Direct Outreach dan Invitation (simulasi), riwayat hubungan | Tanpa approval tidak terkirim; simulasi tidak menyentuh provider | T-036, O-9 |
| T-040 | 3 | P2 | Tidak wajib | Buyer Portal, konfirmasi demand | Buyer hanya akses miliknya; undangan sekali pakai | T-032a, T-032b, T-043, T-037, T-039 |
| T-041 | 3-4 | P2 | Tidak wajib | Negosiasi, agreement, fulfillment | Aktif hanya jika dua pihak setuju; fulfillment tidak melebihi agreement | T-037, T-040 |
| T-042 | 4 | P2 | Tidak wajib | Email/WhatsApp live, webhook, consent/opt-out, CI, observability, rate limit | Tidak ada pesan live tanpa approval dan mode; webhook tak bertanda tangan ditolak; syarat aktivasi di AGENTS.md terpenuhi | T-039, O-18 |
| T-043 | 3 | P1 | Tidak wajib | RBAC multi-peran (petani, buyer, operator): model peran, tabel keanggotaan (misalnya `buyer_members`), pembatasan route per peran | Buyer tidak bisa mengakses data petani dan sebaliknya; peran dicek di server pada setiap route; uji lintas peran | T-032a, T-032b, O-13, O-14 |

**Tiga lapisan keamanan identitas** (dibedakan agar kebutuhan dasar tidak hilang saat RBAC ditunda):

1. **Autentikasi dasar (T-032a):** membuktikan siapa penggunanya. Wajib di Competition MVP dan wajib sebelum route API dibuka.
2. **Otorisasi dan kepemilikan (T-032b):** memastikan pengguna hanya mengakses objek miliknya (run, approval, kelak panen, penawaran). Wajib di Competition MVP. Setiap fitur bisnis baru yang menyimpan data per pengguna harus lolos lapisan ini sebelum dikembangkan.
3. **RBAC multi-peran (T-043):** peran berbeda (petani, buyer, operator) dengan hak berbeda. Tidak wajib di Competition MVP; dibutuhkan sebelum Buyer Portal (T-040). Nilai Prio Produk P1 untuk T-043 adalah USULAN (O-21).

T-032 sebelumnya dipakai sebagai satu nomor untuk login dan kepemilikan. Rujukan "T-032" di dokumen lain (DEC-026, DEC-030, ARCHITECTURE, DIAGRAMS, README) berarti gabungan T-032a dan T-032b.
```

### C.5 TASKS.md bagian 7, urutan kerja

**Sebelum:**
```
1. T-033 (baseline hijau).
2. T-032 dan T-034 (keamanan).
3. T-017 lalu T-018 (atur batas waktu fungsi; satu run sekitar 15-18 detik).
```

**Sesudah:**
```
1. T-033 (baseline hijau).
2. T-032a, T-032b, dan T-034 (keamanan dasar; syarat sebelum route dibuka).
3. T-017 lalu T-018 (atur batas waktu fungsi; satu run sekitar 15-18 detik).
```

---

## Bagian D. ROADMAP.md: dua sudut pandang prioritas (butir 2, 5, 6)

### D.1 ROADMAP.md bagian 2, baris Fase 2

**Sebelum:**
```
| 2. Antarmuka dan keamanan | 23-30 Des | Login/ownership, route API, UI tersambung, `sendOffer` transaksional. Proposal paralel | UI mock saja |
```

**Sesudah:**
```
| 2. Antarmuka dan keamanan | 23-30 Des | Autentikasi dasar dan otorisasi/kepemilikan (T-032a, T-032b), `sendOffer` transaksional (T-034), route API dan UI tersambung (T-017). Proposal paralel. RBAC multi-peran (T-043) tidak termasuk | Halaman `/`, `/masuk`, `/dasbor` ada tetapi mock; belum ada route API |
```

### D.2 ROADMAP.md bagian 3, tabel Product Vision, baris Fase 0 dan Fase 3

**Sebelum:**
```
| 0. Stabilisasi, keamanan, kontrak domain | Auth, ownership, route, transaksi kirim, baseline hijau, desain approval dan skema | Fondasi wajib sebelum API dibuka |
```
```
| 3. Buyer Portal | Undangan, akun, konfirmasi demand, respons penawaran, agreement awal | Fase 1 dan fondasi keamanan |
```

**Sesudah:**
```
| 0. Stabilisasi, keamanan, kontrak domain | Autentikasi dasar, otorisasi dan kepemilikan, route, transaksi kirim, baseline hijau, desain approval dan skema | Fondasi wajib sebelum API dibuka |
```
```
| 3. Buyer Portal | RBAC multi-peran (T-043), undangan, akun, konfirmasi demand, respons penawaran, agreement awal | Fase 1 dan fondasi keamanan |
```

### D.3 ROADMAP.md bagian 5, ganti seluruh bagian

**Sebelum:** bagian "## 5. Prioritas" berisi lima butir (Alur agen + gerbang persetujuan; Stabilitas dan deployment; Dokumen dan video; UI/UX dan poster; Fitur tambahan).

**Sesudah:**
```
## 5. Prioritas

Prioritas dilihat dari dua sudut pandang yang tidak boleh dicampur. Rincian per tugas ada di [TASKS.md](TASKS.md) bagian 3.

### 5.1 Competition Priority (yang diperlukan untuk demonstrasi lomba)

1. **Fondasi keamanan dasar:** autentikasi dasar dan otorisasi/kepemilikan (T-032a, T-032b), `sendOffer` transaksional (T-034), dan baseline uji hijau (T-033). Syarat sebelum route API dibuka.
2. **Alur agen + gerbang persetujuan tersambung ke browser (T-017)** (bobot 25% Preliminary, 30% demo Final). Tanpa T-017 alur itu tidak dapat didemonstrasikan.
3. **Stabilitas dan deployment** (20% fungsionalitas; juri menguji tautan sendiri).
4. **Dokumen dan video** (proposal, README, video; format salah bisa dikenai pengurangan poin).
5. UI/UX dan poster (10%).
6. Fitur tambahan (BAPANAS, `confirm_deal`, irisan Buyer Network, panen, dan matching): hanya jika semuanya selesai. Lingkup final Competition MVP masih OPEN (O-19).

Aturan pemangkasan: jika waktu kurang, pangkas UI dan fitur tambahan, bukan alur agen dan gerbang persetujuan. Panen dan matching tidak wajib untuk demonstrasi lomba, tetapi itu tidak menurunkan kepentingannya bagi produk.

### 5.2 Product Priority (urutan pengembangan menurut visi jangka panjang)

1. **Fondasi identitas dan keamanan** (autentikasi dasar, otorisasi dan kepemilikan). Setiap fitur yang menyimpan data per pengguna bergantung padanya.
2. **Inti alur produk:** Buyer Network sebagai pusat ekosistem (DEC-032), lalu panen, demand, dan matching dengan alokasi atomik (T-036, T-037). Ini jalur utama supply ke demand ke matching, sehingga dinilai berdasarkan kepentingannya bagi alur produk, bukan berdasarkan jadwal lomba. Nilai P0 untuk dua tugas ini adalah USULAN (O-21).
3. Discovery, Buyer Intelligence, dan Direct Outreach/Invitation dalam mode simulasi (T-038, T-039).
4. RBAC multi-peran dan Buyer Portal (T-043, T-040).
5. Negosiasi, agreement, fulfillment (T-041).
6. Email/WhatsApp live, webhook, consent/opt-out, CI, dan observability (T-042), hanya setelah syarat aktivasi di AGENTS.md terpenuhi dan pemilik memberi izin (O-18).
```

---

## Bagian E. Dokumen yang menyebut halaman UI (butir 4)

### E.1 PROJECT.md, bagian lingkup v1

**Sebelum:**
```
- Web app. UI mock saat ini: landing (`/`), `/masuk`, `/dasbor`.
```

**Sesudah:**
```
- Web app. Halaman yang ada hari ini (diverifikasi pada kode, 23 Des 2026): landing (`/`), `/masuk`, dan `/dasbor`, ketiganya mock dengan data contoh. Belum ada route API, login nyata, atau pemanggilan agen dari UI. Halaman target (tanya agen yang tersambung, kartu persetujuan aktif, linimasa langkah, riwayat run) masih rancangan; lihat TASKS.md bagian 2.1.
```

### E.2 docs/COMPETITION.md, baris jadwal 28-30 Des

**Sebelum:**
```
| 28-30 Des | UI | Tiga halaman, kartu persetujuan, linimasa langkah, tabel peringkat. Mulai tulis proposal (latar belakang, solusi, arsitektur) paralel. |
```

**Sesudah:**
```
| 28-30 Des | UI | Target (rancangan, belum seluruhnya ada): tiga halaman (`/`, `/masuk`, `/dasbor`) sudah ada sebagai mock; yang masih harus dibuat adalah sambungan ke API (T-017), kartu persetujuan aktif, linimasa langkah, dan tabel peringkat. Mulai tulis proposal (latar belakang, solusi, arsitektur) paralel. |
```

### E.3 docs/architecture/ARCHITECTURE.md baris 42

Tidak perlu diubah: kalimat "UI yang tersambung data (T-017; halaman mock sudah ada), login akun demo (T-032), dan pemasangan handler HTTP di Next.js" sudah akurat. Sesudah T-032 dipecah, ganti "login akun demo (T-032)" menjadi "autentikasi dan otorisasi (T-032a, T-032b)". Perubahan ini opsional.

---

## Bagian F. DECISIONS.md: butir OPEN baru

Tambahkan baris di tabel pertanyaan terbuka setelah O-20, dan ubah teks O-18.

**Sebelum (O-18):**
```
| O-18 | Perubahan resmi AGENTS.md dan pengesahan lingkup untuk live outreach | OPEN |
```

**Sesudah (O-18):**
```
| O-18 | Izin eksplisit pemilik untuk mengaktifkan mode `live` email/WhatsApp setelah syarat aktivasi di AGENTS.md terpenuhi, dan pengesahan lingkup lomba. Teks syarat sudah ditulis di AGENTS.md (23 Des 2026); izin aktivasi belum diberikan | OPEN |
```

**Tambahan setelah O-20:**
```
| O-21 | Konfirmasi nilai Prio Produk USULAN di TASKS.md: T-036 dan T-037 (Buyer Network inti, panen, matching) P0; T-043 (RBAC) P1 | OPEN |
| O-22 | NEEDS VERIFICATION: RENCANA.md bagian 23.1 menyebut enam berkas uji yang tidak ada (`offers`, `prices`, `estimates`, `context`, `ranking`, `approvals`); aktualnya sembilan berkas lain. `RENCANA.md` tidak diubah sampai pemilik menyetujui koreksi | OPEN |
| O-23 | NEEDS VERIFICATION: RENCANA.md bagian 24.1 menyebut `GEMINI_MODELS` dengan default `gemini-2.5-flash`; kode memakai `GEMINI_MODEL` (wajib, tanpa default) dan `GEMINI_FALLBACK_MODEL`. Frasa `normalizeArgs ai di registry` tidak punya padanan di kode (`grep` kosong). `RENCANA.md` tidak diubah sampai pemilik menyetujui koreksi | OPEN |
| O-24 | Mekanisme masuk: DEC-026 menetapkan akun demo, sedangkan pemilik pernah menyatakan keinginan registrasi terbuka untuk petani asli dengan identitas berbasis `farmers.id` dan lokasi dari daftar desa. Selisih ini juga menyentuh aturan data sintetis (AGENTS.md 3.3 butir 4, COMPETITION.md) dan kebijakan retensi (O-20). Belum diputuskan | OPEN |
| O-25 | NEEDS VERIFICATION: batas durasi fungsi pada paket Vercel yang akan dipakai, terhadap satu run sekitar 15-18 detik (T-017, T-018) | OPEN |
```

---

## Bagian G. CHANGELOG.md dan AI_USAGE.md

### G.1 CHANGELOG.md, bagian "[Belum dirilis] — 2026-12-23", subbagian "Diubah (dokumentasi saja)"

Tambahkan butir ini di akhir subbagian:
```
- Penyesuaian sinkronisasi dokumen atas arahan pemilik: syarat aktivasi email/WhatsApp nyata di `AGENTS.md` (menggantikan larangan permanen); pemisahan Prio Produk dan Prio Lomba di `TASKS.md` dan `ROADMAP.md`; T-032 dipecah menjadi T-032a (autentikasi dasar), T-032b (otorisasi dan kepemilikan), dan T-043 (RBAC multi-peran); alasan, dependensi, dan acceptance criteria T-017 sebagai P0; halaman UI aktual (`/`, `/masuk`, `/dasbor`) dipisahkan dari halaman target; butir OPEN O-21 sampai O-25 di `DECISIONS.md`. `RENCANA.md` tidak diubah; ketidaksesuaian bagian 23.1 dan 24.1 dicatat sebagai NEEDS VERIFICATION (O-22, O-23).
```

### G.2 docs/AI_USAGE.md

Tambahkan satu baris di akhir tabel (kolom: Tanggal, Alat, Bagian yang dibantu, Jenis bantuan, Ditinjau oleh):
```
| 2026-12-23 | Claude (Anthropic) | Patch sinkronisasi dokumen: syarat aktivasi live, dua jenis prioritas, pemecahan T-032, halaman UI aktual, temuan ketidaksesuaian RENCANA.md; verifikasi daftar berkas uji, konfigurasi model Gemini, dan halaman UI pada kode | Dokumentasi dan riset | (isi nama) |
```

---

## Ringkasan keputusan yang belum bisa dipastikan

- O-21: nilai Prio Produk T-036, T-037, dan T-043 adalah usulan saya.
- O-22 dan O-23: koreksi `RENCANA.md` menunggu persetujuan.
- O-24: akun demo (DEC-026) lawan registrasi terbuka petani asli belum diputuskan.
- O-25: batas durasi fungsi Vercel belum diverifikasi.
- O-18 tetap OPEN: teks syarat aktivasi sudah ada, izin mengaktifkan live belum diberikan.
