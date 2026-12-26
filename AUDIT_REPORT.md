# AUDIT_REPORT.md — Full System Audit: ZYVORA (AgriTrade Agent)

> **Tanggal audit:** 26 Desember 2026  
> **Mode kerja:** **AUDIT ONLY — READ ONLY** (tidak ada kode, migrasi, skema, dependensi, atau konfigurasi proyek yang diubah; tidak ada email/pesan keluar; tidak ada panggilan tulis ke layanan eksternal).  
> **Cakupan:** Seluruh struktur repositori `/Users/sahalanwarhadi/project_Sahal/ZYVORA`, 33 migrasi SQL + `seed.sql`, `src/agent/`, `src/api/`, `src/lib/`, `src/app/` (halaman, layout, route API, server actions), `src/components/`, `scripts/`, konfigurasi, dan verifikasi lokal (`npm test`, `npx tsc --noEmit`, `npm ls --depth=0`, `npm run build`).  
> **Catatan keterbatasan audit:**
> 1. **Tidak ada screenshot dashboard yang terlampir** pada pesan permintaan audit ini, sehingga audit tampilan & fungsi dashboard didasarkan langsung pada kode aktual di `src/app/dasbor/page.tsx` dan komponen terkait.
> 2. **Audit tidak menjalankan query live** ke Supabase, Gemini, BMKG, atau Apify (menjaga mode read-only tanpa efek samping). Penerapan migrasi terbaru (`0025`–`0033`) di Supabase produksi dan integrasi live ditandai **NOT VERIFIED**.
> 3. **Audit riwayat `git log`/`git status` gagal di lingkungan sandbox** karena `xcode-select` tidak tersedia (`Operation not permitted`). Pemeriksaan kebersihan rahasia di riwayat Git merujuk ke catatan lama `TASKS.md` (T-029, 20 Des 2026) dan ditandai **NOT VERIFIED** untuk commit terbaru.
> 4. File `docs/AI_USAGE.md` **tidak diubah** pada sesi ini demi mematuhi aturan ketat read-only; tambahkan entri penggunaan AI setelah pemilik menyetujui hasil audit.

---

## Ringkasan Klasifikasi Sistem

| Area | Total Item | Done | Partial | UI Only | Mock | Not Implemented | Broken | Not Verified |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Database | 26 | 0 | 5 | 0 | 3 | 7 | 0 | 11 |
| Backend | 14 | 5 | 7 | 0 | 1 | 1 | 0 | 0 |
| API | 8 | 0 | 4 | 0 | 0 | 2 | 1 | 1 |
| AI Agent | 12 | 4 | 7 | 0 | 1 | 0 | 0 | 0 |
| Buyer Network | 13 | 0 | 5 | 0 | 0 | 8 | 0 | 0 |
| Frontend | 13 | 0 | 9 | 1 | 3 | 0 | 0 | 0 |
| Integration | 6 | 0 | 3 | 0 | 0 | 2 | 0 | 1 |
| **TOTAL** | **92** | **9** | **40** | **1** | **8** | **20** | **1** | **13** |

> Setiap angka pada tabel di atas dipetakan langsung ke daftar item bernomor di Bagian 4–11 dan direkap ulang di Bagian 14–19.

---

## 1. Executive Summary

ZYVORA (**AgriTrade Agent**) sudah memiliki **fondasi inti AI Agent dan autentikasi yang jauh lebih maju daripada yang tertulis di dokumentasi lama**, namun sistemnya **belum utuh secara end-to-end** dan mengalami **split arsitektur** (dua dunia data pembeli dan penawaran) serta **ketidaksinkronan serius antara dokumentasi dan kode**.

### Jawaban Jujur atas 10 Pertanyaan Utama

1. **Apa yang sudah benar-benar selesai (`DONE`)?**  
   Loop agen kustom (`src/agent/runner.ts`), adapter Gemini dengan fallback/timeout/retry (`src/agent/gemini.ts`), tool `get_farmer_profile` & `get_weather_forecast`, serta modul utilitas murni (`pricing.ts`, `supabase.ts`, `komoditas.ts`, `kontak.ts`, `settings.ts`). Semua **188/188 unit test (25 file)** lolos dan **`npx tsc --noEmit` bersih**.
2. **Apa yang baru berupa tampilan (`UI ONLY`)?**  
   Tab **Integrasi** (tombol *Hubungkan / Putuskan Koneksi* hanya state React lokal, khusus BMKG langsung tertimpa status server) dan form **Dukungan** di `/dasbor/pengaturan` (`src/components/Pengaturan.tsx`).
3. **Apa yang masih menggunakan data dummy / simulasi (`MOCK`)?**  
   - **Beranda `/dasbor`** (`src/app/dasbor/page.tsx`): 100% data contoh hardcoded (tanggal `23 Des 2026`, angka panen, grafik, pembeli, harga produsen/grosir/eceran).  
   - **Halaman `/dasbor/laporan`** (`src/components/Laporan.tsx`, `src/lib/laporan.ts`): KPI, grafik, rincian komoditas, transaksi, dan evaluasi AI 100% hardcoded (`Garut`, berlabel `Data demo (dummy)`).  
   - **Landing page `/`** (`src/components/HargaPasar.tsx`): tabel dan grafik harga 7 hari hardcoded (`Data contoh`).  
   - **Tabel `buyers` (8 baris dummy)** dan **`app_settings` (4 asumsi dummy)**: masih menjadi satu-satunya sumber ongkos angkut dan kota tujuan pada `estimate_net_return` dan `/dasbor/analisis-pasar`.
4. **Apa yang belum terhubung ke backend?**  
   Beranda `/dasbor`, `/dasbor/laporan`, tab Integrasi & form Dukungan di `/dasbor/pengaturan`, tautan *Buyer Invitation*, konfirmasi pembeli pada *Jadwal & Pengiriman*, serta pengiriman otomatis email/WhatsApp.
5. **Apa yang belum terhubung ke database?**  
   Tabel legacy **`offers`**, **`outbox`**, dan RPC **`send_offer_tx`** (`0004`) sama sekali tidak lagi dirujuk oleh `src/` atau `scripts/`. Sebaliknya, fitur inti Buyer Network (`buyer_verifications`, `buyer_demands`, `buyer_insights`, `buyer_members`/RBAC, `allocations`, `communications`/`invitations`/`agreements`/`fulfillments`) **belum ada tabelnya sama sekali**. KPI `Riwayat Panen` di `/profil` masih menampilkan `—` padahal tabel `harvest_lots` sudah ada.
6. **Apa saja yang mengalami bug terkonfirmasi?**  
   Ditemukan **16 temuan bug / ketidaksinkronan nyata** (lihat Bagian 12), antara lain:
   - `scripts/serve_api.ts:66` rusak untuk mode NDJSON (hardcode `application/json` + buffer `res.text()`).
   - `src/components/ai-agent/sambung.ts:64` menampilkan `a.params` lama (bukan `a.decided_params`) setelah harga disesuaikan (`edited`), dan mencocokkan offer tanpa `offerId`.
   - `src/lib/prospek.ts:211-217` (`ubahPenawaranProspek`) tidak memeriksa `is_current = true` dan mengizinkan lompatan `disetujui → negosiasi` tanpa `terkirim`.
   - `src/lib/profile.ts:346-355` menghitung `Kesepakatan Penjualan` dari jumlah `approvals` (`approved`/`edited`), bukan dari `prospect_offers` berstatus `kesepakatan`.
   - `src/app/dasbor/page.tsx` memiliki **6 tautan buntu** yang semuanya kembali ke `/dasbor`.
   - `src/agent/tools/options.ts:11-21` membocorkan keberadaan wilayah `admin2` milik petani lain ke seluruh akun lewat `knownRegions()`.
   - `supabase/migrations/0020_prospect_offers.sql` memicu penutupan **semua** penawaran prospek lintas komoditas saat kebutuhan diubah.
   - `src/app/masuk/google.ts:4` menggunakan `APP_URL` yang belum ada di `.env` maupun `.env.example` (fallback `http://localhost:3000`).
7. **Apa yang belum berfungsi / belum dibuat?**  
   Seluruh siklus Buyer Network lanjut (`Qualified → Verified → Active`, verifikasi + evidence, konfirmasi demand oleh buyer, registrasi mandiri buyer, undangan bertoken, Buyer Intelligence, matching supply↔demand deterministik, alokasi atomik, Buyer Portal, RBAC multi-peran), SMTP Gmail (`nodemailer`), WhatsApp Business API & webhook, riwayat run agen di UI, halaman kebijakan privasi, serta `next.config.*`, lint, dan CI/CD.
8. **Bagaimana alur sistem yang sebenarnya?**  
   Saat ini aplikasi terpecah dua jalur yang hanya sebagian bertemu:  
   - *Jalur Harga & Estimasi* membaca `price_observations` (hanya `retail` WFP + opsional Bapanas) + **`buyers` (8 dummy)** + `app_settings` (asumsi).  
   - *Jalur Penawaran & Eksekusi* membaca **`buyer_prospects`** + **`prospect_offers`** + `approvals` → disetujui menjadi `disetujui` → **petani kirim manual via tautan `wa.me` / `mailto:`** → klik *Tandai Sudah Dikirim* → catat balasan manual → *Kesepakatan* → di-merge ke JSONB `farmer_schedules` (terpisah dari `harvest_lots`).
9. **Apakah DB, backend, frontend, dan AI Agent sudah terintegrasi?**  
   **Sebagian.** Auth, Profil, Data Panen, Analisis Pasar, Jaringan Pembeli, Penawaran, AI Agent, dan Jadwal & Pengiriman sudah terhubung ke backend & skema DB masing-masing (diuji dengan DB tiruan), tetapi **belum membentuk satu ekosistem terpadu**: `estimate_net_return` tidak memakai `buyer_prospects`, `harvest_lots` tidak dibaca AI Agent/Jadwal/Laporan/Profil, `offers`/`outbox` terbengkalai, `/dasbor` & `/dasbor/laporan` masih dummy.
10. **Apa yang harus dikerjakan agar siap digunakan petani?**  
    Ikuti roadmap berbasis dependensi di Bagian 22: mulai dari **verifikasi migrasi Supabase `0025`–`0033` & `npm run build`**, tutup bug P0/P1 (OAuth `APP_URL`, bug `sambung.ts`, `ubahPenawaranProspek`, `knownRegions`, `jadwalDb` schema & race condition, `approve` multi-approval & crash recovery), satukan data dummy vs nyata (`buyers` vs `buyer_prospects`), sambungkan `/dasbor` & `/dasbor/laporan` ke DB, lalu baru lanjutkan modul Buyer Network lanjutan sesuai keputusan lingkup pemilik.

---

## 2. Project Architecture

### 2.1 Struktur Direktori Aktual

```text
ZYVORA/
├── data/                         # cabai_2024.csv (3.452 baris), wfp_food_prices_idn.csv (347.003 baris, ignored), bapanas_jabar.json (534 baris)
├── docs/                         # Dokumentasi arsitektur, teknis, keputusan, lomba, AI_USAGE, arsip
├── public/landing/               # Aset gambar landing page & avatar
├── scripts/                      # CLI: demo_tools, import_prices, import_bapanas, run_agent, serve_api, test_gemini
├── supabase/
│   ├── migrations/               # 0001_init.sql s.d. 0033_claim_offer_draft.sql (20 tabel, 7 fungsi SQL, 2 trigger)
│   └── seed.sql                  # 1 petani dummy, 8 buyer dummy, 4 app_settings asumsi
└── src/
    ├── agent/                    # runner, registry (8 tool), approvals, gemini, prompt, dariHalaman
    │   └── tools/                # context, offers, options, prices, ranking, weather (+ unit tests)
    ├── api/                      # handlers.ts (createApi), instance.ts (modelAgen, sameOrigin, route)
    ├── app/                      # Next.js 16 App Router
    │   ├── api/                  # POST /api/runs, GET /api/runs/[id], POST /api/approvals/[id]
    │   ├── masuk/                # Login/daftar email & Google OAuth PKCE (/masuk/google)
    │   ├── profil/               # Profil petani, usaha, lahan, komoditas, ubah sandi
    │   └── dasbor/               # layout + 9 halaman (page, ai-agent, analisis-pasar, data-panen, jadwal-pengiriman, jaringan-pembeli, laporan, penawaran, pengaturan)
    ├── components/               # Komponen UI React (termasuk ai-agent/ Three.js 3D diorama, penawaran/, profil/)
    ├── lib/                      # Logika bisnis & akses DB server-only (supabase, auth, pricing, profile, analisis, panen, prospek, jadwal, jadwalDb, laporan, komoditas, kontak, settings, importPrices)
    └── test/                     # fakeSupabase.ts + fixture bmkg_32.06.24.2002.json
```

### 2.2 Arsitektur Aktual vs Dokumentasi

```mermaid
flowchart TB
  subgraph Client["Browser (React 19 / Next.js 16)"]
    LP["/ (Landing + HargaPasar Mock)"]
    AuthUI["/masuk & /masuk?daftar=1"]
    ProfUI["/profil"]
    DashMock["/dasbor & /dasbor/laporan (MOCK)"]
    RealUI["/dasbor/data-panen, analisis-pasar, jaringan-pembeli, penawaran, jadwal-pengiriman, pengaturan"]
    AgentUI["/dasbor/ai-agent (Three.js + NDJSON)"]
  end

  subgraph Server["Next.js Server (Node 24 lokal / target Node 22)"]
    SA["Server Actions (src/app/*/actions.ts)"]
    RH["Route Handlers (/api/runs, /api/runs/[id], /api/approvals/[id])"]
    Core["src/lib/* + src/agent/* (Service Role Key)"]
    OAuth["/masuk/google (PKCE Callback)"]
  end

  subgraph Ext["Layanan Eksternal"]
    SupaAuth["Supabase Auth (Email + Google)"]
    SupaDB["PostgreSQL Supabase (RLS aktif, 0 policy)"]
    Gem["Google Gemini API"]
    BMKG["API BMKG Publik"]
    Apify["Apify Google Maps Crawler"]
  end

  LP -.-> AuthUI
  AuthUI --> SA --> SupaAuth
  AuthUI --> OAuth --> SupaAuth
  ProfUI --> SA --> Core
  RealUI --> SA --> Core
  AgentUI -->|"POST/GET + Cookie zy_session"| RH --> Core
  Core --> SupaDB
  Core --> Gem
  Core --> BMKG
  Core --> Apify
  DashMock -.->|"Tidak terhubung DB"| Core
```

