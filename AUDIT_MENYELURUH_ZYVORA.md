# Audit Menyeluruh ZYVORA — Zyvoplan

Tanggal audit: 29 Desember 2026 · Commit: `354b93a` · Source code tidak diubah.

**Cakupan jujur:** agen, API, autentikasi, logika `src/lib`, server action, migrasi, importer, AI Agent, peta, Jaringan Pembeli, Beranda, dan Laporan dibaca. `DasborPanel`, `ProfilPetani`, `DataPanen`, `AnalisisPasar`, `JadwalPengiriman`, `Pengaturan`, `Penawaran`, dan landing page hanya **dipindai** (pencarian handler dan teks), tidak dibaca baris per baris. Tidak ada uji di browser, database Supabase asli, Gemini, BMKG, atau Apify. Karena itu **audit belum selesai penuh** menurut kriteria bagian 20.

**Arti status temuan:** *Confirmed* = terbukti dari penelusuran kode atau keluaran perintah (bukan dari database produksi). *Partially Verified* = kodenya terlihat, dampaknya belum diuji. *Unverified* = belum bisa diperiksa.

> **Pembaruan 29 Des 2026:** bagian 1–20 dan 22–28 adalah potret commit `354b93a`, sebelum perbaikan (mis. pencarian pembeli oleh agen dan rebranding kini sudah ada). Status terkini ada di bagian 21.

---

## 1. Executive Summary

- **Fondasinya sehat.** 233 tes lolos (27 berkas), `tsc --noEmit` bersih, `npm audit` 0 kerentanan.
- **Ini sudah AI Agent, bukan sekadar chatbot.** Ada loop, 8 tool, validasi zod, gerbang persetujuan di server, dan log langkah.
- **Belum end-to-end.** Agen tidak bisa mencari pembeli sendiri. Pencocokan hanya berdasarkan komoditas. Pengiriman pesan manual.
- **Rebranding belum dimulai.** Kata "Zyvoplan" tidak ada di satu berkas pun.
- **Tidak ditemukan temuan Critical** pada bagian yang dibaca. 3 High, sisanya Medium ke bawah.

**Mendesak (lomba):** menurut `AGENTS.md`, unggah karya paling lambat **6 Januari 2027 23.59 WIB**, dan pemakaian AI tanpa deklarasi berakibat diskualifikasi. Audit ini memakai AI (Claude). Catat di `docs/AI_USAGE.md`; saya tidak mengubahnya karena audit dilarang menyentuh berkas.

## 2. Kondisi Aktual Project

| Pertanyaan | Jawaban |
|---|---|
| Berfungsi (menurut kode dan tes) | Login, profil, data panen, tanya agen, peringkat tujuan, cuaca, draf, persetujuan, status penawaran, laporan |
| Hanya tampilan | Bagian demo landing page |
| Backend ada, frontend tidak memakai | `GET /api/runs/:id` dan approvals dipakai. Tabel warisan `buyers`, `offers`, `outbox` tidak dipakai |
| Dummy/simulasi | Lihat bagian 22 |
| Belum ada | Lihat bagian 23 |
| Siap dipakai nyata | **Belum.** Deployment dan database asli belum diverifikasi |

## 3. Repository dan Arsitektur

Next.js 16.5.3, React 19, TypeScript, Supabase, Gemini, Three.js, zod, vitest. 40 migrasi. Deploy Vercel region `fra1`. CI: tes dan dua jadwal impor harga. Beban yang diasumsikan: skala lomba (puluhan pengguna bersamaan).

```mermaid
flowchart TD
  UI[Halaman AI Agent] -->|POST /api/runs| API[api/handlers.ts]
  API -->|RPC create_run_daily_limit| DB[(Supabase)]
  API --> R[agent/runner.ts maks 12 panggilan model]
  R --> G[gemini.ts + model cadangan]
  R --> C[registry.callTool: zod + cek nama]
  C -->|risiko tinggi| AP[approvals: hash parameter]
  C --> T[8 tool]
  T --> DB
  T --> BMKG[BMKG + cache 3 jam]
  R -->|agent_steps| DB
  AP -->|POST /api/approvals/:id| API
  P[Halaman Penawaran] -->|server action| AP
  J[Jaringan Pembeli] -->|server action, BUKAN tool agen| AF[Apify Google Maps]
```

## 4. Inventarisasi Fitur dan Halaman

| Route | Fungsi | Sumber data | Kedalaman audit |
|---|---|---|---|
| `/` | Landing | Statis, demo | Dipindai |
| `/masuk`, `/masuk/google` | Login, daftar, reset sandi, Google | Supabase Auth | Dibaca (server) |
| `/profil` | Identitas, usaha, lahan, tanaman | DB | Server dibaca, UI dipindai |
| `/dasbor` | Ringkasan | DB | Halaman dibaca, panel dipindai |
| `/dasbor/ai-agent` | Agen dan peta | API agen, DB | Dibaca |
| `/dasbor/analisis-pasar` | Harga | DB | Server dibaca, UI dipindai |
| `/dasbor/data-panen` | Lot panen | DB | Logika dibaca, UI dipindai |
| `/dasbor/jaringan-pembeli` | Prospek | DB, Apify | Dibaca |
| `/dasbor/penawaran` | Status penawaran | DB | Server dibaca, UI dipindai |
| `/dasbor/jadwal-pengiriman` | Jadwal | DB (JSON) | Logika dibaca, UI dipindai |
| `/dasbor/laporan` | Kesepakatan | DB | Dibaca |
| `/dasbor/pengaturan` | Izin lokasi, sandi | DB | Sebagian |

