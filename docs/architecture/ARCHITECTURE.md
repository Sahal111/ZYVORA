# ARCHITECTURE.md

> Terakhir diperbarui: 21 Desember 2026. Dokumen ini memisahkan **AKTUAL** (ada di kode dan terbukti jalan) dari **RENCANA** (desain yang belum diimplementasikan).
> Terkait: [PROJECT.md](../../PROJECT.md) | [DIAGRAMS.md](DIAGRAMS.md) | [DATABASE.md](../technical/DATABASE.md) | [API.md](../technical/API.md) | [DECISIONS.md](../decisions/DECISIONS.md)

## 1. Ringkasan

AgriTrade Agent dirancang sebagai aplikasi web tempat petani memberi perintah singkat, lalu **agen AI** (loop buatan sendiri + Gemini function calling) memanggil tool untuk membaca harga, cuaca, dan pembeli, menghitung peringkat kota tujuan, menyusun draf penawaran, dan **berhenti menunggu persetujuan manusia** sebelum aksi keluar. State agen disimpan di database sehingga run bisa berhenti dan dilanjutkan.

Pola arsitektur:

- **Layered, fungsi murni di tengah:** hitungan (rumus, deteksi lonjakan, peringkat) dipisah dari I/O agar mudah diuji dan dijelaskan.
- **Agent loop dengan state di database** (rencana): setiap request menjalankan satu atau beberapa langkah; aman untuk lingkungan _serverless_.
- **Human-in-the-loop berbasis risiko, ditegakkan di server** (rencana): bukan di prompt.

## 2. Arsitektur AKTUAL (hari ini)

```mermaid
flowchart LR
  CSV["data/cabai_2024.csv<br/>(WFP/HDX, retail)"] --> IMP["scripts/import_prices.ts"]
  IMP -->|"supabase-js (Secret key)"| DB[("Supabase PostgreSQL<br/>11 tabel, RLS aktif")]
  SEED["supabase/seed.sql<br/>(data dummy)"] --> DB
  DEMO["scripts/demo_tools.ts<br/>(agen mini tanpa LLM)"] --> T
  subgraph LIB["src/"]
    T["agent/tools/prices.ts, context.ts<br/>getPriceSnapshot, getPriceTrend,<br/>listBuyers, getSettings, getFarmer"] --> P["lib/pricing.ts<br/>detectSpike, rankDestinations<br/>(fungsi murni)"]
    T --> S["lib/supabase.ts<br/>getSupabase()"]
  end
  S -->|"supabase-js (Secret key)"| DB
  TEST["vitest: 15 uji<br/>+ test/fakeSupabase.ts"] -.-> T
  TEST -.-> P
```

Yang **tidak** ada hari ini: UI (T-017), login akun demo (T-032), dan pemasangan handler HTTP di Next.js. Handler HTTP (T-016) sudah ada. Sudah ada dan terbukti di Gemini, Supabase, dan BMKG sungguhan (21 sampai 22 Des 2026): registri tool dengan validasi zod, gerbang persetujuan (`callTool` + `approvals`), `create_offer_draft`, `send_offer` simulasi (tulis `outbox`), `decideApproval`, runner agen (`runAgent`), adapter Gemini dengan model cadangan, dan tool cuaca `get_weather_forecast` dengan cache `weather_cache`.

## 3. Arsitektur RENCANA

```mermaid
flowchart TB
  U["Petani (browser)"] --> UI["Next.js UI<br/>Beranda, Detail run, Pengaturan"]
  UI --> API["Route handlers<br/>/api/runs, /api/approvals"]
  API --> R["Agent runner<br/>(loop buatan sendiri, maks. 12 langkah)"]
  R <-->|"function calling"| LLM["Gemini"]
  R --> X["executeTool()<br/>satu-satunya pintu eksekusi"]
  X -->|"risiko RENDAH/SEDANG"| TOOLS["Tool baca/hitung/draf"]
  X -->|"risiko TINGGI tanpa persetujuan"| GATE{{"Gerbang persetujuan<br/>(cek approvals + params_hash)"}}
  GATE -->|"belum disetujui"| WAIT["run.status = awaiting_approval<br/>BERHENTI"]
  GATE -->|"approved / edited"| SEND["send_offer (simulasi)<br/>tulis outbox"]
  TOOLS --> DB[("Supabase")]
  SEND --> DB
  R --> DB
  TOOLS --> BMKG["BMKG API<br/>+ weather_cache"]
  UI -->|"setujui / ubah / tolak"| API
```

### Siklus hidup run (DITERAPKAN di runner.ts; endpoint HTTP belum ada)

```
POST /api/runs        -> buat agent_runs (running), jalankan loop
loop (maks. 12 langkah):
  model memilih tool_call -> validasi argumen (zod) -> executeTool()
  tool TINGGI tanpa persetujuan -> buat approvals(pending),
      run.status = awaiting_approval, BERHENTI
POST /api/approvals/:id  {decision: approve|edit|reject, params?}
  approve/edit -> status running, lanjutkan loop
  reject       -> status rejected, selesai
selesai -> completed (atau failed dengan pesan galat)
```

### Daftar tool dan tingkat risiko (RENCANA)

