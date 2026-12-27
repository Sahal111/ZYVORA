# ARCHITECTURE.md

> Terakhir diperbarui: 25 Desember 2026. Dokumen ini memisahkan **AKTUAL / IMPLEMENTED** (ada di kode) dari **TARGET / PROPOSED** (belum diimplementasikan). Acuan arah: [RENCANA.md](../../RENCANA.md).
> Terkait: [PROJECT.md](../../PROJECT.md) | [DIAGRAMS.md](DIAGRAMS.md) | [DATABASE.md](../technical/DATABASE.md) | [API.md](../technical/API.md) | [DECISIONS.md](../decisions/DECISIONS.md)

## 1. Ringkasan

AgriTrade Agent dirancang sebagai aplikasi web tempat petani memberi perintah singkat, lalu **agen AI** (loop buatan sendiri + Gemini function calling) memanggil tool untuk membaca harga, cuaca, dan pembeli, menghitung peringkat kota tujuan, menyusun draf penawaran, dan **berhenti menunggu persetujuan manusia** sebelum aksi keluar. State agen disimpan di database sehingga run bisa berhenti dan dilanjutkan.

Pola arsitektur:

- **Layered, fungsi murni di tengah:** hitungan (rumus, deteksi lonjakan, peringkat) dipisah dari I/O agar mudah diuji dan dijelaskan.
- **Agent loop dengan state di database** (implemented): setiap request menjalankan satu atau beberapa langkah; aman untuk lingkungan _serverless_.
- **Human-in-the-loop berbasis risiko, ditegakkan di server** (implemented): bukan di prompt.

## 2. Arsitektur AKTUAL (hari ini)

```mermaid
flowchart LR
  CSV["data/wfp_food_prices_idn.csv<br/>(WFP/HDX, retail)"] --> IMP["scripts/import_prices.ts"]
  IMP -->|"supabase-js (Secret key)"| DB[("Supabase PostgreSQL<br/>11 tabel, RLS aktif")]
  SEED["supabase/seed.sql<br/>(data dummy)"] --> DB
  DEMO["scripts/demo_tools.ts<br/>(agen mini tanpa LLM)"] --> T
  CLI["scripts/run_agent.ts"] --> RUN["agent/runner.ts"]
  HTTP["api/handlers.ts<br/>(lokal: npm run api)"] --> RUN
  RUN <--> GEM["agent/gemini.ts → Gemini"]
  RUN --> REG["registry.ts callTool()<br/>zod + risiko"]
  REG --> T
  REG --> GATE["approvals.ts<br/>params_hash"]
  GATE --> DB
  RUN --> DB
  MOCK["UI Next.js (mock,<br/>belum memanggil API)"]
  subgraph LIB["src/"]
    T["agent/tools/prices.ts, context.ts<br/>getPriceSnapshot, getPriceTrend,<br/>listBuyers, getSettings, getFarmer"] --> P["lib/pricing.ts<br/>detectSpike, rankDestinations<br/>(fungsi murni)"]
    T --> S["lib/supabase.ts<br/>getSupabase()"]
  end
  S -->|"supabase-js (Secret key)"| DB
    TEST["vitest: 105 uji<br/>+ test/fakeSupabase.ts"] -.-> T
  TEST -.-> P
```

Yang **tidak** ada hari ini: UI yang tersambung data (T-017; halaman mock sudah ada), autentikasi dan otorisasi (T-032a, T-032b), dan pemasangan handler HTTP di Next.js. Handler HTTP (T-016) sudah ada. Sudah ada dan terbukti di Gemini, Supabase, dan BMKG sungguhan (21 sampai 22 Des 2026): registri tool dengan validasi zod, gerbang persetujuan (`callTool` + `approvals`), `create_offer_draft`, `send_offer` (mengubah penawaran menjadi `disetujui`; belum mengirim pesan), `decideApproval`, runner agen (`runAgent`), adapter Gemini dengan model cadangan, dan tool cuaca `get_weather_forecast` dengan cache `weather_cache`.

## 3. Arsitektur TARGET (PROPOSED)

Modular monolith Next.js. Agent Runtime yang ada **dipertahankan**.

### 3.1 Competition MVP