### 2.3 Ketidaksesuaian Besar antara Dokumentasi dan Kode

| Dokumen | Klaim Dokumentasi | Kondisi Kode Aktual |
|---|---|---|
| `AGENTS.md` (header) | `buyer_prospects` & route ada; `T-049` SMTP direncanakan | `AGENTS.md` sebagian terbaru, namun bagian 4 menyebut proyek **CommonJS** (padahal `tsconfig.json` memakai `"module": "esnext"` & Next.js 16 ESM/bundler) dan `NODE_VERSION` 22 (mesin audit memakai **Node v24.12.0**). |
| `PROJECT.md` (25 Des) | 11 tabel, handler belum di-mount, UI mock statis, 171 uji, `79/80` di ringkasan | **20 tabel**, route `src/app/api/*` sudah ada, 6 halaman dasbor sudah terhubung DB, **188/188 uji lolos**. |
| `RENCANA.md` (23 Des) | 7 tool, tidak ada `src/app/api/`, tidak ada panen/prospek | Dokumen historis perencanaan; kode sudah memiliki 8 tool, route Next.js, `harvest_lots`, `buyer_prospects`, `prospect_offers`, `farmer_schedules`. |
| `TASKS.md` (25 Des) | T-049: agen menegakkan `pref.minVol` & `pref.regions`, `get_farmer_profile` mengembalikan `preferences` | **Dihapus dari kode** per 25 Des (`src/agent/preferences.test.ts:69-82` justru menguji bahwa pengaturan lama diabaikan!). |
| `docs/technical/API.md` | `GET /api/runs/:id` mengembalikan `{ run, steps, offers, approvals, outbox }`; `create_offer_draft` menulis ke `offers`; `pref.minVol`/`pref.regions` aktif | `GET /api/runs/:id` **tidak mengembalikan `outbox`** (`src/api/handlers.ts:154-175`); `offers` diambil dari **`prospect_offers`**; `pref.*` tidak lagi ditegakkan. |
| `docs/technical/DATABASE.md` | Bagian `Agen (belum ditulis oleh kode)`; `offers`/`outbox` aktif; tidak mendokumentasikan `buyer_prospects`, `farmer_schedules`, `harvest_lots` secara utuh | Tabel `offers`/`outbox` **mati**; tabel aktif sebenarnya adalah `buyer_prospects`, `prospect_offers`, `harvest_lots`, `farmer_schedules`, `prospect_searches`, `offer_draft_calls`. |
| `README.md` | Menyebut "agen dan gerbang persetujuan..." namun di bagian `npm run dev` masih menyebut Node 22 wajib & contoh `npm run demo` tidak menyebut migrasi `0033` | `package.json` tidak memiliki field `"engines"`, tidak ada skrip `lint`. |

---

## 3. Technology Stack

### 3.1 Dependensi Aktual (`package.json`)

| Paket | Versi | Penggunaan Aktual | Catatan Audit |
|---|---|---|---|
| `next` | `16.5.3` | App Router, Server Components, Server Actions, Route Handlers, Turbopack | **Tidak ada `next.config.*`** (tanpa security headers kustom). |
| `react` / `react-dom` | `19.3.1` | UI & Client Components | Normal. |
| `@supabase/supabase-js` | `^2.109.0` | DB server (service role), Auth anon, OAuth PKCE | Hanya dipakai di server (`src/lib/`, `scripts/`). |
| `@google/genai` | `^3.12.0` | Function calling agen (`gemini.ts`) & rapikan pesan (`prospek.ts`) | `prospek.ts` membuat instance terpisah tanpa retry/timeout/fallback. |
| `zod` | `^4.6.7` | Validasi tool, API, profil, panen, prospek, jadwal, BMKG | Dipakai konsisten kecuali `jadwalDb.ts` terlalu longgar (`looseObject`). |
| `three` + `@types/three` | `^0.188.0` | Peta diorama 3D di `/dasbor/ai-agent` | Berat di client bundle; memerlukan WebGL. |
| `maplibre-gl` | `^5.24.2` | **TIDAK DIGUNAKAN** (0 impor di `src/` atau `scripts/`) | **Dead dependency** berat di `dependencies`. |
| `csv-parse` | `^7.0.3` | `scripts/import_prices.ts` & `tools.test.ts` | Hanya CLI/test, bukan runtime web. |
| `dotenv` | `^18.0.10` | Skrip CLI (`scripts/*.ts`) | Normal. |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | Styling UI | Normal. |
| `tsx` | `^4.23.16` | Menjalankan skrip TypeScript CLI | Normal. |
| `typescript` | `^7.1.2` | Type check (`npx tsc --noEmit`) | Bersih (0 galat). |
| `vitest` | `^4.1.12` | Unit test (`npm test`) | 25 file, 188/188 lolos. |

**Ekstraneous packages (`npm ls --depth=0`):** `@emnapi/runtime@1.11.3`, `@img/sharp-wasm32@0.35.6`.  
**Belum terpasang (walau disebut di dokumentasi/rencana):** `nodemailer`, `@supabase/ssr`, `eslint`.  
**Runtime mesin audit:** Node.js **`v24.12.0`** (dokumen menyebut Node 22). Tidak ada file `LICENSE`, CI workflow (`.github/workflows/`), `vercel.json`, atau `next.config.*`.

### 3.2 Variabel Lingkungan (Tanpa Nilai Rahasia)

| Variabel | `.env.example` | `.env` (Status Aman) | Dipakai di Kode |
|---|---|---|---|
| `SUPABASE_URL` | Ada | `<SET, len=40>` | Ya (`supabase.ts`, `auth.ts`, scripts) |
| `SUPABASE_SERVICE_ROLE_KEY` | Ada | `<SET, len=41>` | Ya (server & scripts saja) |
| `SUPABASE_ANON_KEY` | Ada | `<SET, len=46>` | Ya (`auth.ts`) |
| `GEMINI_API_KEY` | Ada | `<SET, len=53>` | Ya (`instance.ts`, `prospek.ts`, scripts) |
| `APIFY_TOKEN` | Ada | `<SET, len=46>` | Ya (`prospek.ts`) |
| `GEMINI_MODEL` | Ada | `<SET, len=21>` | Ya (`instance.ts`, `prospek.ts`, scripts) |
| `GEMINI_FALLBACK_MODEL` | Ada | `<SET, len=21>` | Ya (`instance.ts`, `run_agent.ts`) |
| `GEMINI_THINKING` | Ada | `<SET, len=7>` | Ya (`instance.ts`, scripts) |
| `DAILY_RUN_LIMIT` | Ada | `<SET, len=3>` | Ya (`instance.ts`, `serve_api.ts`) |
| `GMAIL_USER` | Ada | `<EMPTY>` | **Tidak dipakai** di kode mana pun |
| `GMAIL_APP_PASSWORD` | Ada | `<EMPTY>` | **Tidak dipakai** di kode mana pun |
| `OUTBOUND_MODE` | Ada | `<SET, len=10>` | **Tidak dipakai** di kode mana pun |
| `APP_URL` | **Tidak ada** | **Tidak ada** | **Ya!** (`src/app/masuk/google.ts:4`, fallback `http://localhost:3000`) |
| `API_PORT` | Tidak ada | Tidak ada | Opsional (`scripts/serve_api.ts:39`, bawaan `3001`) |
| `FARMER_NAME` | Tidak ada | Tidak ada | Opsional (`scripts/run_agent.ts:24`, bawaan `"Pak Dedi (dummy)"`) |

---

## 4. Database Audit

### 4.1 Ringkasan Skema, Migrasi, RLS, Fungsi & Trigger

- **Jumlah migrasi:** 33 berkas (`0001_init.sql` s.d. `0033_claim_offer_draft.sql`).
- **Jumlah tabel fisik:** **20 tabel** (semuanya memiliki `enable row level security` tanpa policy apa pun → akses `anon`/`authenticated` tertutup total; server mengakses lewat Secret key yang melewati RLS).
- **Seed (`supabase/seed.sql`):** 1 petani dummy (`Pak Dedi (dummy)`, `TASIKMALAYA`, `32.06.24.2002`, `min_price_idr = 50000`), 8 pembeli dummy (Bandung, Jakarta Timur, Bogor, Tasikmalaya; `transport_cost_per_kg` ASUMSI), 4 `app_settings` (`shrinkage_pct 0.05`, `wholesale_factor 0.8`, `spike_threshold 0.2`, `price_round_to 500`).
- **Fungsi SQL (RPC) aktif/legacy:**
  1. `send_offer_tx` (`0004`) — **ORPHANED** (tidak pernah dipanggil `src/` atau `scripts/`).
  2. `list_price_commodities()` (`0006`) — dipakai `options.ts` (`knownCommodities`).
  3. `save_farmer_profile(...)` (`0007`, diperbarui `0010`, `0011`) — dipakai `profile.ts` (`saveProfile`).
  4. `save_farmer_settings(...)` (`0015`) — dipakai `profile.ts` (`saveSettings`). *Catatan: masih mengizinkan kunci `'ai'` walau sudah dihapus di T-053.*
  5. `decide_approval_tx(...)` (`0025`) — dipakai `approvals.ts` (`decideApproval`).
  6. `create_run_daily_limit(...)` (`0027`) — dipakai `handlers.ts` (`postRun`).
  7. `claim_prospect_search(...)` (`0028`) — dipakai `prospek.ts` (`cariProspek`).
  8. `claim_offer_draft(...)` (`0033`) — dipakai `prospek.ts` (`drafPenawaranProspek`).
- **Trigger database (2):**
  1. `buyer_prospects_need_changed` (`0020`, `close_prospect_offers()`): saat `volume_kg`, `need_date`, atau `price_per_kg` diubah pada `buyer_prospects`, **semua** `prospect_offers` dengan `is_current = true` milik prospek itu diubah menjadi `is_current = false` dan (bila bukan `kesepakatan`) menjadi `ditolak`.
  2. `buyer_prospects_not_interested` (`0021`, `reject_open_offers()`): saat `buyer_prospects.status = 'tidak_berminat'`, semua `prospect_offers` selain `kesepakatan`/`ditolak` diubah menjadi `ditolak`.
- **Enum SQL:** Tidak menggunakan PostgreSQL `ENUM`; semua status menggunakan `text` + `CHECK` constraint (kecuali `buyer_prospects.status` yang **tidak memiliki `CHECK` constraint sama sekali**!).

### 4.2 Pemetaan `Database Table → Backend Service → API → Frontend` & Status