## 5. Audit Mendalam AI Agent

| Komponen | Kondisi |
|---|---|
| Orkestrasi/loop | Buatan sendiri di `runner.ts`. Riwayat disusun ulang dari `agent_steps`, jadi bisa berhenti lalu lanjut |
| LLM | Gemini, timeout 30 dtk, retry 3x oleh SDK, fallback hanya untuk galat sementara |
| System prompt | `prompt.ts`, panjang dan ketat. Keselamatan utama ditegakkan di kode |
| Tool calling | Paralel dalam satu giliran |
| Validasi | zod + nama komoditas/wilayah dicek ke DB |
| Izin | Identitas petani dari sesi, bukan dari model |
| Memori | 3 run terakhir dalam 30 menit, teks saja |
| Planning | Implisit oleh model, tidak ada rencana tersimpan |
| Persetujuan | Terikat hash parameter; `send_offer` hanya jalan bila cocok |
| Pelacakan | `agent_runs`, `agent_steps`, `approvals` |
| Galat | Galat tool dikembalikan ke model; galat lain menandai run `failed`. Run yang terputus bisa macet (F08) |

| Kemampuan A–G | Jawaban |
|---|---|
| Komoditas, lokasi, stok, jadwal panen | Ya, dari DB lewat `get_farmer_profile` |
| Tujuan penjualan / minta data kurang | Diarahkan prompt, perilaku model belum diuji |
| Harga antar wilayah, estimasi bersih, ongkos | Ya, dengan ASUMSI (ongkos hanya 3 tingkat: 300/1000/2000 per kg) |
| Cari pembeli | **Tidak** oleh agen (F01) |
| Cocokkan pembeli | Komoditas saja; volume, harga, jarak tidak (F02) |
| Susun dan simpan draf | Ya, dibatasi stok |
| Eksekusi | `send_offer` hanya menandai **disetujui**. Tidak mengirim apa pun |

## 6. Tools AI Agent

Semua didaftarkan di `agent/registry.ts`, dipanggil Gemini lewat function declaration dari skema zod, dijalankan `callTool`, hasilnya dicatat di `agent_steps` dan dikirim balik ke model. Tidak ada retry per tool.

| Tool | Input | Proses / DB | Status |
|---|---|---|---|
| `get_farmer_profile` | - | farmers, farmer_crops, lands, plantings, harvest_lots | Terhubung |
| `get_price_snapshot` | commodity, admin2List | price_observations | Terhubung |
| `get_price_trend` | commodity, wilayah?, months? | price_observations (WFP) | Terhubung |
| `list_buyers` | - | buyer_prospects | Sebagian (F02) |
| `estimate_net_return` | commodity, wilayah, volume | harga + pricing.ts | Sebagian (F06) |
| `get_weather_forecast` | days? | BMKG, weather_cache | Terhubung |
| `create_offer_draft` | prospectId, commodity, volume, price | menulis prospect_offers | Sebagian (F04) |
| `send_offer` | offerId | gerbang + update status | Terhubung; tanpa pengiriman |

## 7. Progres dan Kematangan Agen

Tidak ada persentase. Skala: kategori per kemampuan. "End-to-End" di sini belum diuji dengan Gemini dan database asli.

| Kemampuan | Kategori | Bukti | Kekurangan |
|---|---|---|---|
| Loop dan tool calling | End-to-End (tes tiruan) | runner.test.ts | Belum diuji live di audit ini |
| Gerbang persetujuan | End-to-End (tes tiruan) | gate.test.ts, migrasi 0025/0039 | SQL tidak diuji |
| Analisis harga | Berfungsi Sebagian | prices.ts, ranking.ts | F06, F09, F10 |
| Cuaca | Sudah Terhubung | weather.ts, weather.test.ts | API live Unverified |
| Draf penawaran | Berfungsi Sebagian | offers.ts | F04 |
| Cari pembeli | Belum Diimplementasikan (di agen) | registry.ts | F01 |
| Pencocokan | Implementasi Dasar | prospek.ts:82 | F02 |
| Pengiriman | Belum Diimplementasikan | offers.ts | Sengaja (DEC) |

**Hambatan terbesar:** pembeli. Tanpa pencarian oleh agen dan tanpa data kebutuhan pembeli, agen berhenti di analisis dan draf.

## 8. Frontend per Halaman

