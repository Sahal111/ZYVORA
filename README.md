<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="76" />

# Zyvoplan — AI Perencana Penjualan Hasil Panen

**by ZYVORA**

Platform web dengan **AI Agent** berarsitektur *tool calling* dan **gerbang persetujuan manusia di server** untuk membantu petani menganalisis harga pasar antarwilayah, mengecek cuaca, menemukan calon pembeli, dan menyiapkan draf penawaran secara terkendali.

![Next.js](https://img.shields.io/badge/Next.js-16.5.3-161917?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.1-161917?logo=react&logoColor=9BE08A)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1.2-161917?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-161917?logo=tailwindcss&logoColor=9BE08A)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-genai_3.12.0-27642A)
![Three.js](https://img.shields.io/badge/Three.js-0.188.0-161917?logo=threedotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-287%2F287_passed-3D8B40?logo=vitest&logoColor=white)

[Aplikasi Live](https://zyvoplan.vercel.app) · [Laporan Audit](AUDIT_MENYELURUH_ZYVOPLAN.md) · [Data & Atribusi](docs/technical/DATA.md) · [Keputusan](docs/decisions/DECISIONS.md) · [Deklarasi AI](docs/AI_USAGE.md)

> **Status Proyek: Dalam Pengembangan Aktif (Competition MVP + Sebagian Buyer Network).**
> Karya lomba **Tech League 2026 — Cabang Software Development** (GDGoC IPB University).
> Deployment produksi dan uji lintas akun *end-to-end* di database nyata masih berstatus **NEEDS VERIFICATION** pada lingkungan lokal saat dokumentasi ini diperbarui.

</div>

---

## Daftar Isi

- [A. Ringkasan Proyek](#a-ringkasan-proyek)
- [B. Rumusan Masalah](#b-rumusan-masalah)
- [C. Tujuan Proyek](#c-tujuan-proyek)
- [D. Fitur Utama & Status Implementasi](#d-fitur-utama--status-implementasi)
- [1. System Architecture](#1-system-architecture)
- [F. Tumpukan Teknologi](#f-tumpukan-teknologi)
- [2. User Journey](#2-user-journey)
- [3. Use Case Diagram](#3-use-case-diagram)
- [4. System Flowchart](#4-system-flowchart)
- [5. Sequence Diagram](#5-sequence-diagram)
- [6. ERD](#6-erd)
- [7. AI Agent Workflow](#7-ai-agent-workflow)
- [M. Integrasi Eksternal](#m-integrasi-eksternal)
- [N. Sistem Notifikasi](#n-sistem-notifikasi)
- [O. Prasyarat, Instalasi & Menjalankan Lokal](#o-prasyarat-instalasi--menjalankan-lokal)
- [P. Variabel Lingkungan](#p-variabel-lingkungan)
- [Q. Struktur Direktori](#q-struktur-direktori)
- [R. Contoh Penggunaan & Akun Demo](#r-contoh-penggunaan--akun-demo)
- [S. Pengujian](#s-pengujian)
- [T. Keamanan & Kendali Manusia](#t-keamanan--kendali-manusia)
- [U. Roadmap](#u-roadmap)
- [V. Keterbatasan Saat Ini](#v-keterbatasan-saat-ini)
- [W. Kontribusi](#w-kontribusi)
- [X. Lisensi](#x-lisensi)
- [Y. Kredit & Atribusi Data](#y-kredit--atribusi-data)

---

## A. Ringkasan Proyek

**Zyvoplan by ZYVORA** adalah platform perencanaan penjualan hasil panen berbasis **AI Agent** untuk petani. Berbeda dari *dashboard* analitik pasif atau *chatbot* tanya-jawab biasa, Zyvoplan menjalankan **loop agen buatan sendiri** yang mampu menerima perintah berbahasa Indonesia, memanggil *tool* terstruktur (validasi skema `zod`), membaca data harga pasar dan prakiraan cuaca, membandingkan estimasi hasil bersih antarwilayah, mencari calon pembeli, menyusun draf penawaran, lalu **berhenti secara paksa di server** hingga petani menyetujui, mengubah harga, atau menolak tindakan keluar.

---

## B. Rumusan Masalah

Petani menghadapi lima kendala utama saat menentukan tujuan dan harga jual hasil panen:

1. **Akses informasi harga terbatas** — sulit membandingkan harga acuan antar kota/kabupaten dan mendeteksi lonjakan harga tanpa mengolah data manual.
2. **Kesulitan mencari calon pembeli** — ketergantungan pada saluran penjualan yang itu-itu saja akibat minimnya direktori prospek terstruktur.
3. **Kurangnya visibilitas biaya dan kondisi cuaca** — keputusan wilayah jual sering tidak memperhitungkan ongkos angkut, susut bobot, dan risiko hujan di lokasi lahan.
4. **Risiko otomatisasi tanpa kendali** — asisten AI generatif dapat mengarang angka harga atau mengirim pesan keluar yang keliru jika tidak dibatasi validasi server dan persetujuan manusia.
5. **Terputusnya pencatatan operasional** — stok panen, prospek pembeli, penawaran, jadwal pengiriman, dan rekap kesepakatan mudah tersebar di catatan terpisah.

---

## C. Tujuan Proyek

- Menyediakan **AI Agent** yang benar-benar mengeksekusi langkah analisis berbasis *tool* dan data nyata (bukan sekadar menghasilkan teks bebas).
- Memisahkan **perhitungan angka** (fungsi murni TypeScript + kueri berparameter) dari **bahasa natural** (LLM Gemini).
- Menegakkan **persetujuan manusia (*human-in-the-loop*) di kode server** melalui hash parameter kanonis (`params_hash`) sebelum penawaran berubah menjadi disetujui.
- Menyatukan alur dari profil lahan, pencatatan panen, analisis pasar, jaringan pembeli, penawaran, jadwal pengiriman, hingga laporan ekspor PDF/XLSX.
- Menjaga **kejujuran data**: membedakan harga eceran acuan dari harga yang diterima petani, melabeli setiap estimasi sebagai **ASUMSI**, dan tidak pernah mengirim email/WhatsApp otomatis ke pembeli tanpa izin dan persetujuan.

---

## D. Fitur Utama & Status Implementasi

Status berdasarkan pemeriksaan kode sumber aktual (bukan rencana):

| Modul | Deskripsi & Cara Kerja | Status Aktual |
|---|---|---|
| **Autentikasi & Sesi** | Registrasi email/sandi, login email/sandi, login Google OAuth (PKCE), lupa sandi OTP, auto-refresh cookie sesi (`zy_session` / `zy_refresh`) di `src/proxy.ts`. | **Berfungsi (kode & unit test)**; uji live **NEEDS VERIFICATION** |
| **Profil Petani, Lahan & Komoditas** | Identitas pribadi, foto profil (bucket privat `foto-profil`, JPEG ≤ 1 MB), kode wilayah BMKG 489 JSON, info usaha tani, multi-lahan, multi-tanam per lahan (`save_planting` RPC), preferensi agen & privasi lokasi. | **Berfungsi (kode & unit test)** |
| **Beranda Dasbor** | Ringkasan akun, grafik batang harga eceran vs grosir (ASUMSI) vs selisih per komoditas petani, perbandingan wilayah, stok panen, daftar tindakan prioritas. | **Berfungsi (terhubung DB)** |
| **Data Panen** | CRUD lot panen (`perencanaan`, `menunggu`, `siap`, `selesai`), alokasi otomatis berbasis kesepakatan, validasi stok siap jual, konfirmasi hasil panen aktual. | **Berfungsi (terhubung DB)** |
| **Analisis Pasar** | Harga terbaru lintas kota (WFP/HDX + Bapanas via RPC `harga_terbaru` dengan fallback), tren bulanan, deteksi lonjakan, kalkulator estimasi ASUMSI, simpan catatan analisis (`market_analyses`). | **Berfungsi (terhubung DB)** |
| **AI Agent Command Center + Peta 3D** | Loop agen 10 tool dengan streaming NDJSON langsung, riwayat obrolan berantai (`lanjutanDari`), peta diorama Indonesia 3D (Three.js *lazy-load*), pin lahan & calon pembeli, efek visual per tool, kartu persetujuan draf & ubah harga. | **Berfungsi (kode & unit test)**; uji live Gemini/Apify **NEEDS VERIFICATION** |
| **Jaringan Pembeli** | Tambah prospek manual, pencarian usaha via Google Maps (Apify, batas 5x/hari WIB via RPC), kelola kontak, tahap *Prospect → Qualified → Verified → Active* (dengan constraint DB `0043`), catat permintaan terkonfirmasi. | **Sebagian** (tahap & verifikasi masih dicatat manual oleh petani; belum ada konfirmasi independen/portal buyer) |
| **Penawaran** | Susun pesan (templat + perhalus Gemini opsional `claim_offer_draft`), persetujuan, tautan kirim manual WhatsApp (`wa.me`) & email (`mailto:`), tandai terkirim, catat balasan, kesepakatan (`kesepakatan` memicu cek stok atomik `0041` dan pemakaian demand `0044`). | **Berfungsi (tanpa pengiriman otomatis)** |
| **Jadwal & Pengiriman** | Kalender agenda, tahapan persiapan pesanan → pengiriman → diterima → selesai, kalkulasi estimasi ongkir jarak garis lurus (ASUMSI), riwayat berpaginasi 10 baris. | **Sebagian** (disimpan sebagai 1 blob JSONB per petani di `farmer_schedules`) |
| **Laporan & Ekspor** | Ringkasan nilai & volume kesepakatan (bukan bukti lunas), grafik batang komoditas & donat status barang SVG, unduh PDF (`jspdf` + `jspdf-autotable`) dan Excel `.xlsx` (generator OOXML murni tanpa dependensi). | **Berfungsi (kode & unit test)** |
| **Agen Proaktif Harian** | Cron GitHub Actions (08.00 WIB) untuk akun terdaftar (`PROAKTIF_USER_IDS`), menyiapkan draf & berhenti di persetujuan, kirim notifikasi email via Gmail SMTP (`nodemailer`) bila dikonfigurasi. | **Berfungsi (kode & workflow)**; pengiriman SMTP nyata tidak dijalankan saat audit |
| **Notifikasi In-App** | Toast Top Layer (`popover="manual"` di atas modal) & banner status terpadu (`src/components/Notifikasi.tsx`). | **Berfungsi (in-app saja)**; belum ada Web Notifications API / Service Worker / Web Push |
| **Buyer Portal & Outreach Otomatis** | Akun mandiri pembeli, negosiasi dua arah di portal, pengiriman WA/email otomatis dari server dengan webhook & opt-out. | **Belum diimplementasikan (Roadmap)** |

---

## Diagram Wajib Sistem

Ketujuh diagram di bawah menggambarkan implementasi aktual di kode dan migrasi SQL (`0001`–`0045`):

1. [System Architecture](#1-system-architecture) — hubungan frontend, backend, AI Agent, database, dan layanan eksternal.
2. [User Journey](#2-user-journey) — perjalanan petani dari registrasi sampai proses penjualan.
3. [Use Case Diagram](#3-use-case-diagram) — interaksi aktor dengan sistem.
4. [System Flowchart](#4-system-flowchart) — alur proses dan percabangan keputusan.
5. [Sequence Diagram](#5-sequence-diagram) — komunikasi antarkomponen pada proses penting.
6. [ERD](#6-erd) — struktur tabel dan hubungan database.
7. [AI Agent Workflow](#7-ai-agent-workflow) — proses Agent menerima instruksi sampai menyelesaikan pekerjaan.

---

## 1. System Architecture

```mermaid
flowchart LR
  User["Petani (Browser)"] --> Proxy["src/proxy.ts (Refresh Sesi)"]
  Proxy --> Web["Next.js 16 App Router (Server + Client UI)"]
  Web --> Actions["Server Actions (Profil, Panen, Prospek, Jadwal)"]
  Web --> Api["Route Handlers (/api/runs, /api/approvals)"]
  Cron["GitHub Actions (08.00 WIB)"] --> Proaktif["scripts/proaktif.ts"]
  Proaktif --> Agent["Agent Runner (src/agent/runner.ts)"]
  Api --> Agent
  Agent <--> Gemini["Google Gemini API (@google/genai)"]
  Agent --> Registry["Tool Registry + Validasi Zod (src/agent/registry.ts)"]
  Registry --> Gate{"send_offer?"}
  Gate -- "Belum disetujui" --> Pause["Simpan approvals pending & berhenti"]
  Gate -- "Approved / Edited (hash cocok)" --> DbWrite["Tandai disetujui (tanpa kirim otomatis)"]
  Registry --> Tools["10 Agent Tools"]
  Actions --> DB[("Supabase PostgreSQL (21 Tabel, RLS Aktif)")]
  Tools --> DB
  Tools --> Storage["Supabase Storage (foto-profil)"]
  Tools --> BMKG["BMKG Prakiraan Cuaca API"]
  Tools --> Apify["Apify Google Maps Crawler"]
  Proaktif --> SMTP["Gmail SMTP (nodemailer, opsional)"]
  Pause --> User
```

**Prinsip arsitektur inti:**
- Semua akses database dari server memakai **Secret key Supabase** (`SUPABASE_SERVICE_ROLE_KEY`) melalui `getSupabase()` dengan pemeriksaan `farmer_id` / `user_id` eksplisit di setiap kueri/mutasi.
- **RLS aktif pada 21 tabel tanpa kebijakan publik** — kunci publik/anon tidak dapat membaca atau menulis tabel aplikasi secara langsung.
- Loop agen mengirim aliran **NDJSON** (`Accept: application/x-ndjson`) agar UI menampilkan status pemanggilan *tool* dan perubahan peta 3D secara langsung.

---

## F. Tumpukan Teknologi

Semua versi dan lisensi diverifikasi langsung dari `package.json` dan `node_modules/*/package.json`.

| Layer | Teknologi | Versi | Lisensi | Tujuan |
|---|---|---|---|---|
| Framework Fullstack | Next.js (App Router, Turbopack) | `16.5.3` | MIT | SSR, Server Actions, Route Handlers API, CSP headers |
| Library UI | React / React DOM | `19.3.1` | MIT | Antarmuka interaktif & portal UI |
| Bahasa | TypeScript | `7.1.2` | Apache-2.0 | Pengetikan ketat (`strict: true`, CommonJS) |
| Styling | Tailwind CSS / `@tailwindcss/postcss` | `4.3.5` | MIT | Desain responsif & token palet dasbor |
| Database & Auth | `@supabase/supabase-js` (PostgreSQL) | `2.109.0` | MIT | Basis data, Auth (email/OAuth/OTP), Storage privat |
| LLM & AI Agent | `@google/genai` | `3.12.0` | Apache-2.0 | *Function calling* Gemini dengan *fallback* model |
| Validasi Skema | `zod` | `4.6.7` | MIT | Validasi argumen *tool*, form server, respons BMKG |
| Peta 3D | `three` | `0.188.0` | MIT | Diorama pulau Indonesia 3D (*lazy-load*) |
| Ekspor PDF | `jspdf` / `jspdf-autotable` | `4.2.1` / `5.0.9` | MIT | Generasi laporan PDF di sisi klien |
| Ekspor Excel | Generator OOXML internal (`src/lib/laporanExcel.ts`) | internal | — | Generasi `.xlsx` berumus `=SUM(...)` tanpa dependensi |
| Email Proaktif | `nodemailer` | `10.6.7` | MIT-0 | Pengiriman notifikasi draf via SMTP Gmail |
| Impor Data & CLI | `csv-parse`, `dotenv`, `tsx` | `7.0.3`, `18.0.10`, `4.23.16` | MIT, BSD-2-Clause, MIT | Impor WFP CSV, pemuatan `.env`, eksekusi skrip TS |
| Pengujian | `vitest` | `4.1.12` | MIT | 35 berkas uji, 287 pengujian unit & integrasi tiruan |
| Hosting / CI | Vercel (`fra1`) & GitHub Actions | — | — | Deployment web, cron impor harga & agen proaktif |

---

## 2. User Journey

```mermaid
flowchart LR
  LP["Landing Page (/)"] --> REG["Registrasi (/masuk?daftar=1)"]
  REG --> LOGIN["Login Email / Google (/masuk)"]
  LOGIN --> DASH["Beranda Dasbor (/dasbor)"]
  DASH --> PROF["Profil & Lahan (/profil) - Tidak wajib blokir"]
  DASH --> PANEN["Data Panen (/dasbor/data-panen)"]
  DASH --> PASAR["Analisis Pasar (/dasbor/analisis-pasar)"]
  DASH --> BUYER["Jaringan Pembeli (/dasbor/jaringan-pembeli)"]
  DASH --> AGENT["AI Agent (/dasbor/ai-agent)"]
  AGENT --> APPROVE["Persetujuan Draf (Gate Server)"]
  BUYER --> OFFER["Penawaran (/dasbor/penawaran)"]
  APPROVE --> OFFER
  OFFER --> MANUAL["Kirim Manual (WA / Email)"]
  MANUAL --> DEAL["Catat Kesepakatan (Cek Stok Atomik)"]
  DEAL --> SHIP["Jadwal & Pengiriman (/dasbor/jadwal-pengiriman)"]
  DEAL --> REP["Laporan PDF / XLSX (/dasbor/laporan)"]
  BUYER -. "Belum ada: Portal Buyer" .-> PORTAL["Buyer Portal (Roadmap)"]
  OFFER -. "Belum ada: Kirim Otomatis" .-> AUTO["Auto Outreach + Webhook (Roadmap)"]
```

**Keterangan status jalur:**
- **Berfungsi (terhubung DB):** Landing → Registrasi/Login → Dasbor → Profil & Lahan → Data Panen → Analisis Pasar → AI Agent → Persetujuan Draf → Penawaran → Jadwal & Pengiriman → Laporan.
- **Berfungsi sebagian:** *Onboarding* profil tidak memaksa pengisian sebelum masuk dasbor (banner pengingat muncul di atas dasbor); tahap *Verified/Active* pembeli masih diisi manual oleh petani; pengiriman ke pembeli bersifat **manual** lewat tautan `wa.me`/`mailto:`.
- **Belum diimplementasikan (putus-putus):** Portal Buyer mandiri, konfirmasi demand langsung dari pembeli, pengiriman email/WA otomatis + callback webhook, dan *browser push notification*.

---

## 3. Use Case Diagram

```mermaid
flowchart LR
  Petani(("Petani"))
  Agent(("AI Agent"))
  Tim(("Pengelola / Tim"))
  Gemini(("Gemini API"))
  BMKG(("BMKG API"))
  Apify(("Apify Maps"))
  SMTP(("Gmail SMTP"))

  subgraph Sys["Sistem Zyvoplan"]
    UC1(["Registrasi, Login & Lupa Sandi"])
    UC2(["Kelola Profil, Lahan & Komoditas"])
    UC3(["Kelola Lot Data Panen"])
    UC4(["Lihat & Simpan Analisis Pasar"])
    UC5(["Jalankan Perintah AI Agent"])
    UC6(["Cari Prospek & Kelola Tahap Pembeli"])
    UC7(["Buat Draf & Setujui Penawaran"])
    UC8(["Kirim Manual WA/Email & Catat Sepakat"])
    UC9(["Kelola Jadwal & Ekspor Laporan PDF/XLSX"])
    UC10(["Terima Notifikasi In-App & Email Proaktif"])
    UC11(["Impor Harga WFP/Bapanas & Jalankan Cron"])
    UC12(["Portal Buyer Mandiri (Roadmap)"])
  end

  Petani --- UC1
  Petani --- UC2
  Petani --- UC3
  Petani --- UC4
  Petani --- UC5
  Petani --- UC6
  Petani --- UC7
  Petani --- UC8
  Petani --- UC9
  Petani --- UC10
  Agent --- UC4
  Agent --- UC5
  Agent --- UC6
  Agent --- UC7
  Agent --- Gemini
  Agent --- BMKG
  Agent --- Apify
  Tim --- UC11
  SMTP --- UC10
```

---

## 4. System Flowchart

### I.1 Alur Keseluruhan, Registrasi, Login & Profil

```mermaid
flowchart TD
  Start(["Pengguna membuka /"]) --> HasSession{"Cookie zy_session valid?"}
  HasSession -- "Ya" --> Dasbor["/dasbor"]
  HasSession -- "Tidak (atau refresh)" --> Refresh{"Refresh token valid?"}
  Refresh -- "Ya" --> Dasbor
  Refresh -- "Tidak" --> Auth["/masuk (Email/Sandi atau Google OAuth)"]
  Auth --> Mode{"Sudah punya akun?"}
  Mode -- "Belum" --> Daftar["Daftar (min 8 karakter, konfirmasi email opsional)"]
  Daftar --> EmailOk{"Email langsung aktif?"}
  EmailOk -- "Tidak" --> CekEmail["Tunggu verifikasi email Supabase"]
  EmailOk -- "Ya" --> Dasbor
  Mode -- "Ya" --> Masuk["Verifikasi kredensial di Supabase Auth"]
  Masuk --> LoginOk{"Berhasil?"}
  LoginOk -- "Tidak" --> ErrAuth["BannerNotif galat"]
  LoginOk -- "Ya" --> Dasbor
  Dasbor --> CekProf{"Baris farmers lengkap?"}
  CekProf -- "Belum" --> Banner["Banner pengingat lengkapi /profil"]
  Banner --> Profil["/profil (Identitas, consent_at, Lahan, Tanam, Foto)"]
  Profil --> Dasbor
```

### I.2 Alur Data Panen, AI Agent, Pencarian Pembeli & Penawaran

```mermaid
flowchart TD
  Input(["Perintah petani di /dasbor/ai-agent"]) --> Limit{"create_run_daily_limit<br/>(batas harian WIB)"}
  Limit -- "Penuh" --> R429["HTTP 429: Batas harian tercapai"]
  Limit -- "Lolos" --> Loop["Loop Agen (maks. 12 panggilan model)"]
  Loop --> LLM["Gemini generateContent + 10 tool declarations"]
  LLM --> CallTool{"Ada functionCall?"}
  CallTool -- "Tidak" --> Done["status: completed + teks jawaban"]
  CallTool -- "Ya" --> Zod{"Validasi zod +<br/>assertKnownOptions"}
  Zod -- "Gagal" --> ToolErr["Kembalikan pesan galat tool ke LLM"] --> Loop
  Zod -- "Lolos" --> Type{"Jenis tool?"}
  Type -- "search_buyers" --> ApifyQ{"Klaim kuota RPC<br/>(5/hari) & bukan [Otomatis]"}
  ApifyQ -- "Lolos" --> SavePros["Simpan buyer_prospects (perlu_ditinjau)"] --> Loop
  ApifyQ -- "Ditolak" --> ToolErr
  Type -- "create_offer_draft" --> ValidHarga{"Cek sumber harga &<br/>cekStok"}
  ValidHarga -- "Sah" --> DraftRow["Simpan prospect_offers (persetujuan)"] --> Loop
  ValidHarga -- "Tidak" --> ToolErr
  Type -- "send_offer" --> CheckApp{"Ada approval<br/>approved/edited & hash cocok?"}
  CheckApp -- "Belum" --> Stop["Buat approvals (pending)<br/>status: awaiting_approval"]
  CheckApp -- "Ya" --> MarkApp["Ubah status ke disetujui<br/>(sent_at tetap null)"] --> Loop
  Type -- "Tool baca lain" --> ReadData["DB / BMKG Cache / Fungsi Murni"] --> Loop
  Stop --> Decide{"Keputusan petani:<br/>Setujui / Ubah / Tolak"}
  Decide -- "Tolak" --> Rej["decide_approval_tx (rejected)"]
  Decide -- "Setujui / Ubah" --> ReRun["decide_approval_tx + lanjutkan runAgent"] --> Loop
  MarkApp --> ManualSend["Petani kirim manual via WhatsApp/Email<br/>lalu tandai terkirim"]
  ManualSend --> Deal{"Sepakat?"}
  Deal -- "Ya" --> StockTrigger["Trigger DB 0041 (cek stok atomik)<br/>+ 0044 (kurangi demand aktif)"]
```

### I.3 Alur Notifikasi Aktual

```mermaid
flowchart TD
  Event["Kejadian Aplikasi"] --> Jenis{"Jenis kejadian?"}
  Jenis -- "Aksi UI / Run AI selesai / Error" --> Toast["ToastProvider (popover=manual di Top Layer)"]
  Toast --> Tampil["Tampil in-app Obsidian (tutup otomatis / tombol x)"]
  Jenis -- "Status statis / Peringatan halaman" --> Banner["BannerNotif inline di halaman"]
  Jenis -- "Cron Agen Proaktif (08.00 WIB)" --> SmtpCheck{"SMTP_USER & SMTP_PASS terisi?"}
  SmtpCheck -- "Ya" --> Email["Kirim email HTML via Gmail SMTP (nodemailer)"]
  SmtpCheck -- "Tidak" --> Log["Hanya simpan run & approval di DB"]
  Jenis -- "Browser Push / Service Worker" --> NA["Belum diimplementasikan"]
```

---

## 5. Sequence Diagram

### J.1 Registrasi & Login

```mermaid
sequenceDiagram
  actor U as Petani
  participant F as FormMasuk (/masuk)
  participant SA as Server Action (actions.ts)
  participant Auth as Supabase Auth
  participant DB as PostgreSQL
  U->>F: Isi nama, email, sandi
  F->>SA: submit (daftar / masuk)
  SA->>SA: Validasi skema zod
  SA->>Auth: signUp() / signInWithPassword()
  Auth-->>SA: Session token (atau minta konfirmasi email)
  SA->>SA: Set cookie HttpOnly zy_session & zy_refresh
  SA-->>U: Redirect ke /dasbor
  U->>DB: Muat profil & data akun via Server Component
```

### J.2 Melengkapi Profil & Lahan

```mermaid
sequenceDiagram
  actor U as Petani
  participant UI as ProfilPetani (/profil)
  participant SA as profil/actions.ts
  participant Prof as src/lib/profile.ts
  participant DB as Supabase PostgreSQL
  participant St as Storage (foto-profil)
  U->>UI: Ubah identitas, lahan, tanam, atau foto
  UI->>SA: Server Action (FormData)
  SA->>SA: Cek sesi (requireFarmer / requireUser)
  alt Simpan Foto
    SA->>SA: Validasi ukuran <= 1 MB & magic bytes JPEG
    SA->>St: Upload ke path userId
  else Simpan Profil / Lahan / Tanam
    SA->>Prof: Validasi zod + cek consent_at (pertama kali)
    Prof->>DB: RPC save_farmer_profile / save_planting / save_farmer_settings
  end
  DB-->>UI: Revalidate path & tampilkan toast sukses
```

### J.3 Eksekusi AI Agent & Pencarian Pembeli

```mermaid
sequenceDiagram
  actor U as Petani
  participant UI as AiAgent.tsx
  participant API as POST /api/runs
  participant Run as runner.ts
  participant LLM as Gemini API
  participant Reg as registry.ts
  participant Ext as DB / BMKG / Apify
  U->>UI: Kirim perintah
  UI->>API: POST (Accept: application/x-ndjson)
  API->>Run: create_run_daily_limit -> runAgent()
  loop Maks. 12 giliran model
    Run-->>UI: NDJSON event (model)
    Run->>LLM: generateContent(contents, tools)
    LLM-->>Run: functionCall
    Run-->>UI: NDJSON event (tool)
    Run->>Reg: callTool(name, args, ctx)
    Reg->>Reg: Validasi zod + assertKnownOptions
    Reg->>Ext: Eksekusi tool (baca harga/cuaca atau search_buyers Apify)
    Ext-->>Reg: Hasil terstruktur
    Reg-->>Run: tool_result
    Run-->>UI: NDJSON event (tool_result)
  end
  Run-->>UI: NDJSON event (run / approval)
  UI->>UI: Perbarui Peta 3D, PanelAnalitik & toast status
```

### J.4 Persetujuan Penawaran (*Approval Gate*)

```mermaid
sequenceDiagram
  actor U as Petani
  participant UI as PanelAnalitik / Penawaran
  participant API as POST /api/approvals/:id
  participant App as approvals.ts
  participant DB as PostgreSQL (RPC 0025/0039)
  participant Run as runner.ts
  U->>UI: Klik Setujui / Sesuaikan Harga / Tolak
  UI->>API: POST { decision, pricePerKg? }
  API->>App: decideApproval()
  App->>DB: decide_approval_tx (atomik, cek pending)
  alt Disetujui / Diubah
    App->>Run: Lanjutkan runAgent()
    Run->>Run: Cek approvals status & SHA-256 params_hash cocok
    Run->>DB: Update prospect_offers -> status disetujui (sent_at null)
    Run-->>UI: status completed + tautan manual WA/Email
  else Ditolak
    DB-->>UI: status rejected (tanpa eksekusi send_offer)
  end
```

### J.5 Notifikasi (In-App & Email Proaktif)

```mermaid
sequenceDiagram
  participant UI as Halaman / Aksi Klien
  participant T as ToastProvider (Notifikasi.tsx)
  participant Cron as GitHub Actions (08.00 WIB)
  participant Pr as scripts/proaktif.ts
  participant SMTP as Gmail SMTP
  actor U as Petani
  UI->>T: toast.sukses() / peringatan() / galat()
  T-->>U: Kapsul toast Top Layer (tanpa Notification API)
  Cron->>Pr: Jalankan untuk PROAKTIF_USER_IDS
  Pr->>Pr: Filter stok siap + pembeli berkontak + tanpa draf terbuka
  Pr->>SMTP: sendMail() bila SMTP_USER & SMTP_PASS terisi
  SMTP-->>U: Email ringkasan draf menunggu persetujuan
```

---

## 6. ERD

Skema terdiri dari **21 tabel** pada **45 migrasi SQL** (`0001_init.sql` s.d. `0045_foto_profil.sql`), **1 bucket Storage privat** (`foto-profil`), **5 trigger**, dan **15 fungsi RPC/trigger** (dengan `service_role` sebagai satu-satunya peran yang diberi hak eksekusi RPC). **Seluruh tabel mengaktifkan RLS tanpa kebijakan publik.**

```mermaid
erDiagram
  markets ||--o{ price_observations : "market_id"
  farmers ||--o{ farmer_crops : "farmer_id"
  farmers ||--o{ farmer_lands : "farmer_id"
  farmers ||--o{ farmer_plantings : "farmer_id"
  farmer_lands ||--o{ farmer_plantings : "land_id"
  farmers ||--o{ harvest_lots : "farmer_id"
  farmers ||--o{ market_analyses : "farmer_id"
  farmers ||--o| farmer_schedules : "farmer_id"
  farmers ||--o{ buyer_prospects : "farmer_id"
  farmers ||--o{ prospect_searches : "farmer_id"
  farmers ||--o{ offer_draft_calls : "farmer_id"
  farmers ||--o{ prospect_offers : "farmer_id"
  buyer_prospects ||--o{ prospect_offers : "prospect_id"
  agent_runs ||--o{ agent_steps : "run_id"
  agent_runs ||--o{ approvals : "run_id"
  agent_runs ||--o{ offers : "run_id"
  agent_runs ||--o{ prospect_offers : "run_id"
  buyers ||--o{ offers : "buyer_id"
  offers ||--o{ outbox : "offer_id"

  farmers {
    uuid id PK
    uuid user_id UK
    text name
    text admin2
    text adm4_code
    numeric min_price_idr
    boolean is_real
    timestamptz consent_at
    jsonb settings
  }
  farmer_lands {
    uuid id PK
    uuid farmer_id FK
    text name
    text location
    numeric area_ha
    text coords
  }
  farmer_plantings {
    uuid id PK
    uuid farmer_id FK
    uuid land_id FK
    text commodity
    date planted_on
    numeric est_volume_kg
  }
  harvest_lots {
    bigint id PK
    uuid farmer_id FK
    text commodity
    text status
    numeric volume_kg
    date harvest_date
  }
  buyer_prospects {
    bigint id PK
    uuid farmer_id FK
    text name
    text commodity
    text status
    timestamptz qualified_at
    timestamptz verified_at
    numeric demand_kg
    date demand_until
  }
  prospect_offers {
    bigint id PK
    uuid farmer_id FK
    bigint prospect_id FK
    uuid run_id FK
    text commodity
    numeric volume_kg
    numeric price_per_kg
    text status
    timestamptz approved_at
    timestamptz sent_at
  }
  agent_runs {
    uuid id PK
    uuid user_id
    text input_text
    text status
    timestamptz created_at
  }
  approvals {
    uuid id PK
    uuid run_id FK
    text action
    text risk
    text params_hash
    text status
  }
  price_observations {
    bigint id PK
    bigint market_id FK
    date obs_date
    text commodity
    text level
    numeric price_idr
    text source
  }
  markets {
    bigint id PK
    text name
    text admin1
    text admin2
  }
```

> Tabel pendukung tanpa FK langsung: `app_settings` (parameter `ASUMSI`), `weather_cache` (cache BMKG per `adm4_code`, TTL 3 jam). Tabel warisan yang tidak lagi ditulis alur utama web: `buyers`, `offers`, `outbox`.

**Trigger penting di database:**
1. `buyer_prospects_need_changed` (`0020`, `0034`) — menutup draf/penawaran terbuka per komoditas bila kebutuhan berubah.
2. `buyer_prospects_not_interested` (`0021`) — menolak penawaran terbuka saat status `tidak_berminat`.
3. `prospect_offers_cek_stok` (`0041`) — menolak atomik perubahan status ke `kesepakatan` bila stok siap jual tidak mencukupi.
4. `buyer_reset_tahap` (`0043`) — mereset verifikasi bila kontak berubah, dan menghapus demand bila tidak terverifikasi / tidak berminat.
5. `prospect_offers_permintaan` (`0044`) — memotong/mengembalikan `demand_kg` saat status masuk/keluar `kesepakatan`.

---

## 7. AI Agent Workflow

Diagram khusus alur **AI Agent** di `src/agent/runner.ts` dari instruksi petani hingga selesai dan tercatat di `agent_steps`:

```mermaid
flowchart TD
  Start(["1. Petani kirim perintah (/dasbor/ai-agent atau cron)"]) --> Auth["2. Cek sesi & kepemilikan lanjutanDari"]
  Auth --> Quota{"3. create_run_daily_limit<br/>(kuota harian WIB)"}
  Quota -- "Penuh" --> Stop429["HTTP 429: Batas harian tercapai"]
  Quota -- "Lolos" --> Replay["4. Replay memori obrolan<br/>(lanjutanDari maks. 6 run / 30 menit)"]
  Replay --> Loop["5. Loop Agen (MAX_MODEL_CALLS = 12)"]
  Loop --> LLM["6. Gemini generateContent<br/>(+ fallback model 408/429/5xx/timeout 30s)"]
  LLM --> Parse{"7. Ada functionCall?"}
  Parse -- "Tidak" --> Final["12. Simpan status completed<br/>& kirim jawaban teks"]
  Parse -- "Ya" --> Valid{"8. Validasi zod +<br/>assertKnownOptions"}
  Valid -- "Gagal" --> ErrTool["Kembalikan pesan galat tool ke LLM"] --> Loop
  Valid -- "Lolos" --> Route{"9. Kategori tool?"}
  Route -- "7 tool baca (profil, harga, tren, pembeli, estimasi, cuaca, pesanan)" --> ExecRead["Eksekusi kueri DB / BMKG cache / pricing murni"] --> LogStep["Catat tool_result ke agent_steps<br/>+ stream NDJSON ke Peta 3D & UI"] --> Loop
  Route -- "search_buyers (Apify)" --> ApifyGate{"Bukan [Otomatis] &<br/>claim_prospect_search lolos?"}
  ApifyGate -- "Tidak" --> ErrTool
  ApifyGate -- "Ya" --> SaveP["Simpan buyer_prospects (perlu_ditinjau)<br/>filter commodity saat isi phone/lat"] --> LogStep
  Route -- "create_offer_draft" --> DraftGate{"Cek sumber harga<br/>(bebas tahun 1900-2100 polos) & cekStok"}
  DraftGate -- "Tidak" --> ErrTool
  DraftGate -- "Ya" --> SaveD["Simpan prospect_offers (persetujuan)"] --> LogStep
  Route -- "send_offer (risiko tinggi)" --> AppGate{"10. Ada approval approved/edited<br/>dengan SHA-256 params_hash cocok?"}
  AppGate -- "Belum" --> Wait["Buat approvals (pending)<br/>status: awaiting_approval & BERHENTI"]
  Wait --> Human{"11. Keputusan Petani:<br/>Setujui / Ubah / Tolak"}
  Human -- "Tolak" --> Rej["decide_approval_tx (rejected)<br/>run berhenti"]
  Human -- "Setujui / Ubah" --> PreStock{"cekStok di decideApproval()<br/>sebelum commit"}
  PreStock -- "Kurang" --> Err409["HTTP 409 / gagal tanpa ubah status approval"]
  PreStock -- "Cukup" --> Commit["decide_approval_tx -> lanjutkan Loop"] --> Loop
  AppGate -- "Ya" --> Mark["Update prospect_offers -> disetujui<br/>(sent_at: null, tanpa kirim otomatis)"] --> LogStep
```

### Arsitektur AI Agent & Daftar 10 Tools

Berbeda dari *chatbot* biasa, **Zyvoplan** menjalankan loop agen sendiri di `src/agent/runner.ts` (`MAX_MODEL_CALLS = 12`): setiap pemanggilan LLM disimpan di `agent_steps` (termasuk `thoughtSignature`), di-*replay* ulang secara deterministik, dan seluruh argumen *tool* divalidasi `zod` + daftar komoditas/wilayah nyata di DB sebelum dieksekusi.

| # | Tool | Risiko | Fungsi Utama | Sumber / Tabel | Efek Samping |
|---|---|---|---|---|---|
| 1 | `get_farmer_profile` | rendah | Membaca profil, lahan, tanam, riwayat panen, harga min, & preferensi agen | `farmers`, `farmer_lands`, `farmer_plantings`, `harvest_lots` | Hanya baca |
| 2 | `get_price_snapshot` | rendah | Harga eceran terbaru per wilayah (`X` ↔ `KOTA X` + `varianLain`) | `price_observations` | Hanya baca |
| 3 | `get_price_trend` | rendah | Seri bulanan WFP & deteksi lonjakan (`detectSpike`) | `price_observations` (`wfp_hdx`) | Hanya baca |
| 4 | `list_buyers` | rendah | Calon pembeli berkontak milik petani + status tahap & kecocokan demand | `buyer_prospects`, `prospect_offers` | Hanya baca |
| 5 | `search_buyers` | sedang | Mencari usaha relevan via Google Maps (Apify, kuota 5/hari WIB) | Apify + `prospect_searches` + `buyer_prospects` | Menyimpan `perlu_ditinjau`; diblokir di mode `[Otomatis]` |
| 6 | `estimate_net_return` | rendah | Menghitung peringkat wilayah bersih dengan fungsi murni & label **ASUMSI** | `price_observations`, `app_settings`, `buyers` | Hanya baca |
| 7 | `get_weather_forecast` | rendah | Prakiraan 3 hari BMKG (`privasi.lokasi !== false`, cache 3 jam) | BMKG API + `weather_cache` | Upsert cache cuaca |
| 8 | `get_order_status` | rendah | Status jadwal & pengiriman tercatat | `farmer_schedules` | Hanya baca |
| 9 | `create_offer_draft` | sedang | Validasi sumber harga & `cekStok`, simpan draf penawaran | `prospect_offers` | Menulis baris `persetujuan` |
| 10 | `send_offer` | **tinggi** | **Gerbang persetujuan server**: verifikasi `approvals` + SHA-256 `params_hash` | `approvals`, `prospect_offers` | Mengubah status ke `disetujui` (`sent_at: null`, **tidak mengirim otomatis**) |

---

## M. Integrasi Eksternal

| Layanan | Penggunaan Aktual | Lokasi Kode |
|---|---|---|
| **Supabase** | PostgreSQL, Auth (email/OAuth/OTP), Storage privat `foto-profil` | `src/lib/supabase.ts`, `src/lib/auth.ts`, `src/app/profil/actions.ts` |
| **Google Gemini** | Model penalaran & *function calling* dengan *fallback* sementara (HTTP 408/429/5xx/timeout 30s) | `src/agent/gemini.ts`, `src/lib/prospek.ts` |
| **BMKG Cuaca Terbuka** | Prakiraan cuaca 3 hari tingkat desa/kelurahan (`adm4`), timeout 8s, cache 3 jam | `src/agent/tools/weather.ts` |
| **Apify** | Google Maps Crawler (`compass~crawler-google-places`) & impor Bapanas (`fuschia_flyer~indonesia-food-prices`) dengan rotasi multi-token | `src/lib/apify.ts`, `src/lib/prospek.ts`, `scripts/import_bapanas.ts` |
| **WFP / HDX** | Impor harga pangan CSV (`data/wfp_food_prices_idn.csv.gz`) via cron tgl 10 & 25 | `scripts/import_prices.ts`, `.github/workflows/impor-harga.yml` |
| **Gmail SMTP** | Notifikasi email agen proaktif harian (opsional bila env diisi) | `scripts/proaktif.ts`, `.github/workflows/agen-proaktif.yml` |

---

## N. Sistem Notifikasi

| Jenis Notifikasi | Status | Keterangan |
|---|---|---|
| **In-App Toast** | **Tersedia** | `ToastProvider` (`src/components/Notifikasi.tsx`) di Top Layer (`popover="manual"`), tampil tajam di atas `<dialog>.showModal()`, tombol tutup & *pause-on-hover*. |
| **In-App Banner** | **Tersedia** | `BannerNotif` untuk informasi, peringatan, sukses, dan galat pada halaman. |
| **Email Proaktif** | **Tersedia (opsional)** | Gmail SMTP lewat `nodemailer` pada `scripts/proaktif.ts` (hanya untuk akun di `PROAKTIF_USER_IDS`). |
| **Web Notifications API** | **Belum tersedia** | Tidak ada pemanggilan `Notification` atau `Notification.requestPermission()`. |
| **Service Worker & Web Push** | **Belum tersedia** | Tidak ada *service worker*, `PushManager`, atau VAPID. |
| **Notification Center / Bell** | **Belum tersedia** | Tidak ada tabel `notifications`, ikon lonceng, *unread count*, atau langganan *realtime*. |

---

## O. Prasyarat, Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js 22** (wajib menurut aturan proyek; Node 20 gagal karena WebSocket bawaan `supabase-js`). Pengujian lokal audit terakhir juga berjalan bersih pada Node `v24.12.0`.
- `npm`
- Proyek **Supabase** (paket gratis mencukupi)
- Kunci API **Google Gemini** (`GEMINI_API_KEY`)

### Langkah Setup
```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
nvm use 22
npm install
cp .env.example .env
```

1. **Siapkan database Supabase:** jalankan seluruh migrasi SQL berurutan dari `supabase/migrations/0001_init.sql` sampai `0045_foto_profil.sql` di SQL Editor Supabase, lalu jalankan `supabase/seed.sql` untuk data sintetis demo (`Pak Dedi (dummy)` dan `app_settings`).
2. **Impor data harga (opsional untuk database kosong):**
   ```bash
   gunzip -k data/wfp_food_prices_idn.csv.gz
   npm run import -- data/wfp_food_prices_idn.csv --dry-run
   npm run import -- data/wfp_food_prices_idn.csv --retrieved=YYYY-MM-DD
   ```
3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000 di browser.
4. **Build produksi:**
   ```bash
   npm run build
   npm run start
   ```
5. **Skrip tambahan:** `npm run api` (server HTTP lokal), `npm run agent` (CLI agen), `npm run demo` (uji tool baca langsung ke Supabase), `npm run gemini` (uji kunci Gemini), `npm run proaktif` (agen proaktif harian).

---

## P. Variabel Lingkungan

Daftar diekstrak dari `.env.example` dan seluruh pembacaan `process.env` pada `src/`, `scripts/`, dan `.github/workflows/`. **Jangan pernah commit nilai rahasia atau berkas `.env`.**

| Variabel | Kegunaan | Wajib | Contoh Nilai |
|---|---|---|---|
| `SUPABASE_URL` | URL proyek Supabase | Ya | `https://xxxxxxxxxxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key Supabase (server & skrip saja) | Ya | `<secret-key-supabase>` |
| `SUPABASE_ANON_KEY` | Kunci publik/anon Supabase untuk login Auth | Ya | `<anon-key-supabase>` |
| `GEMINI_API_KEY` | API key Google Gemini | Ya (untuk agen) | `<gemini-api-key>` |
| `GEMINI_MODEL` | Model Gemini utama | Ya (untuk agen) | `gemini-3.1-flash-lite` |
| `GEMINI_FALLBACK_MODEL` | Model cadangan saat galat sementara | Tidak | `gemini-3.5-flash-lite` |
| `GEMINI_THINKING` | Level *thinking* (`MINIMAL`/`LOW`/`MEDIUM`/`HIGH`) | Tidak | `MINIMAL` |
| `DAILY_RUN_LIMIT` | Batas run agen per akun per hari WIB | Tidak (bawaan `20`) | `20` |
| `APP_URL` | Origin publik untuk OAuth Google & tautan email | Ya di hosting | `http://localhost:3000` |
| `APIFY_TOKEN` | Token Apify (boleh beberapa dipisah koma) | Tidak | `<apify-token>` |
| `BAPANAS_PROVINCES` | Daftar provinsi impor Bapanas (dipisah koma) | Tidak | `Jawa Barat` |
| `SMTP_USER` | Alamat Gmail untuk email agen proaktif | Tidak | `<email-gmail>` |
| `SMTP_PASS` | App Password Gmail untuk SMTP | Tidak | `<app-password>` |
| `PROAKTIF_USER_IDS` | Daftar User UID peserta agen proaktif | Tidak | `<uid1>,<uid2>` |
| `API_PORT` | Port lokal untuk `npm run api` | Tidak (bawaan `3001`) | `3001` |
| `FARMER_NAME` | Nama petani untuk CLI `npm run agent` | Tidak | `Pak Dedi (dummy)` |

---

## Q. Struktur Direktori

```text
ZYVORA/
├── .github/workflows/       # Cron impor WFP, Bapanas, agen proaktif, dan CI tes
├── data/                    # Arsip sumber harga wfp_food_prices_idn.csv.gz
├── docs/                    # Dokumen wajib & acuan (AI_USAGE, COMPETITION, DATA, DECISIONS, archive)
├── public/
│   ├── landing/             # Aset gambar landing & masuk
│   ├── wilayah/             # 489 berkas JSON kode wilayah Indonesia (MIT)
│   ├── logo.png             # Logo Zyvoplan
│   └── peta.webp            # Pratinjau peta 3D sebelum WebGL dimuat
├── scripts/                 # CLI impor data, agen proaktif, uji Gemini, server API lokal
├── src/
│   ├── agent/               # Loop agen, registry zod, approval gate, Gemini, prompt, 10 tools
│   ├── api/                 # Handler HTTP & instance factory API
│   ├── app/                 # Next.js App Router (landing, /masuk, /profil, /dasbor/*, /api/*)
│   ├── components/          # Komponen UI dasbor, peta 3D, penawaran, profil, notifikasi
│   ├── lib/                 # Logika murni & query DB (harga, panen, prospek, auth, PDF, XLSX)
│   ├── test/                # Fake Supabase & fixture uji
│   └── proxy.ts             # Refresh cookie sesi & proteksi rute
├── supabase/
│   ├── migrations/          # 45 migrasi SQL (0001_init.sql s.d. 0045_foto_profil.sql)
│   └── seed.sql             # Data sintetis demo (Pak Dedi (dummy))
├── .env.example             # Templat nama variabel lingkungan
├── AUDIT_MENYELURUH_ZYVOPLAN.md # Laporan audit sistem lengkap & hasil cleanup
├── CHANGELOG.md             # Riwayat perubahan
├── next.config.mjs          # Konfigurasi Next.js & CSP/security headers
├── package.json             # Dependensi & skrip npm
└── vercel.json              # Konfigurasi wilayah Vercel (fra1)
```

---

## R. Contoh Penggunaan & Akun Demo

1. **Contoh perintah AI Agent (di `/dasbor/ai-agent`):**
   - *"Bandingkan harga cabai merah keriting di Kota Bandung dan Kota Bogor untuk 100 kg, cek cuaca lahan."*
   - *"Cari calon pembeli bawang merah di Bandung."*
   - *"Buat draf penawaran untuk pembeli yang cocok sesuai stok saya."*
2. **Contoh CLI lokal:**
   ```bash
   npm run agent -- ask "Bandingkan harga cabai merah keriting di Bandung dan Bogor 100 kg"
   npm run agent -- decide <approvalId> approve
   ```
3. **Akun demo:** Repositori ini **tidak menyimpan kredensial akun demo** demi keamanan. Untuk lingkungan lomba/evaluasi, pengelola proyek menyiapkan akun demo berdata sintetis melalui Supabase Authentication secara terpisah, atau penguji dapat mendaftar akun baru di `/masuk?daftar=1`.

---

## S. Pengujian

```bash
npm test
npx tsc --noEmit
```

Hasil verifikasi setelah *cleanup* dan penyelarasan warna:
- **`vitest run`**: **35/35 berkas uji lulus, 287/287 pengujian lulus** (memakai `fakeSupabase` dan data uji tiruan, bukan database produksi).
- **`npx tsc --noEmit`**: **lulus tanpa galat tipe** (exit code `0`).
- **Keterbatasan pengujian:** belum ada pengujian E2E browser otomatis (Playwright/Cypress), belum ada skrip `lint` di `package.json`, dan `npm run build` pada sandbox macOS terhenti di `SecItemCopyMatching failed -50` (lihat rincian di [AUDIT_MENYELURUH_ZYVOPLAN.md](AUDIT_MENYELURUH_ZYVOPLAN.md)).

---

## T. Keamanan & Kendali Manusia

- **Gerbang persetujuan ditegakkan di server** (`src/agent/approvals.ts`, `src/agent/registry.ts`, RPC `decide_approval_tx`): `send_offer` tidak berjalan tanpa baris `approvals` berstatus `approved`/`edited` dengan SHA-256 `params_hash` yang cocok.
- **LLM tidak pernah menulis SQL**: seluruh kueri berparameter, argumen *tool* divalidasi `zod` + `assertKnownOptions`.
- **RLS aktif pada semua 21 tabel tanpa kebijakan publik**; `service_role` hanya dipakai di server/skrip dan memfilter kepemilikan `farmer_id`/`user_id`.
- **Batas laju atomik** via RPC PostgreSQL (`create_run_daily_limit`, `claim_prospect_search`, `claim_offer_draft`).
- **CSP & header keamanan** dikonfigurasi di `next.config.mjs` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`).
- **Integritas stok & demand** dijaga oleh trigger atomik PostgreSQL (`0041` dan `0044`).
- **Validasi unggahan foto profil**: batas 1 MB dan pemeriksaan *magic bytes* JPEG (`ff d8 ff`).
- **Audit trail penuh**: seluruh langkah agen tercatat di `agent_steps`.

---

## U. Roadmap

- **Selesai (kode & uji unit):** fondasi 21 tabel/45 migrasi, impor WFP & Bapanas, loop agen 10 tool, gerbang persetujuan server + transaksi atomik, pra-cek `cekStok` di `decideApproval()`, pencegahan tahun 4 digit polos pada `angkaDariTeks()`, filter `commodity` di backfill Apify `cariProspek()`, penerusan `runId` pada `searchBuyers()`, Auth email/Google/OTP, profil/lahan/tanam, dasbor, Data Panen, Analisis Pasar, Jaringan Pembeli (dasar + Apify), Penawaran manual WA/email, Jadwal & Pengiriman (JSONB), Laporan PDF/XLSX, peta 3D *lazy-load*, penyelarasan palet dasbor, dan agen proaktif harian.
- **Dalam Proses / Perlu Verifikasi:** verifikasi *deployment* Vercel live, uji *end-to-end* multi-akun di Supabase nyata, pemisahan kolom `agreed_price` dari `counter_price`, serta perapian komponen UI besar.
- **Direncanakan (Belum Diimplementasikan):** verifikasi buyer independen, Buyer Portal multi-peran, konfirmasi demand oleh buyer langsung, pengiriman WA/email otomatis *fail-closed* + callback webhook + *opt-out*, Web Notifications / Service Worker / Web Push, notifikasi *in-app* berbasis database, serta skrip *lint* & pengujian E2E browser.

---

## V. Keterbatasan Saat Ini

1. **Harga eceran ≠ harga diterima petani**: data WFP/HDX bersifat eceran bulanan. Estimasi harga grosir, susut bobot, dan ongkos angkut adalah **ASUMSI** tim.
2. **Riwayat sebagian komoditas pendek**: fitur yang didukung adalah deteksi lonjakan dan perbandingan antarwilayah, **bukan** prediksi musiman berbasis ML.
3. **Tidak ada pengiriman penawaran otomatis**: petani tetap mengirim pesan sendiri lewat tautan WhatsApp/email lalu menandai terkirim.
4. **Tahap buyer dicatat manual**: belum ada operator independen atau portal pembeli untuk memverifikasi *demand*.
5. **Penyimpanan jadwal**: `farmer_schedules` menyimpan seluruh jadwal sebagai 1 kolom JSONB per petani (cocok untuk skala awal, kurang ideal untuk kueri laporan SQL lintas jadwal).
6. **Belum ada notifikasi browser asli / Web Push** (hanya toast *in-app* + email proaktif opsional).
7. **Belum ada berkas `LICENSE` dan belum ada skrip `lint`** pada repositori ini.

---

## W. Kontribusi

Proyek ini dikembangkan untuk lomba Tech League 2026 oleh tim **ZYVORA**. Masukan, isu, atau *pull request* dapat diajukan melalui repositori GitHub dengan tetap menjaga aturan keamanan (tanpa rahasia/data pribadi nyata), lolos `npm test` dan `npx tsc --noEmit`, serta mencatat setiap penggunaan alat AI pada `docs/AI_USAGE.md`.

---

## X. Lisensi

Repositori ini **belum menyertakan berkas `LICENSE` di root**. Hak cipta dan ketentuan penggunaan kode mengikuti ketetapan pemilik proyek (**ZYVORA**) hingga berkas lisensi resmi ditambahkan. Lisensi data wilayah (`public/wilayah/LICENSE.txt`) adalah MIT dari `cahyadsn/wilayah`, dan dependensi pihak ketiga tercantum beserta lisensinya pada bagian [F. Tumpukan Teknologi](#f-tumpukan-teknologi).

---

## Y. Kredit & Atribusi Data

- **Tim:** ZYVORA (Tech League 2026 — GDGoC IPB University).
- **Data harga pangan:** WFP via Humanitarian Data Exchange (HDX, lisensi CC BY-IGO), bersumber dari BPS dan PIHPS Bank Indonesia; serta data Bapanas (opsional via Apify).
- **Data cuaca:** BMKG — Prakiraan Cuaca Terbuka.
- **Data kode wilayah:** `cahyadsn/wilayah` (MIT, Kepmendagri No. 300.2.2-2430 Tahun 2025).
- **Deklarasi alat AI:** seluruh penggunaan alat AI dalam pengembangan dan audit proyek ini dicatat di [docs/AI_USAGE.md](docs/AI_USAGE.md).