| # | Tabel | Migrasi | RLS | Backend Service | API / Action | Frontend | Status | Catatan / Masalah |
|---|---|---|---|---|---|---|---|---|
| 1 | `markets` | `0001` | Ya (0 policy) | `profile.ts` (`listLocations`), `ai-agent/page.tsx` (`titikKota`), `import_prices.ts`, `import_bapanas.ts` | SSR pages | `/profil`, `/dasbor/analisis-pasar`, `/dasbor/ai-agent` | **NOT VERIFIED** | Query `listLocations` & `titikKota` tanpa pagination (risiko cap 1.000 baris); live DB belum diverifikasi. |
| 2 | `price_observations` | `0001`, `0009`, `0032` | Ya | `prices.ts`, `options.ts`, `analisis.ts`, `import_prices.ts`, `import_bapanas.ts` | `POST /api/runs`, SSR | `/dasbor/analisis-pasar`, `/dasbor/ai-agent`, `/profil`, `/dasbor/data-panen` | **NOT VERIFIED** | Migrasi `0009`/`0032` belum diverifikasi live; data WFP hanya `retail` (tidak ada `producer`/`wholesale`). |
| 3 | `farmers` | `0001`, `0003`, `0005`, `0012`, `0014` | Ya | `auth.ts`, `context.ts`, `profile.ts` | `simpanProfil`, `simpanUsaha`, `simpanPengaturan`, `/api/*` | `/profil`, `/dasbor/*` | **NOT VERIFIED** | Tidak ada FK `user_id → auth.users(id)`; `0012`/`0014` belum diverifikasi live; `min_price_idr` legacy masih ada. |
| 4 | `farmer_crops` | `0005`, `0010`, `0011` | Ya | `context.ts`, `profile.ts` | `simpanProfil`, `ubahAktifKomoditas`, `/api/*` | `/profil`, `/dasbor/ai-agent`, `/dasbor/analisis-pasar` | **NOT VERIFIED** | Tanpa explicit `GRANT service_role`; `0010`/`0011` belum diverifikasi live; potensi bug SQL `NOT IN` bila ada `NULL`. |
| 5 | `farmer_lands` | `0013` | Ya | `context.ts`, `profile.ts` | `simpanLahan` | `/profil`, konteks AI Agent | **PARTIAL** | Tanpa explicit `GRANT`; tidak ada aksi **hapus** lahan; `commodity` tidak divalidasi ke DB. |
| 6 | `buyers` | `0001`, `0005` | Ya | `context.ts` (`listBuyers`), `options.ts` (`knownRegions`), `analisis.ts` | `POST /api/runs`, SSR | `/dasbor/analisis-pasar`, `/dasbor/ai-agent` (via `estimate_net_return`) | **MOCK** | Hanya 8 baris dummy dari `seed.sql`; terputus total dari `buyer_prospects`; kolom `consent_at`/`email`/`whatsapp` dari `0005` tidak pernah dipakai. |
| 7 | `app_settings` | `0001` | Ya | `context.ts` (`getSettings`), `analisis.ts` | `POST /api/runs`, SSR | `/dasbor/analisis-pasar`, `/dasbor/ai-agent` | **MOCK** | 4 nilai ASUMSI dummy; belum ada UI/API untuk melihat/mengubah nilainya. |
| 8 | `weather_cache` | `0001` | Ya | `weather.ts` | `POST /api/runs`, SSR | `/profil`, `/dasbor/pengaturan`, `/dasbor/analisis-pasar`, `/dasbor/jadwal-pengiriman`, `/dasbor/laporan` | **NOT VERIFIED** | `ai-agent/page.tsx` (`lokasiLahan`) melewati cache ini; upsert error diabaikan diam-diam. |
| 9 | `agent_runs` | `0001`, `0027` | Ya | `runner.ts`, `handlers.ts`, `profile.ts`, `ai-agent/page.tsx` | `POST /api/runs`, `GET /api/runs/[id]`, `POST /api/approvals/[id]` | `/dasbor/ai-agent`, `/profil` | **NOT VERIFIED** | Tidak ada FK `user_id → auth.users(id)`; `0027` belum diverifikasi live; tidak ada daftar riwayat run di UI. |
| 10 | `agent_steps` | `0001` | Ya | `runner.ts`, `handlers.ts` | `GET /api/runs/[id]` | `/dasbor/ai-agent` (ringkas 1 baris `tool_name`) | **NOT VERIFIED** | Audit log backend ada, namun UI belum menampilkan linimasa/detail `args`/`result`/`latency_ms`. |
| 11 | `offers` | `0001` | Ya | **TIDAK ADA** | **TIDAK ADA** | **TIDAK ADA** | **NOT IMPLEMENTED** | Tabel legacy **orphaned** (0 referensi di `src/`/`scripts/`), digantikan `prospect_offers`. |
| 12 | `approvals` | `0001`, `0025` | Ya | `approvals.ts`, `registry.ts`, `dariHalaman.ts`, `handlers.ts`, `profile.ts` | `POST /api/approvals/[id]`, `setujuiPenawaran`, `ubahPenawaran` | `/dasbor/ai-agent`, `/dasbor/penawaran`, `/dasbor/jaringan-pembeli`, `/profil` | **NOT VERIFIED** | `0025` belum diverifikasi live; salah dipakai sebagai penghitung `Kesepakatan Penjualan` di `/profil`. |
| 13 | `outbox` | `0001`, `0002` | Ya | **TIDAK ADA** | **TIDAK ADA** | **TIDAK ADA** | **MOCK** | Skema simulasi pengiriman lama yang **orphaned** (0 referensi di `src/`/`scripts/`). |
| 14 | `market_analyses` | `0008` | Ya | `analisis.ts` | `simpan` (`/dasbor/analisis-pasar`) | `/dasbor/analisis-pasar` (tab Riwayat) | **NOT VERIFIED** | Tanpa explicit `GRANT`; `0008` belum diverifikasi live; tidak ada edit/hapus catatan. |
| 15 | `buyer_prospects` | `0016`–`0019`, `0029` | Ya | `prospek.ts`, `offers.ts`, `dariHalaman.ts` | Server actions `jaringan-pembeli`, `GET /api/runs/[id]` | `/dasbor/jaringan-pembeli`, `/dasbor/penawaran`, `/dasbor/ai-agent` | **PARTIAL** | Tanpa explicit `GRANT`; tanpa `CHECK` pada `status`; punya 3 kolom mati (`offer_message`, `offer_sent_at`, `offer_status`); tanpa `consent_at`, `opt_out`, `evidence`, `record_kind`. |
| 16 | `prospect_offers` | `0020`–`0023`, `0026`, `0031` | Ya | `prospek.ts`, `offers.ts`, `approvals.ts`, `dariHalaman.ts`, `panen.ts`, `jadwalDb.ts`, `handlers.ts` | `POST /api/approvals/[id]`, `GET /api/runs/[id]`, server actions | `/dasbor/jaringan-pembeli`, `/dasbor/penawaran`, `/dasbor/data-panen`, `/dasbor/jadwal-pengiriman`, `/dasbor/ai-agent` | **PARTIAL** | Trigger `0020` menutup **semua** komoditas prospek (inkonsisten dgn `0031`); `ubahPenawaranProspek` tidak cek `is_current`; `0026`/`0031` belum diverifikasi live. |
| 17 | `farmer_schedules` | `0024` | Ya | `jadwalDb.ts` | `simpanJadwalPetani` | `/dasbor/jadwal-pengiriman` | **PARTIAL** | JSONB tak terstruktur (`looseObject`), last-write-wins tanpa versioning/locking, terpisah dari `harvest_lots`, tidak ada query relasional untuk Laporan. |
| 18 | `prospect_searches` | `0028` | Ya | `prospek.ts` (`cariProspek`) | `cariDiInternet` | `/dasbor/jaringan-pembeli` | **NOT VERIFIED** | Tanpa explicit `GRANT`; migrasi `0028` belum diverifikasi live. |
| 19 | `harvest_lots` | `0030` | Ya | `panen.ts` | `simpanLot`, `ubahStatus` | `/dasbor/data-panen` | **PARTIAL** | Belum ada edit detail/hapus lot; belum dihubungkan ke AI Agent, `/profil`, `/dasbor`, `/dasbor/jadwal-pengiriman`, atau `/dasbor/laporan`; alokasi bukan tabel atomik. |
| 20 | `offer_draft_calls` | `0033` | Ya | `prospek.ts` (`drafPenawaranProspek`) | `drafPenawaran` | `/dasbor/jaringan-pembeli` | **NOT VERIFIED** | Tanpa explicit `GRANT`; migrasi `0033` belum diverifikasi live. |
| 21 | `buyer_verifications` | — | — | — | — | — | **NOT IMPLEMENTED** | Belum ada tabel bukti verifikasi buyer. |
| 22 | `buyer_demands` | — | — | — | — | — | **NOT IMPLEMENTED** | Belum ada tabel kebutuhan buyer terkonfirmasi & masa berlaku. |
| 23 | `buyer_insights` | — | — | — | — | — | **NOT IMPLEMENTED** | Belum ada tabel snapshot Buyer Intelligence. |
| 24 | `buyer_members` (RBAC) | — | — | — | — | — | **NOT IMPLEMENTED** | Belum ada peran multi-aktor (petani/buyer/operator). |
| 25 | `allocations` | — | — | — | — | — | **NOT IMPLEMENTED** | Alokasi volume hanya dihitung ulang in-memory di `panen.ts`. |
| 26 | `communications` / `invitations` / `agreements` / `fulfillments` | — | — | — | — | — | **NOT IMPLEMENTED** | Belum ada model komunikasi terpadu, undangan bertoken, kontrak dua pihak, atau fulfillment berbasis bukti. |

### 4.3 Temuan Integritas & Risiko Database Tambahan

- **Inkonsistensi `GRANT` ke `service_role`:** `0020`, `0024`, dan `0030` mencantumkan `grant all ... to service_role`, sedangkan `0005` (`farmer_crops`), `0008` (`market_analyses`), `0013` (`farmer_lands`), `0016` (`buyer_prospects`), `0028` (`prospect_searches`), dan `0033` (`offer_draft_calls`) tidak mencantumkannya. Pembuatan database dari nol berisiko `permission denied` bila default privileges proyek berbeda.
- **Potensi race condition & NULL trap di `save_farmer_profile` (`0011`):** Tidak mengunci baris `farmers` (`for update` / `on conflict (user_id)`) sehingga dua submit profil pertama yang bersamaan akan memicu pelanggaran indeks unik `farmers_user_id_uniq` (HTTP 500). Selain itu `commodity not in (select c->>'commodity' ...)` rentan mengosongkan hasil delete jika ada elemen `NULL`.
- **Relasi hilang:** `farmers`, `app_settings`, `weather_cache`, `buyers`, dan `price_observations` hanya dihubungkan lewat teks `admin2` (sensitif kapitalisasi). `farmers.user_id` dan `agent_runs.user_id` tidak memiliki FK ke `auth.users(id)`.
- **Kunci lama `'ai'` tertinggal di `save_farmer_settings` (`0015`):** Masih menerima `'ai'` walaupun T-053 sudah menghapus fitur mode AI.
- **Risiko duplikasi & ketidaksinkronan data:** `offers` vs `prospect_offers`, `buyer_prospects.offer_*` vs `prospect_offers`, `harvest_lots` vs `farmer_schedules.data.harvestSchedules`, `buyers` vs `buyer_prospects`, serta `buyer_prospects` tanpa `consent_at` padahal menyimpan nomor telepon publik hasil scraping Apify.

---

## 5. Backend Audit

| # | Modul / Service | Fungsi Utama | Validasi | Kepemilikan / Auth | DB / Eksternal | Status | Catatan / Masalah |
|---|---|---|---|---|---|---|---|
| 1 | `src/lib/supabase.ts` | `getSupabase()` singleton service-role + retry baca `GET` 1x | Cek env | Server-only | Supabase | **DONE** | 2/2 uji lolos (`supabase.test.ts`). |
| 2 | `src/lib/pricing.ts` | `roundToNearest`, `detectSpike`, `rankDestinations` | Tidak ada (fungsi murni) | N/A | Tidak ada | **DONE** | 9/9 uji lolos; catatan B-01 (`detectSpike` pakai 2 titik data, bukan 2 bulan kalender). |
| 3 | `src/lib/komoditas.ts` | `indonesia()`, `hasilTani()` | Mapping dictionary | N/A | Tidak ada | **DONE** | 1/1 uji lolos; sinkron dengan migrasi `0032`. |
| 4 | `src/lib/kontak.ts` | `nomorWa`, `tautanWa`, `tautanEmail` | Regex seluler `628\d{7,11}` | N/A | Tidak ada | **DONE** | 1/1 uji lolos; nomor telepon rumah/PSTN otomatis tidak menghasilkan link `wa.me`. |
| 5 | `src/lib/settings.ts` | `hanyaPerubahan`, `gabungPengaturan` | Diff/merge rekursif | N/A | Tidak ada | **DONE** | 1/1 uji lolos. |
| 6 | `src/lib/importPrices.ts`, `scripts/import_prices.ts`, `scripts/import_bapanas.ts` | `isRealDate`, `replaceSource`, impor CSV WFP & JSON Bapanas | Validasi tanggal, level, harga > 0 | CLI | `markets`, `price_observations` | **PARTIAL** | 3/3 uji lolos; non-transaksional (B-04: duplikat sementara & risiko race bila 2 impor berjalan paralel); `import_prices.ts` & `import_bapanas.ts` membuat klien Supabase sendiri (B-05). |
| 7 | `src/lib/auth.ts`, `src/app/session.ts`, `src/app/masuk/actions.ts` | `signIn`, `signUp`, `userFromToken`, `farmerFromToken`, `gantiSandiAkun`, `kirimKodeReset`, `gantiSandi`, `klienGoogle` | Zod email/kode/sandi | `getUser(token)` tiap request; cookie `httpOnly`, `sameSite=lax`, `secure` di prod | Supabase Auth, `farmers` | **PARTIAL** | 11/11 uji lolos. **Celah:** tidak ada refresh token (sesi habis ±1 jam); `keluar()` tidak memanggil `signOut()` di Supabase; `gantiSandiAkun` hanya `signOut({ scope: "local" })`; `lupa()` tanpa `.trim().toLowerCase()`; `APP_URL` tidak terdokumentasi di `.env.example`/`.env`. |
| 8 | `src/lib/profile.ts` | `listLocations`, `saveProfile`, `saveFarmProfile`, `saveSettings`, `saveLand`, `getProfile`, `setCropActive` | Zod (`profileSchema`, `farmSchema`, `landSchema`, `settingsSchema`) | `userId` dari sesi; filter `farmer_id` | `markets`, `farmers`, `farmer_crops`, `farmer_lands`, `agent_runs`, `approvals` | **PARTIAL** | 18/18 uji lolos. **Masalah:** `listLocations()` tanpa pagination; `getProfile()` query `agent_runs` tanpa pagination + `.in("run_id", runIds)`; `approvedAgreements` salah hitung dari `approvals` (bukan kesepakatan); `saveLand` tanpa validasi komoditas & tanpa hapus; `setCropActive` diam bila 0 baris terubah. |
| 9 | `src/lib/analisis.ts` | `ambilAnalisis`, `simpanAnalisis`, `ambilRiwayat` | Zod `Isian` + harga diambil ulang di server | `farmerId` dari sesi | `price_observations`, **`buyers` (dummy)**, `market_analyses`, BMKG | **PARTIAL** | 4/4 uji lolos; ongkos & kandidat kota bergantung pada 8 baris dummy `buyers`; cache memori `simpanan` tidak pernah membersihkan entri kedaluwarsa (potensi pertumbuhan memori). |
| 10 | `src/lib/panen.ts` | `alokasikan`, `ringkasPanen`, `muatPanen`, `tambahLot`, `ubahStatusLot` | Zod `Baru` + tanggal dipetik ≤ hari ini | `farmerId` dari sesi | `harvest_lots`, `prospect_offers` | **PARTIAL** | 2/2 uji lolos; tidak ada edit detail/hapus lot; alokasi dihitung dinamis per nama komoditas tanpa tabel atomik & tanpa memeriksa mutu/lokasi; `commodity` tidak divalidasi ke DB; `ubahStatusLot` tidak memeriksa `error` pada query awal. |
| 11 | `src/lib/prospek.ts` | `daftarProspek`, `tambahProspek`, `ubahStatusProspek`, `konfirmasiKebutuhanProspek`, `drafPenawaranProspek`, `tulisPenawaran`, `tandaiTerkirimProspek`, `ubahPenawaranProspek`, `simpanKontakProspek`, `cariProspek` | Zod sebagian | Filter `farmer_id` di semua mutasi | `buyer_prospects`, `prospect_offers`, `prospect_searches`, `offer_draft_calls`, Apify, Gemini | **PARTIAL** | 19/19 uji lolos. **Bug/masalah:** `ubahPenawaranProspek` **tidak mengecek `is_current = true`** dan mengizinkan `disetujui → negosiasi` tanpa `terkirim`; `drafPenawaranProspek` memanggil `GoogleGenAI` langsung tanpa timeout/retry/fallback; `tanggalButuh()` selalu mengembalikan `null`; `cariProspek` tidak memvalidasi string `wilayah`/`komoditas` di level service; tidak ada `consent_at`/hapus prospek. |
| 12 | `src/lib/jadwal.ts`, `src/lib/jadwalDb.ts` | `muatJadwal`, `simpanJadwalDb`, `gabungKesepakatan`, `kirimPesanan`, `selesaikanPengiriman`, `tambahJadwalPanen`, `ubahBuktiPengiriman`, `buatDetail` | **`z.looseObject({ id: z.string() })` terlalu longgar** | `farmerId` dari sesi | `farmer_schedules`, `prospect_offers` | **PARTIAL** | 9/9 uji lolos; last-write-wins tanpa versioning; `simpanJadwalDb` tidak me-log error DB; `buatDetail` punya default dummy hardcoded (`#OFF-0012`, `Garut`, `L300 D 8412 XY`); `tambahJadwalPanen` ID berbasis `length+1` & hardcode `area: "0,5 ha"`; `selesaikanPengiriman` mengubah `"-"` jadi `0`; `ubahBuktiPengiriman` hanya boolean petani tanpa bukti file/konfirmasi buyer. |
| 13 | `src/lib/laporan.ts` | Konstanta dummy + filter & `susunGrafik` | N/A | N/A | Tidak ada | **MOCK** | 5/5 uji lolos pada data hardcoded saja. Tidak ada koneksi DB sama sekali. |
| 14 | Outbound Email/WA, Webhook, Jobs, File Upload | — | — | — | — | **NOT IMPLEMENTED** | Tidak ada `nodemailer`, SMTP Gmail, WhatsApp API, verifikasi tanda tangan webhook, queue/background job, atau upload foto/dokumen bukti. |

