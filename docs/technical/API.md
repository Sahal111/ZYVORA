# API.md

> Terakhir diperbarui: 23 Desember 2026.
> **API HTTP ada sebagai handler (T-016), tetapi belum ada server produksi.** Handler di \src/api/handlers.ts` dipasang di Next.js pada T-017; hari ini bisa dicoba lewat `npm run api` (127.0.0.1:3001). Dokumen ini memuat: (A) kontrak fungsi tool, (B) endpoint HTTP yang sudah ada, dan (C) endpoint yang masih direncanakan.`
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
| Nama untuk LLM | `get_price_snapshot` |

### `getPriceTrend` — `src/agent/tools/prices.ts`
Rata-rata harga per bulan dan deteksi lonjakan.

| | |
|---|---|
| Input | `{ commodity: string; admin2List?: string[]; months?: number; level?; threshold?: number }` (default `months` 6, `threshold` 0.2; `admin2List` kosong = semua pasar) |
| Output | `{ commodity; level; series: {month: "YYYY-MM", price}[]; spike: SpikeResult }` |
| `SpikeResult` | `{status:"insufficient_data", points}` atau `{status:"ok", isSpike, latestMonth, latest, baseline, changePct}` |
| Perilaku | Jendela `months` dihitung mundur dari tanggal data terbaru komoditas tersebut (bukan dari hari ini). Lonjakan = harga bulan terakhir ≥ `(1+threshold)` × rata-rata **dua titik data sebelumnya**; butuh ≥ 3 titik |
| Nama untuk LLM | `get_price_trend` |

### `listBuyers` — `src/agent/tools/context.ts`
| | |
|---|---|
| Input | `{ admin2List: string[]; volumeKg: number }` |
| Output | baris `buyers` + `fitsVolume: boolean` (`min_volume_kg ≤ volumeKg ≤ max_volume_kg`) |
| Nama untuk LLM | `list_buyers` |

### `getSettings` / `getFarmer` — `src/agent/tools/context.ts`
- `getSettings(): Promise<Settings>` membaca `app_settings`, jatuh ke `DEFAULT_SETTINGS` bila kunci tidak ada.
- `getFarmer(id): Promise<{id,name,admin2,adm4_code,min_price_idr:number|null}>` (galat jika id tidak ditemukan). `farmerIdByName(name)` hanya untuk skrip. `getFarmerMinPrice(farmerId, commodity)` membaca `farmer_crops`, jatuh ke `farmers.min_price_idr`, dan melempar galat jika harga minimal belum diisi.
- `getFarmerProfile(farmerId)` dipakai tool `get_farmer_profile` (risiko RENDAH, tanpa parameter): nama, wilayah, daftar komoditas (volume dan harga minimal), tanpa `user_id`.
- Bukan tool untuk LLM; dipakai tool lain dan skrip.

### Fungsi murni — `src/lib/pricing.ts`
- `roundToNearest(value, step)`
- `detectSpike(series: MonthlyPoint[], threshold): SpikeResult`
- `rankDestinations(destinations: Destination[], farmerMinPrice, settings): RankedDestination[]`, diurutkan menurun menurut `netPerKg`. Field: `admin2, retailPrice, referencePrice, basis ("wholesale"|"retail_x_factor"), transportPerKg, netPerKg, suggestedPrice, belowMin`.
- `rankDestinations` dibungkus sebagai tool `estimate_net_return`.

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
- Validasi: zod di `callTool` (`src/agent/registry.ts`). `commodity` dan `admin2List` bertipe string; nilainya dicek `assertKnownOptions` (`src/agent/tools/options.ts`) terhadap data di database, dan nilai tak dikenal ditolak dengan pesan berisi daftar pilihan yang sah. Hasil: `{ ok: false, error, awaitingApprovalId? }`.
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

## B. Endpoint HTTP AKTUAL (T-016)
Handler: `src/api/handlers.ts` (`createApi({ farmer, model, dailyRunLimit? })`).`deps.farmer(req)` mengembalikan petani dari sesi (`src/lib/auth.ts`: cookie `zy_session` atau header `Authorization: Bearer <token akses Supabase>`) atau `null`; model diberikan server. Body tidak pernah menentukan petani (DEC-023). Run dan persetujuan hanya bisa dilihat dan diputuskan pemiliknya (`agent_runs.user_id`). Semua balasan JSON. Galat tak terduga dicatat di server dan klien hanya menerima `{"error":"Terjadi galat di server"}` (500).
Sejak 24 Des 2026 handler dipasang di Next.js: `POST /api/runs` (`src/app/api/runs/route.ts`), `GET /api/runs/:id` (`runs/[id]/route.ts`), dan `POST /api/approvals/:id` (`approvals/[id]/route.ts`), lewat `src/api/instance.ts`. Permintaan selain GET yang membawa header `Origin` berbeda dari `Host` dijawab `403` (perlindungan CSRF untuk cookie sesi). Server lokal `npm run api` memakai rakitan yang sama.