| Tool (nama untuk LLM)  | Jenis                  | Risiko     | Persetujuan        | Implementasi hari ini                                                                 |
| ---------------------- | ---------------------- | ---------- | ------------------ | ------------------------------------------------------------------------------------- |
| `get_price_snapshot`   | baca DB                | RENDAH     | otomatis           | `getPriceSnapshot` (ada, bukan tool agen)                                             |
| `get_price_trend`      | baca DB + lonjakan     | RENDAH     | otomatis           | `getPriceTrend` (ada)                                                                 |
| `list_buyers`          | baca DB                | RENDAH     | otomatis           | `listBuyers` (ada)                                                                    |
| `estimate_net_return`  | hitung murni           | RENDAH     | otomatis           | `rankDestinations` ada (src/agent/tools/ranking.ts)                                   |
| `get_weather_forecast` | API BMKG + cache       | RENDAH     | otomatis           | ya (T-011): lokasi dari profil petani, cache 3 jam, hari berlabel hari ini/besok/lusa |
| `create_offer_draft`   | tulis DB               | SEDANG     | otomatis + dicatat | ada (src/agent/tools/offers.ts)                                                       |
| `send_offer`           | aksi keluar (simulasi) | **TINGGI** | **WAJIB**          | ada (src/agent/tools/offers.ts, gerbang di registry.ts)                               |

### Aturan gerbang (DITERAPKAN, tidak boleh dilonggarkan)

Hari ini: data persetujuan memuat `farmerMinPrice` dan `pricePerKg`; tampilan peringatan merah menunggu UI (T-017).

1. Tool TINGGI tidak boleh dieksekusi tanpa baris `approvals` berstatus `approved`/`edited` yang `params_hash`-nya cocok. Parameter berubah setelah disetujui berarti persetujuan batal.
2. `executeTool()` memeriksa risiko dari **tabel registri di kode**, bukan dari keluaran model (di kode: callTool).
3. Harga penawaran di bawah harga minimal petani tampil sebagai peringatan merah dan tidak bisa disetujui otomatis.
4. Semua langkah masuk `agent_steps`.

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
| Persetujuan      | `src/agent/approvals.ts`           | `hashParams`, `findApproval`, `requestApproval`, `decideApproval`                             | supabase.ts                  |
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
- **Rencana:** akun demo untuk web app (kolom `user_id` sudah disiapkan di `farmers` dan `agent_runs`, belum dipakai). Mekanisme masuk: **UNKNOWN** (belum diputuskan).

## 7. Integrasi eksternal

| Layanan                      | Peran                                                 Status                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase (PostgreSQL)        | Penyimpanan                                                                 | **Aktif, terbukti**                                                                                                                                                                                                                |
| WFP/HDX (CSV)                | Sumber harga                                                                | Dipakai (impor manual)                                                                                                                                                                                                             |
| BMKG Prakiraan Cuaca Terbuka | Cuaca 3 hari tingkat kelurahan/desa, 60 permintaan/menit/IP, atribusi wajib | Aktif (T-011, DEC-027). Tool `get_weather_forecast` memanggil endpoint ini dengan timeout 8 detik, memvalidasi respons dengan zod, dan menyimpan hasilnya di `weather_cache` (TTL 3 jam). Terbukti dengan panggilan nyata 22 Des 2026 untuk `adm4=32.06.24.2002` (1.099 ms langsung, 422 ms dari cache). Fixture: `src/test/fixtures/bmkg_32.06.24.2002.json` (lihat DATA.md bagian 6). Batas 60 permintaan per menit belum diverifikasi. |
| Gemini API                   | LLM function calling                                                        | Rencana. Model dan bentuk API terverifikasi dari dokumentasi; angka free tier hanya ada di AI Studio (lihat DATA.md bagian 7)                                                                                                      |
| BAPANAS (Panel Harga Pangan) | Kandidat sumber harga produsen/grosir                                       | **NEEDS VERIFICATION**                                                                                                                                                                                                             |
| Vercel                       | Deployment web                                                              | Rencana                                                                                                                                                                                                                            |

## 8. Struktur direktori (penjelasan)

| Path                   | Fungsi                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `src/lib/`             | Kode tanpa efek samping bisnis: hitungan murni dan klien database                   |
| `src/agent/tools/`     | Fungsi tool yang menyentuh database. Nantinya dibungkus skema zod + registri risiko |
| `src/agent/` (rencana) | `runner`, `registry`, `gate`, `prompt`                                              |
| `src/test/`            | Pembantu uji (klien tiruan)                                                         |
| `scripts/`             | Skrip sekali-jalan (impor, demo)                                                    |
| `supabase/migrations/` | Migrasi SQL berurut. Jangan mengedit yang sudah dijalankan                          |
| `data/`                | Data sumber kecil yang di-commit                                                    |
| `docs/`                | Dokumentasi                                                                         |

Dibungkus skema zod + registri risiko di src/agent/registry.ts.

## 9. Batasan arsitektur yang diketahui

- Klien tiruan di uji **tidak** menjamin perilaku persis Supabase/PostgREST; verifikasi dengan `npm run demo` pada database asli.
- Fungsi serverless punya batas durasi; desain "satu langkah per request + state di DB" dipilih untuk itu. Batas durasi Vercel: **NEEDS VERIFICATION**.
- Hanya satu klien Supabase server; belum ada pemisahan klien baca/tulis.