---

## 6. API Endpoint Audit

### 6.1 Route Handlers & Server Endpoints

| # | Method | URL Endpoint | Fungsi | Input & Validasi | Proses Bisnis & DB | Auth / Authz | Response / Error | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | `POST` | `/api/runs` (`src/app/api/runs/route.ts`) | Membuat & menjalankan run AI Agent (JSON atau streaming NDJSON) | `{ inputText }` string 1–1000 (`zod`) | `sameOrigin` → `create_run_daily_limit` (RPC `0027`, atomik per user+hari WIB) → `runAgent()` (`agent_runs`, `agent_steps`, tool DB/BMKG/Gemini) | Cookie `zy_session` atau Bearer token (`401`); identitas dari sesi | `200` (`completed` / `awaiting_approval` / `failed`) atau stream NDJSON; `400`, `401`, `403`, `429`, `500` | **PARTIAL** |
| 2 | `GET` | `/api/runs/:id` (`src/app/api/runs/[id]/route.ts`) | Membaca detail run, langkah, penawaran, dan persetujuan | `id` UUID (`zod`) | Ambil `agent_runs`, `agent_steps` (hilangkan thought signature), **`prospect_offers`**, `approvals` | `401` tanpa sesi; `404` bila `user_id !== farmer.userId` | `200 { run, steps, offers, approvals }` (**tanpa `outbox`** — beda dari `API.md`); `400`, `401`, `404`, `500` | **PARTIAL** |
| 3 | `POST` | `/api/approvals/:id` (`src/app/api/approvals/[id]/route.ts`) | Keputusan petani (`approve`/`reject`/`edit`) & melanjutkan run | UUID + discriminated union `{ decision, pricePerKg? }` | Cek pemilik lewat `approvals → agent_runs.user_id` → `decideApproval` (RPC `0025`) → jika bukan `reject`, `runAgent()` | `401` tanpa sesi; `404` milik akun lain; `sameOrigin` | `200` (`rejected` atau hasil `runAgent`); `400`, `401`, `403`, `404`, `409`, `500` | **PARTIAL** |
| 4 | `GET` | `/masuk/google` (`src/app/masuk/google/route.ts`) | Callback OAuth Google (PKCE) | Query `?code=...` | `exchangeCodeForSession(code)` → set cookie `zy_session` → redirect `/dasbor` | Cookie `code-verifier` `httpOnly` | Redirect `/dasbor` atau `/masuk?gagal=1` | **NOT VERIFIED** |
| 5 | `POST` (Next.js Server Actions) | `/masuk`, `/profil`, `/dasbor/*` (25 action) | Mutasi form & aksi UI (auth, profil, lahan, komoditas, usaha, pengaturan, panen, analisis, prospek, penawaran, jadwal) | Bervariasi (Zod di `lib/*`; beberapa action tidak menangkap exception `decideApproval`) | Semua action terproteksi memanggil `requireUser()` atau `requireFarmer()` lalu `src/lib/*` | Sesi `zy_session` diverifikasi ke Supabase Auth | Objek `{ ok, galat/errors }` atau redirect / unhandled 500 pada `ubahPenawaran` | **PARTIAL** |
| 6 | `POST/GET` | `scripts/serve_api.ts` (`http://127.0.0.1:3001`) | Server HTTP lokal CLI untuk uji curl | Sama dengan `handlers.ts` | Memanggil `createApi` langsung tanpa `sameOrigin()` | Bearer token / cookie | **BUG:** hardcode `content-type: application/json` dan `await res.text()` sehingga mematahkan streaming NDJSON | **BROKEN** |
| 7 | `GET/PUT` | `/api/me`, `/api/settings`, `/api/webhooks/*` | Endpoint rencana di `API.md` & webhook outreach | — | — | — | — | **NOT IMPLEMENTED** |
| 8 | `GET` | `/api/runs`, `/api/portal/*` | Daftar riwayat run agen & API Buyer Portal | — | — | — | — | **NOT IMPLEMENTED** |

### 6.2 Catatan Endpoint Penting

- **Cek CSRF (`src/api/instance.ts:39-47`):** `sameOrigin(req)` membandingkan `new URL(origin).host === req.headers.get("host")` — mengabaikan skema (`http:` vs `https:`) dan mempercayai header `host` mentah. Bila `Origin` kosong, permintaan diloloskan (demi `curl` dengan Bearer token).
- **`DAILY_RUN_LIMIT` falsy trap (`src/api/instance.ts:27`):** `Number(process.env.DAILY_RUN_LIMIT) || undefined` mengubah nilai `"0"` menjadi `20`.
- **Gagal parsial di `POST /api/approvals/:id`:** `decideApproval()` melakukan commit transaksi DB sebelum `runAgent()` dipanggil. Jika Gemini error/timeout di `runAgent()`, persetujuan sudah `approved`/`edited` sementara run tertahan di status `running` dan **tidak muncul lagi** saat `/dasbor/ai-agent` dimuat ulang (karena halaman hanya mencari `status = 'awaiting_approval'`).
- **Unhandled throw pada `ubahPenawaran` (`src/app/dasbor/jaringan-pembeli/actions.ts:83`):** ketika menolak draf agen yang sudah diputuskan di tab lain, `decideApproval` melempar exception tanpa `try/catch`, menghasilkan 500 generik Next.js alih-alih `{ ok: false, galat }`.
- **Ketidaksesuaian `API.md`:** `API.md` masih menuliskan `outbox` pada `GET /api/runs/:id`, penegakan `pref.minVol`/`pref.regions`, dan `offers` (bukan `prospect_offers`).

---

## 7. AI Agent Audit

### 7.1 Arsitektur Runtime & Mekanisme Kendali

- **Orkestrasi (`src/agent/runner.ts`):** Loop kustom tanpa framework agen; batas `MAX_MODEL_CALLS = 12`; seluruh state disimpan di `agent_steps` (`replay()` menyusun ulang riwayat percakapan termasuk *thought signature* Gemini). **Mendukung pemanggilan tool berurutan (multi-step reasoning)** menggunakan hasil tool sebelumnya dan eksekusi paralel dalam satu giliran (`Promise.all`).
- **Adapter LLM (`src/agent/gemini.ts`):** Menggunakan `@google/genai`, timeout 30 detik, retry SDK 3x (`initialDelay: 1`, `maxDelay: 8`), fallback ke `GEMINI_FALLBACK_MODEL` hanya untuk status sementara (`408, 429, 500, 502, 503, 504, 529`, `AbortError`, `TimeoutError`), opsional `thinkingLevel`.
- **Prompt Sistem (`src/agent/prompt.ts`):** Menyertakan tanggal WIB hari ini, larangan mengarang angka uang, aturan harga eceran vs petani, kewajiban atribusi BMKG, instruksi berhenti saat `menunggu persetujuan`, dan penegasan bahwa isi hasil tool adalah data (anti prompt-injection dasar).
- **Registri & Validasi (`src/agent/registry.ts`):** Satu pintu `callTool()`, deklarasi Gemini dihasilkan langsung dari skema Zod (`z.toJSONSchema`), klasifikasi risiko ditentukan kode (`low` / `medium` / `high`).
- **Gerbang Persetujuan (`src/agent/approvals.ts`, `registry.ts:201-225`):** Untuk tool `high` (`send_offer`), server mengambil parameter aktual dari DB (`offerApprovalParams`), menghitung SHA-256 canonical JSON (`hashParams`), dan menolak eksekusi bila tidak ada baris `approvals` berstatus `approved`/`edited` dengan hash cocok. Perubahan harga lewat `edit` menyusun ulang pesan & hash secara atomik via RPC `decide_approval_tx`.

### 7.2 Tabel Audit AI Agent Tool (8 Tools) & Komponen Inti

| # | AI Agent Tool / Komponen | Fungsi | Implementasi | Status | Masalah |
|---|---|---|---|---|---|
| 1 | `get_farmer_profile` | Profil petani, komoditas aktif, lahan, `destinationRegions` | Nyata (`context.ts` → `farmers`, `farmer_crops`, `farmer_lands`, `knownRegions`) | **DONE** | `API.md` usang masih menyebut field `preferences`; `destinationRegions` terdampak masalah `knownRegions()`. |
| 2 | `get_price_snapshot` | Harga eceran terbaru per kota | Nyata (`prices.ts` → `price_observations`, jendela 62 hari per kota) | **PARTIAL** | Kota dengan data >62 hari lalu dianggap `missing` (B-02); hanya mengembalikan harga `retail`. |
| 3 | `get_price_trend` | Tren bulanan & deteksi lonjakan | Nyata (`prices.ts` → `price_observations` tanpa `bapanas`, `detectSpike`) | **PARTIAL** | `detectSpike` memakai 2 titik data sebelumnya, bukan 2 bulan kalender (B-01). |
| 4 | `list_buyers` | Daftar calon pembeli milik petani yang berkontak | Nyata (`offers.ts:listOfferableBuyers` → `buyer_prospects`) | **PARTIAL** | Mengembalikan prospek berkontak **tanpa** verifikasi/demand terkonfirmasi; `volumeKg`/`pricePerKg`/`needDate` selalu `null` karena `tanggalButuh()` dimatikan. |
| 5 | `estimate_net_return` | Peringkat kota tujuan (net/kg, harga usulan, peringatan harga minimal) | Nyata secara rumus, **data pembeli DUMMY** (`ranking.ts` → `buyers` 8 dummy + `app_settings` ASUMSI) | **MOCK** | Terputus total dari `buyer_prospects`; hanya mendukung kota yang ada di tabel dummy `buyers`. |
| 6 | `get_weather_forecast` | Prakiraan cuaca BMKG 1–3 hari | Nyata (`weather.ts` → API BMKG + `weather_cache` TTL 3 jam + stale fallback) | **DONE** | 11/11 uji lolos; menghormati `privasi.lokasi`. |
| 7 | `create_offer_draft` | Membuat draf penawaran (risiko `medium`) | Nyata (`offers.ts` → `prospect_offers`, `status='persetujuan'`) | **PARTIAL** | Komoditas harus ada di 27 komoditas WFP; tidak mengecek ketersediaan stok di `harvest_lots`; tidak mengecek status verifikasi buyer. |
| 8 | `send_offer` | Menyetujui penawaran untuk dikirim petani (risiko `high`) | Nyata dengan gerbang (`offers.ts` → set `disetujui`, `approved_at`, `sent_at=null`) | **PARTIAL** | **Tidak mengirim pesan keluar** (kirim manual WA/email oleh petani); deskripsi/nama `send_offer` bisa menyesatkan; menolak 1 approval pada run multi-approval mematikan seluruh run. |
| 9 | Orchestration Loop (`runner.ts`) | State replay, max 12 call, parallel tool calls, event NDJSON | Nyata (`agent_runs`, `agent_steps`) | **DONE** | Tidak ada distributed lock antarproses (mengandalkan `unique (run_id, seq)`). |
| 10 | LLM Adapter (`gemini.ts`) | Fallback, retry, timeout 30s, thinking | Nyata (`@google/genai`) | **DONE** | Tidak dipakai oleh `drafPenawaranProspek` di `prospek.ts`. |
| 11 | Approval Gate & Sync (`approvals.ts`, `dariHalaman.ts`) | Hash SHA-256, RPC atomik, sinkronisasi UI Penawaran ↔ Agent | Nyata | **PARTIAL** | Volume draf agen tak bisa diedit; jika `runAgent` gagal pasca-`decideApproval`, run tertahan `running`; celah: jika agen membuat draf lalu berhenti sebelum memanggil `send_offer`, `drafAgen()` mengembalikan `null` sehingga bisa disetujui manual tanpa baris `approvals`! |
| 12 | Validasi Opsi Dinamis (`options.ts`) | Cek nama komoditas & `admin2List` ke DB | Nyata (`list_price_commodities` + `knownRegions`) | **PARTIAL** | `knownRegions()` mengambil `admin2` dari **seluruh** baris `farmers` lintas akun (membocorkan keberadaan kota petani lain) + 4 kota dummy `buyers`. |