| Halaman | Temuan |
|---|---|
| AI Agent | F03, F14, F15, F16 |
| Jaringan Pembeli | F02, F17 |
| Beranda | F18, F19 |
| Semua dasbor | Nama lama (F03), avatar sama untuk semua pengguna (F20) |
| Penawaran | F05, F12 |
| Laporan | Angka dihitung dari DB; tidak ada bug ditemukan |

`dasbor/error.tsx` dan `loading.tsx` tersedia. Empty state ada di peta, peringkat, prospek, dan laporan. Halaman yang hanya dipindai belum dinilai penuh.

## 9. Interaksi dan Tombol

Pemindaian seluruh `.tsx`: **tidak ada tombol aktif tanpa aksi** (satu tombol tanpa handler memang `disabled` di DatePickerDasbor) dan tidak ada `href="#"` kosong. Ini membuktikan handler ada, **bukan** bahwa hasilnya benar. Anchor landing yang ditemukan punya target.

Catatan: ubah harga memakai `window.prompt/confirm` (berfungsi, kurang nyaman). Tombol "Analisis" dengan input kosong diam saja (F14).

## 10. Backend dan API

| Endpoint | Fungsi | Validasi | Auth & kepemilikan | Konsumen |
|---|---|---|---|---|
| `POST /api/runs` | Jalankan agen | zod, 1–1000 huruf, kuota 20/hari atomik | Ya + cek Origin | AiAgent |
| `GET /api/runs/:id` | Lihat run | uuid | Ya, milik orang lain 404 | AiAgent |
| `POST /api/approvals/:id` | Putuskan | uuid + zod | Ya + cek Origin | AiAgent |
| `GET /masuk/google` | Callback OAuth | PKCE | - | Login |

Server action (profil, prospek, penawaran, panen, jadwal, analisis, pengaturan, auth): semua action data yang dibaca mengambil identitas dari sesi (`requireFarmer`/`requireUser`) dan query disaring `farmer_id`. Tidak ditemukan endpoint yang mengembalikan data dummy.

## 11. Database dan Relasi

RLS aktif tanpa policy pada tabel yang dibuat migrasi; server memakai secret key, jadi **kepemilikan bergantung pada filter di kode**. Kondisi database asli (migrasi sudah dijalankan atau belum) **Unverified**.

| Tabel | Fungsi | Relasi | Kondisi |
|---|---|---|---|
| markets, price_observations | Harga | market_id | Dipakai |
| farmers | Profil | user_id (unik, tanpa FK) | Dipakai |
| farmer_crops, farmer_lands, farmer_plantings | Tanaman | farmer_id, land_id | Dipakai |
| harvest_lots | Stok | farmer_id | Dipakai |
| buyer_prospects, prospect_offers | Pembeli, penawaran | farmer_id, prospect_id, run_id | Dipakai |
| agent_runs, agent_steps, approvals | Agen | run_id | Dipakai |
| farmer_schedules | Jadwal (satu JSON) | farmer_id | Dipakai |
| market_analyses | Catatan analisis | farmer_id | Dipakai |
| app_settings, weather_cache | Asumsi, cache | - | Dipakai |
| prospect_searches, offer_draft_calls | Kuota | farmer_id | Dipakai |
| buyers, offers, outbox | Warisan | - | Tidak dipakai aplikasi (F21) |

## 12. Integritas Data

- Baik: penghapusan prospek berpenawaran ditolak; lot teralokasi tidak bisa dihapus; jadwal memakai versi untuk menolak simpan usang; importer memasukkan dulu baru menghapus.
- Masalah: F05 (pesan beda dari angka), F07 (stok dijanjikan ganda), F12 (status kirim terpisah), F23 (kontak "berhasil" walau nol baris), F24 (tulis bertahap tanpa transaksi).

## 13. Business Logic (edge case)

| Kasus | Perilaku |
|---|---|
| Beberapa data panen | Dijumlah per komoditas (bukan per lahan, sudah ditandai `shortcut`) |
| Masih menunggu panen | Bukan stok; draf ditolak |
| Stok berubah setelah penawaran | Dicek lagi saat setuju dan sepakat |
| Pembeli belum diverifikasi | Tetap bisa ditawari (keputusan proyek) |
| Penawaran ditolak | Run/penawaran ditutup |
| Kedaluwarsa | Ada cek tanggal, tetapi `need_date` draf selalu null (F02) |
| API eksternal gagal | BMKG pakai cache; Apify pesan galat; Gemini run `failed` |
| Lokasi tidak ada | Peta tanpa pin; prospek tanpa koordinat dihitung dan diberi tahu |

## 14. Flow End-to-End

```mermaid
flowchart LR
  A[Data Panen: Sebagian-OK] --> B[AI Agent: OK menurut tes] --> C[Analisis: OK dengan ASUMSI]
  C -.TERPUTUS: agen tidak mencari.-> D[Jaringan Pembeli: manual/tombol]
  D --> E[Penawaran: draf + setuju] --> F[Kirim: MANUAL WA/email]
  F --> G[Negosiasi/Sepakat: dicatat petani] --> H[Jadwal: Sebagian] --> I[Laporan: OK]
```