```mermaid
flowchart TB
  U["Petani (browser)"] --> UI["Next.js UI"]
  UI --> API["Route handlers<br/>sesi + ownership + zod"]
  API --> R["runner.ts (ada)<br/>maks. 12 panggilan"]
  R <--> LLM["Gemini"]
  R --> X["callTool() (ada)"]
  X --> TOOLS["8 tool (ada)"]
  X --> GATE{{"Gerbang persetujuan (ada)"}}
  GATE -->|approved/edited| SEND["send_offer: penawaran disetujui<br/>(belum terkirim)"]
  TOOLS --> DB[("Supabase")]
  SEND --> DB
  UI -->|setujui/ubah/tolak| API
```

### 3.2 Product Vision: Hybrid Buyer Network

```mermaid
flowchart TB
  F["UI Petani"] --> API["API"]
  B["Buyer Portal"] --> API
  API --> R["Agent Runtime (dipertahankan)"]
  API --> S["Domain services<br/>Buyer Network, supply, matching,<br/>offer, negosiasi"]
  R --> S
  S --> M["src/lib/matching.ts<br/>(murni)"]
  S --> D["src/discovery/"] --> EXT["Grounding + search API (TBD)"]
  S --> O["src/outreach/<br/>default simulasi"] --> PROV["Email / WhatsApp (TBD)"]
  S --> A{{"Approval"}}
  S --> DB[("Supabase + RPC atomik")]
  PROV -->|webhook bertanda tangan| API
```

### 3.3 Batas tanggung jawab

| AI (model) | Backend |
|---|---|
| Memilih tool, merangkum sumber, Buyer Intelligence, menjelaskan matching dan risiko, menyusun draf | Validasi, sesi/ownership, state machine, hitungan uang, matching, alokasi atomik, hash approval, audit, idempotensi |
| Tidak menulis SQL, tidak mengaktifkan buyer, tidak mengonfirmasi demand, tidak menyetujui kesepakatan | Menegakkan larangan itu di kode, bukan hanya di prompt |

Konten web, email, dan pesan buyer diperlakukan sebagai data tidak tepercaya.

### 3.4 Hybrid Outreach

- **Direct Outreach:** prospect/buyer → draf → approval → antrean (idempoten) → kirim atau simulasi → respons dicatat. Tanpa akun buyer.
- **Buyer Invitation:** approval → undangan bertoken → registrasi → verifikasi → demand dikonfirmasi → matching.

Diagram urutan: [DIAGRAMS.md](DIAGRAMS.md) bagian 6.

### Siklus hidup run (IMPLEMENTED di runner.ts dan handlers.ts; route Next.js belum ada)

```
POST /api/runs        -> buat agent_runs (running), jalankan loop
loop (maks. 12 langkah):
  model memilih tool_call -> validasi argumen (zod) -> callTool()
  tool TINGGI tanpa persetujuan -> buat approvals(pending),
      run.status = awaiting_approval, BERHENTI
POST /api/approvals/:id  {decision: approve|edit|reject, params?}
  approve/edit -> status running, lanjutkan loop
  reject       -> status rejected, selesai
selesai -> completed (atau failed dengan pesan galat)
```

### Daftar tool dan tingkat risiko (IMPLEMENTED)

| Tool (nama untuk LLM)  | Jenis                  | Risiko     | Persetujuan        | Implementasi hari ini                                                                 |
| ---------------------- | ---------------------- | ---------- | ------------------ | ------------------------------------------------------------------------------------- |
| `get_price_snapshot`   | baca DB                | RENDAH     | otomatis           | `getPriceSnapshot` (ada)                                                       |
| `get_price_trend`      | baca DB + lonjakan     | RENDAH     | otomatis           | `getPriceTrend` (ada)                                                                 |
| `list_buyers`          | baca DB                | RENDAH     | otomatis           | `listBuyers` (ada)                                                                    |
| `estimate_net_return`  | hitung murni           | RENDAH     | otomatis           | `rankDestinations` ada (src/agent/tools/ranking.ts)                                   |
| `get_weather_forecast` | API BMKG + cache       | RENDAH     | otomatis           | ya (T-011): lokasi dari profil petani, cache 3 jam, hari berlabel hari ini/besok/lusa |
| `create_offer_draft`   | tulis DB               | SEDANG     | otomatis + dicatat | ada (src/agent/tools/offers.ts)                                                       |
| `send_offer`           | tandai disetujui (belum mengirim pesan) | **TINGGI** | **WAJIB**          | ada (src/agent/tools/offers.ts, gerbang di registry.ts)                               |

