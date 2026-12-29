# API.md

> Terakhir diperbarui: 25 Desember 2026.
> **API HTTP ada sebagai handler (T-016), dan sudah dipasang sebagai route Next.js; deployment belum diverifikasi.** Handler di \src/api/handlers.ts`dipasang di Next.js pada T-017; hari ini bisa dicoba lewat`npm run api` (127.0.0.1:3001). Dokumen ini memuat: (A) kontrak fungsi tool, (B) endpoint HTTP yang sudah ada, dan (C) endpoint yang masih direncanakan.`
> Terkait: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) | [DATABASE.md](DATABASE.md)

## A. Fungsi tool AKTUAL (TypeScript, dipanggil langsung)

Semuanya membaca database lewat `getSupabase()` dan melempar `Error(message)` jika Supabase mengembalikan galat. Validasi zod dilakukan di src/agent/registry.ts (callTool); fungsi di bawah ini sendiri tidak memvalidasi.

### `getPriceSnapshot` — `src/agent/tools/prices.ts`

Harga terbaru per kota/kabupaten (rata-rata semua pasar di wilayah itu).

|                          |                                                                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input                    | `{ commodity: string; admin2List: string[]; level?: "retail"\|"wholesale"\|"producer" }` (default `retail`)                                                                                                 |
| Output                   | `{ date: string\|null; level; prices: {admin2, avgPrice, marketCount}[]; missing: string[] }`                                                                                                               |
| Perilaku                 | `date` = tanggal terbaru untuk komoditas/level (di antara wilayah yang diminta). Wilayah tanpa data pada tanggal itu masuk `missing`, **tidak dikarang**. Komoditas tak dikenal: `date: null`, `prices: []` |
| Nama untuk LLM (rencana) | `get_price_snapshot`                                                                                                                                                                                        |

### `getPriceTrend` — `src/agent/tools/prices.ts`

Rata-rata harga per bulan dan deteksi lonjakan.

|                          |                                                                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input                    | `{ commodity: string; admin2List?: string[]; months?: number; level?; threshold?: number }` (default `months` 6, `threshold` 0.2; `admin2List` kosong = semua pasar)                                              |
| Output                   | `{ commodity; level; series: {month: "YYYY-MM", price}[]; spike: SpikeResult }`                                                                                                                                   |
| `SpikeResult`            | `{status:"insufficient_data", points}` atau `{status:"ok", isSpike, latestMonth, latest, baseline, changePct}`                                                                                                    |
| Perilaku                 | Jendela `months` dihitung mundur dari tanggal data terbaru komoditas tersebut (bukan dari hari ini). Lonjakan = harga bulan terakhir ≥ `(1+threshold)` × rata-rata **dua titik data sebelumnya**; butuh ≥ 3 titik |
| Nama untuk LLM (rencana) | `get_price_trend`                                                                                                                                                                                                 |

### `listBuyers` — `src/agent/tools/context.ts`

|                          |                                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------- |
| Input                    | `{ admin2List: string[]; volumeKg: number }`                                        |
| Output                   | baris `buyers` + `fitsVolume: boolean` (`min_volume_kg ≤ volumeKg ≤ max_volume_kg`) |
| Nama untuk LLM (rencana) | `list_buyers`                                                                       |

### `getFarmerProfile` (`get_farmer_profile`) — `src/agent/tools/context.ts`

Hasil juga memuat `riwayatPanen` (lot berstatus `siap`/`selesai`) dan `hariSejakTanam` di tiap `penanaman`. Tiap komoditas memuat `sudahDipanenKg` dan `belumDipanenKg`; tiap riwayat memuat `hariSetelahTanam`.

Profil petani milik sesi (nama, wilayah, komoditas, dan data petak lahan) untuk konteks agen.

|               |                                                                                                                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input         | tidak ada (identitas dari sesi)                                                                                                                                                                                             |
| Output        | `{ name, admin2, crops, lands, legacyMinPriceIdr, destinationRegions, preferences }`                                                                                                                                        |
| `lands`       | baris `farmer_lands` milik petani: `{ name, location, areaHa, commodity, ownership, coords, notes }[]` (teks kosong bila null)                                                                                              |
| `preferences` | `{ regions: string, minVolumeKg: number \| null }` dari `farmers.settings`; `destinationRegions` dipersempit ke wilayah yang cocok dengan `pref.regions` (nama provinsi diabaikan; bila tidak ada yang cocok, daftar penuh) |
| Catatan       | `crops` hanya komoditas aktif; tidak mengembalikan atribut pribadi lain seperti `user_id`, `phone`, `consent_at`                                                                                                            |

### `getSettings` / `getFarmer` — `src/agent/tools/context.ts`

- `getSettings(): Promise<Settings>` membaca `app_settings`, jatuh ke `DEFAULT_SETTINGS` bila kunci tidak ada.
- `getFarmer(id): Promise<{id,name,admin2,adm4_code,min_price_idr:number|null,settings}>` (galat jika tidak ditemukan).
- `getAgentPreferences(farmerId): Promise<{ regions, minVolumeKg }>` membaca `farmers.settings`; `callTool` memakai `assertWilayahTujuan` untuk membatasi `admin2List` sesuai `pref.regions` (nama kota/kabupaten; nama provinsi diabaikan).
- Bukan tool untuk LLM; dipakai runner/skrip.