Analisis Pasar (halaman) tidak meneruskan pilihan ke agen atau penawaran; keduanya membaca DB sendiri.

## 15. Peta 3D dan Floating Assistant

| Pertanyaan | Jawaban |
|---|---|
| Lahan dari DB? | **Sebagian.** Titik desa BMKG dari `adm4_code`; `farmer_lands.coords` tidak dipakai; hanya satu pin walau banyak lahan (diberi keterangan) |
| Pembeli dan pin | Dari `buyer_prospects.lat/lng`; hanya dari Apify, prospek manual tanpa koordinat |
| Warna/legenda | Sesuai tiga status + lahan |
| Diperbarui? | Ya, lewat `router.refresh()` |
| Animasi aktivitas | Nyata: diturunkan dari event run (`aktivitas.ts`). Kapal dan lanskap dekoratif |
| BMKG benar? | Parsing diuji dengan fixture; panggilan live Unverified |
| Asisten | Mengirim ke `/api/runs`; ada timer, langkah, galat, riwayat 5 terakhir |

## 16. Integrasi Eksternal

| Layanan | Dipanggil | Timeout | Retry/fallback | Cache | Terhubung agen | Live |
|---|---|---|---|---|---|---|
| Gemini | gemini.ts, prospek.ts | 30 dtk (agen); tidak diset (rapikan draf) | 3x + model cadangan (agen) | - | Ya | Unverified |
| BMKG | weather.ts | 8 dtk | cache lama | 3 jam | Ya | Unverified |
| Apify Maps | prospek.ts | 120 dtk | tidak | disimpan sebagai prospek | **Tidak** | Unverified |
| Apify Bapanas | import_bapanas.ts | 310 dtk | tidak | DB | Tidak langsung | Unverified |
| Supabase | semua | bawaan | ulang hanya GET | - | Ya | Unverified |
| Email/WA | tautan `mailto:`/`wa.me` | - | - | - | - | Manual |

## 17. Security

Baik: cookie httpOnly, sameSite lax; cek Origin untuk CSRF; tanpa `innerHTML`; tanpa SQL dari model; fungsi SQL di-revoke dari anon (yang baru); kuota agen, Apify, dan draf atomik; persetujuan terikat hash; header `X-Frame-Options`, `nosniff`.

Perhatian: tidak ada Content-Security-Policy (F25). Judul usaha dari Google Maps masuk ke konteks model (data tak tepercaya); `send_offer` tetap dijaga gerbang, tetapi `create_offer_draft` tidak (F26). Kuota per akun tidak membatasi pembuatan banyak akun. RLS di database asli dan uji lintas akun: **Unverified**.

## 18. Testing dan Stabilitas

| Pemeriksaan | Hasil |
|---|---|
| `npm test` | 233/233 lolos, 27 berkas |
| `tsc --noEmit` | Bersih |
| `npm audit` | 0 kerentanan |
| `npm run build` | Gagal di lingkungan audit hanya karena Google Fonts diblokir. Dengan font diganti tiruan di **salinan**, build sukses, 17 route |
| Lint | Tidak ada konfigurasi |

Tes memakai Supabase dan model tiruan. Tidak ada tes komponen/browser dan tidak ada tes fungsi SQL. `ranking.ts`, `options.ts`, `prompt.ts` tidak punya tes yang mengimpornya langsung (sebagian mungkin teruji lewat registry) (F27). Coverage tidak diukur. Race: F07, F08.

## 19. UI/UX dan Konten

Label ASUMSI/INDIKATIF dan peringatan data lama konsisten di agen. Yang mengganggu: istilah Inggris ("AI Agent Command Center", "Direct Outreach"), "Cuaca: tanya agen" (F15), "Temuan web" menghitung entri manual (F17).

## 20. Rebranding AgriTrade → Zyvoplan

**Status: belum ada satu pun "Zyvoplan".** Deskripsi target "AI Perencana Penjualan Hasil Panen" juga belum dipakai di metadata. Tidak ada manifest PWA, Open Graph, sitemap, atau template email di repo (template email Supabase ada di dashboard: **Unverified**).

| Kelompok | Isi | Risiko |
|---|---|---|
| Harus diganti (terlihat pengguna) | Teks UI, judul tab, FAQ, footer, metadata di `src/` | Rendah: hanya string |
| Identitas produk | README, PROJECT, AGENTS, RENCANA, docs aktif, gambar diagram (isi PNG belum diperiksa) | Rendah; dokumen lomba harus seragam |
| Boleh dipertahankan | Komentar kepala berkas, `package.json` name `zyvora`, cookie `zy_*`, nama repo, tabel/kolom | Mengganti cookie = semua pengguna keluar |
| Jangan diedit | `0001_init.sql` (sudah dijalankan), `docs/archive/` | Aturan AGENTS.md |
| Perlu cek di luar repo | Nama aplikasi Google OAuth, template email Supabase, nama proyek Vercel/domain | Domain/redirect bisa memutus login |