### 7.3 Evaluasi 15 Kemampuan Agen yang Diminta

| # | Kemampuan | Kondisi Aktual | Bukti |
|---|---|---|---|
| 1 | Memahami permintaan petani | **Ya** (Gemini function calling) | `runner.ts`, `gemini.ts` |
| 2 | Mengekstrak komoditas | **Ya**, terbatas 27 komoditas WFP | `options.ts:knownCommodities()` |
| 3 | Memahami volume panen | **Ya** (argumen tool Zod `positive().max(100000)`) | `registry.ts:111,148` |
| 4 | Memahami lokasi | **Ya** untuk lokasi petani (profil), **terbatas** untuk tujuan (`knownRegions`) | `context.ts`, `options.ts` |
| 5 | Memahami estimasi tanggal panen | **Tidak terstruktur** (tidak ada tool membaca `harvest_lots` atau tanggal panen!) | `registry.ts` (tidak ada tool `harvest_lots`) |
| 6 | Mengambil data harga pasar | **Ya** (`retail` WFP; Bapanas hanya di snapshot bukan tren) | `prices.ts` |
| 7 | Mengambil informasi cuaca | **Ya** (BMKG + cache 3 jam + atribusi) | `weather.ts` |
| 8 | Menghitung estimasi margin | **Sebagian (Indikatif/ASUMSI)** — ongkos dari `buyers` dummy, harga eceran × 0,8, susut 5% | `pricing.ts`, `ranking.ts` |
| 9 | Mencari calon pembeli | **Hanya membaca** `buyer_prospects` yang sudah disimpan petani; **agen tidak bisa memanggil Apify discovery** | `offers.ts:listOfferableBuyers` |
| 10 | Menganalisis calon pembeli | **Tidak ada** (belum ada Buyer Intelligence / alasan kecocokan / scoring) | Tidak ada di `src/agent/` |
| 11 | Memberikan rekomendasi | **Ya** (dari peringkat `estimate_net_return` + konteks cuaca/tren) | `prompt.ts`, `ranking.ts` |
| 12 | Membuat penawaran | **Ya** (`create_offer_draft` → `prospect_offers`) | `offers.ts` |
| 13 | Meminta persetujuan untuk aksi berisiko | **Ya** (ditegakkan di server via `callTool` + `approvals`) | `registry.ts`, `approvals.ts` |
| 14 | Menjalankan tindakan yang disetujui | **Sebagian** (hanya mengubah status menjadi `disetujui`, tidak mengirim pesan nyata) | `offers.ts:sendOffer` |
| 15 | Menyimpan riwayat aktivitas | **Ya di DB** (`agent_runs`, `agent_steps`), **belum ada halaman riwayat run di UI** | `runner.ts`, `ai-agent/page.tsx` |

**Sequential tool chaining:** **TERBUKTI di kode.** `replay()` (`runner.ts:50-89`) merekonstruksi `functionResponse` ke `history` dan menjalankan iterasi berikutnya hingga `MAX_MODEL_CALLS = 12` (mis. `get_farmer_profile` → `get_price_snapshot` / `estimate_net_return` → `list_buyers` → `create_offer_draft` → `send_offer` → stop `awaiting_approval` → lanjut pasca-keputusan).

---

## 8. Buyer Network Audit

### 8.1 Evaluasi Lifecycle `Prospect → Qualified → Verified → Active`

Kode saat ini **belum menerapkan lifecycle 4 tahap** yang disyaratkan visi produk (`PROJECT.md` 3.2):
- Status aktual di `buyer_prospects.status` hanya: `perlu_ditinjau`, `berminat`, `tidak_berminat` (dan legacy `aktif` yang pada saat dibaca diubah paksa menjadi `berminat` di `prospek.ts:34`).
- **Positif (kejujuran data):** Per 25–26 Des 2026, kode secara sengaja menonaktifkan status `Active` (`tanggalButuh() => null`) dan menghapus tab/KPI `Aktif` di `JaringanPembeli.tsx`, sehingga prospek **tidak** lagi dianggap pembeli aktif.
- **Kekurangan:** Belum ada `Qualified` (penilaian kriteria), `Verified` (pemeriksaan evidence), atau `Active` (demand terkonfirmasi oleh buyer yang belum kedaluwarsa).

### 8.2 Tabel Status Fitur Buyer Network & Hybrid Outreach

| # | Fitur | Status | Bukti & Catatan |
|---|---|---|---|
| 1 | Tambah Prospek Manual | **PARTIAL** | `tambahProspek` (`prospek.ts`), modal di `JaringanPembeli.tsx`; **tanpa input `lat`/`lng`**, sehingga tidak tampil di peta 3D; tanpa edit/hapus prospek. |
| 2 | Internet Discovery (Apify Google Maps) | **PARTIAL** | `cariProspek` (`prospek.ts`); batas 5/hari (`0028`) & maks 1 MB; **terkunci ke `petani.admin2`**, tidak bisa pilih kota lain; tanpa `source_url`/`evidence`/confidence/dedup domain. |
| 3 | Buyer Qualification | **PARTIAL** | Hanya toggle status manual (`perlu_ditinjau`/`berminat`/`tidak_berminat`) tanpa alasan atau kriteria. |
| 4 | Buyer Verification + Evidence | **NOT IMPLEMENTED** | Tidak ada tabel `buyer_verifications`, URL/dokumen evidence, atau aktor verifier. |
| 5 | Buyer Self-Registration | **NOT IMPLEMENTED** | Tidak ada route/form registrasi buyer (teks `Web & Registrasi` di KPI `JaringanPembeli.tsx` menyesatkan). |
| 6 | Buyer Invitation | **NOT IMPLEMENTED** | Hanya teks edukasi di ribbon *Pathway 02* (`JaringanPembeli.tsx:255`). Tidak ada token/link undangan. |
| 7 | Demand Confirmation (oleh buyer) | **NOT IMPLEMENTED** | `konfirmasiKebutuhanProspek` hanya catatan sepihak petani dan **dinonaktifkan** untuk agen via `tanggalButuh() => null`. |
| 8 | Buyer Intelligence | **NOT IMPLEMENTED** | Tidak ada analisis AI alasan relevansi & daftar informasi yang belum diketahui. |
| 9 | Buyer Matching (supply ↔ demand) | **NOT IMPLEMENTED** | `alokasikan` di `panen.ts` hanya mencocokkan nama komoditas ke penawaran sepakat secara in-memory. |
| 10 | Buyer Allocation (atomik + approval) | **NOT IMPLEMENTED** | Tidak ada tabel `allocations`, pencegahan over-allocation di DB, atau approval alokasi. |
| 11 | Direct Outreach (WA/Email) | **PARTIAL** | Hanya link manual `https://wa.me/...` & `mailto:...` di browser + tombol *Tandai Sudah Dikirim*. Tidak ada pengiriman otomatis, `consent_at`, atau opt-out di `buyer_prospects`. |
| 12 | Pencatatan Balasan & Negosiasi (petani) | **PARTIAL** | Tersimpan di `prospect_offers` (`reply_message`, `counter_price`). Bug: `ubahPenawaranProspek` tidak cek `is_current = true` dan mengizinkan `disetujui → negosiasi`. |
| 13 | Buyer Portal | **NOT IMPLEMENTED** | Tidak ada route `/portal`, autentikasi buyer, atau RBAC multi-peran. |

---

## 9. Frontend Audit

> **Catatan:** Screenshot dashboard tidak terlampir pada permintaan ini; audit dilakukan terhadap kode TSX/CSS aktual seluruh halaman.

| # | Halaman / Area | Fitur | Status UI | Status Backend | Status Database | Status Akhir | Keterangan |
|---|---|---|---|---|---|---|---|
| 1 | Landing `/` (`src/app/page.tsx`, `HargaPasar.tsx`) | Info produk, grafik/tabel harga 7 hari, navigasi | Ada (statis) | Tidak ada | Tidak ada | **MOCK** | `HargaPasar` hardcoded `DATA` contoh (berlabel `Data contoh`, menyebut Bapanas/PIHPS); footer `Kontak` → `#cta`, `Kebijakan Privasi` → `#footer` (tanpa halaman nyata); 3 komponen lama (`PapanHarga`, `Logo`, `Tombol`) orphaned. |
| 2 | `/masuk` (`?daftar=1`, `?lupa=1`) | Login email, daftar email, lupa sandi OTP, Google OAuth | Ada | Terhubung (`auth.ts`, `google.ts`) | Supabase Auth | **PARTIAL** | `APP_URL` tidak ada di `.env`/`.env.example` (OAuth produksi bisa redirect ke `localhost:3000`); `lupa()` tanpa trim/lowercase; belum diuji penuh di produksi. |
| 3 | Dashboard `/dasbor` (`src/app/dasbor/page.tsx`) | 5 KPI, grafik panen vs serapan, tugas, status stok, peta blok, tabel pasar | Ada | Tidak ada | Tidak ada | **MOCK** | **100% hardcoded dummy** (`23 Des 2026`, `Garut`, `1.450 kg`, `12 Mitra Terverifikasi`, harga produsen/grosir/eceran). **6 tautan kartu/tugas loop buntu ke `/dasbor`!** |
| 4 | Data Panen `/dasbor/data-panen` | 4 KPI, filter/cari, catat lot, ubah status, progress alokasi | Ada | Terhubung (`panen.ts`) | `harvest_lots`, `prospect_offers` | **PARTIAL** | Tidak ada edit detail/hapus lot; KPI `pembeli aktif` salah label (sebenarnya jumlah buyer dari penawaran `kesepakatan`, bukan status `Active`). |
| 5 | Jaringan Pembeli `/dasbor/jaringan-pembeli` | 3 KPI, cari Apify, tambah manual, ubah status, catat kebutuhan, kontak, buat penawaran | Ada | Terhubung (`prospek.ts`, `dariHalaman.ts`) | `buyer_prospects`, `prospect_offers`, `prospect_searches`, `offer_draft_calls` | **PARTIAL** | Form tambah manual tanpa `lat`/`lng` (tidak muncul di peta 3D); ribbon `Buyer Invitation` & teks `Web & Registrasi` menyesatkan; bisa mencoba edit volume draf agen sebelum ditolak server; `ubahPenawaran` tanpa `try/catch`. |
| 6 | Analisis Pasar `/dasbor/analisis-pasar` | 4 KPI, grafik 3/6/12 bln, banding kota, tabel komoditas, simpan & riwayat analisis | Ada | Terhubung (`analisis.ts`) | `price_observations`, `buyers` (dummy), `market_analyses` | **PARTIAL** | **Ongkos angkut & kota kandidat berasal dari 8 `buyers` dummy**; `Harga Produsen` kosong karena data hanya `retail`. |
| 7 | AI Agent `/dasbor/ai-agent` | Peta 3D Three.js, form prompt, saran cepat, streaming NDJSON, panel ranking & approval | Ada | Terhubung (`/api/runs`, `/api/approvals`, BMKG) | `agent_runs`, `agent_steps`, `approvals`, `prospect_offers`, `markets`, `buyer_prospects` | **PARTIAL** | **Bug `sambung.ts:64`:** harga `edited` masih tampil angka lama (`a.params` bukan `decided_params`); tidak ada daftar riwayat run; hanya buka 1 `awaiting_approval`; `lokasiLahan` bypass `weather_cache`; `sesuaikan` pakai `window.prompt`; `SARAN_HARGA` samar; `Cuaca: tanya agen` statis. |
| 8 | Penawaran `/dasbor/penawaran` | Ringkasan, tab tahap, tabel, drawer detail, setujui/tolak/tandai terkirim/catat balasan/sepakat | Ada | Terhubung (`prospek.ts`, `dariHalaman.ts`) | `prospect_offers`, `approvals` | **PARTIAL** | Tidak ada penanda/filter `is_current = false` (riwayat terganti); tidak ada edit pesan/harga langsung di halaman ini; `DetailPenawaran` memanggil `onPindah` tanpa `await` lalu langsung menutup modal. |
| 9 | Jadwal & Pengiriman `/dasbor/jadwal-pengiriman` | 6 KPI, 5 tab (Kalender, Panen, Persiapan, Pengiriman, Riwayat), checklist tahap & bukti | Ada | Terhubung (`jadwalDb.ts`) | `farmer_schedules` (JSONB), `prospect_offers` | **PARTIAL** | Save otomatis tanpa debounce/antrean (race condition); tidak ada `revalidatePath`; fallback hardcoded `Garut` & `area: "0,5 ha"`; bukti pengiriman hanya checkbox petani tanpa file/konfirmasi buyer; terpisah dari `harvest_lots`. |
| 10 | Laporan `/dasbor/laporan` | 4 KPI, grafik, komoditas, transaksi, modal detail, cetak ringkasan, evaluasi AI | Ada | Hanya profil & cuaca | Tidak ada untuk transaksi/laporan | **MOCK** | Seluruh angka keuangan, transaksi, dan evaluasi AI (`Garut`) hardcoded dummy (`Data demo (dummy)`). |
| 11 | Pengaturan `/dasbor/pengaturan` (privasi) | Toggle `privasi.lokasi`, OTP disabled jujur, tautan profil | Ada | Terhubung (`profile.ts:saveSettings`) | `farmers.settings` | **PARTIAL** | Hanya 1 toggle (`privasi.lokasi`) yang benar-benar persisten ke DB; migrasi `0014`/`0015` belum diverifikasi live. |
| 12 | Profil Petani `/profil` | Identitas, Usaha Tani, Data Lahan, Komoditas, Ubah Sandi, 4 KPI | Ada | Terhubung (`profile.ts`, `auth.ts`) | `farmers`, `farmer_crops`, `farmer_lands`, `agent_runs`, `approvals` | **PARTIAL** | KPI **`Riwayat Panen` masih `—`** padahal `harvest_lots` sudah ada; KPI **`Kesepakatan Penjualan` salah hitung** (dari `approvals` bukan `kesepakatan`); tidak ada tombol hapus lahan. |
| 13 | Pengaturan: Tab Integrasi & Form Dukungan | Toggle WA/BMKG/Peta & form pesan dukungan | Ada | **Tidak ada** | **Tidak ada** | **UI ONLY** | Tombol *Hubungkan/Putuskan* hanya state lokal (dan tombol BMKG langsung ditimpa `cuaca.aktif`); form dukungan tidak mengirim/menyimpan ke mana pun. |

