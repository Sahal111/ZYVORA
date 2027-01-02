# Zyvoplan by ZYVORA

Agen AI yang membantu petani memutuskan **jual ke mana dan di harga berapa**, dengan **persetujuan manusia** sebelum aksi berisiko.

**Aplikasi:** https://zyvoplan.vercel.app

> **Status: dalam pengembangan.** Agen dan gerbang persetujuan tersambung ke web, dan halaman dasbor memakai data akun. Lihat [status per fitur](docs/development/TASKS.md).
>
> Karya lomba **Tech League 2026, cabang Software Development** (GDGoC IPB University). Tema: *Agentic Era: Human-AI Collaboration in the Digital Economy*.

## 1. Latar belakang singkat

Petani kecil sering menjual ke tengkulak tanpa gambaran harga pasar antar kota, tanpa tahu apakah harga sedang melonjak, dan tanpa pembeli alternatif. Zyvoplan memecah masalah itu menjadi langkah-langkah yang dikerjakan agen dan diperiksa petani. Selengkapnya: [PROJECT.md](PROJECT.md).

## 2. Fitur utama

**Cara kerja:** petani bertanya → agen memanggil tool (harga, tren, pembeli, peringkat, cuaca) → menyusun draf → berhenti → petani setuju/ubah/tolak → petani mengirim sendiri lewat WhatsApp atau email → langkah tercatat.

**Sudah diimplementasikan:**
- Data harga pangan WFP (345.339 observasi, 27 komoditas, 222 pasar) dan skrip impor.
- Loop agen buatan sendiri dengan 10 tool dan Gemini; komoditas dan wilayah mengikuti data di database.
- Pendaftaran petani dengan konfirmasi surel, profil per komoditas, dan batas pertanyaan harian per akun.
- Peringkat kota (indikatif, memakai ASUMSI) dan cuaca BMKG dengan cache.
- Gerbang persetujuan di server, audit langkah, route API Next.js.
- Agen proaktif harian (GitHub Actions, 08.00 WIB) untuk akun yang terdaftar: menyiapkan draf, berhenti di persetujuan, dan memberi tahu lewat email bila SMTP diisi.
- Buyer Network (sebagian): prospek manual, pencarian usaha lewat Google Maps (Apify), draf penawaran, kirim sendiri lewat WhatsApp atau email (tawar-menawar terjadi di sana), pencatatan kesepakatan, dan jadwal pengiriman.

**Arah produk (belum diimplementasikan):**
- **Hybrid Buyer Network (lanjutan):** pendaftaran mandiri buyer dan status *Prospect → Qualified → Verified → Active*. *Active* hanya bila ada demand terkonfirmasi.
- **Hybrid Outreach (lanjutan):** pengiriman dari sistem dan *Buyer Invitation* (mengajak buyer mendaftar), keduanya dengan persetujuan petani.

### Arsitektur

```mermaid
flowchart LR
  P[Petani] --> W[Web Next.js di Vercel]
  J[Jadwal GitHub Actions] --> R
  W --> R[Loop agen]
  R <--> G[Gemini]
  R --> T[10 tool]
  T --> D[(Supabase)]
  T --> B[BMKG]
  T --> A[Apify Google Maps]
  T --> K{Aksi berisiko tinggi?}
  K -- ya --> S[Berhenti, tunggu persetujuan petani]
  S -- setuju atau ubah --> R
```

Rincian dan diagram lain: [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md), [DIAGRAMS.md](docs/architecture/DIAGRAMS.md).

## 3. Teknologi

TypeScript (Node.js 22), Supabase (PostgreSQL), `@supabase/supabase-js`, `@google/genai` (Gemini), `zod`, Next.js, React, Tailwind CSS, `csv-parse`, `dotenv`, `tsx`, `vitest`, `three`, `jspdf`, `nodemailer` (email lewat SMTP Gmail). Hosting: Vercel. Rincian dan lisensi: [TECH_STACK.md](docs/technical/TECH_STACK.md).

## 4. Prasyarat sistem

- **Node.js 22** (Node 20 gagal; lihat [DECISIONS.md](docs/decisions/DECISIONS.md) DEC-010). Contoh: `nvm install 22 && nvm use 22`.
- npm (terbawa Node).
- Akun Supabase (paket gratis cukup) dengan proyek berisi skema di `supabase/migrations/`.
- Git.