Dampak ke route, API, DB, env, penyimpanan: **tidak ada**, karena nama lama tidak dipakai sebagai identifier di sana. System prompt agen tidak menyebut nama produk.

### Daftar referensi di kode

| Berkas | Baris | Jenis | Rekomendasi |
|---|---|---|---|
| `scripts/import_prices.ts` | 2 | Komentar internal | Boleh dipertahankan |
| `scripts/run_agent.ts` | 2 | Komentar internal | Boleh dipertahankan |
| `scripts/serve_api.ts` | 2 | Komentar internal | Boleh dipertahankan |
| `scripts/test_gemini.ts` | 2 | Komentar internal | Boleh dipertahankan |
| `src/app/dasbor/ai-agent/page.tsx` | 9 | Terlihat pengguna | Ganti |
| `src/app/dasbor/analisis-pasar/page.tsx` | 5 | Terlihat pengguna | Ganti |
| `src/app/dasbor/data-panen/page.tsx` | 7 | Terlihat pengguna | Ganti |
| `src/app/dasbor/jadwal-pengiriman/page.tsx` | 8 | Terlihat pengguna | Ganti |
| `src/app/dasbor/jaringan-pembeli/page.tsx` | 6 | Terlihat pengguna | Ganti |
| `src/app/dasbor/laporan/page.tsx` | 6 | Terlihat pengguna | Ganti |
| `src/app/dasbor/layout.tsx` | 8, 62, 168 | Terlihat pengguna | Ganti |
| `src/app/dasbor/penawaran/page.tsx` | 7 | Terlihat pengguna | Ganti |
| `src/app/dasbor/pengaturan/page.tsx` | 6 | Terlihat pengguna | Ganti |
| `src/app/layout.tsx` | 6 | Terlihat pengguna | Ganti |
| `src/app/masuk/page.tsx` | 43, 83, 93 | Terlihat pengguna | Ganti |
| `src/app/page.tsx` | 339, 340, 345, 350, 360, 370, 481, 913, 1036, 1087, 1133, 1175, 1189 | Terlihat pengguna | Ganti |
| `src/app/profil/page.tsx` | 10 | Terlihat pengguna | Ganti |
| `src/components/NavLanding.tsx` | 72 | Terlihat pengguna | Ganti |
| `src/components/ai-agent/AiAgent.tsx` | 350 | Terlihat pengguna | Ganti |
| `src/components/profil/ProfilPetani.tsx` | 387, 946 | Terlihat pengguna | Ganti |
| `supabase/migrations/0001_init.sql` | 1 | Komentar migrasi | Pertahankan |
| `supabase/seed.sql` | 1 | Komentar internal | Boleh dipertahankan |

## 21. Daftar Temuan

### HIGH

**F01 · Agen tidak bisa mencari pembeli** — Selesai (lolos uji web 29 Des 2026)
- Modul/komponen: AI Agent / `TOOLS` · Kategori: AI Agent
- Lokasi: `src/agent/registry.ts:54-175`, `src/lib/prospek.ts:302`
- Aktual: 8 tool, tidak ada pencarian. `cariProspek` hanya dipanggil tombol di Jaringan Pembeli.
- Seharusnya: agen bisa memulai pencarian (tujuan produk; FAQ menyebut platform menemukan calon pembeli).
- Akar: fungsi belum didaftarkan sebagai tool.
- Dampak: bila daftar kosong, agen hanya menyuruh petani pindah halaman.
- Bukti: daftar `name:` pada registry. Saran: bungkus `cariProspek` sebagai tool dengan kuota yang sama.
- Status perbaikan: tool `search_buyers` (`risk: "medium"`, kuota harian 5/hari via `claim_prospect_search`, status `perlu_ditinjau`) ditambahkan di `src/agent/tools/offers.ts` & `src/agent/registry.ts`, instruksi di `prompt.ts`, label/sorotan peta di `sambung.ts` & `aktivitas.ts`. Diuji unit (`npm test` 237/237) dan lolos uji web 29 Des 2026 (`list_buyers` saja, `search_buyers` kota Bandung & wilayah profil, tersimpan di Jaringan Pembeli). Catatan kecil: pada respons UI `search_buyers` belum memisahkan mana prospek baru vs lama karena memakai ulang `listOfferableBuyers`.

**F02 · Kebutuhan pembeli dibuang; pencocokan hanya komoditas** — Selesai (lolos uji web 29 Des 2026)
- Modul: Jaringan Pembeli, Agen · Kategori: Business Logic
- Lokasi: `src/lib/prospek.ts:82`, `src/agent/tools/offers.ts`, `src/components/JaringanPembeli.tsx:601`
- Aktual: `tanggalButuh` selalu `null`, sehingga `volumeKg`, `pricePerKg`, `needDate` dari `list_buyers` selalu `null`. Form manual tetap **mewajibkan** "Volume Kebutuhan".
- Seharusnya: data yang diminta dipakai (dengan label belum terkonfirmasi), atau tidak diwajibkan.
- Akar: belum ada alur konfirmasi buyer, jadi dimatikan di satu fungsi.
- Dampak: tidak ada prioritas pembeli; petani mengisi data yang diabaikan agen; trigger penutup penawaran 0020 praktis tidak pernah terpicu dari aplikasi.
- Bukti: `export const tanggalButuh = (...) => null;`