### Fungsi murni — `src/lib/pricing.ts`

- `roundToNearest(value, step)`
- `detectSpike(series: MonthlyPoint[], threshold): SpikeResult`
- `rankDestinations(destinations: Destination[], farmerMinPrice, settings): RankedDestination[]`, diurutkan menurun menurut `netPerKg`. Field: `admin2, retailPrice, referencePrice, basis ("wholesale"|"retail_x_factor"), transportPerKg, netPerKg, suggestedPrice, belowMin`.
- Pemetaan ke tool rencana: `rankDestinations` ⇒ `estimate_net_return` (nama berbeda; belum dibungkus).

### `search_buyers` (risiko SEDANG)

- **Fungsi:** `searchBuyers(input, farmerId)` di `src/agent/tools/offers.ts`, membungkus `cariProspek` (`src/lib/prospek.ts`).
- **Input dari model:** `{ commodity: string; admin2?: string }`. `farmerId` datang dari sesi. Bila `admin2` kosong, memakai `farmers.admin2` dari profil; bila diisi, wajib ada di `knownRegions()`.
- **Output:** `{ wilayah, commodity, foundNew, note, buyers, tidakBisaDitawari }`. `foundNew: false` bila Apify tidak menghasilkan calon baru; gagal kuota/token/Apify diteruskan sebagai galat tool.
- **Efek:** memanggil Apify Google Maps dengan kuota harian atomik yang sama (`claim_prospect_search`, 5/hari) dan menyimpan hasil baru ke `buyer_prospects` berstatus `perlu_ditinjau`.

### list_buyers (kebutuhan pembeli)

- `volumeKg`, `pricePerKg`, `needDate` berasal dari catatan petani; `kebutuhanTerkonfirmasi` selalu `false`. `null` = belum diketahui. Bila `need_date` sudah lewat, ketiganya `null`.
- `need_date` tidak ditulis ke penawaran atau pesan ke pembeli.

### create_offer_draft (risiko SEDANG)

- **Fungsi:** `createOfferDraft(input, runId, farmerName)` di `src/agent/tools/offers.ts`.
- **Input dari model:** `buyerId`, `commodity`, `volumeKg`, `pricePerKg`. `runId` dan `farmerId` datang dari sesi.
- **Validasi harga (F04):** `pricePerKg` wajib cocok dengan salah satu sumber sah di server: angka harga di `agent_runs.input_text` (bukan volume `kg`), `suggestedPrice` dari `estimate_net_return` segar (`usang=false`) untuk komoditas sama di run ini, `price_per_kg` pembeli (catatan petani, belum dikonfirmasi; diabaikan bila `need_date` sudah lewat), atau `minPrice` profil petani. Di luar itu ditolak sebelum draf ditulis.
- **Output:** `offerId`, `buyer`, `priceSource` (`"petani"|"estimasi"|"pembeli"|"minimal"`), `status: "persetujuan"`, `belowFarmerMin` (true bila harga di bawah harga minimal petani).
- **Aturan pengaturan:** ditolak bila `volumeKg` < `pref.minVol` (kg/ton) atau wilayah pembeli di luar `pref.regions`.
- **Efek:** menulis satu baris `offers` berstatus `draft`. Tidak ada yang keluar.

### send_offer (risiko TINGGI, lewat gerbang persetujuan)

- **Fungsi:** `sendOffer(offerId, runId)`, hanya dipanggil oleh `callTool` setelah gerbang meloloskan.
- **Input dari model:** `offerId`.
- **Tanpa persetujuan:** hasil `{ ok: false, awaitingApprovalId }`. Runner harus berhenti; run menjadi `awaiting_approval`.
- **Persetujuan:** `decideApproval(id, { decision: "approve" | "reject" | "edit", pricePerKg? })` di `src/agent/approvals.ts`, dipanggil route handler `/api/approvals/:id`. Klaim approval, perubahan penawaran, dan perubahan status run dilakukan atomik oleh RPC `decide_approval_tx` (migrasi 0025).
- **Efek setelah disetujui:** `sendOffer` mengubah `prospect_offers.status` menjadi `disetujui` dan mengisi `approved_at`; `sent_at` tetap `NULL`. Tidak ada email, WhatsApp, atau baris `outbox` yang dibuat. Petani mengirim sendiri lalu menandai terkirim (`tandaiTerkirimProspek` -> `terkirim` + `sent_at`).
- **Aturan pengaturan:** persetujuan dan pengiriman ditolak bila volume di bawah `pref.minVol` atau wilayah pembeli di luar `pref.regions`; gerbang persetujuan tetap wajib untuk aksi berisiko tinggi.

### Autentikasi / otorisasi / validasi / galat

- Autentikasi: tidak ada pengguna; kode berjalan sebagai server dengan Secret key.
- Validasi: zod di callTool (src/agent/registry.ts); komoditas dan `admin2List` divalidasi terhadap isi database (`assertKnownOptions`), lalu `admin2List` dibatasi lagi oleh `pref.regions` (`assertWilayahTujuan`).
- Galat: `Error` biasa; belum ada kode galat terstruktur.

