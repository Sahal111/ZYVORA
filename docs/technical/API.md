# API.md

> Terakhir diperbarui: 22 Desember 2026.
> **Tidak ada API HTTP saat ini.** Belum ada server web. Dokumen ini memuat: (A) kontrak fungsi tool yang **sudah ada di kode**, dan (B) endpoint yang **direncanakan** (belum ada, jangan dianggap tersedia).
> Terkait: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) | [DATABASE.md](DATABASE.md)

## A. Fungsi tool AKTUAL (TypeScript, dipanggil langsung)

Semuanya membaca database lewat `getSupabase()` dan melempar `Error(message)` jika Supabase mengembalikan galat. Validasi zod dilakukan di src/agent/registry.ts (callTool); fungsi di bawah ini sendiri tidak memvalidasi.

### `getPriceSnapshot` — `src/agent/tools/prices.ts`
Harga terbaru per kota/kabupaten (rata-rata semua pasar di wilayah itu).

| | |
|---|---|
| Input | `{ commodity: string; admin2List: string[]; level?: "retail"\|"wholesale"\|"producer" }` (default `retail`) |
| Output | `{ date: string\|null; level; prices: {admin2, avgPrice, marketCount}[]; missing: string[] }` |
| Perilaku | `date` = tanggal terbaru untuk komoditas/level (di antara wilayah yang diminta). Wilayah tanpa data pada tanggal itu masuk `missing`, **tidak dikarang**. Komoditas tak dikenal: `date: null`, `prices: []` |
| Nama untuk LLM (rencana) | `get_price_snapshot` |

### `getPriceTrend` — `src/agent/tools/prices.ts`
Rata-rata harga per bulan dan deteksi lonjakan.

| | |
|---|---|
| Input | `{ commodity: string; admin2List?: string[]; months?: number; level?; threshold?: number }` (default `months` 6, `threshold` 0.2; `admin2List` kosong = semua pasar) |
| Output | `{ commodity; level; series: {month: "YYYY-MM", price}[]; spike: SpikeResult }` |
| `SpikeResult` | `{status:"insufficient_data", points}` atau `{status:"ok", isSpike, latestMonth, latest, baseline, changePct}` |
| Perilaku | Jendela `months` dihitung mundur dari tanggal data terbaru komoditas tersebut (bukan dari hari ini). Lonjakan = harga bulan terakhir ≥ `(1+threshold)` × rata-rata **dua titik data sebelumnya**; butuh ≥ 3 titik |
| Nama untuk LLM (rencana) | `get_price_trend` |

### `listBuyers` — `src/agent/tools/context.ts`
| | |
|---|---|
| Input | `{ admin2List: string[]; volumeKg: number }` |
| Output | baris `buyers` + `fitsVolume: boolean` (`min_volume_kg ≤ volumeKg ≤ max_volume_kg`) |
| Nama untuk LLM (rencana) | `list_buyers` |

### `getSettings` / `getFarmer` — `src/agent/tools/context.ts`
- `getSettings(): Promise<Settings>` membaca `app_settings`, jatuh ke `DEFAULT_SETTINGS` bila kunci tidak ada.
- `getFarmer(name): Promise<{id,name,admin2,adm4_code,min_price_idr:number}>` (galat jika nama tidak ditemukan atau ganda).
- Bukan tool untuk LLM; dipakai runner/skrip.

### Fungsi murni — `src/lib/pricing.ts`
- `roundToNearest(value, step)`
- `detectSpike(series: MonthlyPoint[], threshold): SpikeResult`
- `rankDestinations(destinations: Destination[], farmerMinPrice, settings): RankedDestination[]`, diurutkan menurun menurut `netPerKg`. Field: `admin2, retailPrice, referencePrice, basis ("wholesale"|"retail_x_factor"), transportPerKg, netPerKg, suggestedPrice, belowMin`.
- Pemetaan ke tool rencana: `rankDestinations` ⇒ `estimate_net_return` (nama berbeda; belum dibungkus).

### create_offer_draft (risiko SEDANG)
- **Fungsi:** `createOfferDraft(input, runId, farmerName)` di `src/agent/tools/offers.ts`.
- **Input dari model:** `buyerId`, `commodity`, `volumeKg`, `pricePerKg`. `runId` dan `farmerName` datang dari sesi.
- **Output:** `offerId`, `buyer`, `status: "draft"`, `belowFarmerMin` (true bila harga di bawah harga minimal petani).
- **Efek:** menulis satu baris `offers` berstatus `draft`. Tidak ada yang keluar.