**F03 · Rebranding belum dilakukan** — Selesai (lolos uji web 29 Des 2026)
- Modul: seluruh aplikasi · Kategori: Branding
- Lokasi: bagian 20 · Aktual: "AgriTrade" di tampilan; "Zyvoplan" nihil. Seharusnya: "Zyvoplan by ZYVORA".
- Akar: belum dikerjakan. Dampak: identitas lomba tidak sesuai. Bukti: `grep -ri zyvoplan` kosong.

### MEDIUM

**F04 · Harga draf agen tidak diperiksa server** — Selesai (lolos uji web 29 Des 2026)
- AI Agent · `create_offer_draft` · `registry.ts:151`, `offers.ts:88,110`
- Aktual: angka `pricePerKg` dari model disimpan apa adanya (hanya batas 0–1.000.000; di bawah minimum hanya ditandai). Larangan memakai data lama hanya ada di prompt.
- Seharusnya: server menolak atau menandai harga yang tidak berasal dari petani/estimasi. Akar: aturan hanya di prompt.
- Dampak: draf berisi harga karangan bisa disetujui bila petani tidak teliti. Bukti: `price_per_kg: input.pricePerKg`.
- Status perbaikan: `angkaDariTeks` dan `sumberHarga` di `src/agent/tools/offers.ts` menegakkan di server bahwa `pricePerKg` wajib berasal dari angka pesan petani (`input_text`, abaikan volume `kg`), `suggestedPrice` `estimate_net_return` segar (`usang=false`, komoditas sama) di run yang sama, `price_per_kg` pembeli terkonfirmasi, atau `minPrice` petani. Diuji unit (`npm test` 238/238, termasuk tolak harga karangan dan estimasi usang) serta lolos uji web 29 Des 2026 (draf #38 dari harga pesan petani Rp15.000/kg; draf #41 lewat `peringkat tujuan → pembeli → draf penawaran` Rp15.000/kg; penolakan mengarang harga di perilaku agen). Jalur tolak langsung server belum terpicu dari model di browser karena model menolak mengarang harga.

**F05 · Isi pesan bisa beda dari angka tersimpan** — Selesai (lolos uji web 29 Des 2026)
- Penawaran · `drafPenawaranProspek`, `tulisPenawaran` · `prospek.ts:125-135`
- Aktual: hasil rapikan Gemini tidak dicek angkanya; teks bebas diubah terpisah dari volume/harga.
- Seharusnya: angka di pesan sama dengan yang tercatat. Akar: tidak ada validasi silang.
- Dampak: pembeli menerima harga X, laporan mencatat Y. Saran: tolak hasil AI bila harga/volume hilang, pakai templat.

**F06 · Peringkat dan harga memakai pencarian wilayah berbeda** — Selesai (lolos uji web 29 Des 2026)
- Agen · `estimate_net_return` · `ranking.ts:16` vs `prices.ts:100`
- Aktual: `get_price_snapshot` ikut memeriksa pasangan "KOTA X"/"X" dan varian komoditas; estimasi tidak.
- Contoh: minta `BOGOR`: snapshot menampilkan juga KOTA BOGOR, peringkat hanya BOGOR.
- Akar: estimasi memanggil `getPriceSnapshot`, bukan `cariHarga`. Dampak: tujuan terbaik bisa terlewat. Saran: satu fungsi untuk keduanya.

**F07 · Stok bisa dijanjikan ke beberapa pembeli** — Selesai (lolos uji web 29 Des 2026)
- Penawaran · `cekStok`, `sedangDitawarkan` · `panen.ts:129-160`
- Aktual: hanya status `kesepakatan` mengurangi stok; cek lalu tulis tidak atomik.
- Seharusnya: minimal dua "Sepakat" bersamaan tidak boleh melampaui stok.
- Akar: keputusan desain (ada peringatan dan komentar `shortcut`). Dampak: hanya terjadi bila dua permintaan serentak pada satu akun.

**F08 · Run bisa macet di `running`** — Selesai (lolos uji web 29 Des 2026)
- Agen · `runAgent`, `decideApproval` · `runner.ts:147-200`, `handlers.ts:99,210`
- Aktual: bila proses server mati (timeout 300 dtk, deploy) tidak ada yang menandai gagal; setelah keputusan, persetujuan tidak bisa diputuskan ulang (409).
- Akar: tidak ada batas umur run. Dampak: UI "Belum selesai" selamanya. Saran: saat dibaca, anggap `running` lebih tua dari 10 menit sebagai `failed`.

**F09 · Bapanas hanya Jawa Barat** — Selesai (lolos uji web 29 Des 2026)
- Data · `scripts/import_bapanas.ts:47` · Integration
- Aktual: `provinces: ["Jawa Barat"]`. Seharusnya: sesuai cakupan yang diinginkan produk. Akar: parameter dikunci (hemat kredit). Dampak: wilayah lain hanya punya WFP.

**F10 · Data harga akan dianggap lama di masa penjurian** — Selesai (lolos uji web 29 Des 2026)
- Data · `pricing.ts` `dataUsang` (62 hari)
- Aktual: CSV WFP di repo berakhir **15 November 2026**. Bila database sama, mulai sekitar **16 Januari 2027** data WFP berlabel LAMA.
- Akar: sumber bulanan/terlambat. Dampak: agen menolak menyarankan harga untuk wilayah tanpa Bapanas. Isi database asli Unverified: cek sebelum demo.

**F11 · Hasil pencarian pembeli tidak disaring** — Selesai (lolos uji web 29 Des 2026)
- Jaringan Pembeli · `cariProspek` · `prospek.ts:302-350`
- Aktual: kata kunci `grosir <komoditas>` di kabupaten petani, 5 hasil, semua disimpan; tidak ada pemeriksaan relevansi. Dedup hanya nama+lokasi+komoditas persis.
- Dampak: toko tidak relevan masuk daftar (diberi status "perlu ditinjau"). Akar: tidak ada filter kategori.

**F12 · Status pengiriman terpisah dari penawaran** — Selesai (lolos uji web 29 Des 2026)
- Jadwal · `selesaikanPengiriman` · `jadwal.ts:269`
- Aktual: pengiriman selesai hanya tersimpan di JSON jadwal; penawaran tetap `kesepakatan`. Server menolak pembatalan, tetapi status di Penawaran tidak menunjukkan selesai.
- Akar: dua penyimpanan. Dampak: petani tidak tahu dari Penawaran bahwa barang sudah diterima. Saran: tampilkan status dari jadwal (tanpa tabel baru).

### LOW / INFO

| ID | Sev | Modul · Kategori · Lokasi | Aktual → seharusnya (akar; dampak) | Status |
|---|---|---|---|---|
| F13 | Low | Peta · Frontend · `ai-agent/page.tsx:15`, `Peta.tsx:121` | Satu titik desa → titik lahan bila `coords` diisi (tidak dibaca; lokasi kurang tepat) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F14 | Low | AI Agent · Frontend · `AiAgent.tsx:170,366` | Input kosong diam, tanpa `maxLength` 1000 → beri pesan/batas (tidak divalidasi di UI; galat baru muncul dari server) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F15 | Low | AI Agent · Frontend · `AiAgent.tsx:281` | "Cuaca: tanya agen" statis padahal cuaca sudah diambil di server (teks hardcode; membingungkan) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F16 | Low | AI Agent · Backend · `handlers.ts:116`, `AiAgent.tsx:134` | Pesan galat mentah run tampil ke pengguna → pesan umum (galat disimpan lalu diteruskan; detail teknis terlihat) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F17 | Low | Jaringan Pembeli · Konten · `JaringanPembeli.tsx:194` | "Temuan web" termasuk input manual → "Belum dinilai" saja (label tetap; menyesatkan) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F18 | Low | Beranda · Frontend · `dasbor/page.tsx` | "Siap Jual" memakai stok siap termasuk yang sudah dialokasikan; angka bebas hanya di keterangan → tampilkan bebas (label; bisa disalahartikan) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F19 | Low | Beranda · Performa · `dasbor/page.tsx` → `ambilAnalisis` | Beranda menjalankan seluruh analisis pasar (fungsi dipakai ulang; kemungkinan lambat saat cache kosong) | Diperbaiki 29 Des 2026 (belum diukur di web) |
| F20 | Low | Layout · Frontend · `dasbor/layout.tsx:80,181` | Foto contoh yang sama untuk semua pengguna → inisial (aset statis; terasa dummy) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F21 | Info | Database · migrasi 0001, 0004 | Tabel `buyers/offers/outbox` dan `send_offer_tx` warisan (desain diganti; membingungkan juri) | Confirmed |
| F22 | Low | Beranda · Business Logic · `DasborPanel.tsx:497,549` | Cadangan faktor grosir 0,85/15% sedangkan bawaan 0,8 → satu sumber (angka ditulis ulang; hanya saat data gagal) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F23 | Low | Prospek · Backend · `prospek.ts:275-282` | Simpan kontak "berhasil" walau nol baris → cek baris (tanpa `.select`; umpan balik salah) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F24 | Low | Profil · Database · `savePlanting` di `profile.ts` | Harga, tanaman, perkiraan ditulis terpisah → satu fungsi SQL (tanpa transaksi; data setengah jadi bila gagal) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026; migrasi 0042 wajib dijalankan) |
| F25 | Low | Security · `next.config.mjs` | Tanpa CSP → tambahkan (belum diset; pertahanan XSS berlapis kurang) | Diperbaiki 29 Des 2026 (uji web belum) |
| F26 | Info | Agen · Security · `offers.ts` | Teks dari Google Maps masuk ke model; aksi tulis draf tanpa gerbang (hanya diingatkan prompt; risiko draf salah, bukan pengiriman) | Partially Verified |
| F27 | Medium | Testing | Tidak ada tes SQL, komponen, atau lintas akun nyata (tes tiruan; regresi gerbang di DB tidak terdeteksi) | Confirmed |
| F28 | Info | Docs · `AGENTS.md:13` | Tertulis 39 migrasi, ada 40 (belum diperbarui) | Selesai 29 Des 2026 |
| F29 | Low | Profil · Database · `profile.ts:167` | `markets` dibaca tanpa halaman, batas 1000 baris → paginasi (relevan bila Bapanas diperluas) | Selesai 29 Des 2026 (tes otomatis; lolos uji web 29 Des 2026) |
| F30 | Low | Jadwal · Backend · `jadwalDb.ts:9` | Daftar dibatasi 500; bila lewat, simpan gagal dengan "Muat ulang halaman" (satu JSON; jauh dari skala lomba) | Partially Verified |