**Kualitas Frontend lintas halaman:**  
- **Bersih dari risiko umum:** 0 penggunaan `dangerouslySetInnerHTML`/`innerHTML`, 0 penyimpanan token di `localStorage`/`sessionStorage`, 0 pemakaian `SUPABASE_SERVICE_ROLE_KEY` di komponen client.  
- **Duplikasi navigasi mobile:** `MENU_MOBILE` di-copy-paste di 4 file berbeda (`ProfilPetani.tsx`, `Laporan.tsx`, `Pengaturan.tsx`, `JadwalPengiriman.tsx`), sementara `dasbor/layout.tsx` sudah memiliki `<details>` mobile drawer + `<MenuDasbor />`! Juga ada dead `MENU` array & unused import `requireFarmer` di `src/app/dasbor/layout.tsx:4,10`.  
- **Responsive/Console/Hydration:** Tidak dijalankan uji browser interaktif pada audit read-only ini (**NOT VERIFIED**). `npx tsc --noEmit` bersih (0 TypeScript error).

---

## 10. System Flow Diagrams

### A. Farmer Authentication Flow
*Trigger:* Petani membuka `/masuk` atau `/masuk?daftar=1` · *Error handling:* pesan umum anti-enumerasi, `belum_konfirmasi` dibedakan · *Terputus:* tidak ada refresh token (1 jam), `keluar()` tidak mencabut token server-side, `APP_URL` OAuth belum diset.

```mermaid
flowchart LR
  U["Petani"] --> M["/masuk (FormMasuk / Google)"]
  M -->|"Email + Sandi"| A1["actions.ts: masuk / daftar"]
  M -->|"Google OAuth"| G1["actions.ts: masukGoogle"]
  G1 -->|"Redirect APP_URL (DEFAULT localhost!)"| G2["GET /masuk/google (PKCE)"]
  A1 --> SA["Supabase Auth"]
  G2 --> SA
  SA --> CK["Cookie zy_session (httpOnly, ~1 jam, NO REFRESH)"]
  CK --> R{"Ada baris farmers?"}
  R -->|Ya| D["/dasbor (MOCK)"]
  R -->|Tidak| P["/profil (Lengkapi profil)"]
```

### B. Harvest Management Flow
*Trigger:* Petani membuka `/dasbor/data-panen` · *Terputus:* tidak terhubung ke AI Agent (`registry.ts`), `/profil` (`Riwayat Panen`), `/dasbor`, `/dasbor/jadwal-pengiriman`, atau `/dasbor/laporan`; alokasi hanya in-memory.

```mermaid
flowchart LR
  U["Petani"] --> DP["/dasbor/data-panen"]
  DP --> SA["actions.ts: simpanLot / ubahStatus"]
  SA --> P["src/lib/panen.ts"]
  P --> DB[("harvest_lots")]
  P --> PO[("prospect_offers (status=kesepakatan)")]
  P --> AL["alokasikan() in-memory"]
  AL --> DP
  AL -.->|"PUTUS: belum dibaca"| AG["AI Agent / Jadwal / Profil / Laporan"]
```

### C. AI Agent Execution Flow
*Trigger:* Petani mengirim prompt di `/dasbor/ai-agent` · *Terputus:* `send_offer` tidak mengirim pesan otomatis; gagal pasca-`decideApproval` membuat run tertahan `running` tanpa recovery UI; tidak ada riwayat run.

```mermaid
flowchart TD
  U["Petani"] --> UI["/dasbor/ai-agent (NDJSON)"]
  UI --> POST["POST /api/runs"]
  POST --> RL["RPC create_run_daily_limit (0027)"]
  RL --> RUN["runner.ts: runAgent()"]
  RUN --> GEM["gemini.ts (fallback + retry + timeout)"]
  GEM -->|"Tool call"| CT["registry.ts: callTool() + Zod + options.ts"]
  CT --> LOW["Tool low/medium (prices, ranking*, weather, draft)"]
  CT -->|"risk=high (send_offer)"| GATE{"approvals hash cocok?"}
  GATE -->|"Tidak"| WAIT["status = awaiting_approval"]
  WAIT --> CARD["Kartu Persetujuan (UI / Penawaran)"]
  CARD --> DEC["POST /api/approvals/:id → decide_approval_tx (0025)"]
  DEC -->|"reject"| REJ["status = rejected"]
  DEC -->|"approve / edit"| RUN
  GATE -->|"Ya"| SO["offers.ts: sendOffer() → status=disetujui (NO AUTO SEND)"]
  SO --> STEPS[("agent_steps + prospect_offers")]
  LOW --> STEPS
```

### D. Market Analysis Flow
*Trigger:* Petani membuka `/dasbor/analisis-pasar` · *Terputus:* ongkos angkut dan kota pembanding masih mengambil dari tabel **dummy `buyers`**; data `producer`/`wholesale` belum ada (grosir dihitung `eceran × 0,8 ASUMSI`).

```mermaid
flowchart LR
  U["Petani"] --> AP["/dasbor/analisis-pasar"]
  AP --> LA["src/lib/analisis.ts: ambilAnalisis()"]
  LA --> PO[("price_observations (retail WFP)")]
  LA --> BY[("buyers (8 DUMMY — ongkos & kota)")]
  LA --> BMKG["BMKG API (weather_cache)"]
  LA --> MA[("market_analyses (simpan catatan)")]
  LA --> AP
```

### E. Buyer Discovery Flow
*Trigger:* Petani mengetik komoditas di *Cari Calon Pembeli* (`/dasbor/jaringan-pembeli`) · *Terputus:* tidak ada `Qualified`/`Verified`/`Active`, tidak ada `buyer_verifications`, tidak ada `buyer_demands`, tidak bisa memilih kota selain `petani.admin2`.

```mermaid
flowchart LR
  U["Petani"] --> JB["/dasbor/jaringan-pembeli"]
  JB --> ACT["actions.ts: cariDiInternet(komoditas)"]
  ACT --> RPC["RPC claim_prospect_search (5/hari)"]
  RPC --> AP["Apify Google Maps (kota = petani.admin2)"]
  AP --> BP[("buyer_prospects (status=perlu_ditinjau)")]
  BP --> MAN["Toggle manual: berminat / tidak_berminat"]
  MAN -.->|"PUTUS: belum ada"| QVA["Qualified → Verified (evidence) → Active (demand buyer)"]
```

### F. Hybrid Outreach Flow
*Jalur Direct Outreach* berjalan manual (tautan `wa.me`/`mailto:` + konfirmasi manual petani); *Jalur Buyer Invitation* **belum diimplementasikan**.

```mermaid
flowchart TD
  BP[("buyer_prospects")] --> D["Draf penawaran (AI / templat)"]
  D --> APP["Persetujuan petani"]
  APP --> WA["Tautan manual wa.me / mailto (browser petani)"]
  WA --> SENT["Petani klik Tandai Sudah Dikirim"]
  SENT --> REP["Petani catat balasan manual"]
  APP -.->|"PUTUS: tidak ada SMTP/WA API"| LIVE["Pengiriman Sistem Otomatis"]
  BP -.->|"PUTUS: belum ada"| INV["Buyer Invitation → Registrasi → Portal → Confirm Demand"]
```

### G. Offer Management Flow
*Trigger:* Petani atau agen membuat draf → masuk `prospect_offers` · *Terputus:* tidak ada approval untuk draf manual (hanya draf agen lewat `approvals`); bug `ubahPenawaranProspek` tidak cek `is_current = true`.

```mermaid
flowchart LR
  S1["Jaringan Pembeli (manual)"] --> PO[("prospect_offers: persetujuan")]
  S2["AI Agent (create_offer_draft)"] --> PO
  PO -->|"Draf agen"| APR[("approvals → send_offer")]
  PO -->|"Draf manual (tanpa approvals)"| DIS["status: disetujui"]
  APR --> DIS
  DIS -->|"Tandai terkirim"| TER["status: terkirim"]
  DIS -.->|"Celah: lompat tanpa terkirim"| NEG["status: negosiasi"]
  TER --> NEG
  TER --> SEP["status: kesepakatan"]
  NEG --> SEP
  PO -->|"Tolak / trigger 0020 & 0021"| TOL["status: ditolak"]
```

### H. Delivery Flow
*Trigger:* Penawaran berstatus `kesepakatan` muncul di `/dasbor/jadwal-pengiriman` · *Terputus:* penyimpanan JSONB last-write-wins tanpa locking; bukti & konfirmasi pembeli hanya checkbox petani sendiri; tidak memperbarui `harvest_lots` atau `/dasbor/laporan`.

```mermaid
flowchart LR
  SEP[("prospect_offers (kesepakatan)")] --> MG["jadwalDb.ts: gabungKesepakatan()"]
  MG --> PREP["Persiapan (5 checkbox)"]
  PREP -->|"kirimPesanan()"| SHIP["Pengiriman Aktif (Dalam perjalanan)"]
  SHIP -->|"Checkbox handoverProof & buyerConfirm (tanpa bukti file/buyer)"| REC["Diterima pembeli"]
  REC -->|"selesaikanPengiriman()"| HIST["Riwayat Pengiriman"]
  PREP --> JS[("farmer_schedules (JSONB)")]
  SHIP --> JS
  HIST --> JS
  HIST -.->|"PUTUS: tidak sinkron"| LAP["/dasbor/laporan (MOCK) & harvest_lots"]
```

---

## 11. External Integration Audit

| # | Integrasi | Konfigurasi / Key | Implemented | Connected | Tested (Audit Ini) | Working (Bukti) | Simulasi / Fallback | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | **Supabase** (DB + Auth + Google OAuth) | `URL`, `SERVICE_ROLE_KEY`, `ANON_KEY` `<SET>`; `APP_URL` **tidak ada** | Ya | Kode tersambung | Tidak (read-only; `fakeSupabase` lolos) | Migrasi `0025`–`0033` & OAuth prod belum diverifikasi | Retry `GET` 1x di `supabase.ts` | **NOT VERIFIED** |
| 2 | **Gemini AI** (`@google/genai`) | `API_KEY`, `MODEL`, `FALLBACK_MODEL`, `THINKING` `<SET>` | Ya | Kode tersambung | Tidak (mock 5/5 lolos di `gemini.test.ts`) | Agen punya fallback + retry + timeout; `prospek.ts` **tidak** | Fallback model (agen); templat pesan (`prospek.ts`) | **PARTIAL** |
| 3 | **BMKG** (Cuaca Publik) | Tanpa API key | Ya | Kode tersambung | Tidak (fixture 11/11 lolos di `weather.test.ts`) | `weather.ts` pakai `weather_cache` + stale fallback; `ai-agent/page.tsx` bypass cache | Cache 3 jam & stale cache berlabel | **PARTIAL** |
| 4 | **Apify** (Google Maps Crawler) | `APIFY_TOKEN` `<SET>` | Ya | Kode tersambung | Tidak (read-only, berbayar) | Batas 5/hari & 1 MB; tanpa validasi input wilayah/komoditas di service | Gagal → pesan error ramah | **PARTIAL** |
| 5 | **Gmail / SMTP** (`nodemailer`) | `GMAIL_USER` `<EMPTY>`, `GMAIL_APP_PASSWORD` `<EMPTY>`, `OUTBOUND_MODE` `<SET, len=10>` | **Tidak** | Tidak | Tidak | Tidak ada `nodemailer` atau kode SMTP | Simulasi / tautan `mailto:` manual | **NOT IMPLEMENTED** |
| 6 | **WhatsApp Business API & Webhook** | Tidak ada env | **Tidak** | Tidak | Tidak | Tidak ada API/webhook | Tautan `wa.me` manual oleh petani | **NOT IMPLEMENTED** |

---

## 12. Bug & Security Findings

### 12.1 Confirmed Bugs (Terbukti di Kode)

