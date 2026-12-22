# RENCANA.md: Audit & Rencana Evolusi AgriTrade Agent → Buyer Network

> Dokumen perencanaan, bukan implementasi. Dibuat 23 Desember 2026.
> Status: **DRAFT untuk dibaca pemilik proyek**. Belum ada perubahan skema, kode, atau dependensi yang dilakukan untuk rencana ini.
> Penanda: **FAKTA** (ada bukti/berkas), **ASUMSI** (angka/desain yang perlu divalidasi), **USULAN** (belum dikerjakan), **UNKNOWN / NEEDS VERIFICATION** (belum dicek).
> Terkait: [AGENTS.md](AGENTS.md) | [PROJECT.md](PROJECT.md) | [TASKS.md](docs/development/TASKS.md) | [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | [DATABASE.md](docs/technical/DATABASE.md) | [API.md](docs/technical/API.md) | [DECISIONS.md](docs/decisions/DECISIONS.md)

---

## 1. Ringkasan eksekutif

**FAKTA — yang sudah kuat hari ini:**
- Inti agen sudah jalan: loop agen buatan sendiri, 7 tool untuk LLM, validasi argumen zod, tingkat risiko di kode, gerbang persetujuan berbasis hash, state di `agent_runs`/`agent_steps`, Gemini dengan model cadangan, cuaca BMKG dengan cache, dan `outbox` simulasi.
- Data harga: 3.451 observasi, 219 pasar, 11 tabel Supabase dengan RLS aktif tanpa kebijakan.
- Handler HTTP `POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id` sudah ada di `src/api/handlers.ts` dan teruji lewat server lokal `npm run api`.

**FAKTA — yang belum ada / belum tersambung:**
- Handler HTTP belum dipasang sebagai route handler Next.js.
- UI masih mock: beranda, halaman masuk, dan dasbor memakai data contoh/hardcoded.
- Belum ada login demo, pemeriksaan kepemilikan run/persetujuan, deployment, maupun CI.
- Belum ada fitur buyer network: manajemen panen, prospect buyer, verifikasi, demand, matching, alokasi, negosiasi, undangan, buyer portal, dan outreach nyata.

**Arah produk yang dituju (USULAN):**
1. Pertahankan inti agen dan gerbang persetujuan yang sudah ada. Jangan bangun ulang.
2. Tambahkan **Buyer Network** sebagai lapisan baru: `Buyer Prospect → Qualified → Verified → Active`.
3. **Verified Buyer ≠ Active Buyer.** Buyer baru boleh `active` setelah punya **demand terkonfirmasi**.
4. Discovery buyer di internet menghasilkan **prospect**, bukan langsung buyer aktif.
5. Semua aksi berisiko tinggi tetap lewat gerbang persetujuan manusia dan audit log.
6. Outreach email/WhatsApp nyata (pilihan pemilik) dibuat di belakang flag `OUTREACH_MODE=live`; default tetap simulasi.

**Rekomendasi urutan (belum diputuskan final):**
- **Fase 0 (sekarang):** perbaiki baseline uji yang merah, sinkronkan dokumen yang usang.
- **Fase 1 (lomba):** selesaikan v1 yang bisa didemokan: auth demo + mount API + dasbor nyata + deploy.
- **Fase 2:** buyer network inti: panen, prospect, verifikasi, demand, matching, alokasi.
- **Fase 3:** outreach nyata, undangan, negosiasi, buyer portal.
- **Fase 4:** hardening, observability, CI, skala.

Alasan: penilaian terbesar lomba adalah implementasi agen dan kendali manusia. Jika waktu mepet, pangkas UI/fitur buyer network, jangan pangkas alur agen dan gerbang persetujuan.

---

## 2. Baseline verifikasi sesi ini (23 Des 2026)

| Pemeriksaan | Hasil | Keterangan |
|---|---|---|
| `npm test` | **79 lolos, 1 gagal** dari 80 uji (9 berkas) | Gagal di `src/agent/tools/weather.test.ts`, uji `"lewat callTool: lokasi dari profil petani, argumen adm4 dari model diabaikan"` |
| `npx tsc --noEmit` | **Bersih** | Tidak ada galat tipe |
| Uji live ke Supabase/Gemini/BMKG | **Belum dijalankan ulang sesi ini** | Bukti sebelumnya tercatat di `CHANGELOG.md` dan `TASKS.md` |
| Migrasi baru `0003+` | **Belum ada / belum dijalankan** | Dokumen ini hanya usulan |
| Deployment / CI | **Belum ada** | Belum ada bukti deploy di sesi ini |

**Penyebab uji cuaca gagal (FAKTA):**
- Fixture BMKG berisi prakiraan bertanggal 20–22 Desember 2026.
- Uji tersebut memanggil `callTool("get_weather_forecast", ...)` tanpa mengatur jam; `getWeatherForecast` memakai `Date.now()` sehingga pada 23 Desember 2026 semua hari di fixture sudah lewat dan fungsi melempar galat `"Data prakiraan BMKG sudah lewat; tidak ada hari mendatang"`.
- Uji ini **bergantung tanggal** dan akan lolos saat dijalankan pada 22 Desember 2026.
- **USULAN perbaikan:** bekukan waktu di uji (misalnya `vi.useFakeTimers()` + `vi.setSystemTime(...)`) atau buat fixture relatif terhadap tanggal uji. Jangan melonggarkan validasi tanggal di kode produksi.

**Catatan kejujuran:** angka 80 uji berasal dari `TASKS.md`/`CHANGELOG.md`; hasil 79/80 di atas adalah hasil `npm test` sesi ini. Setelah diperbaiki, baseline harus hijau sebelum pekerjaan fitur dimulai.

---

## 3. Status aktual per area

### 3.1 Yang sudah ada (FAKTA)

| Area | Bukti/berkas | Catatan |
|---|---|---|
| Skema database | `supabase/migrations/0001_init.sql` | 11 tabel: `markets`, `price_observations`, `farmers`, `buyers`, `app_settings`, `weather_cache`, `agent_runs`, `agent_steps`, `offers`, `approvals`, `outbox`; RLS aktif semua tabel tanpa policy |
| Impor harga | `scripts/import_prices.ts`, `src/lib/importPrices.ts` | 3.451 observasi, 219 pasar; idempoten; data retail WFP/HDX |
| Hitungan murni | `src/lib/pricing.ts` | `roundToNearest`, `detectSpike`, `rankDestinations` |
| Tool baca & konteks | `src/agent/tools/prices.ts`, `context.ts` | `getPriceSnapshot`, `getPriceTrend`, `listBuyers`, `getSettings`, `getFarmer` |
| Tool peringkat & cuaca | `src/agent/tools/ranking.ts`, `weather.ts` | `estimateNetReturn`, `getWeatherForecast`; BMKG dengan cache 3 jam |
| Tool penawaran | `src/agent/tools/offers.ts` | `createOfferDraft`, `sendOffer` simulasi ke `outbox`; belum ada email/WhatsApp nyata |
| Registri tool | `src/agent/registry.ts` | 7 tool LLM; validasi zod; risiko `low`/`medium`/`high`; deklarasi Gemini dari skema zod |
| Gerbang persetujuan | `src/agent/approvals.ts`, `registry.ts` | Tool `high` butuh baris `approvals` `approved`/`edited` dengan `params_hash` cocok; `decideApproval` mendukung approve/reject/edit |
| Runner agen | `src/agent/runner.ts` | Loop maks. 12 panggilan model; state di `agent_runs`/`agent_steps`; berhenti saat `awaiting_approval`; replay dari database |
| Adapter Gemini | `src/agent/gemini.ts`, `prompt.ts` | Function calling + model cadangan; tanggal hari ini diinjeksi ke prompt |
| Handler HTTP | `src/api/handlers.ts`, `scripts/serve_api.ts` | `POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id`; belum di-mount ke Next.js |
| UI | `src/app/page.tsx`, `masuk/page.tsx`, `dasbor/page.tsx`, `PapanHarga.tsx` | Masih mock; tombol belum tersambung ke API nyata |
| Uji | `*.test.ts`, `src/test/fakeSupabase.ts`, fixture BMKG | 80 kasus uji; baseline sesi ini 79/80 karena uji cuaca bergantung tanggal |

### 3.2 Yang sebagian / simulasi

| Area | Status | Keterangan |
|---|---|---|
| Pengiriman penawaran | **SIMULASI** | `outbox` hanya mencatat payload; tidak ada pengiriman email/WhatsApp nyata |
| Buyer | **DATA DUMMY** | 8 pembeli dummy di `seed.sql`; belum ada lifecycle prospect/verified/active |
| Autentikasi | **BELUM** | `farmers.user_id` dan `agent_runs.user_id` sudah ada di skema, belum dipakai |
| API Next.js | **SEBAGIAN** | Handler standar sudah ada; route handler Next.js belum |
| Audit log | **ADA UNTUK AGEN** | `agent_steps` mencatat langkah agen; aksi non-agen buyer network nanti perlu jejak audit sendiri |
| UI | **MOCK** | Data contoh, kontrol dinonaktifkan |

### 3.3 Yang belum ada

- Loop UI → API → agen → persetujuan → hasil yang benar-benar tersambung.
- Login demo, sesi cookie, otorisasi/kepemilikan data.
- Manajemen panen (`harvests`).
- Buyer discovery, prospect, kualifikasi, verifikasi.
- Hybrid buyer network (gabungan discovery, undangan, data manual).
- Buyer demand lifecycle.
- Matching demand ↔ supply dan alokasi parsial.
- Negosiasi, counteroffer, kesepakatan.
- Buyer invitation dan buyer portal.
- Outreach email/WhatsApp nyata.
- Deployment, CI, observability.

---

## 4. Gap analysis 20 domain

Status: **ADA** = kode/tabel ada; **SEBAGIAN** = fondasi ada tapi belum lengkap; **SIMULASI/MOCK** = ada tetapi bukan perilaku produksi; **BELUM** = belum ada.

| # | Domain | Status | Bukti / berkas | Gap utama | Prioritas |
|---|---|---|---|---|---|
| 1 | Loop agen & state | ADA | `src/agent/runner.ts`, `gemini.ts` | Perlu route Next.js; baseline uji merah 1 | P0 |
| 2 | Registri tool & validasi | ADA | `src/agent/registry.ts` | Perlu tool buyer network baru | P0 |
| 3 | Harga, tren, cuaca | ADA | `prices.ts`, `weather.ts`, `pricing.ts` | Harga eceran; data pendek; bukan harga produsen | P1 |
| 4 | Profil petani & pengaturan | ADA | `context.ts`, `farmers`, `app_settings` | Belum terhubung ke auth; `user_id` belum dipakai | P0 |
| 5 | Manajemen panen | BELUM | Tidak ada tabel/route | Belum ada `harvests` | P1 |
| 6 | Master buyer | SEBAGIAN | Tabel `buyers`, 8 dummy, `listBuyers` | Belum ada status/lifecycle/kontak/verifikasi | P1 |
| 7 | Discovery buyer internet | BELUM | Tidak ada adapter | Gemini grounding + search API eksternal; perlu verifikasi | P1 |
| 8 | Kualifikasi & verifikasi buyer | BELUM | Tidak ada kolom/evidence | Harus bisa dibedakan `verified` vs `active` | P1 |
| 9 | Hybrid buyer network | BELUM | Belum ada model jaringan | Gabungan prospect discovery, undangan, data manual | P2 |
| 10 | Buyer demand lifecycle | BELUM | Tidak ada tabel demand | Volume, harga, window, status, sisa volume | P1 |
| 11 | Matching & alokasi | BELUM | Hanya `rankDestinations` (kota) | Belum ada matching supply↔demand dan alokasi parsial | P1 |
| 12 | Outreach langsung | SIMULASI | `outbox`, `sendOffer` | Email/WhatsApp nyata belum ada; perlu flag live | P2 |
| 13 | Undangan buyer | BELUM | Tidak ada invitation/token | Onboarding buyer portal | P2 |
| 14 | Negosiasi & kesepakatan | BELUM | `offers` hanya draft/pending/sent/cancelled | Belum ada counteroffer, negosiasi, agreement | P2 |
| 15 | Offer & outbox | ADA (SIMULASI) | `src/agent/tools/offers.ts`, migrasi `0002` | Perlu channel/status/provider live | P1 |
| 16 | Gerbang persetujuan | ADA | `approvals.ts`, `registry.ts` | UI persetujuan belum; perlu gate untuk aksi baru | P1 |
| 17 | Audit log | ADA | `agent_steps`, `runner.ts` | Aksi buyer network non-agen perlu audit konsisten | P1 |
| 18 | Auth & kepemilikan data | BELUM | `user_id` di skema; T-032 TODO | Sesi cookie, cek kepemilikan run/approval/panen | P0 |
| 19 | UI petani | MOCK | `src/app/*`, `PapanHarga.tsx` | Data hardcoded; belum ada alur nyata | P0 |
| 20 | Buyer portal, deploy & operasi | BELUM | Tidak ada route/CI/deploy | Buyer portal, Vercel, observability, CI | P0/P2 |

---

## 5. Target produk & lifecycle buyer network

### 5.1 Pemisahan konsep (WAJIB)

```
Buyer Prospect
  → Qualified
  → Verified
  → Active  (hanya jika ada demand terkonfirmasi)
```

- **Prospect:** hasil discovery internet atau input manual. Belum tentu valid. Menyimpan `source_url`, provider, confidence, raw payload.
- **Qualified:** lolos pemeriksaan awal (jenis usaha, wilayah, komoditas, kontak).
- **Verified:** identitas/kontak/usaha sudah dicek manusia atau bukti yang bisa ditunjuk. **Belum berarti mau beli.**
- **Active:** punya **demand terkonfirmasi** (volume, komoditas, harga, waktu). Status ini yang boleh dipakai matching dan outreach prioritas.

Aturan ini harus ditegakkan di kode dan skema, bukan hanya di prompt.

### 5.2 Alur utama yang dituju

```
Petani membuat panen/harvest
        ↓
Sistem/agen mencari buyer prospect (Gemini grounding / search API / undangan / manual)
        ↓
Manusia/agen melakukan kualifikasi & verifikasi → buyer verified
        ↓
Buyer mengonfirmasi demand (buyer portal atau dicatat petani/admin)
        ↓
Buyer menjadi active
        ↓
Matching demand ↔ supply (fungsi murni + skor)
        ↓
Usulan alokasi parsial → persetujuan manusia
        ↓
Draf penawaran / negosiasi
        ↓
Kesepakatan (agreement) → persetujuan manusia
        ↓
Outreach (simulasi default; live jika flag aktif) + audit log
```

### 5.3 Prinsip yang tidak boleh dilanggar

1. LLM tidak pernah menulis SQL. Semua query lewat kode berparameter.
2. Argumen tool divalidasi zod sebelum dieksekusi.
3. Risiko tool dibaca dari registry di kode, bukan dari output model.
4. Aksi berisiko tinggi wajib persetujuan server-side (`approvals` + `params_hash`).
5. Pengiriman nyata (email/WhatsApp) hanya jika flag live aktif, ada persetujuan, dan kredensial ada di server.
6. Semua langkah agen masuk `agent_steps`; audit aksi non-agen juga harus tersedia.
7. Data pribadi tetap sintetis/dummy sampai ada kebijakan data nyata.
8. Harga tetap disebut harga acuan/eceran, bukan janji keuntungan petani.
9. RLS tetap aktif di semua tabel; service role key hanya di server.

---

## 6. Arsitektur target (USULAN)

```mermaid
flowchart TB
  F["Petani (browser)"] --> UI["Next.js UI<br/>Beranda, Panen, Dasbor, Persetujuan"]
  B["Buyer (portal)"] --> BUI["Next.js Buyer Portal"]
  UI --> API["Route handlers /api/*"]
  BUI --> API
  API --> AUTH["Auth cookie<br/>(supabase-js)"]
  API --> R["Agent runner<br/>(loop, maks. 12)"]
  R <--> LLM["Gemini + grounding"]
  R --> X["callTool()<br/>validasi zod + risk"]
  X --> LOW["Tool risiko rendah/sedang"]
  X --> GATE{"Gerbang persetujuan<br/>approvals + params_hash"}
  GATE -->|"pending"| WAIT["awaiting_approval"]
  GATE -->|"approved/edited"| HIGH["Aksi berisiko tinggi"]
  LOW --> DB[("Supabase PostgreSQL")]
  HIGH --> DB
  LOW --> DISC["Discovery adapter<br/>Gemini grounding / search API"]
  LOW --> OUT["Outreach adapter<br/>simulasi / email / WhatsApp"]
  HIGH --> OUT
  API --> PURE["src/lib/matching.ts<br/>fungsi murni"]
  DB --> PURE
```

### 6.1 Modul baru yang diusulkan

| Modul | Isi | Prinsip |
|---|---|---|
| `src/lib/matching.ts` | skor kecocokan demand ↔ supply, alokasi parsial, validasi kapasitas | fungsi murni, tanpa DB/LLM, mudah diuji |
| `src/lib/auth.ts` | sesi cookie Supabase, helper `requireFarmer`, `requireBuyer` | hanya server; cookie `httpOnly`, `secure`, `sameSite=lax` |
| `src/discovery/` | adapter Gemini grounding dan search API eksternal; normalisasi hasil | provider dapat diganti; hasil selalu prospect |
| `src/outreach/` | interface channel + adapter simulasi/email/WhatsApp | default simulasi; live butuh flag + approval |
| `src/agent/tools/` | tool baru: prospecting, verifikasi, panen, demand, matching, negosiasi, outreach | zod + risk + audit |
| `src/agent/registry.ts` | daftar tool baru, risiko, `approvalParams` | satu pintu eksekusi |
| `src/app/api/` | route handler Next.js untuk semua API | tipis; logika di service/lib |
| `src/app/portal/` | buyer portal | terpisah dari UI petani; auth buyer |
| `supabase/migrations/0003+` | skema buyer network, demand/matching, negosiasi/outreach | migrasi baru; jangan edit `0001`/`0002` |

### 6.2 Discovery buyer (keputusan pemilik: Gemini grounding + search API eksternal)

**USULAN desain:**
- `DiscoveryProvider` menghasilkan daftar `BuyerProspect` ternormalisasi: nama, jenis usaha, kota, alamat, kontak, sumber URL, confidence, raw data.
- Dua adapter:
  1. **Gemini grounding** memakai `@google/genai` yang sudah terpasang.
  2. **Search API eksternal** melalui `fetch` (tanpa dependensi npm baru), provider **TBD**.
- Semua hasil masuk `buyer_prospects` dengan status `new`; **tidak langsung** menjadi buyer aktif.
- Deduplikasi berdasarkan nama + kota + kontak (normalisasi), simpan `dedupe_key`.
- Perlu verifikasi manual atau bukti yang bisa ditunjuk sebelum `verified`.
- Prompt/grounding tidak boleh dipercaya sebagai kebenaran; URL sumber wajib disimpan dan ditampilkan.

**Belum diputuskan / NEEDS VERIFICATION:**
- Provider search eksternal (Brave Search, Tavily, SerpAPI, atau lain).
- Biaya, kuota, dan ketersediaan API key.
- Apakah hasil Gemini grounding boleh dipakai untuk demo lomba tanpa API key tambahan.

### 6.3 Auth (keputusan pemilik: `supabase-js` + cookie)

- Gunakan `@supabase/supabase-js` yang sudah ada; **tanpa** menambah `@supabase/ssr`.
- Login demo petani dan buyer memakai Supabase Auth (email/password) melalui route handler server.
- Sesi disimpan di cookie `httpOnly`, `secure` (produksi), `sameSite=lax`; tidak ada token/secret di local storage browser.
- Semua route mutasi memeriksa sesi + kepemilikan:
  - petani hanya bisa melihat/menyetujui run, approval, panen, dan penawaran miliknya;
  - buyer hanya bisa melihat/menjawab demand/milik buyer-nya.
- `farmers.user_id` dan `buyer_members.user_id` menautkan akun ke entitas.
- **NEEDS VERIFICATION:** alur refresh token/cookie dengan `supabase-js` tanpa `@supabase/ssr`; perlu uji nyata di Next.js sebelum dianggap selesai.
- Akun demo: dibuat lewat skrip admin atau dashboard Supabase; kredensial ditulis di README hanya untuk demo.

### 6.4 Outreach email/WhatsApp (keputusan pemilik: email nyata + WhatsApp nyata)

**Catatan konflik aturan:** `AGENTS.md` bagian 3.2.5 dan bagian 10 saat ini menyatakan pengiriman disimulasikan dan integrasi WhatsApp/email sungguhan di luar lingkup. Pilihan pemilik pada 23 Des 2026 adalah email nyata **dan** WhatsApp nyata. Perubahan scope ini harus dicatat di `AGENTS.md`/`DECISIONS.md` saat implementasi, bukan diam-diam.

**USULAN desain aman:**
- Mode default: `OUTREACH_MODE=simulation` (tetap menulis `outbox` seperti sekarang).
- Mode live: `OUTREACH_MODE=live` + kredensial server:
  - email: provider TBD (usulan provider HTTP API via `fetch`, tanpa dependensi baru);
  - WhatsApp: WhatsApp Cloud API via `fetch` (butuh token, phone number ID, template yang disetujui).
- Setiap pengiriman live adalah tool berisiko **TINGGI** dan wajib baris `approvals` berstatus `approved`/`edited` dengan `params_hash` cocok.
- Idempotensi: `idempotency_key` unik di outbox; retry terbatas; status `queued/sent/failed/blocked`; error disimpan.
- Jangan mengirim saat test/demo default. Jangan pernah menaruh token di browser.
- Perlu consent/opt-out dan batas laju; belum ada keputusan final.
- **NEEDS VERIFICATION:** provider email, domain pengirim, template WhatsApp, biaya, dan persyaratan akun WhatsApp Business.

### 6.5 Matching & alokasi (USULAN)

- Input: `harvest` dari petani (komoditas, volume, tanggal, lokasi, harga minimal) dan `demand` buyer (komoditas, volume, harga, kota, window).
- Fungsi murni `matchDemandToSupply()` menghasilkan kandidat + skor + alasan.
- Alokasi parsial: satu demand bisa dipenuhi beberapa harvest; satu harvest bisa dialokasikan ke beberapa demand sampai volume habis.
- **Anti-over-allocation:** lakukan di database lewat RPC/transaksi (misalnya `allocate_demand(...)`) atau constraint yang dicek atomik. Jangan andalkan pengecekan di JS saja.
- **NEEDS VERIFICATION:** perilaku RPC dan isolasi transaksi Supabase diuji di database asli.

---

## 7. Usulan migrasi database

> Semua migrasi adalah **USULAN** dan belum dijalankan. Jangan edit `0001_init.sql` atau `0002_outbox_unique_offer.sql`; buat berkas baru. Semua tabel baru: `enable row level security` tanpa policy; akses hanya lewat server/service role.

### 7.1 `0003_buyer_network.sql`

| Objek | Isi utama |
|---|---|
| `buyers` (alter) | tambah `buyer_status` (`verified|active|inactive`), kontak (`contact_name`, `contact_email`, `contact_phone`), `source`, `source_url`, `verified_at`, `notes`, `outreach_consent`; data dummy lama diarahkan ke `active` agar perilaku lama tidak berubah |
| `buyer_prospects` | id, nama, jenis, kota, alamat, kontak, `source` (`gemini_grounding|search_api|manual|invitation`), `source_url`, `provider`, `confidence`, `raw jsonb`, `status` (`new|qualified|rejected|promoted`), `dedupe_key`, `created_at`, `promoted_buyer_id` |
| `buyer_verifications` | id, `buyer_id`, metode, `evidence_url`, `verified_by` (user id), `notes`, `verified_at` |
| `buyer_members` | `buyer_id`, `user_id`, role, `created_at`; unique (`buyer_id`, `user_id`) |
| `buyer_invitations` | id, `buyer_id` (nullable untuk prospect), `token_hash` (jangan simpan token mentah), channel, status (`pending|accepted|expired|revoked`), `expires_at`, `created_at` |
| `harvests` | id, `farmer_id`, komoditas, `volume_kg`, `harvest_date`, `admin2`, `min_price_idr`, status (`planned|available|sold|expired`), `notes`, `created_at` |

### 7.2 `0004_demand_matching.sql`

| Objek | Isi utama |
|---|---|
| `buyer_demands` | id, `buyer_id`, komoditas, `volume_kg`, `remaining_kg`, `price_per_kg`, `admin2`, `delivery_window_start`, `delivery_window_end`, status (`draft|open|partially_fulfilled|fulfilled|expired|cancelled`), `source`, `created_by`, timestamps |
| `demand_matches` | id, `demand_id`, `harvest_id`, `score`, `proposed_volume_kg`, `proposed_price_per_kg`, `reasons jsonb`, status (`proposed|accepted|rejected|expired`), `agent_run_id` nullable |
| `allocations` | id, `demand_id`, `harvest_id`, `offer_id` nullable, `volume_kg`, `price_per_kg`, status (`reserved|confirmed|cancelled`), timestamps |
| RPC/constraint | Fungsi alokasi atomik untuk mengurangi `remaining_kg` demand dan volume harvest; cegah alokasi melebihi sisa |

### 7.3 `0005_offers_negotiation.sql`

| Objek | Isi utama |
|---|---|
| `offers` (alter) | tambah `demand_id`, `harvest_id`, `direction`, `parent_offer_id`; perluas status untuk negosiasi (`draft|pending_approval|sent|viewed|countered|accepted|rejected|expired|withdrawn|cancelled`) |
| `negotiations` | id, `buyer_id`, `farmer_id`, `demand_id`, `harvest_id`, status, harga/volume terkini, timestamp, `closed_at` |
| `negotiation_events` | id, `negotiation_id`, `actor_role` (`farmer|buyer|agent|system`), `actor_user_id`, tipe (`offer|counter|accept|reject|message`), harga, volume, catatan, `created_at` |
| `agreements` | id, `negotiation_id`, `buyer_id`, `farmer_id`, komoditas, volume, harga, tanggal kirim, status (`draft|pending_approval|approved|active|fulfilled|cancelled`) |
| `outbox` (alter) | tambah `provider`, `recipient`, `delivery_status` (`queued|sent|failed|blocked`), `attempts`, `provider_message_id`, `last_error`, `idempotency_key` unik; sesuaikan `sent_at` agar boleh kosong saat masih `queued` |

**Catatan:** nama constraint/kolom final perlu dicek langsung di Supabase sebelum migrasi ditulis (`NEEDS VERIFICATION`), karena migrasi awal dibuat lewat SQL Editor.

---

## 8. Usulan API dan tool agen

### 8.1 Route handler Next.js

**P0 — memasang yang sudah ada:**
- `POST /api/runs` → `createApi(...).postRun`
- `GET /api/runs/:id` → `getRun` + cek kepemilikan
- `POST /api/approvals/:id` → `postApproval` + cek kepemilikan

**P1 — buyer network inti:**
- `GET/POST /api/harvests`, `GET/PATCH/DELETE /api/harvests/:id`
- `POST /api/buyer-prospects/discover` (panggil provider discovery; hasil `new`)
- `GET /api/buyer-prospects`, `POST /api/buyer-prospects/:id/qualify`, `POST /api/buyer-prospects/:id/promote` (→ buyer `verified`)
- `GET /api/buyers`, `GET /api/buyers/:id`, `POST /api/buyers/:id/verify` (bukti), `POST /api/buyers/:id/activate` (hanya jika demand valid)
- `GET/POST /api/demands`, `GET/PATCH /api/demands/:id`
- `POST /api/matches`, `GET /api/matches?demandId=...`, `POST /api/matches/:id/accept` (→ draf/alokasi; aksi keluar tetap lewat approval)

**P2 — lanjutan:**
- `POST /api/buyer-invitations`, `POST /api/buyer-invitations/:token/accept`
- `GET /api/negotiations`, `GET /api/negotiations/:id`, `POST /api/negotiations/:id/events`
- `POST /api/agreements/:id/approve` (atau lewat approval generik)
- `POST /api/outreach/preview`, `POST /api/outreach/send` (tinggi; live flag)
- Route buyer portal: `/api/portal/demands`, `/api/portal/demands/:id/response`, `/api/portal/negotiations/:id/events`

Semua route: validasi zod, cek sesi, cek kepemilikan, galat umum ke klien, detail hanya di log server.

### 8.2 Tool baru untuk LLM

| Tool (snake_case) | Risiko | Guna | Catatan |
|---|---|---|---|
| `discover_buyer_prospects` | medium | cari buyer di internet via provider | tulis prospect `new`; bukan buyer aktif |
| `qualify_buyer_prospect` | medium | kualifikasi awal prospect | butuh alasan/bukti |
| `verify_buyer` | high? | tandai buyer `verified` | bisa medium jika hanya update status dengan bukti; putuskan kemudian |
| `activate_buyer` | high | aktifkan buyer | **wajib** demand terkonfirmasi + approval? Minimal validasi server; jangan dari model saja |
| `create_harvest` | medium | catat panen petani | tulis DB |
| `create_buyer_demand` | medium | catat demand buyer | terutama dari buyer portal |
| `match_demand_with_supply` | low | hitung kandidat matching | fungsi murni; baca DB lewat service |
| `draft_outreach` | medium | buat draf email/WhatsApp | belum mengirim |
| `send_outreach` | high | kirim email/WhatsApp | **wajib approval**, live flag |
| `record_negotiation_event` | medium | catat counteroffer/terima/tolak | aksi eksternal tetap high |
| `accept_agreement` | high | finalisasi kesepakatan | **wajib approval** |

Aturan: tool baru didaftarkan di `src/agent/registry.ts` dengan zod + risk + `approvalParams` bila `high`; jangan ada jalan pintas eksekusi di luar `callTool`.

---

## 9. Rencana implementasi bertahap

### Fase 0 — Baseline & dokumentasi (P0, segera)

1. Perbaiki uji cuaca yang bergantung tanggal; pastikan `npm test` hijau 80/80.
2. Jalankan `npx tsc --noEmit` bersih.
3. Sinkronkan dokumen yang usang: `AGENTS.md`, `PROJECT.md`, `ARCHITECTURE.md`, `TASKS.md`, `TECH_STACK.md`, `DATA.md`, `DIAGRAMS.md`, `README.md`, `CHANGELOG.md` (status agen/UI/test sudah berubah).
4. Catat keputusan scope live outreach di `DECISIONS.md` dan `AGENTS.md` saat mulai diimplementasikan.

### Fase 1 — v1 lomba (P0, target sebelum 4 Jan 2027)

1. **T-032:** login demo petani (`supabase-js` + cookie), verifikasi sesi di route handler, tautkan `farmers.user_id`, cek kepemilikan run/approval.
2. **T-017:** mount handler HTTP sebagai route handler Next.js; ganti mock dasbor dengan data run/approval nyata; kartu persetujuan approve/reject/edit; linimasa langkah; audit log.
3. **T-018:** deploy Vercel; atur durasi fungsi; uji alur utama 3 kali berturut-turut.
4. **T-019:** uji skenario gagal: cuaca gagal/cache, harga di bawah minimal, penolakan pengguna, keputusan ganda.
5. **T-021/T-022/T-023/T-024:** README final, proposal, poster, surat orisinalitas, video demo, unggah sebelum 6 Jan 23.59 WIB.
6. Bila memungkinkan: tampilkan 1 alur buyer network sederhana di demo, tetapi jangan korbankan alur agen + approval.

### Fase 2 — Buyer network inti (P1, setelah submit atau paralel terkendali)

1. Migrasi `0003_buyer_network.sql` + RLS + tipe TypeScript.
2. Harvest CRUD + UI + audit.
3. Buyer prospects: input manual + discovery adapter (Gemini grounding dulu; search API setelah provider dipilih).
4. Kualifikasi/verifikasi buyer + evidence; promosi prospect → buyer `verified`.
5. Demand buyer + buyer `active` hanya dengan demand valid.
6. Fungsi murni matching + uji; RPC alokasi atomik + uji di Supabase asli.
7. API + UI dasbor petani untuk panen, buyer, demand, matching.

### Fase 3 — Outreach, negosiasi, buyer portal (P2)

1. Migrasi `0005_offers_negotiation.sql`.
2. Adapter outreach simulasi (default) lalu email/WhatsApp live di belakang flag + approval.
3. Undangan buyer + buyer portal login + demand/negosiasi.
4. Negosiasi/counteroffer/agreement + audit + approval.
5. Uji: tidak ada pengiriman nyata di mode simulasi/test; idempotensi; retry; error provider.

### Fase 4 — Hardening (P2)

1. Rate limit, consent/opt-out, monitoring, logging terstruktur.
2. CI menjalankan `npm test` dan `npx tsc --noEmit`.
3. Audit RLS, review akses service role, uji kepemilikan lintas akun.
4. Load test ringan; batas waktu serverless; biaya provider.
5. Backup/ekspor data; dokumentasi operasi.

---

## 10. Komponen yang bisa dipakai ulang (jangan dibangun ulang)

| Komponen | Berkas | Dipakai untuk |
|---|---|---|
| Runner & state agen | `src/agent/runner.ts` | semua alur agen lama dan baru |
| Registri tool + gate | `src/agent/registry.ts`, `approvals.ts` | menambah tool buyer network dengan aman |
| Tool penawaran | `src/agent/tools/offers.ts` | fondasi `offers`/`outbox`; tambah channel live |
| Handler HTTP | `src/api/handlers.ts` | pola route handler + deps identitas |
| Hitungan murni | `src/lib/pricing.ts` | pola untuk `src/lib/matching.ts` |
| Klien DB server | `src/lib/supabase.ts` | semua akses Supabase server |
| Klien tiruan uji | `src/test/fakeSupabase.ts` | uji tool/route tanpa database asli |
| Skema & seed | `0001_init.sql`, `0002_outbox_unique_offer.sql`, `seed.sql` | dasar migrasi `0003+` |
| UI dasar | `src/app/*`, `src/components/*` | kerangka halaman; ganti data mock dengan API |
| Pola uji | `*.test.ts`, fixture BMKG | uji fungsi murni, tool, handler, gate |

---

## 11. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Waktu lomba mepet (2 orang, deadline 6 Jan 2027) | Fitur buyer network mengganggu v1 | Fase 1 dulu; buyer network bertahap; pangkas UI, bukan alur agen/approval |
| Uji baseline merah karena tanggal | Tidak ada baseline hijau; regresi lolos diam-diam | Fase 0: bekukan waktu di uji; jadikan CI wajib |
| Discovery mengarang buyer | Data palsu dianggap aktif | Semua hasil = prospect; wajib sumber URL; verifikasi manusia; jangan auto-activate |
| Outreach nyata tanpa consent/bermasalah hukum | Reputasi/risiko akun | Default simulasi; flag live; approval; opt-out; batas laju; audit |
| Secret email/WhatsApp bocor | Akun/provider disalahgunakan | Hanya `.env` server; tidak ada di browser/repo; rotasi jika bocor |
| WhatsApp template/akun belum disetujui | Live outreach tidak siap saat demo | Jangan andalkan untuk demo; siapkan mode simulasi |
| Alokasi ganda/race condition | Demand terpenuhi melebihi volume | RPC/transaksi atomik + constraint; uji di Supabase asli |
| Auth cookie dengan `supabase-js` tanpa `@supabase/ssr` | Sesi bocor/tidak refresh | Review keamanan cookie + CSRF; uji lintas akun; `NEEDS VERIFICATION` |
| RLS aktif tetapi service role dipakai di browser | Seluruh data terekspos | Audit bundle; service key hanya server; test bocor |
| Data harga eceran disalahartikan | Klaim keuntungan berlebihan | Label harga acuan/estimasi; asumsi berlabel; jangan janji profit |
| Biaya/kuota search & messaging | Biaya membengkak | Batas kuota, cache hasil discovery, persetujuan sebelum live |
| Docs makin usang | Anggota tim salah paham status | Update dokumen dalam perubahan yang sama; `CHANGELOG.md` + `AI_USAGE.md` |

---

## 12. Keputusan yang sudah dicatat

| Tanggal | Keputusan | Status |
|---|---|---|
| 2026-12-23 | Discovery buyer memakai **Gemini grounding + search API eksternal** (provider search TBD) | Dipilih pemilik via chat; implementasi belum |
| 2026-12-23 | Auth memakai **`@supabase/supabase-js` + cookie** (tanpa `@supabase/ssr`) | Dipilih pemilik; desain detail perlu verifikasi |
| 2026-12-23 | Outreach memakai **email nyata + WhatsApp nyata** | Dipilih pemilik; default implementasi tetap simulasi sampai flag live + update scope `AGENTS.md`/`DECISIONS.md` |
| 2026-12-23 | Hasil audit & rencana dikonsolidasikan dalam satu berkas `RENCANA.md` | Dikerjakan |

---

## 13. Pertanyaan terbuka (perlu jawaban pemilik)

1. **Urutan final:** setuju v1 lomba dulu (rekomendasi) atau buyer network dulu?
2. **Search API eksternal:** provider mana (Brave Search / Tavily / SerpAPI / lain), dan apakah ada API key/anggaran?
3. **Email nyata:** provider mana, domain pengirim apa, dan siapa yang menyiapkan kredensial?
4. **WhatsApp nyata:** apakah sudah ada akun WhatsApp Business/Cloud API dan template yang disetujui?
5. **Buyer portal:** apakah buyer perlu login terpisah sejak awal atau cukup lewat undangan/tautan?
6. **Demo lomba:** apakah buyer network wajib masuk demo (maka minimal: panen + prospect + verifikasi + demand + matching + approval), atau boleh dikerjakan setelah lomba?
7. **Kredensial demo:** nama/email akun demo petani dan buyer untuk README.

---

## 14. Definisi selesai Buyer Network (acceptance)

Buyer network dianggap minimal selesai jika:

- Petani bisa membuat panen dan melihat daftar buyer/prospect yang relevan.
- Discovery menghasilkan prospect beserta sumber; tidak otomatis menjadi buyer aktif.
- Buyer bisa diverifikasi dengan bukti; status `verified` dan `active` terpisah di kode dan DB.
- Buyer hanya bisa `active` jika punya demand terkonfirmasi.
- Matching menghasilkan kandidat dari demand dan panen; alokasi parsial atomik.
- Penawaran/negosiasi/kesepakatan berisiko tinggi selalu lewat gerbang persetujuan server.
- Mode simulasi tidak mengirim pesan nyata; mode live hanya aktif dengan flag + kredensial + approval.
- Semua langkah agen dan aksi penting masuk audit log.
- RLS aktif di semua tabel baru; tidak ada secret di browser/repo.
- Uji otomatis hijau (minimal: fungsi murni matching, alokasi, tool, gate, route); `npx tsc --noEmit` bersih.
- Dokumen (`PROJECT.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `TASKS.md`, `DECISIONS.md`, `CHANGELOG.md`, `AI_USAGE.md`) mencerminkan kode yang ada, bukan niat.