### Aturan gerbang (DITERAPKAN, tidak boleh dilonggarkan)

Hari ini: data persetujuan memuat `farmerMinPrice` dan `pricePerKg`; tampilan peringatan merah menunggu UI (T-017).

1. Tool TINGGI tidak boleh dieksekusi tanpa baris `approvals` berstatus `approved`/`edited` yang `params_hash`-nya cocok. Parameter berubah setelah disetujui berarti persetujuan batal.
2. `callTool()` memeriksa risiko dari **tabel registri di kode**, bukan dari keluaran model.
3. Harga penawaran di bawah harga minimal petani tampil sebagai peringatan merah dan tidak bisa disetujui otomatis.
4. Semua langkah masuk `agent_steps`.
5. `callTool` membaca `farmers.settings`: `pref.minVol` dan `pref.regions` membatasi draf, persetujuan, pengiriman, serta `admin2List` tool. Pengaturan mode AI tidak tersedia; nilai `ai` lama di JSONB diabaikan. Radius dan prioritas pembeli belum ditegakkan (radius butuh data jarak pembeli).

## 4. Komponen dan hubungan (AKTUAL)

| Komponen         | Berkas                             | Tanggung jawab                                                                                | Bergantung pada              |
| ---------------- | ---------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------- |
| Hitungan murni   | `src/lib/pricing.ts`               | `roundToNearest`, `detectSpike`, `rankDestinations`, tipe `Settings`, `DEFAULT_SETTINGS`      | tidak ada                    |
| Klien database   | `src/lib/supabase.ts`              | `getSupabase()` (singleton, klien server), `setSupabaseForTests()`                            | `@supabase/supabase-js`, env |
| Tool harga       | `src/agent/tools/prices.ts`        | `getPriceSnapshot`, `getPriceTrend` (baca per halaman 1000 baris)                             | supabase.ts, pricing.ts      |
| Tool konteks     | `src/agent/tools/context.ts`       | `listBuyers`, `getSettings`, `getFarmer`                                                      | supabase.ts, pricing.ts      |
| Impor data       | `scripts/import_prices.ts`         | CSV WFP/HDX ke `markets` dan `price_observations`                                             | csv-parse, supabase-js       |
| Demo             | `scripts/demo_tools.ts`            | Merangkai tool + peringkat tanpa LLM                                                          | tools, pricing               |
| Klien tiruan uji | `src/test/fakeSupabase.ts`         | Meniru query builder (`select/eq/in/gte/order/limit/range/single`, batas 1000 baris)          | tidak ada                    |
| Registri tool    | src/agent/registry.ts              | TOOLS(skema zod, risiko),callTool(validasi + eksekusi),geminiDeclarations                     | tools, zod                   |
| Runner agen      | `src/agent/runner.ts`              | `createRun`, `runAgent` (loop, replay dari `agent_steps`, berhenti saat menunggu persetujuan) | registry.ts, supabase.ts     |
| Persetujuan      | `src/agent/approvals.ts`           | `hashParams`, `findApproval`, `requestApproval`, `decideApproval`; keputusan atomik lewat RPC `decide_approval_tx` (migrasi 0025) | supabase.ts                  |
| Adapter Gemini   | `src/agent/gemini.ts`, `prompt.ts` | `geminiModel`, `withFallback`, instruksi sistem                                               | registry.ts, `@google/genai` |

Catatan: `import_prices.ts` membuat klien Supabase sendiri (tidak lewat `getSupabase()`); lihat [TASKS.md](../development/TASKS.md).

## 5. Alur data AKTUAL

1. `import_prices.ts` membaca CSV, membuang baris "National Average"/harga tidak valid, mengunggah `markets` (upsert), menghapus `price_observations` bersumber `wfp_hdx`, lalu memasukkan ulang per 1000 baris. Aman dijalankan ulang.
2. `demo_tools.ts`: `getSettings` + `getFarmer` → `getPriceTrend` (nasional) → `getPriceSnapshot` + `listBuyers` (4 kota) → rata-rata ongkos angkut pembeli per kota → `rankDestinations` → cetak.
3. Rumus peringkat (ASUMSI, dapat diubah di `app_settings`):
   `referensi = harga_grosir` jika ada, jika tidak `harga_eceran × wholesale_factor`;
   `net_per_kg = referensi × (1 − susut) − ongkos_angkut`;
   `usulan = max(harga_minimal_petani, net dibulatkan ke Rp500)`; `belowMin = net < harga_minimal`.

