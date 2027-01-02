<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="80" />

<sub><b>ZYVORA</b> &nbsp;·&nbsp; AI Perencana Penjualan Hasil Panen</sub>

# Zyvoplan

**Dari informasi panen menjadi rencana jual, dengan keputusan akhir tetap di tangan petani.**

![Next.js](https://img.shields.io/badge/Next.js-16.5-161917?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-161917?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-161917?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-161917?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?style=flat-square&logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google-Gemini-27642A?style=flat-square&logo=googlegemini&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188-161917?style=flat-square&logo=threedotjs&logoColor=white)
[![CI Tes](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml/badge.svg)](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml)

[Live Demo](https://zyvoplan.vercel.app) &nbsp;·&nbsp; [Key Features](#key-features) &nbsp;·&nbsp; [Tech Stack](#tech-stack) &nbsp;·&nbsp; [Getting Started](#getting-started) &nbsp;·&nbsp; [Usage Example](#usage-example) &nbsp;·&nbsp; [Demo Credentials](#demo-credentials)

<br />

<img src="public/landing/hero.jpg" alt="Lahan pertanian dataran tinggi" width="100%" />

</div>

---

## Deskripsi Proyek

**Zyvoplan** adalah aplikasi web berbasis *AI Agent* yang membantu petani merencanakan penjualan hasil panen secara terstruktur—mulai dari pencatatan stok, analisis referensi harga pasar, prakiraan cuaca, pencarian calon pembeli, hingga penyusunan draf penawaran yang tetap memerlukan persetujuan petani sebelum dikirim.

Proyek ini dikembangkan untuk kompetisi **Tech League 2026 — cabang Software Development** yang diselenggarakan oleh **GDGoC IPB University**.

### Tujuan dan Permasalahan yang Diselesaikan

| Permasalahan Petani | Solusi Zyvoplan |
| :--- | :--- |
| Sulit memperoleh referensi harga pasar lintas wilayah | Menampilkan harga eceran acuan per kota/kabupaten dan tren bulanan beserta deteksi lonjakan |
| Akses ke pembeli alternatif terbatas | Pencarian calon pembeli melalui Google Maps (Apify) dan pencatatan daftar prospek mandiri |
| Data panen, cuaca, pembeli, dan penawaran tersebar | Menyatukan seluruh alur perencanaan penjualan dalam satu akun dan dasbor |
| Sulit membandingkan peluang dan biaya jual | Menghitung peringkat kota tujuan berdasarkan estimasi hasil bersih (harga, susut, dan ongkos angkut) |
| Menyusun dan melacak penawaran memakan waktu | Agen AI menyiapkan draf penawaran siap kirim via tautan WhatsApp atau email, lengkap dengan pelacakan status |

### Tim Pengembang

- **Nama Tim:** ZYVORA
- **Anggota Tim:**
  - `[Nama Anggota 1]` — `[Peran, mis. Fullstack Developer]`
  - `[Nama Anggota 2]` — `[Peran, mis. AI Engineer]`
  - `[Nama Anggota 3]` — `[Peran, mis. UI/UX & Product]`

> *Catatan: Silakan lengkapi nama dan peran anggota tim sesuai daftar pendaftaran kompetisi.*

---

## Table of Contents

1. [Key Features](#key-features)
2. [Tech Stack](#tech-stack)
3. [System Prerequisites](#system-prerequisites)
4. [Environment Variables](#environment-variables)
5. [Getting Started](#getting-started)
6. [Usage Example](#usage-example)
7. [Demo Credentials](#demo-credentials)
8. [Struktur Repository](#struktur-repository)
9. [License & Acknowledgments](#license--acknowledgments)

---

## Key Features

### Fitur Utama Aplikasi

| Modul | Fungsi Utama | Sumber Data / Tabel |
| :--- | :--- | :--- |
| **Autentikasi & Profil Lahan** | Daftar, masuk (email/kata sandi atau Google OAuth), atur ulang sandi, unggah foto profil, kelola lokasi desa/kecamatan, petak lahan, komoditas, dan harga minimal petani | Supabase Auth, `farmers`, `farmer_lands`, `farmer_crops` |
| **Data Panen** | Pencatatan tanggal tanam per lahan dan lot hasil panen beserta status kesiapan; hanya lot siap jual yang dapat ditawarkan | `farmer_plantings`, `harvest_lots` |
| **Beranda Dasbor** | Ringkasan harian stok siap jual, kondisi pasar, dan penawaran yang memerlukan tindak lanjut | `harvest_lots`, `price_observations`, `prospect_offers` |
| **Analisis Pasar** | Perbandingan harga antar kota, tren bulanan, deteksi lonjakan harga, serta estimasi pendapatan bersih berdasarkan asumsi susut, faktor grosir, dan ongkos angkut | `price_observations`, `markets`, `market_analyses`, `app_settings` |
| **AI Agent** | Antarmuka percakapan berbahasa Indonesia yang menjalankan orkestrasi *multi-step tool calling* secara otomatis dan menampilkan setiap langkah secara langsung (*streaming* NDJSON) | `agent_runs`, `agent_steps`, `approvals` |
| **Peta 3D Interaktif** | Visualisasi geografis lahan petani, posisi calon pembeli, dan aktivitas *tool* agen menggunakan Three.js | Koordinat lahan dan prospek |
| **Jaringan Pembeli** | Pengelolaan calon pembeli manual maupun hasil pencarian Apify dengan tahapan `Prospect → Qualified → Verified → Active`, serta pencocokan jarak dan stok | `buyer_prospects`, `prospect_searches` |
| **Penawaran** | Penyusunan draf penawaran (manual atau oleh agen), persetujuan petani, tautan kirim WhatsApp/email, pencatatan balasan, hingga kesepakatan | `prospect_offers`, `offer_draft_calls` |
| **Jadwal Pengiriman** | Pelacakan tahapan pengiriman setelah sepakat: disiapkan, diantar, tiba, hingga diterima | `farmer_schedules` |
| **Laporan** | Rekapitulasi penawaran dan pengiriman dengan ekspor berkas PDF (`jspdf`) dan Excel (`.xlsx`) | `prospect_offers`, `farmer_schedules` |
| **Agen Proaktif** | Penjadwalan harian melalui GitHub Actions untuk menyiapkan draf penawaran bagi petani dengan stok siap (opsional notifikasi email Gmail SMTP); dapat dinonaktifkan di halaman Profil | Stok siap jual dan pembeli berkontak |

### Keunggulan dan Nilai Inovasi

- **Human-in-the-Loop dengan Gerbang Persetujuan Server:** Aksi berisiko tinggi (`send_offer`) tidak dieksekusi langsung oleh model. Sistem menghitung hash SHA-256 atas parameter penawaran, menghentikan eksekusi pada status `awaiting_approval`, dan hanya melanjutkan setelah disetujui petani.
- **Anti-Halusinasi Harga:** Server menolak pembuatan draf penawaran jika harga tidak berasal dari pesan petani, hasil `estimate_net_return` terbaru, catatan harga pembeli pada `list_buyers`, atau harga minimal petani.
- **Validasi Terpusat & Transparansi Penuh:** Seluruh *tool* menggunakan satu registry tervalidasi `zod`. Setiap panggilan *tool*, argumen, hasil, dan latensi dicatat di tabel `agent_steps` dan ditampilkan langsung kepada pengguna.
- **Pemisahan Data dan Kuota Harian:** Identitas petani selalu diambil dari sesi terverifikasi (bukan dari parameter model), dilengkapi batas harian run agen (bawaan `20`), pencarian pembeli (`5`), dan penyusunan pesan AI (`20`).
- **Tautan Pengiriman Langsung:** Tool `send_offer` tidak mengirim pesan secara otomatis tanpa pengawasan; petani menerima tautan siap pakai untuk mengirim penawaran melalui WhatsApp atau email miliknya sendiri.

### Peran AI dalam Aplikasi

Zyvoplan tidak hanya menjawab pertanyaan layaknya chatbot, melainkan bekerja dalam *agentic loop* menggunakan **Google Gemini (`@google/genai`)** dengan batas maksimal **12 panggilan model per run** dan dukungan **model cadangan otomatis** saat terjadi galat sementara (`408`, `429`, `500`, `502`, `503`, `504`, `529`).

```mermaid
flowchart TD
  I["Instruksi Petani"] --> V{"Validasi Sesi & Kuota"}
  V -- "Gagal" --> E["Ditolak (401/403/429)"]
  V -- "Lolos" --> M["Gemini: Pilih Tool atau Jawab"]
  M --> F{"Perlu Tool?"}
  F -- "Tidak" --> R["Rekomendasi Akhir"]
  F -- "Ya" --> Z{"Validasi zod & Opsi DB"}
  Z -- "Tidak" --> ER["Galat Dikembalikan ke Model"]
  Z -- "Ya" --> K{"Tingkat Risiko"}
  K -- "low / medium" --> X["Jalankan Tool"]
  K -- "high" --> A{"Disetujui & Hash Cocok?"}
  A -- "Belum" --> W["Berhenti: awaiting_approval"]
  W --> H{"Keputusan Petani"}
  H -- "Tolak" --> T["Penawaran Ditolak"]
  H -- "Setujui / Ubah Harga" --> X
  A -- "Ya" --> X
  X --> L[("Catat ke agent_steps")]
  ER --> L
  L --> N{"Sudah 12 Panggilan?"}
  N -- "Belum" --> M
  N -- "Sudah" --> E2["Run Gagal"]
```

Daftar 10 *tool* yang tersedia di `src/agent/registry.ts`:

| Nama Tool | Fungsi | Tingkat Risiko |
| :--- | :--- | :---: |
| `get_farmer_profile` | Mengambil profil petani, lahan, stok siap jual, dan jadwal tanam/panen | `low` |
| `get_price_snapshot` | Mengambil harga eceran terbaru per kota/kabupaten | `low` |
| `get_price_trend` | Menghitung rata-rata harga bulanan dan mendeteksi lonjakan | `low` |
| `list_buyers` | Mengambil daftar calon pembeli berkontak milik petani | `low` |
| `estimate_net_return` | Memeringkat kota tujuan berdasarkan estimasi hasil bersih | `low` |
| `get_weather_forecast` | Mengambil prakiraan cuaca BMKG 1–3 hari untuk lokasi petani | `low` |
| `get_order_status` | Melihat status pesanan yang sudah berstatus sepakat | `low` |
| `search_buyers` | Mencari calon pembeli baru via Apify (Google Maps) dan menyimpan sebagai prospek | `medium` |
| `create_offer_draft` | Menyimpan draf penawaran setelah lolos validasi stok dan sumber harga | `medium` |
| `send_offer` | Menandai penawaran disetujui untuk dikirim sendiri oleh petani | **`high`** |

> *Catatan keterbatasan: Data harga dari WFP/HDX bersifat **eceran** dan bulanan (bukan harga produsen/farmgate), sehingga estimasi hasil bersih menggunakan asumsi susut, faktor grosir, dan ongkos angkut. Prakiraan BMKG mencakup hingga 3 hari ke depan.*

---

## Tech Stack

Teknologi di bawah ini diverifikasi langsung dari `package.json`, source code, dan konfigurasi CI/deployment repository:

| Kategori | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | Next.js `16.5.3` (App Router), React `19.3.1`, Tailwind CSS `4.3.5`, Three.js `0.188.0` | Antarmuka web, dasbor, styling responsif, dan visualisasi peta 3D |
| **Backend** | Next.js Route Handlers & Server Actions, TypeScript `7.1.2`, Zod `4.6.7`, `csv-parse`, `jspdf`, `jspdf-autotable`, `nodemailer` | Logika bisnis, validasi skema, ekspor PDF, generator `.xlsx` internal, serta pengiriman email SMTP opsional |
| **Database** | Supabase (PostgreSQL, Auth, Storage) via `@supabase/supabase-js` `2.109.0` | 21 tabel dengan 45 berkas migrasi SQL dan *Row Level Security* (RLS) aktif |
| **AI Integration** | Google Gemini via `@google/genai` `3.12.0` | Orkestrasi *function calling* agen, fallback model otomatis, dan penyempurnaan pesan penawaran |
| **API & Third-party Services** | BMKG Prakiraan Cuaca Terbuka, Apify (Google Maps & impor Bapanas), WFP via HDX, Gmail SMTP, tautan WhatsApp/Gmail web | Data cuaca (cache 3 jam), pencarian pembeli (opsional), data harga, dan notifikasi email (opsional) |
| **Development Tools** | Vitest `4.1.12`, `tsx` `4.23.16`, `dotenv`, GitHub Actions, Vercel (region `fra1`) | Pengujian otomatis, eksekusi skrip TypeScript, CI/CD, impor terjadwal, dan hosting |

---

## System Prerequisites

Sebelum menjalankan proyek secara lokal, pastikan perangkat memenuhi kebutuhan berikut:

- **Operating System:** Windows 10/11, macOS, atau Linux.
- **Runtime:** Node.js versi **22** (sesuai konfigurasi GitHub Actions pada `.github/workflows/`).
- **Bahasa & Compiler:** TypeScript `^7.1.2` (terpasang melalui `devDependencies`).
- **Framework:** Next.js `16.5.3` dan React `19.3.1`.
- **Package Manager:** `npm` (menggunakan `package-lock.json`).
- **Layanan Pendukung:**
  - Akun dan proyek **Supabase** (wajib untuk database, autentikasi, dan penyimpanan foto profil).
  - API key **Google Gemini** (wajib untuk menjalankan fitur AI Agent).
  - Utilitas `gunzip` (Linux/macOS/Git Bash) atau ekstraktor `.gz` (misalnya 7-Zip di Windows) untuk membuka dataset `data/wfp_food_prices_idn.csv.gz`.
  - *(Opsional)* Token **Apify** untuk pencarian pembeli otomatis dan impor Bapanas.
  - *(Opsional)* Akun **Gmail dengan App Password** untuk notifikasi email agen proaktif.

---

## Environment Variables

Salin berkas `.env.example` menjadi `.env`, lalu isi sesuai konfigurasi layanan Anda. **Jangan pernah mengunggah berkas `.env` berisi credential asli ke repository.**

### Daftar Variabel Lingkungan

| Nama Variabel | Wajib | Fungsi |
| :--- | :---: | :--- |
| `SUPABASE_URL` | Ya | URL endpoint proyek Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | Kunci *service role* untuk akses server dan skrip impor (hanya sisi server) |
| `SUPABASE_ANON_KEY` | Ya | Kunci publik (*anon*) Supabase untuk proses autentikasi |
| `GEMINI_API_KEY` | Ya (fitur AI) | API key Google Gemini untuk menjalankan agen dan penyusunan pesan |
| `GEMINI_MODEL` | Ya (fitur AI) | Nama model Gemini utama (contoh pada `.env.example`: `gemini-3.1-flash-lite`) |
| `GEMINI_FALLBACK_MODEL` | Tidak | Model cadangan saat model utama mengalami galat sementara (contoh: `gemini-3.5-flash-lite`) |
| `GEMINI_THINKING` | Tidak | Level *thinking* model (`MINIMAL`, `LOW`, `MEDIUM`, atau `HIGH`) |
| `DAILY_RUN_LIMIT` | Tidak | Batas run agen per akun per hari WIB (bawaan kode: `20`) |
| `APP_URL` | Ya di hosting | Origin publik aplikasi untuk redirect OAuth Google dan tautan email |
| `APIFY_TOKEN` | Tidak | Token API Apify; boleh lebih dari satu dipisah koma |
| `BAPANAS_PROVINCES` | Tidak | Daftar provinsi untuk impor Bapanas, dipisah koma (bawaan: `Jawa Barat`) |
| `SMTP_USER` | Tidak | Alamat Gmail pengirim untuk notifikasi agen proaktif |
| `SMTP_PASS` | Tidak | App Password Gmail untuk autentikasi SMTP |
| `PROAKTIF_USER_IDS` | Tidak | Daftar User UID Supabase peserta agen proaktif (dipisah koma; kosong berarti semua petani yang mengaktifkannya) |
| `API_PORT` | Tidak | Port lokal untuk skrip `npm run api` (bawaan: `3001`) |
| `FARMER_NAME` | Tidak | Nama petani untuk pengujian CLI `npm run agent` (bawaan: `Pak Dedi (dummy)`) |

### Contoh `.env.example`

```env
# Salin berkas ini menjadi .env
# Supabase: Project Settings -> API
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
# Kunci service role
SUPABASE_SERVICE_ROLE_KEY=
# Kunci publik (anon/publishable)
SUPABASE_ANON_KEY=
# Gemini
GEMINI_API_KEY=
# Boleh lebih dari satu token, dipisah koma
APIFY_TOKEN=
GEMINI_MODEL=gemini-3.1-flash-lite
# Model cadangan bila model utama kelebihan beban atau kuotanya habis (opsional)
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
# Opsional: MINIMAL, LOW, MEDIUM, HIGH
GEMINI_THINKING=MINIMAL

DAILY_RUN_LIMIT=

APP_URL=https://zyvoplan.vercel.app

# Opsional: provinsi untuk impor Bapanas, dipisah koma (bawaan: Jawa Barat)
BAPANAS_PROVINCES=

# Opsional: email dari agen proaktif (App Password Gmail)
SMTP_USER=

SMTP_PASS=

# Opsional: User UID Supabase peserta agen proaktif, dipisah koma
PROAKTIF_USER_IDS=
```

### Cara Mendapatkan API Key & Kredensial

- **Supabase (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`):** Buka dasbor proyek di [Supabase](https://supabase.com/dashboard), masuk ke menu **Project Settings → API**.
- **Google Gemini (`GEMINI_API_KEY`):** Buka [Google AI Studio](https://aistudio.google.com/), masuk ke menu **Get API key**, lalu buat kunci baru untuk proyek Anda.
- **Apify (`APIFY_TOKEN`, opsional):** Masuk ke [Apify Console](https://console.apify.com/), buka **Settings → Integrations**, lalu salin *Personal API Token*.
- **Gmail SMTP (`SMTP_USER`, `SMTP_PASS`, opsional):** Aktifkan *2-Step Verification* pada akun Google, kemudian buat **App Password** khusus untuk aplikasi di pengaturan keamanan akun Google.

---

## Getting Started

Ikuti langkah-langkah berikut untuk menjalankan Zyvoplan secara lokal:

### 1. Clone Repository

```bash
git clone https://github.com/Sahal111/ZYVORA.git
```

### 2. Masuk ke Direktori Project

```bash
cd ZYVORA
```

### 3. Instalasi Dependencies

```bash
npm install
```

### 4. Konfigurasi Environment Variables

**Linux / macOS / Git Bash:**

```bash
cp .env.example .env
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

Buka berkas `.env` dan isi minimal variabel wajib untuk penggunaan lokal:

```env
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=<anon-key-anda>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-anda>
GEMINI_API_KEY=<gemini-api-key-anda>
GEMINI_MODEL=gemini-3.1-flash-lite
APP_URL=http://localhost:3000
```

### 5. Konfigurasi Database

1. Buka **SQL Editor** di proyek Supabase Anda.
2. Jalankan seluruh 45 berkas migrasi di dalam folder `supabase/migrations/` secara berurutan (`0001_init.sql` sampai `0045_foto_profil.sql`).
3. Jalankan berkas `supabase/seed.sql` untuk memuat data awal/dummy pendukung.
4. Ekstrak dan impor dataset harga pasar WFP ke database:

```bash
gunzip -k data/wfp_food_prices_idn.csv.gz
npm run import -- data/wfp_food_prices_idn.csv --retrieved=YYYY-MM-DD
```

*(Di Windows tanpa `gunzip`, ekstrak `data/wfp_food_prices_idn.csv.gz` terlebih dahulu menggunakan 7-Zip atau utilitas sejenis, lalu jalankan perintah `npm run import` di atas).*

### 6. Menjalankan Aplikasi (Development Mode)

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Perintah pendukung lain yang tersedia di `package.json`:

```bash
# Menjalankan unit test (Vitest)
npm test

# Pengecekan tipe TypeScript
npx tsc --noEmit

# Menjalankan agen melalui CLI
npm run agent -- ask "Bandingkan peluang jual cabai merah keriting saya"

# Menjalankan agen proaktif secara manual
npm run proaktif

# Menjalankan server HTTP tipis lokal (port bawaan 3001)
npm run api
```

### 7. Menjalankan Aplikasi (Production Mode)

```bash
npm run build
npm run start
```

Aplikasi produksi akan aktif pada `http://localhost:3000` (atau port sesuai konfigurasi hosting). Proyek ini dikonfigurasi untuk deployment di **Vercel** pada region `fra1` (`vercel.json`).

---

## Usage Example

### Alur Penggunaan Aplikasi dari Awal hingga Selesai

1. **Daftar atau Masuk:** Buka halaman `/masuk` dan lakukan autentikasi dengan email/kata sandi atau Google OAuth.
2. **Lengkapi Profil Petani:** Isi lokasi (provinsi, kabupaten/kota, kecamatan, desa), data petak lahan, komoditas yang ditanam, dan harga minimal jual.
3. **Catat Data Panen:** Tambahkan lot hasil panen pada menu **Data Panen** dan tandai lot yang sudah berstatus siap jual.
4. **Analisis Pasar:** Buka menu **Analisis Pasar** untuk membandingkan harga acuan antar kota, tren bulanan, dan estimasi pendapatan bersih.
5. **Jalankan AI Agent:** Buka menu **AI Agent**, ketik instruksi dalam bahasa Indonesia, dan pantau setiap pemanggilan *tool* beserta visualisasi peta 3D.
6. **Tinjau & Setujui Draf:** Periksa draf penawaran yang disiapkan agen. Petani dapat **menyetujui**, **mengubah harga**, atau **menolak**.
7. **Kirim Penawaran & Catat Balasan:** Kirim pesan menggunakan tautan WhatsApp atau email yang tersedia, lalu tandai status terkirim dan catat balasan pembeli di luar aplikasi.
8. **Jadwal Pengiriman & Laporan:** Setelah berstatus sepakat, atur jadwal pengiriman di menu **Jadwal Pengiriman** dan ekspor rekap penjualan ke PDF atau Excel melalui menu **Laporan**.

### Contoh Input dan Output AI Agent

**Contoh Input (Instruksi Petani):**

> "Saya punya sekitar 2 ton cabai rawit merah di Garut, siap panen minggu depan. Bandingkan peluang jualnya dan cari pembeli."

**Alur & Contoh Output:**

1. Agen memanggil `get_farmer_profile` untuk membaca lokasi, lahan, dan status stok siap jual.
2. Agen memanggil `get_price_snapshot` dan `estimate_net_return` untuk membandingkan harga pasar serta menghitung estimasi hasil bersih antar kota.
3. Agen memanggil `get_weather_forecast` (BMKG, hingga 3 hari) apabila relevan dengan jadwal panen/pengiriman.
4. Agen memanggil `list_buyers` (dan `search_buyers` jika diminta atau daftar masih kosong) untuk menyiapkan calon pembeli.
5. Jika lot panen sudah berstatus siap, agen membuat draf penawaran melalui `create_offer_draft`, lalu berhenti pada status **menunggu persetujuan petani** saat memanggil `send_offer`. Jika stok belum berstatus siap, server menolak pembuatan draf dan agen menjelaskan alasannya.

### Screenshot Aplikasi

> *Gambar diambil dari direktori `screenshots/`. Ganti berkas pada folder tersebut apabila terdapat pembaruan tampilan.*

<table>
  <tr>
    <td colspan="2" align="center">
      <img src="screenshots/ai-agent.png" alt="Halaman AI Agent" width="100%" />
      <br />
      <sub><b>Halaman AI Agent & Peta 3D</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/dasbor.png" alt="Halaman Dasbor" width="100%" />
      <br />
      <sub><b>Beranda Dasbor</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/analisis-pasar.png" alt="Halaman Analisis Pasar" width="100%" />
      <br />
      <sub><b>Analisis Pasar</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/jaringan-pembeli.png" alt="Halaman Jaringan Pembeli" width="100%" />
      <br />
      <sub><b>Jaringan Pembeli</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/penawaran.png" alt="Halaman Penawaran" width="100%" />
      <br />
      <sub><b>Penawaran</b></sub>
    </td>
  </tr>
</table>

---

## Demo Credentials

Aplikasi ini menggunakan sistem autentikasi **Supabase Auth** (email/kata sandi dan Google OAuth). Untuk keperluan penjurian, dewan juri dapat masuk melalui [halaman masuk Zyvoplan](https://zyvoplan.vercel.app/masuk) menggunakan akun demo berikut:

| Email | Kata Sandi | Peran |
| :--- | :--- | :--- |
| `awrhel25@gmail.com` | `admin123` | Akun Petani (Demo) |

> **Perhatian:** Akun ini digunakan bersama untuk keperluan demonstrasi dan evaluasi. Mohon tidak mengubah kata sandi atau memasukkan data pribadi asli.

---

## Struktur Repository

```text
.
├── .github/workflows/   # CI tes, impor harga WFP & Bapanas, dan agen proaktif
├── data/                # Sumber data harga (WFP .csv.gz dan sampel Bapanas Jabar)
├── docs/                # Dokumentasi cakupan dan keterbatasan data (DATA.md)
├── public/              # Logo, aset gambar landing page, dan data kode wilayah
├── screenshots/         # Tangkapan layar aplikasi untuk dokumentasi
├── scripts/             # Skrip impor harga, CLI agen, agen proaktif, dan server lokal
├── src/
│   ├── agent/           # Orkestrator agen, Gemini client, tool registry, approval gate
│   ├── api/             # HTTP handler API /api/runs dan /api/approvals
│   ├── app/             # Halaman Next.js App Router, Server Actions, dan route API
│   ├── components/      # Komponen UI dasbor, penawaran, profil, dan peta 3D
│   ├── lib/             # Logika bisnis, akses Supabase, analisis harga, ekspor PDF/XLSX
│   └── test/            # Supabase tiruan dan fixtures pengujian
└── supabase/
    ├── migrations/      # 45 berkas migrasi skema PostgreSQL + RLS
    └── seed.sql         # Data awal/dummy
```

---

## License & Acknowledgments

### Lisensi

- Proyek ini menggunakan lisensi **ISC** sesuai metadata pada [`package.json`](package.json).
- Dataset kode wilayah [`cahyadsn/wilayah`](https://github.com/cahyadsn/wilayah) menggunakan lisensi [MIT](public/wilayah/LICENSE.txt).
- Dataset harga pangan WFP via HDX menggunakan lisensi **CC BY-IGO**.

### Framework dan Library Utama

- [Next.js](https://nextjs.org/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), dan [Tailwind CSS](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) untuk visualisasi peta 3D
- [Zod](https://zod.dev/) untuk validasi skema
- [jsPDF](https://github.com/parallax/jsPDF) dan `jspdf-autotable` untuk ekspor laporan PDF
- [Nodemailer](https://nodemailer.com/) untuk pengiriman email SMTP opsional
- [Vitest](https://vitest.dev/) untuk pengujian unit

### API, Layanan Eksternal, dan Atribusi Data

- **Supabase** — PostgreSQL, Auth, dan Storage.
- **Google Gemini (`@google/genai`)** — Model bahasa untuk orkestrasi *AI Agent*.
- **WFP via HDX** (berlisensi **CC BY-IGO**), bersumber dari **BPS** dan **PIHPS Bank Indonesia** — Data harga eceran pangan bulanan.
- **Badan Pangan Nasional (Bapanas)** — Referensi data harga pangan tambahan.
- **BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)** — API Prakiraan Cuaca Terbuka.
- **Apify** — Layanan pencarian calon pembeli via Google Maps dan impor data Bapanas.
- **[cahyadsn/wilayah](https://github.com/cahyadsn/wilayah)** (lisensi [MIT](public/wilayah/LICENSE.txt)) — Data kode wilayah Indonesia.

### Referensi dan Kontributor

- Dokumentasi teknis cakupan dan keterbatasan sumber data tersedia di [docs/DATA.md](docs/DATA.md).
- Dikembangkan oleh tim **ZYVORA** untuk **GDGoC IPB University — Tech League 2026 (Software Development)**.