### estimate_net_return

- **Fungsi:** `estimateNetReturn(input, farmerName)` di `src/agent/tools/ranking.ts`.
- **Input dari model:** `commodity`, `admin2List`, `volumeKg`. `farmerName` datang dari sesi (`ToolContext`), bukan dari model.
- **Pencarian wilayah:** sama dengan `get_price_snapshot` (`cariHarga`): pasangan `KOTA X`/`X` ikut diperingkat; `varianLain` ditampilkan tanpa diperingkat.
- **Output:** `priceDate`, `volumeKg`, `farmerMinPrice`, `ranking[]` (admin2, retailPrice, referencePrice, basis, transportPerKg, netPerKg, suggestedPrice, belowMin), `noBuyerFitsVolume[]`, `noPriceData[]`, `assumptions`, `note`.
- **Aturan:** ongkos angkut dirata-rata dari pembeli yang muat volume saja. Kota tanpa pembeli yang muat tidak diperingkat dan dilaporkan di `noBuyerFitsVolume`. Semua angka uang dari database dan `rankDestinations`.

### get_weather_forecast (risiko RENDAH)

- **Fungsi:** `getWeatherForecast(input, farmerName, deps?)` di `src/agent/tools/weather.ts`.
- **Input dari model:** `days` (bilangan bulat 1 sampai 3, opsional, bawaan 3). Lokasi tidak bisa diberikan model: server memakai `farmers.adm4_code` dari sesi. Hari pertama adalah hari ini, jadi `days: 3` mencakup besok dan lusa.
- **Output:** `location`, `timezone`, `source` (`live` atau `cache`), `stale`, `ageMinutes`, `note` (hanya bila dari cache), `days[]`, dan `attribution` (BMKG). Tiap hari memuat `date`, `weekday`, `offset`, `label` (`hari ini`, `besok`, `lusa`), `minTempC`, `maxTempC`, `rainSlots` (jumlah slot 3 jam berisi hujan atau petir), dan `slots[]` (`time`, `desc`, `tempC`, `humidityPct`, `windKmh`).
- **Aturan:** hari dihitung server pada zona waktu lokasi, dan hari yang sudah lewat dibuang. Cache yang berumur kurang dari 3 jam dipakai langsung. Bila BMKG gagal dan ada cache lama, hasilnya `stale: true` dengan catatan "DATA CACHE". Bila tidak ada cache, tool melempar galat dan tidak mengarang angka.

## B. Endpoint HTTP AKTUAL (T-016)

Handler: `src/api/handlers.ts` (`createApi({ farmer, model, dailyRunLimit })`). Identitas petani dan model diberikan server; body tidak pernah menentukan petani (DEC-023). Semua balasan JSON. Galat tak terduga dicatat di server dan klien hanya menerima `{"error":"Terjadi galat di server"}` (500).

| Method | Path                 | Body                                                                                                             | Balasan sukses                                                                                                                               |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/runs`          | `{ "inputText": string }` (1 sampai 1000 karakter)                                                               | `200 { runId, status: "completed", text }`, `{ runId, status: "awaiting_approval", approvalIds }`, atau `{ runId, status: "failed", error }` |
| GET    | `/api/runs/:id`      |                                                                                                                  | `200 { run, steps, offers, approvals }`                                                                                                      |
| POST   | `/api/approvals/:id` | `{ "decision": "approve" }`, `{ "decision": "reject" }`, atau `{ "decision": "edit", "pricePerKg": number > 0 }` | `200 { runId, status: "rejected" }` untuk reject; selain itu run dilanjutkan dan balasannya sama seperti `POST /api/runs`                    |

`steps` memuat `seq`, `kind`, `latency_ms`. Untuk `message`: `text` dan `toolCalls` (nama tool); isi giliran model (termasuk thought signature) tidak dikirim. Untuk `tool_result` dan `approval`: `tool_name`, `args`, dan `result`. UI harus membaca angka dari `tool_result`, bukan dari teks model (DEC-008).

Kode galat: `400` masukan tidak sah atau id bukan UUID; `404` run atau persetujuan tidak ditemukan; `409` persetujuan sudah diputuskan; `429` batas run harian tercapai (hari WIB, bawaan 20); `500` galat server. `POST /api/runs` menegakkan batas harian secara atomik lewat RPC `create_run_daily_limit` (migrasi `0027`): permintaan bersamaan untuk akun yang sama mengantre dan tidak dapat melewati batas.

Batas yang diketahui: satu request menunggu agen selesai (sekitar 15 sampai 18 detik); belum ada autentikasi dan pemeriksaan kepemilikan run (T-032).

## C. Endpoint RENCANA (belum ada)

| Method  | Path            | Fungsi                             |
| ------- | --------------- | ---------------------------------- |
| GET/PUT | `/api/settings` | Baca/ubah harga minimal dan asumsi |
| GET     | `/api/me`       | Profil petani dari sesi (T-032)    |