## 5. Variabel lingkungan

Salin `.env.example` menjadi `.env`, lalu isi:

| Variabel | Isi | Dipakai sekarang? |
|---|---|---|
| `SUPABASE_URL` | URL proyek Supabase | Ya |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret key** Supabase (`sb_secret_...`). Nama variabel dipertahankan walau kuncinya kini bernama Secret key | Ya |
| `SUPABASE_ANON_KEY` | Kunci publik (publishable/anon) Supabase untuk login petani. Jangan ditempel di chat atau issue | Ya (`npm run api`, UI) |
| `GEMINI_API_KEY` | Kunci Gemini API | Ya (`npm run gemini`, `npm run agent`) |
| `GEMINI_MODEL` | Nama model. Hasil uji: `gemini-3.1-flash-lite` | Ya |
| `GEMINI_FALLBACK_MODEL` | Opsional: model cadangan bila model utama kelebihan beban. Bawaan di `.env.example`: `gemini-3.5-flash-lite` | Ya (`npm run agent`) |
| `GEMINI_THINKING` | Opsional: `MINIMAL`, `LOW`, `MEDIUM`, `HIGH`. `MINIMAL` dikenali model lite | Ya |
| `DAILY_RUN_LIMIT` | Opsional: batas pertanyaan per akun per hari (bawaan 20) | Ya (`npm run api`) |
| `APP_URL` | Alamat web untuk kembali setelah login Google dan tautan di email | Ya di hosting |
| `APIFY_TOKEN` | Opsional: pencarian calon pembeli dan impor Bapanas | Ya |
| `SMTP_USER`, `SMTP_PASS` | Opsional: Gmail dan App Password untuk email agen proaktif | Ya (`npm run proaktif`) |
| `PROAKTIF_USER_IDS` | Opsional: User UID akun yang ikut agen proaktif, dipisah koma | Ya (`npm run proaktif`) |

**Jangan commit `.env`.** Secret key melewati semua pengamanan database dan hanya boleh dipakai di server atau skrip.

## 6. Memulai

```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
nvm use 22
npm install
cp .env.example .env              # lalu isi nilainya
```

Siapkan database (sekali saja): di Supabase **SQL Editor**, jalankan semua berkas di `supabase/migrations/` berurutan, lalu `supabase/seed.sql`.

Impor data harga. Dataset penuh ada dalam bentuk terkompres:
```bash
gunzip -k data/wfp_food_prices_idn.csv.gz
npm run import -- data/wfp_food_prices_idn.csv --retrieved=2026-12-24
```
**Perhatian:** setiap impor **mengganti semua data WFP** di database. Jangan mengimpor berkas subset (mis. data uji di `src/test/fixtures/`).

**Impor otomatis:** `.github/workflows/impor-harga.yml` mengunduh data HDX dan mengimpornya tiap tanggal 10 dan 25. Perlu secret `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` di GitHub (Settings → Secrets and variables → Actions).

**Harga Bapanas (bawaan Jawa Barat):** `.github/workflows/impor-bapanas.yml` mengambil semua komoditas tiap 5 hari lewat Apify (berbayar per baris). Tambahkan secret `APIFY_TOKEN`. Untuk provinsi lain, isi variable `BAPANAS_PROVINCES` (dipisah koma); biaya naik mengikuti jumlah baris.

Perintah lain:
```bash
npm run import -- data/wfp_food_prices_idn.csv --dry-run         # uji tanpa menulis
npm run import -- data/wfp_food_prices_idn.csv --retrieved=2026-12-24   # dataset penuh dari HDX (±52 MB, tidak di-commit; semua komoditas)
```

## 7. Contoh pemakaian

```bash
npm test                 
npm run api              # handler HTTP di 127.0.0.1:3001; wajib header Authorization: Bearer <token>, tanpa itu 401
npm run dev              # UI Next.js; /masuk, /masuk?daftar=1, dan /profil memakai Supabase Auth sungguhan; beranda /dasbor dan Laporan memakai data akun
npx tsc --noEmit         # cek tipe, harus tanpa keluaran
npm run demo             # menjalankan tool terhadap database Supabase
npm run agent -- ask "..."                      # agen sungguhan (Gemini + Supabase), menulis data dummy
npm run agent -- decide <approvalId> approve    # atau reject, atau edit <hargaPerKg>

```
Memanggil API lokal dengan token (token tidak dicetak ke layar):
Konfirmasi surel dan pengiriman surel pendaftaran memakai pengaturan Authentication di dasbor Supabase (SMTP kustom dan 'Confirm email'); Site URL lokal http://localhost:3000.