## 22. Dummy atau Simulasi

- Demo landing page (diberi penjelasan di FAQ).
- Seed `Pak Dedi (dummy)`.
- "Kirim" = petani sendiri lewat tautan; `send_offer` hanya menandai disetujui.
- ASUMSI: susut 5%, faktor grosir 0,8, ongkos angkut 3 tingkat.
- Foto avatar statis.

## 23. Belum Diimplementasikan

Pencarian pembeli oleh agen; verifikasi buyer; konfirmasi permintaan; status Qualified/Verified/Active; portal buyer; pengiriman otomatis; pencocokan jarak/volume. Sebagian memang di luar MVP menurut `AGENTS.md`: jangan dikerjakan tanpa keputusan.

## 24. Flow Terputus

Diperbarui 30 Des 2026 dari kode dan tes otomatis; belum diuji ulang di web.

| Flow | Kategori |
|---|---|
| Panen → tanya agen → peringkat | Tersambung di kode (bergantung data harga; belum diuji ulang) |
| Agen → cari pembeli | Tersambung (`search_buyers`) |
| Draf → setuju | End-to-End (tes tiruan) |
| Setuju → kirim | Manual (disengaja) |
| Balasan → sepakat | Manual (dicatat petani, disengaja) |
| Sepakat → jadwal → laporan | Tersambung (laporan menampilkan status barang) |
| Pengiriman selesai → penawaran | Tersambung (status di halaman Penawaran) |