| ID | Lokasi | Bukti & Penyebab | Dampak | Prioritas |
|---|---|---|---|---|
| **CB-01** | `scripts/serve_api.ts:66` | Hardcode header `"content-type": "application/json"` dan `await res.text()` | Mematahkan streaming NDJSON bila klien lokal mengirim `Accept: application/x-ndjson` | **P2** |
| **CB-02** | `src/components/ai-agent/sambung.ts:64,76` | `bacaPersetujuan` selalu memakai `a.params` (bukan `a.decided_params`) & `r.offers.find(status in disetujui/terkirim)` tanpa cek `offerId` | Setelah harga disesuaikan (`edited`), kartu menampilkan **harga lama**; pada run multi-offer bisa mengambil offer yang salah | **P1** |
| **CB-03** | `src/lib/prospek.ts:198,211-217` | `ubahPenawaranProspek` tidak menyertakan `.eq("is_current", true)` dan `ASAL.negosiasi` memuat `"disetujui"` | Penawaran historis terganti dapat dimodifikasi; penawaran bisa lompat ke `negosiasi` tanpa pernah ditandai `terkirim` | **P1** |
| **CB-04** | `src/lib/profile.ts:346-355` | `approvedAgreements` menghitung `approvals` berstatus `approved`/`edited` | KPI `Kesepakatan Penjualan` di `/profil` menampilkan jumlah persetujuan agen, bukan transaksi `kesepakatan` | **P2** |
| **CB-05** | `src/app/dasbor/page.tsx:289,310,358,376,400,506` | 6 tautan (`Data Panen`, `Penawaran`, `TUGAS`, `Buka AI Agent`, `Detail`, `Analisis Pasar`) mengarah ke `/dasbor` | Navigasi buntu pada beranda dashboard | **P2** |
| **CB-06** | `src/app/masuk/google.ts:4` | `APP_URL = process.env.APP_URL ?? "http://localhost:3000"` dan absen di `.env`/`.env.example` | Google OAuth di produksi akan mengarahkan pengguna kembali ke `localhost:3000` bila env tidak diset | **P0** |
| **CB-07** | `src/app/dasbor/jaringan-pembeli/actions.ts:83` | `decideApproval(...)` tanpa `try/catch` | Exception (mis. sudah diputuskan di tab lain) bocor sebagai error 500 Next.js generik | **P1** |
| **CB-08** | `supabase/migrations/0020_prospect_offers.sql:24-39` | Trigger `close_prospect_offers` menutup **semua** `is_current` pada `prospect_id` tanpa filter `commodity` | Mengubah catatan kebutuhan menutup penawaran komoditas lain yang tidak terkait, padahal `0031` mengizinkan 1 offer per `(prospect_id, commodity)` dan `tanggalButuh()` mematikan pemakaian `need_date` | **P1** |
| **CB-09** | `src/components/JadwalPengiriman.tsx:198-201` & `actions.ts` | `useEffect` memicu `simpanJadwalPetani(data)` tanpa debounce/antrean/rollback, tanpa `revalidatePath` | Klik cepat memicu balapan tulis (out-of-order overwrite); kembali ke halaman bisa menampilkan cache lama | **P1** |
| **CB-10** | `src/agent/runner.ts` & `0025_decide_approval_tx.sql` | Menolak 1 approval selalu set `agent_runs.status = 'rejected'`; gagal `runAgent` pasca-`decideApproval` membiarkan run `running` | Run dengan ≥2 approval mati permanen saat 1 ditolak; run gagal Gemini tertahan `running` dan tak muncul lagi di UI | **P1** |
| **CB-11** | `src/components/profil/ProfilPetani.tsx:359` | KPI `Riwayat Panen` hardcoded `—` (`belum tersedia`) | Tidak mencerminkan tabel `harvest_lots` yang sudah ada | **P3** |
| **CB-12** | `src/agent/dariHalaman.ts:43` & `ProspekTersimpan.tsx:255` | Input volume tetap aktif pada modal draf agen padahal server menolak perubahan volume | Pengalaman buruk: petani mengedit volume lalu ditolak saat submit | **P2** |
| **CB-13** | `src/components/Pengaturan.tsx:192-194,536,766` | State lokal tombol Integrasi (BMKG langsung tertimpa `cuaca.aktif`) & form Dukungan palsu | Tombol tampak berfungsi padahal tidak menyimpan/mengirim apa pun | **P2** |
| **CB-14** | `src/app/page.tsx:1192-1193` | Footer `Kontak` → `#cta`, `Kebijakan Privasi` → `#footer` | Tautan tidak menuju informasi kontak/privasi nyata | **P3** |
| **CB-15** | `src/lib/jadwal.ts:309,340` | Default hardcoded `Garut` / `D 8412 XY` / `Rp450.000` / `area: "0,5 ha"` | Data menyesatkan untuk petani di luar Garut | **P2** |
| **CB-16** | `AGENTS.md`, `PROJECT.md`, `RENCANA.md`, `TASKS.md`, `API.md`, `DATABASE.md` | Informasi basi/kontradiktif dengan kode (T-049, `offers`/`outbox`, jumlah tabel & tes) | Risiko agen AI & tim mengambil keputusan dari spesifikasi yang salah | **P2** |

### 12.2 Potential Bugs

- **PB-01 (Batas 1.000 baris Supabase):** `listLocations()` (`profile.ts:154`), `titikKota()` (`ai-agent/page.tsx:30`), dan query `agent_runs` di `getProfile()` (`profile.ts:341`) tidak memakai pagination; `.in("run_id", runIds)` juga berisiko melebihi batas URL bila run ratusan.
- **PB-02 (`save_farmer_profile` race & `NULL` trap, `0011`):** tidak memakai lock pada insert pertama (bisa 500 `farmers_user_id_uniq`) dan `NOT IN` rentan jika `commodity` berisi `NULL`.
- **PB-03 (`detectSpike` B-01):** memakai 2 titik data terakhir, bukan 2 bulan kalender (bisa meleset jika ada bulan bolong).
- **PB-04 (`getPriceSnapshot` B-02):** jendela 62 hari membuat wilayah yang datanya berhenti lebih awal tampak `missing`.
- **PB-05 (`replaceSource` B-04):** impor paralel dua proses berisiko menghapus baris impor yang lain.
- **PB-06 (`analisis.ts:42`):** cache in-memory `simpanan` tidak pernah menghapus entri kedaluwarsa.
- **PB-07 (`jadwal.ts:206,218`):** `cost: Number(s.cost.replace(/\D/g, ""))` mengubah `"-"` jadi `0`; ID baru berbasis `length + 1` rawan tabrakan.
- **PB-08 (`prospek.ts:127`):** `drafPenawaranProspek` memanggil Gemini tanpa timeout/retry/fallback.
- **PB-09 (`profile.ts:395`):** `setCropActive` tidak mengecek apakah ada baris ter-update.
- **PB-10 (`instance.ts:27`):** `DAILY_RUN_LIMIT=0` dianggap falsy dan berubah menjadi `20`.

### 12.3 Security Risks

| ID | Area | Risiko | Bukti | Prioritas |
|---|---|---|---|---|
| **SR-01** | DoS / Payload Validation | `farmer_schedules.data` hanya divalidasi `z.looseObject({ id: z.string() })` sehingga klien terautentikasi dapat menyimpan JSONB arbitrer berukuran besar | `src/lib/jadwalDb.ts:7` | **P0** |
| **SR-02** | Cross-tenant Data Leak (minor) | `knownRegions()` mengambil `admin2` dari seluruh tabel `farmers` lintas akun, sehingga wilayah petani lain terbuka sebagai opsi di agen | `src/agent/tools/options.ts:11-21` | **P1** |
| **SR-03** | Approval Gate Edge Case | Bila agen membuat draf (`prospect_offers.run_id != null`) namun run berhenti/gagal sebelum memanggil `send_offer`, `drafAgen()` mengembalikan `null` sehingga petani dapat menyetujuinya lewat jalur manual tanpa baris `approvals` | `src/agent/dariHalaman.ts:19-26` | **P1** |
| **SR-04** | CSRF / Origin Check | `sameOrigin()` hanya membandingkan `.host` (mengabaikan skema `http:` vs `https:`) dan bergantung pada header `host` | `src/api/instance.ts:39-47` | **P1** |
| **SR-05** | Missing Security Headers | Tidak ada `next.config.*` (tanpa CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, HSTS) | Root repositori | **P1** |
| **SR-06** | Session Revocation | `keluar()` hanya menghapus cookie tanpa `signOut()` di Supabase; `gantiSandiAkun` hanya `signOut({ scope: "local" })` (sesi lama di perangkat lain tetap valid sampai ±1 jam) | `src/app/masuk/actions.ts:99`, `src/lib/auth.ts:156` | **P2** |
| **SR-07** | External API Input Hygiene | `cariProspek()` menyisipkan `wilayah`/`komoditas` tanpa validasi skema di level service (hanya `.slice(0, 80)` di action) | `src/lib/prospek.ts:266` | **P2** |
| **SR-08** | Migration Reproducibility / Grants | 6 tabel (`0005`, `0008`, `0013`, `0016`, `0028`, `0033`) tidak punya `GRANT ALL ... TO service_role` eksplisit | `supabase/migrations/` | **P2** |
| **SR-09** | Privacy / Consent | Nomor telepon bisnis hasil Apify disimpan di `buyer_prospects` tanpa kolom `consent_at` / `opt_out` (aman untuk dilihat manual, **berisiko hukum bila nanti dipakai outreach otomatis**) | `src/lib/prospek.ts:302`, `0019` | **P2** |
| **SR-10** | Delivery Evidence Integrity | `buyerConfirm` dapat dicentang sendiri oleh petani tanpa bukti file atau konfirmasi buyer | `src/components/JadwalPengiriman.tsx:1030` | **P2** |
| **SR-11** | Auth Rate Limiting | Tidak ada rate limit eksplisit pada Server Action `masuk`/`daftar`/`lupa` (sepenuhnya bergantung pengaturan default Supabase) | `src/app/masuk/actions.ts` | **P2** |
| **SR-12** | Secret Hygiene Check | Tidak ditemukan secret hardcoded di `src/`; `.env` ada di `.gitignore`; **namun** audit `git log` tidak dapat diulang karena `xcode-select` sandbox | Sandbox restriction | **NOT VERIFIED** |

**Kekuatan Keamanan yang Terbukti:** RLS aktif di 20/20 tabel tanpa policy permisif; service role key hanya di server; `requireFarmer()`/`requireUser()` dipanggil di setiap halaman & action terproteksi; 0 `dangerouslySetInnerHTML`/`innerHTML`; 0 token di `localStorage`; parameter SQL selalu via Supabase client / RPC berparameter; batas harian atomik via advisory lock pada `agent_runs`, `prospect_searches`, dan `offer_draft_calls`; validasi `adm4` ketat mencegah SSRF BMKG; respons Apify dibatasi 1 MB.

### 12.4 Missing Implementation (Ringkas)
Lihat Bagian 17 (`Not Implemented Features`) untuk daftar lengkap 20 item yang belum diimplementasikan.

---

## 13. Testing Results

| Pemeriksaan | Perintah | Hasil | Detail / Bukti |
|---|---|---|---|
| Runtime Node | `node -v` | **OK (beda versi doc)** | `v24.12.0` (dokumentasi menyarankan Node 22). |
| Konsistensi Dependensi | `npm ls --depth=0` | **WARN** | Exit 0; 2 paket extraneous (`@emnapi/runtime`, `@img/sharp-wasm32`); `maplibre-gl` tidak dipakai. |
| TypeScript Check | `npx tsc --noEmit` | **PASS** | Exit 0 (`TSC_OK`), 0 galat tipe. |
| Lint | — | **NOT AVAILABLE** | `package.json` tidak memiliki script `lint` maupun `eslint`. |
| Unit Tests | `npm test` | **PASS** | **25/25 file, 188/188 uji lolos** dalam 887 ms (Vitest `4.1.12`, seluruhnya memakai mock / `fakeSupabase`). |
| Production Build | `npm run build` | **NOT VERIFIED (Sandbox)** | Exit code `139` (SIGSEGV) di sandbox: `Next.js 16.5.3 (Turbopack)`, `ERROR: SecItemCopyMatching failed -50` (kegagalan keychain/TLS macOS di dalam sandbox). Perlu dijalankan ulang di luar sandbox. |
| Integration / Live API / DB Tests | — | **NOT VERIFIED** | Tidak dijalankan demi mode read-only & tidak adanya izin akses live/kirim eksternal. |
| Frontend E2E / Browser Test | — | **NOT VERIFIED** | Tidak ada Playwright/Cypress test suite di repositori; console/hydration errors belum diuji di browser. |

---

## 14. Completed Features (`DONE` — 9 Item)

- **Backend (5):** `src/lib/supabase.ts`, `src/lib/pricing.ts`, `src/lib/komoditas.ts`, `src/lib/kontak.ts`, `src/lib/settings.ts`.
- **AI Agent (4):** `get_farmer_profile`, `get_weather_forecast`, Orchestration Loop (`runner.ts`), LLM Adapter & Fallback (`gemini.ts`).

## 15. Partially Completed Features (`PARTIAL` — 40 Item)