## 6. Autentikasi dan otorisasi

- **Aktual:** tidak ada pengguna aplikasi. Skrip dan server memakai Secret key Supabase (melewati RLS). Semua tabel ber-RLS **tanpa kebijakan**, sehingga kunci publik (anon/publishable) tidak punya akses.
- **Belum ada pemeriksaan kepemilikan** di handler; identitas petani datang dari `deps.farmerName`.
- **Rencana (DEC-030):** `supabase-js` + cookie; akun demo untuk web app (kolom `user_id` sudah disiapkan di `farmers` dan `agent_runs`, belum dipakai). Refresh/CSRF **NEEDS VERIFICATION**. Buyer (Product Vision) lewat `buyer_members`.

## 7. Integrasi eksternal

| Layanan                      | Peran                                                 Status                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase (PostgreSQL)        | Penyimpanan                                                                 | **Aktif, terbukti**                                                                                                                                                                                                                |
| WFP/HDX (CSV)                | Sumber harga                                                                | Dipakai (impor manual)                                                                                                                                                                                                             |
| BMKG Prakiraan Cuaca Terbuka | Cuaca 3 hari tingkat kelurahan/desa, 60 permintaan/menit/IP, atribusi wajib | Aktif (T-011, DEC-027). Tool `get_weather_forecast` memanggil endpoint ini dengan timeout 8 detik, memvalidasi respons dengan zod, dan menyimpan hasilnya di `weather_cache` (TTL 3 jam). Terbukti dengan panggilan nyata 22 Des 2026 untuk `adm4=32.06.24.2002` (1.099 ms langsung, 422 ms dari cache). Fixture: `src/test/fixtures/bmkg_32.06.24.2002.json` (lihat DATA.md bagian 6). Batas 60 permintaan per menit belum diverifikasi. |
| Gemini API                   | LLM function calling                                                        | Aktif (DEC-021, `generateContent`)   |
| BAPANAS (Panel Harga Pangan) | Kandidat sumber harga produsen/grosir                                       | **NEEDS VERIFICATION**                                                                                                                                                                                                             |
| Vercel                       | Deployment web                                                              | Rencana                                                                                                                                                                                                                            |

## 8. Struktur direktori (penjelasan)

| Path                   | Fungsi                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `src/lib/`             | Kode tanpa efek samping bisnis: hitungan murni dan klien database                   |
| `src/agent/tools/`     | Fungsi tool yang menyentuh database. Nantinya dibungkus skema zod + registri risiko |
| `src/agent/`           | `runner`, `registry`, `approvals`, `gemini`, `prompt`                               |
| `src/api/`             | Handler HTTP                                                                        |
| `src/app/`             | UI Next.js (mock)                                                                   |
| `src/test/`            | Pembantu uji (klien tiruan)                                                         |
| `scripts/`             | Skrip sekali-jalan (impor, demo)                                                    |
| `supabase/migrations/` | Migrasi SQL berurut. Jangan mengedit yang sudah dijalankan                          |
| `data/`                | Data sumber kecil yang di-commit                                                    |
| `docs/`                | Dokumentasi                                                                         |

Dibungkus skema zod + registri risiko di src/agent/registry.ts.

## 9. Batasan arsitektur yang diketahui

- Klien tiruan di uji **tidak** menjamin perilaku persis Supabase/PostgREST; verifikasi dengan `npm run demo` pada database asli.
- Fungsi serverless punya batas durasi; state run disimpan di DB agar bisa dilanjutkan; saat ini satu request menjalankan loop sinkron (DEC-028, sekitar 15-18 detik). Batas durasi Vercel: **NEEDS VERIFICATION**.
- Hanya satu klien Supabase server; belum ada pemisahan klien baca/tulis.
- Approval terikat ke `agent_runs` (`run_id NOT NULL`), belum bisa dipakai aksi non-agen (O-9).
- `sendOffer` belum transaksional.
- Belum ada lapisan service/domain, adapter discovery, atau outreach.

**Memori percakapan:** `runAgent` menyertakan teks tanya-jawab maksimal 3 run dalam 30 menit terakhir milik petani yang sama.
