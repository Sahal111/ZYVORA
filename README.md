<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="88" />

# Zyvoplan

**AI Agent perencana penjualan hasil panen, oleh ZYVORA**

Agen mencari harga, cuaca, dan calon pembeli. Petani yang memutuskan.

[**Coba aplikasinya**](https://zyvoplan.vercel.app) · [Arsitektur](#arsitektur) · [Cara kerja agen](#cara-kerja-agen) · [Jalankan lokal](#memulai)

![Next.js](https://img.shields.io/badge/Next.js-16-161917?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-161917?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-27642A?logo=googlegemini&logoColor=white)
[![Tes](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml/badge.svg)](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml)

<img src="public/landing/hero.jpg" alt="Lahan pertanian dataran tinggi" width="100%" />

</div>

Karya **Tech League 2026, cabang Software Development** (GDGoC IPB University).

## Masalah

Petani sulit membandingkan harga antarwilayah, mencari pembeli di luar langganan, dan memperhitungkan ongkos serta cuaca sebelum menjual. Asisten AI yang dibiarkan bertindak sendiri juga berisiko mengarang angka atau mengirim pesan yang keliru.

Zyvoplan menjawabnya dengan agen yang bekerja memakai *tool* dan data, lalu **berhenti di server** sebelum tindakan penting sampai petani menyetujui.

## Yang membedakan

- **Bukan sekadar chatbot.** Loop agen ditulis sendiri (tanpa framework agen) dengan 10 *tool* yang argumennya divalidasi `zod`.
- **Persetujuan manusia ditegakkan di kode.** Persetujuan terikat pada hash SHA-256 isi penawaran; isi berubah berarti harus disetujui ulang.
- **Harga tidak boleh dikarang.** Harga draf harus berasal dari pesan petani, estimasi, catatan pembeli, atau harga minimal petani.
- **Semua langkah tercatat** di `agent_steps`.

## Fitur

| Fitur | Isi | Status |
|---|---|---|
| Akun dan profil | Email, Google, reset sandi, lahan, komoditas, foto | Berjalan |
| AI Agent + peta 3D | Streaming langkah agen, kartu persetujuan, ubah harga | Berjalan |
| Analisis pasar | Harga antarkota, tren, deteksi lonjakan, estimasi | Berjalan |
| Data panen | Lot panen dan pengecekan stok | Berjalan |
| Penawaran | Draf, persetujuan, kirim sendiri via WhatsApp atau email | Berjalan (tanpa kirim otomatis) |
| Jadwal dan laporan | Agenda pengiriman, ekspor PDF dan Excel | Berjalan |
| Jaringan pembeli | Prospek manual atau Google Maps (Apify) | Sebagian: verifikasi masih dicatat petani |
| Agen proaktif | Draf harian terjadwal, pemberitahuan email opsional | Berjalan bila dikonfigurasi |
| Portal pembeli, notifikasi browser / Web Push | | Belum ada |

Status "Berjalan" berarti ada di kode dan diuji dengan Supabase tiruan. Uji lintas akun di database nyata belum didokumentasikan.

## Arsitektur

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

## Perjalanan petani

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

## Use case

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

## Alur masuk dan onboarding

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

## Cara kerja agen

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

## Diagram sekuens

Menjalankan perintah:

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

Memutuskan persetujuan:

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

## Basis data

PostgreSQL di Supabase, 45 migrasi di `supabase/migrations/`. Server memakai *service role* (melewati RLS), sehingga kepemilikan data diperiksa di kode. Diagram memuat tabel utama.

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

## Tech stack

| Bagian | Teknologi |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Data dan auth | Supabase (PostgreSQL, Auth, Storage) |
| Agen | Google Gemini (`@google/genai`), `zod` |
| Peta | Three.js |
| Integrasi | BMKG, Apify (opsional), Gmail SMTP (opsional) |
| Ekspor | jsPDF, generator `.xlsx` internal |
| Uji dan deploy | Vitest, GitHub Actions, Vercel |

## Memulai

### Prasyarat

Node.js 22, npm, proyek Supabase, dan kunci API Gemini.

### Instalasi

```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
npm install
cp .env.example .env   # lalu isi nilainya
```

1. Di SQL Editor Supabase, jalankan migrasi `0001` sampai `0045` berurutan, lalu `supabase/seed.sql`.
2. Impor data harga:
   ```bash
   gunzip -k data/wfp_food_prices_idn.csv.gz
   npm run import -- data/wfp_food_prices_idn.csv --retrieved=YYYY-MM-DD
   ```
3. Jalankan `npm run dev`, lalu buka http://localhost:3000.

Verifikasi: `npx tsc --noEmit`, `npm test`, `npm run build`.

### Variabel lingkungan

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

## Contoh penggunaan

Di menu **AI Agent**:

- "Bandingkan harga cabai merah keriting di Kota Bandung dan Kota Bogor untuk 100 kg, lalu cek cuaca."
- "Cari calon pembeli bawang merah di Bandung."
- "Buat draf penawaran untuk pembeli yang cocok sesuai stok saya."

## Akun demo

Belum dicantumkan di repositori. Daftar di [zyvoplan.vercel.app/masuk](https://zyvoplan.vercel.app/masuk?daftar=1).

## Keterbatasan

- Harga data adalah **harga eceran**, bukan harga yang diterima petani. Faktor grosir, susut, dan ongkos angkut adalah **asumsi** tim.
- Riwayat sebagian komoditas pendek, jadi tidak ada prediksi musiman.
- Pesan penawaran tidak dikirim otomatis.
- Identitas dan kebutuhan pembeli belum diverifikasi pihak independen.

## Dokumentasi lain

[Keputusan teknis](docs/decisions/DECISIONS.md) · [Data dan atribusi](docs/technical/DATA.md) · [Deklarasi penggunaan AI](docs/AI_USAGE.md) · [Riwayat perubahan](CHANGELOG.md)

## Lisensi dan penghargaan

Belum ada berkas `LICENSE`; hak cipta pada tim **ZYVORA**. Data wilayah dari `cahyadsn/wilayah` (MIT, lihat `public/wilayah/LICENSE.txt`). Harga: WFP via HDX (CC BY-IGO) dan Badan Pangan Nasional. Prakiraan cuaca: BMKG.