- **Database (5):** `farmer_lands`, `buyer_prospects`, `prospect_offers`, `farmer_schedules`, `harvest_lots`.
- **Backend (7):** `importPrices`/`import_prices`/`import_bapanas`, `auth.ts`+`session.ts`+`masuk/actions.ts`, `profile.ts`, `analisis.ts`, `panen.ts`, `prospek.ts`, `jadwal.ts`+`jadwalDb.ts`.
- **API (4):** `POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id`, Next.js Server Actions.
- **AI Agent (7):** `get_price_snapshot`, `get_price_trend`, `list_buyers`, `create_offer_draft`, `send_offer`, Approval Gate & cross-page sync (`approvals.ts`, `dariHalaman.ts`), Validasi opsi dinamis (`options.ts`).
- **Buyer Network (5):** Tambah prospek manual, Internet Discovery (Apify), Qualification 3-status manual, Direct Outreach manual (`wa.me`/`mailto:`), Pencatatan balasan & negosiasi sisi petani.
- **Frontend (9):** `/masuk`, `/dasbor/data-panen`, `/dasbor/jaringan-pembeli`, `/dasbor/analisis-pasar`, `/dasbor/ai-agent`, `/dasbor/penawaran`, `/dasbor/jadwal-pengiriman`, `/dasbor/pengaturan` (privasi), `/profil`.
- **Integration (3):** Gemini AI, BMKG, Apify.

## 16. UI Only / Mock Features (`UI ONLY`: 1, `MOCK`: 8)

- **UI Only (1):** `/dasbor/pengaturan` — Tab Integrasi (toggle lokal) & Form Dukungan (tidak menyimpan/mengirim).
- **Mock (8):**
  - Database (3): `buyers` (8 dummy), `app_settings` (4 asumsi dummy), `outbox` (skema simulasi orphaned).
  - Backend (1): `src/lib/laporan.ts` (100% hardcoded).
  - AI Agent (1): `estimate_net_return` (bergantung penuh pada `buyers` dummy & `app_settings` asumsi).
  - Frontend (3): Landing `/` (`HargaPasar.tsx`), Dashboard `/dasbor` (`page.tsx`), Laporan `/dasbor/laporan` (`Laporan.tsx`).

## 17. Not Implemented Features (`NOT IMPLEMENTED` — 20 Item)

- **Database (7):** Tabel legacy `offers` (orphaned / 0 kode aktif), `buyer_verifications`, `buyer_demands`, `buyer_insights`, `buyer_members`/RBAC, `allocations`, `communications`/`invitations`/`agreements`/`fulfillments`.
- **Backend (1):** Outbound email/WhatsApp nyata, webhook handler, background jobs, upload file bukti.
- **API (2):** `/api/me`, `/api/settings`, `/api/webhooks/*`; `GET /api/runs` (list riwayat) & `/api/portal/*`.
- **Buyer Network (8):** Buyer Verification + evidence, Buyer Self-Registration, Buyer Invitation, Demand Confirmation (oleh buyer), Buyer Intelligence, Buyer Matching deterministik, Buyer Allocation atomik, Buyer Portal.
- **Integration (2):** Gmail/SMTP (`nodemailer`), WhatsApp Business API & webhook.

## 18. Broken Features (`BROKEN` — 1 Item)

- **API (1):** `scripts/serve_api.ts` — hardcode `content-type: application/json` dan `await res.text()`, merusak respons streaming `application/x-ndjson`.

## 19. Not Verified Features (`NOT VERIFIED` — 13 Item)

- **Database (11):** `markets`, `price_observations`, `farmers`, `farmer_crops`, `weather_cache`, `agent_runs`, `agent_steps`, `approvals`, `market_analyses`, `prospect_searches`, `offer_draft_calls` (penerapan migrasi terbaru di Supabase nyata tidak diuji dalam audit read-only ini).
- **API (1):** `GET /masuk/google` (OAuth PKCE produksi; `APP_URL` belum dikonfigurasi).
- **Integration (1):** Supabase live (DB, Auth, migrasi `0025`–`0033`, uji lintas akun nyata).
- *(Verifikasi lingkungan tambahan)*: `npm run build` (SIGSEGV di sandbox) & `git log` secret check (terblokir `xcode-select`).

---

## 20. Priority Matrix

### P0 — Critical (Keamanan, kehilangan data, kegagalan produksi)
1. **Verifikasi migrasi Supabase `0025`–`0033` & `npm run build`** di luar sandbox (termasuk `GRANT ALL ... TO service_role` untuk 6 tabel).
2. **Konfigurasi `APP_URL`** di `.env.example`, `.env`, dan hosting produksi (CB-06 — Google OAuth gagal di produksi).
3. **Perketat validasi Zod di `src/lib/jadwalDb.ts`** dari `looseObject` ke skema eksplisit + batas ukuran (SR-01).

### P1 — High (Fungsi bisnis inti salah / celah kontrol & konsistensi)
1. Perbaiki `src/components/ai-agent/sambung.ts` agar memakai `decided_params` & mencocokkan `offerId` (CB-02).
2. Perbaiki `src/lib/prospek.ts` (`ubahPenawaranProspek`: tambah `.eq("is_current", true)` dan larang `disetujui → negosiasi`) (CB-03).
3. Tutup edge case approval gate: `dariHalaman.ts` untuk draf agen tanpa `approvals` (SR-03), multi-approval reject & crash recovery `running` di `runner.ts`/`0025`/`ai-agent/page.tsx` (CB-10), `try/catch` pada `ubahPenawaran` (CB-07).
4. Perbaiki `knownRegions()` agar tidak membocorkan wilayah petani lain lintas akun (SR-02).
5. Perbaiki trigger `0020` `close_prospect_offers()` agar memfilter `commodity` (CB-08).
6. Tambahkan debounce/antrean/optimistic rollback & `revalidatePath` pada `JadwalPengiriman` (CB-09).
7. Tambahkan `next.config.*` security headers & perketat `sameOrigin()` agar membandingkan `.origin` (SR-04, SR-05).
8. Satukan ketergantungan dummy `buyers` vs `buyer_prospects` (minimal beri label tegas atau pindahkan ongkos ke konfigurasi per wilayah).

### P2 — Medium (Fitur pendukung belum lengkap, data menyesatkan, reliabilitas)
1. Sambungkan **Beranda `/dasbor`** ke DB nyata dan perbaiki 6 tautan buntu ke `/dasbor` (CB-05).
2. Perbaiki KPI `Kesepakatan Penjualan` di `/profil` agar menghitung `prospect_offers` berstatus `kesepakatan` (CB-04).
3. Nonaktifkan/sembunyikan edit volume untuk draf agen di `ProspekTersimpan.tsx` (CB-12).
4. Jujurkan/perbaiki tab Integrasi & form Dukungan di `/dasbor/pengaturan` (CB-13).
5. Sambungkan `/dasbor/laporan` ke data nyata (`prospect_offers`, `harvest_lots`, `farmer_schedules`) atau pertahankan label demo tegas sampai tabel relasional siap.
6. Perbaiki `scripts/serve_api.ts` untuk NDJSON streaming (CB-01).
7. Perbaiki `src/lib/jadwal.ts` default hardcoded `Garut` / `D 8412 XY` / `0,5 ha` (CB-15) & satukan `harvest_lots` dengan jadwal panen.
8. Tambahkan pagination pada `listLocations()`, `titikKota()`, `getProfile()` (PB-01); lock `save_farmer_profile` & hapus kunci `'ai'` di `0015` (PB-02).
9. Cabut sesi Supabase saat `keluar()` & global signOut saat ganti sandi (SR-06); pakai adapter `gemini.ts` di `drafPenawaranProspek` (PB-08); validasi input `cariProspek` (SR-07).
10. Tambahkan `consent_at` / `opt_out` pada `buyer_prospects` sebelum ada otomatisasi outreach (SR-09).
11. Sinkronkan seluruh dokumentasi (`AGENTS.md`, `PROJECT.md`, `RENCANA.md`, `TASKS.md`, `API.md`, `DATABASE.md`) (CB-16).

### P3 — Low (Minor, kebersihan kode, optimasi, tooling)
1. Hubungkan KPI `Riwayat Panen` di `/profil` ke `harvest_lots` (CB-11).
2. Hapus kode mati: `maplibre-gl`, `PapanHarga.tsx`, `Logo.tsx`, `Tombol.tsx`, `MENU` tak terpakai di `dasbor/layout.tsx`, duplikasi `MENU_MOBILE` di 4 komponen, tabel legacy `offers`/`outbox`/`send_offer_tx` & kolom `buyer_prospects.offer_*` (lewat migrasi terencana).
3. Tambahkan halaman `Kebijakan Privasi` & kontak nyata untuk footer landing page (CB-14), serta file `LICENSE`.
4. Tambahkan `eslint`, script `lint`, field `"engines": { "node": ">=22" }`, dan CI GitHub Actions (`tsc` + `vitest` + `build`).
5. Perbaiki `detectSpike` (B-01), `ai-agent/page.tsx` memakai `weather_cache`, cache eviction `analisis.ts` (PB-06), dan `setCropActive` 0-row check (PB-09).

---

## 21. Technical Debt

1. **Split domain data lama vs baru:** `buyers` vs `buyer_prospects`, `offers`+`outbox`+`send_offer_tx` vs `prospect_offers`, `harvest_lots` vs `farmer_schedules.data.harvestSchedules`.
2. **Dokumen ketinggalan kode:** 6 dokumen utama mengandung klaim lama (mis. T-049, jumlah tabel, status API).
3. **Penyimpanan JSONB monolith (`farmer_schedules`):** menghambat laporan SQL, integritas relasional, dan edit multi-tab.
4. **Tidak ada CI/CD, lint, dan E2E browser test.**
5. **Tidak ada refresh token (`@supabase/ssr`):** sesi petani selalu berakhir setelah 1 jam.
6. **Duplikasi kode:** `MENU_MOBILE` di 4 file, klien Supabase terpisah di 2 skrip impor, panggilan `GoogleGenAI` terpisah di `prospek.ts`.
7. **Ketergantungan tak terpakai:** `maplibre-gl` (`^5.24.2`) di `dependencies`, dan 2 extraneous packages.
8. **Tidak ada observability terstruktur** (hanya `console.error`/`console.warn`).

---

## 22. Recommended Development Roadmap (Berbasis Dependensi)

> Urutan di bawah menjaga agar **database & backend diselesaikan lebih dulu sebelum frontend dan fitur ekosistem lanjut**.

### Tahap 1 — Stabilisasi, Verifikasi & Keamanan Dasar (P0)
1. Verifikasi penerapan migrasi `0001`–`0033` di Supabase nyata + buat migrasi `GRANT` terpadu untuk 6 tabel yang belum eksplisit.
2. Jalankan `npm run build` di luar sandbox & periksa `git log` untuk memastikan riwayat bebas secret.
3. Tambah `APP_URL` ke `.env.example`/`.env`/hosting; buat `next.config.*` dengan security headers; perketat `sameOrigin()` & validasi Zod `jadwalDb.ts`.

### Tahap 2 — Perbaikan Bug Inti & Konsistensi Backend (P1)
1. Perbaiki `sambung.ts` (`decided_params` + `offerId`), `ubahPenawaranProspek` (`is_current = true` + transisi status), `actions.ts` (`try/catch`), `knownRegions()` (filter lintas akun), `dariHalaman.ts` (edge case draft agen tanpa approval), dan `runner.ts`/`0025` (multi-approval & stuck `running`).
2. Perbaiki trigger `close_prospect_offers()` (filter `commodity`) dan kunci `save_farmer_profile` (`for update`).
3. Tambahkan debounce/antrean simpan + `revalidatePath` pada `JadwalPengiriman`, serta pagination pada query `markets`/`agent_runs`.
4. Tambahkan uji lintas akun nyata (2 akun Supabase) dan uji CSRF end-to-end.

### Tahap 3 — Penyatuan Data & Pembersihan Dummy di Halaman Utama (P2)
1. Putuskan nasib `buyers` dummy vs `buyer_prospects` (dan `offers`/`outbox`/`send_offer_tx` legacy); dokumentasikan di `DECISIONS.md`.
2. Sambungkan **Beranda `/dasbor`** ke `harvest_lots`, `buyer_prospects`, `prospect_offers`, dan `price_observations`; perbaiki 6 tautan buntu.
3. Perbaiki KPI `/profil` (`Kesepakatan Penjualan` dari `prospect_offers`, `Riwayat Panen` dari `harvest_lots`); perbaiki UI `ProspekTersimpan` (kunci volume draf agen) & `Pengaturan` (Integrasi/Dukungan); perbaiki `serve_api.ts` NDJSON.
4. Tambah daftar **Riwayat Run Agen** di `/dasbor/ai-agent` (endpoint `GET /api/runs`) dan tool baca `harvest_lots` untuk agen.
5. Sinkronkan seluruh dokumentasi dengan kondisi kode aktual.

### Tahap 4 — Fondasi Buyer Network & Delivery Relasional (Product Vision)
1. Migrasi skema: `buyer_verifications`, `buyer_demands`, `buyer_insights`, `allocations`, serta pemecahan `farmer_schedules` menjadi tabel relasional (`shipments`, `delivery_proofs`) agar `/dasbor/laporan` dapat menghitung data transaksi nyata.
2. Implementasi `Verified` (wajib evidence) dan `Active` (wajib demand terkonfirmasi buyer & belum kedaluwarsa), lalu `matching.ts` deterministik dan alokasi atomik.
3. Implementasi RBAC (`buyer_members`), Buyer Invitation bertoken, registrasi mandiri buyer, dan Buyer Portal.

### Tahap 5 — Live Outreach & Operasional Produksi
1. Pasang `nodemailer` (SMTP Gmail sesuai DEC-040) di belakang `OUTBOUND_MODE=live` fail-closed + `consent_at`/`opt_out`, diikuti WhatsApp Business API & webhook bertanda tangan.
2. Tambah CI GitHub Actions (`tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`), Playwright E2E, `LICENSE`, halaman Kebijakan Privasi, dan observability terstruktur.

---

*Laporan ini dibuat dalam mode READ ONLY berdasarkan inspeksi langsung kode sumber pada 26 Desember 2026.*