### send_offer (risiko TINGGI, lewat gerbang persetujuan)
- **Fungsi:** `sendOffer(offerId, runId)`, hanya dipanggil oleh `callTool` setelah gerbang meloloskan.
- **Input dari model:** `offerId`.
- **Tanpa persetujuan:** hasil `{ ok: false, awaitingApprovalId }`. Runner harus berhenti; run menjadi `awaiting_approval`.
- **Persetujuan:** `decideApproval(id, { decision: "approve" | "reject" | "edit", pricePerKg? })` di `src/agent/approvals.ts`, dipanggil route handler `/api/approvals/:id` (T-016).
- **Efek setelah disetujui:** tulis `outbox` (channel `whatsapp_simulasi`), penawaran menjadi `sent`.

### Autentikasi / otorisasi / validasi / galat
- Autentikasi: tidak ada pengguna; kode berjalan sebagai server dengan Secret key.
- Validasi: zod di callTool (src/agent/registry.ts); nilai admin2dan komoditas dibatasienum { ok: false, error, awaitingApprovalId? }.
- Galat: `Error` biasa; belum ada kode galat terstruktur.

### estimate_net_return
- **Fungsi:** `estimateNetReturn(input, farmerName)` di `src/agent/tools/ranking.ts`.
- **Input dari model:** `commodity`, `admin2List`, `volumeKg`. `farmerName` datang dari sesi (`ToolContext`), bukan dari model.
- **Output:** `priceDate`, `volumeKg`, `farmerMinPrice`, `ranking[]` (admin2, retailPrice, referencePrice, basis, transportPerKg, netPerKg, suggestedPrice, belowMin), `noBuyerFitsVolume[]`, `noPriceData[]`, `assumptions`, `note`.
- **Aturan:** ongkos angkut dirata-rata dari pembeli yang muat volume saja. Kota tanpa pembeli yang muat tidak diperingkat dan dilaporkan di `noBuyerFitsVolume`. Semua angka uang dari database dan `rankDestinations`.

### get_weather_forecast (risiko RENDAH)
- **Fungsi:** `getWeatherForecast(input, farmerName, deps?)` di `src/agent/tools/weather.ts`.
- **Input dari model:** `days` (bilangan bulat 1 sampai 3, opsional, bawaan 3). Lokasi tidak bisa diberikan model: server memakai `farmers.adm4_code` dari sesi. Hari pertama adalah hari ini, jadi `days: 3` mencakup besok dan lusa.
- **Output:** `location`, `timezone`, `source` (`live` atau `cache`), `stale`, `ageMinutes`, `note` (hanya bila dari cache), `days[]`, dan `attribution` (BMKG). Tiap hari memuat `date`, `weekday`, `offset`, `label` (`hari ini`, `besok`, `lusa`), `minTempC`, `maxTempC`, `rainSlots` (jumlah slot 3 jam berisi hujan atau petir), dan `slots[]` (`time`, `desc`, `tempC`, `humidityPct`, `windKmh`).
- **Aturan:** hari dihitung server pada zona waktu lokasi, dan hari yang sudah lewat dibuang. Cache yang berumur kurang dari 3 jam dipakai langsung. Bila BMKG gagal dan ada cache lama, hasilnya `stale: true` dengan catatan "DATA CACHE". Bila tidak ada cache, tool melempar galat dan tidak mengarang angka.

## B. Endpoint RENCANA (belum ada)

| Method | Path | Fungsi | Catatan |
|---|---|---|---|
| POST | `/api/runs` | Membuat run dari `input_text`, menjalankan loop agen | Mengembalikan `run_id` dan status |
| GET | `/api/runs/:id` | Status run, langkah, penawaran, persetujuan | Untuk halaman Detail run |
| POST | `/api/approvals/:id` | Body `{ decision: "approve"\|"edit"\|"reject", params? }` | Melanjutkan atau menghentikan run. Parameter berubah ⇒ `params_hash` baru |
| GET/PUT | `/api/settings` | Baca/ubah harga minimal dan asumsi | |

Bentuk persis request/response, otorisasi, dan kode galat: **UNKNOWN** (belum didesain). Perbarui dokumen ini saat endpoint dibuat.