```bash
set -a; source .env; set +a
export TOKEN=$(curl -s "$SUPABASE_URL/auth/v1/token?grant_type=password" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Content-Type: application/json" \
  -d '{"email":"test@gmail.com","password":"<kata sandi akun demo>"}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).access_token')

curl -s -X POST http://127.0.0.1:3001/api/runs \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"inputText":"Harga cabai hari ini dan buyer terbaik?"}'
```

Token berlaku sekitar 1 jam. Pakai `export` agar variabel terbaca proses anak.

Keluaran `npm run demo` (data Nov 2026, harga minimal petani demo Rp50.000, volume 2.000 kg):

```
-> LONJAKAN: 2026-11 Rp79.479 vs rata-rata 2 bulan sebelumnya Rp61.405 (29.4%)
1. KOTA BANDUNG         net Rp70.697/kg | usulan Rp70.500/kg
2. KOTA BOGOR           net Rp53.900/kg | usulan Rp54.000/kg
3. KOTA TASIKMALAYA     net Rp53.850/kg | usulan Rp54.000/kg
4. KOTA JAKARTA TIMUR   net Rp48.717/kg | usulan Rp50.000/kg  [PERINGATAN: di bawah harga minimal petani]
```

Angka "net" dan "usulan" bersifat **indikatif** dan memakai **ASUMSI** (susut 5%, faktor grosir 0,8, ongkos angkut: sekota Rp300, seprovinsi Rp1.000, luar provinsi Rp2.000). Harga sumber adalah harga **eceran**, bukan harga yang diterima petani.

## 8. Kredensial demo

Buka https://zyvoplan.vercel.app/masuk. Akun demo untuk juri (data sintetis berlabel `(dummy)`, DEC-038):

- Surel: `test@gmail.com`
- Kata sandi: diberikan terpisah kepada juri, tidak ditulis di repositori.

Akun ini terhubung ke petani `Pak Dedi (dummy)`. Petani nyata mendaftar sendiri di `/masuk?daftar=1` lalu mengisi profil di `/profil` (T-044, DEC-039). Setiap run memanggil Gemini dengan kuota terbatas, jadi kata sandi akun demo diganti setelah penjurian.

## 9. Struktur direktori dan dokumentasi

```
src/lib/       hitungan murni, klien database
src/agent/     runner, registry, approvals, gemini, tools/
src/api/       handler HTTP
src/app/       UI Next.js (masuk, daftar, profil, dasbor) dan route API
scripts/       impor, demo, agen, server API
supabase/      migrations/, seed.sql
data/  docs/
```

Utama: [PROJECT.md](PROJECT.md) · [RENCANA.md](RENCANA.md) (rencana) · [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) · [TASKS.md](docs/development/TASKS.md) · [DECISIONS.md](docs/decisions/DECISIONS.md) · [COMPETITION.md](docs/COMPETITION.md)

## 10. Kontribusi

Proyek tim dua orang untuk lomba. Aturan kerja (termasuk untuk AI Agent): [AGENTS.md](AGENTS.md). Penggunaan AI wajib dicatat di [docs/AI_USAGE.md](docs/AI_USAGE.md).

## 11. Lisensi dan atribusi

- **Lisensi proyek:** belum ditentukan (**UNKNOWN**). Tambahkan berkas `LICENSE` sebelum repo dipublikasikan.
- **Atribusi data:**
  - Harga pangan: World Food Programme (WFP) melalui HDX, bersumber dari BPS dan PIHPS Bank Indonesia. Lisensi: **CC BY-IGO** ([halaman dataset HDX](https://data.humdata.org/dataset/wfp-food-prices-for-indonesia)).
  - Prakiraan cuaca: **BMKG** (wajib dicantumkan di aplikasi).
  - Data petani nyata diisi sendiri oleh petani yang mendaftar dan disimpan dengan persetujuan (consent_at); petani demo, pembeli, dan transaksi masih sintetis buatan tim.
- Lisensi dependensi: [TECH_STACK.md](docs/technical/TECH_STACK.md).