| Method | Path | Body | Balasan sukses |
|---|---|---|---|
| POST | `/api/runs` | `{ "inputText": string }` (1 sampai 1000 karakter) | `200 { runId, status: "completed", text }`, `{ runId, status: "awaiting_approval", approvalIds }`, atau `{ runId, status: "failed", error }` |
| GET | `/api/runs/:id` | | `200 { run, steps, offers, approvals, outbox }` |
| POST | `/api/approvals/:id` | `{ "decision": "approve" }`, `{ "decision": "reject" }`, atau `{ "decision": "edit", "pricePerKg": number > 0 }` | `200 { runId, status: "rejected" }` untuk reject; selain itu run dilanjutkan dan balasannya sama seperti `POST /api/runs` |

`steps` memuat `seq`, `kind`, `latency_ms`. Untuk `message`: `text` dan `toolCalls` (nama tool); isi giliran model (termasuk thought signature) tidak dikirim. Untuk `tool_result` dan `approval`: `tool_name`, `args`, dan `result`. UI harus membaca angka dari `tool_result`, bukan dari teks model (DEC-008).

Kode galat: `400` masukan tidak sah atau id bukan UUID; `401` tanpa sesi yang sah; `404` run atau persetujuan tidak ditemukan atau milik akun lain (sengaja tidak dibedakan agar keberadaannya tidak bocor); `409` persetujuan sudah diputuskan; `429` batas run harian akun tercapai (`POST /api/runs` saja; bawaan 20 per hari WIB, `DAILY_RUN_LIMIT`; diperiksa sebelum run dibuat sehingga tidak memakai kuota Gemini); `500` galat server.

Batas yang diketahui: satu request menunggu agen selesai (sekitar 15 sampai 18 detik); sesi tidak disegarkan (berakhir saat token akses kedaluwarsa, sekitar 1 jam); CSRF belum diuji (NEEDS VERIFICATION); autentikasi dan kepemilikan baru diuji dengan tiruan Supabase, belum diverifikasi live (T-032).

## C. Endpoint yang belum ada (PROPOSED)

Tidak satu pun aktif. Route Next.js `src/app/api/` juga belum ada.

**Syarat umum:** sesi wajib (kecuali publik), kepemilikan objek diperiksa di server, validasi zod, idempotency key pada mutasi berisiko, audit. Galat: 400, 401, 403, 404, 409, 429, 502; detail internal tidak dikirim ke klien.

| Kelompok | Endpoint usulan |
|---|---|
| Petani/operator | `GET /api/me`, `GET/PUT /api/settings`, `GET/POST /api/harvests`, `PATCH /api/harvests/:id`, `GET /api/buyers`, `POST /api/matches`, `POST /api/allocations`, `GET/POST /api/offers`, `POST /api/offers/:id/negotiation`, `POST /api/agreements/:id/confirm`, `POST /api/fulfillments` |
| Discovery dan outreach | `GET/POST /api/prospects`, `POST /api/prospects/:id/qualify`, `POST /api/prospects/:id/invite`, `GET/POST /api/outreach/...`, `GET /api/messages/:id` |
| Buyer Portal | `GET /api/buyer/invitations/:token`, `POST /api/buyer/register`, `GET/PATCH /api/buyer/profile`, `GET/POST/PATCH /api/buyer/demands`, `GET /api/buyer/offers`, `POST /api/buyer/offers/:id/respond`, `POST /api/buyer/agreements/:id/confirm` |
| Approval | Perluasan `POST /api/approvals/:id` untuk aksi non-run bergantung O-9 |
| Webhook | `POST /api/webhooks/email`, `POST /api/webhooks/whatsapp` (verifikasi signature, anti-replay, idempoten) |

## D. Tool LLM usulan (PROPOSED)

`discover_buyers`, `list_buyer_prospects`, `get_buyer_intelligence`, `qualify_buyer_prospect`, `create_harvest`/`update_harvest`, `find_matches`, `compare_offers`, `create_allocation`, `send_outreach`, `send_invitation`, dan seterusnya (risiko dan batas: [RENCANA.md](../../RENCANA.md) bagian 28.1). Semua tetap lewat `callTool`. Tidak semua aksi domain perlu menjadi tool; aksi berisiko tinggi sebaiknya aksi manusia di UI.