## 25. Matriks Sinkronisasi

| Data | Frontend | Backend | Database | Sinkron? |
|---|---|---|---|---|
| Stok | Data Panen, Agen, Beranda | cekStok | harvest_lots + offers | Ya (lihat F07, F18) |
| Harga | Analisis, Agen | dua jalur pencarian | price_observations | Sebagian (F06) |
| Kebutuhan pembeli | Form diisi | diabaikan | tersimpan sebagian | Tidak (F02) |
| Penawaran | Penawaran, Agen | approvals | prospect_offers | Ya |
| Pengiriman | Jadwal, Laporan | JSON | farmer_schedules | Sebagian (F12) |
| Lokasi lahan | Peta | BMKG | coords tak dipakai | Tidak (F13) |

## 26. Prioritas Perbaikan

1. **Fundamental:** F27 (uji lintas akun pada DB asli), F08.
2. **Core:** F01, F02, F04, F06.
3. **Integrasi:** F10, F05, F12, F09.
4. **Identitas:** F03.
5. **UI/UX:** F14–F18, F20, F13.
6. **Hardening:** F07, F23–F25, F29.

## 27. Tahapan (8 hari sampai tenggat)

| Hari | Kerjakan |
|---|---|
| 29–30 Des | Verifikasi deployment + database asli, migrasi, tanggal harga (F10). Catat AI_USAGE |
| 30–31 Des | F03 rebranding teks |
| 31 Des–2 Jan | F01 tool cari pembeli, lalu F06, F04, F05 |
| 3–4 Jan | F02 (cukup: berhenti mewajibkan, atau tampilkan sebagai "belum dikonfirmasi"), F08, F14–F17 |
| 5 Jan | Uji alur penuh di browser, beku |
| 6 Jan | Unggah, jangan ubah kode di menit terakhir |

Bila waktu mepet: database asli → F03 → F01. Sisanya boleh menyusul.

## 28. Kesimpulan Kesiapan

**Layak didemokan setelah deployment diverifikasi; belum siap dipakai nyata.** Inti agen dan kendali manusia sudah kuat. Yang paling kurang: pembeli (pencarian dan kecocokan), identitas produk, dan bukti berjalan di lingkungan asli.

**Belum diperiksa:** database Supabase asli dan RLS, deployment, Gemini/BMKG/Apify live, pengujian browser, isi gambar diagram, baris per baris pada komponen besar yang hanya dipindai, `scripts/demo_tools.ts`, `run_agent.ts`, `serve_api.ts`, `test_gemini.ts`, `buat_wilayah.ts`.
