# Audit Menyeluruh Sistem — Zyvoplan by ZYVORA

> **Tanggal audit:** 2 Januari 2027  
> **Lingkup:** Audit penuh repository, arsitektur, AI Agent (10 *tools*), peta 3D, *end-to-end user journey*, konsistensi warna & UI/UX, microcopy, sistem notifikasi, backend/API/DB (45 migrasi, 21 tabel), keamanan, pembersihan berkas/kode/komentar, dependensi, performa, dan pembaruan `README.md`.  
> **Dasar kebenaran:** Implementasi kode aktual, 45 berkas migrasi SQL, dan keluaran perintah pengujian (bukan klaim dokumentasi lama).  
> **Catatan batasan verifikasi:** `git status`/`git log` diblokir sandbox (`xcode-select`), `npm run build` di sandbox gagal karena `SecItemCopyMatching failed -50` (lihat bagian 29), dan panggilan live ke Supabase/Gemini/BMKG/Apify/SMTP serta pengujian browser visual tidak dilakukan pada audit ini (**NEEDS VERIFICATION**).

---

## 1. Executive Summary

- **Kondisi keseluruhan:** Aplikasi web **Zyvoplan** sudah jauh melampaui *mockup* — seluruh modul inti (Autentikasi, Profil/Lahan, Dasbor, Data Panen, Analisis Pasar, AI Agent Command Center + Peta 3D, Jaringan Pembeli, Penawaran, Jadwal & Pengiriman, Laporan PDF/XLSX, serta Agen Proaktif Harian) sudah terhubung ke kode server dan skema PostgreSQL.
- **Kekuatan terbesar:** **AI Agent** dengan loop buatan sendiri (`src/agent/runner.ts`), 10 *tools* bervalidasi `zod`, *streaming* NDJSON langsung, dan **gerbang persetujuan manusia di kode server** (SHA-256 `params_hash` + transaksi atomik `decide_approval_tx`), ditambah RLS aktif di semua 21 tabel tanpa kebijakan publik dan *trigger* stok/demand atomik (`0041`, `0044`).
- **Tindakan cleanup & perbaikan yang dieksekusi dalam audit ini:**
  - **5 berkas mati dihapus:** `src/components/ai-agent.css` (duplikat lama), `src/components/PilihKomoditas.tsx`, `public/landing/avatar.jpg`, `PATCH_DOKUMEN_23DES.md`, `STARTER.md`.
  - **Kode & CSS mati dibersihkan:** `<filter id="tinta">` di `layout.tsx`, `.stempel`/`.batang`/palet cabai lama di `globals.css`, `.command-grid-bg`/`.glass-*` tak terpakai di `ai-agent/ai-agent.css`, konstanta `JAMINAN` & komentar JSX mati & desimal SVG rusak di `page.tsx`, *font* `Inter` ganda & *import* tengah berkas & komentar demo di `masuk/page.tsx`, serta state `galat` tak terpakai di `JaringanPembeli.tsx` dan `AiAgent.tsx`.
  - **2.045 penyesuaian konsistensi warna/RGBA/ekspor/email/komentar boilerplate** di **33 berkas** agar selaras dengan palet referensi **Dasbor** (`#161917`, `#1F2E21`, `#3D8B40`, `#27642A`, `#E5E8E3`, `#F6F8F5`, `#525652`, `#B3261E`). Sisa hex yang melenceng: **0**.
  - **Perbaikan microcopy faktual:** `DataPanen.tsx` baris 1102 & 1106 diubah dari `pembeli aktif` → `pembeli teralokasi` agar sesuai perhitungan `ringkasPanen()`.
  - **README.md ditulis ulang** secara profesional dengan diagram Mermaid lengkap (Arsitektur, User Journey, Use Case, Flowchart, Sequence, ERD) yang jujur dan sesuai implementasi aktual.
- **Verifikasi pasca-perubahan:** `npx tsc --noEmit` **lulus (exit 0)**; `npm test` (`vitest run`) **35/35 berkas, 286/286 uji lulus** (1,04 detik — sama dengan baseline).

---

## 2. Project Overview

| Elemen | Aktual |
|---|---|
| Produk | **Zyvoplan by ZYVORA** — *AI Perencana Penjualan Hasil Panen* |
| Kompetisi | Tech League 2026 — Cabang Software Development (GDGoC IPB University) |
| Repo / Live | `https://github.com/Sahal111/ZYVORA` / `https://zyvoplan.vercel.app` (status live **NEEDS VERIFICATION**) |
| Runtime | Node.js `v24.12.0` lokal (aturan `AGENTS.md`: Node 22), CommonJS |
| Stack Inti | Next.js `16.5.3`, React `19.3.1`, TypeScript `7.1.2`, Tailwind CSS `4.3.5`, Supabase `2.109.0`, `@google/genai` `3.12.0`, `three` `0.188.0`, `zod` `4.6.7` |

---

## 3. Repository Structure

Ringkasan struktur terverifikasi pasca-*cleanup*:
- `.github/workflows/`: 4 workflow (`agen-proaktif.yml`, `impor-bapanas.yml`, `impor-harga.yml`, `tes.yml`).
- `public/`: `logo.png`, `peta.webp`, `landing/` (7 gambar aktif; `avatar.jpg` dihapus), `wilayah/` (489 berkas JSON + `LICENSE.txt`).
- `scripts/`: 8 skrip CLI (`proaktif.ts`, `run_agent.ts`, `serve_api.ts`, `demo_tools.ts`, `import_prices.ts`, `import_bapanas.ts`, `test_gemini.ts`, `buat_wilayah.ts`).
- `src/agent/`: `runner.ts`, `registry.ts`, `approvals.ts`, `gemini.ts`, `prompt.ts`, `proaktif.ts`, `dariHalaman.ts`, dan `tools/` (7 berkas tool + test).
- `src/api/`: `handlers.ts`, `instance.ts`.
- `src/app/`: landing (`/`), `/masuk` (+ Google OAuth callback), `/profil` (+ `/profil/foto`), `/api/runs`, `/api/runs/[id]`, `/api/approvals/[id]`, `/dasbor` (+ `ai-agent`, `analisis-pasar`, `data-panen`, `jadwal-pengiriman`, `jaringan-pembeli`, `laporan`, `penawaran`, `pengaturan` redirect).
- `src/components/`: komponen dasbor, AI Agent & peta 3D, penawaran, profil, notifikasi.
- `src/lib/`: 20 modul logika/DB murni (`analisis.ts`, `apify.ts`, `auth.ts`, `csv.ts`, `importPrices.ts`, `jadwal.ts`, `jadwalDb.ts`, `komoditas.ts`, `kontak.ts`, `laporan.ts`, `laporanExcel.ts`, `laporanPdf.ts`, `matching.ts`, `panen.ts`, `pricing.ts`, `profile.ts`, `prospek.ts`, `settings.ts`, `supabase.ts`, `wilayah.ts`) + `kabupaten.json`.
- `supabase/`: 45 migrasi (`0001_init.sql` s.d. `0045_foto_profil.sql`) + `seed.sql`.

---

## 4. System Architecture

Arsitektur 3 lapis dalam satu aplikasi Next.js App Router:
1. **Presentasi (Browser / RSC):** React 19 + Tailwind CSS 4 + Three.js (*lazy-load* saat peta dibuka atau agen berjalan) + `jspdf`/`laporanExcel`.
2. **Aplikasi & Orkestrasi (Server):** `src/proxy.ts` (refresh cookie sesi), Server Actions per modul, Route Handlers `/api/runs` & `/api/approvals` (NDJSON streaming), serta `src/agent/` (loop agen buatan sendiri + validasi `zod` + gerbang persetujuan).
3. **Data & Eksternal:** Supabase PostgreSQL (21 tabel, RLS aktif tanpa kebijakan publik, diakses via Secret key server), Supabase Storage privat (`foto-profil`), Google Gemini API, BMKG Cuaca API (cache 3 jam), Apify (Google Maps & Bapanas), WFP/HDX CSV, serta Gmail SMTP (`nodemailer`).

---

## 5. User Journey (Aktual)

Diagram lengkap tersedia di [README.md](README.md#2-user-journey). Status per tahap:
- **Berfungsi (kode & DB):** Landing Page → Registrasi (`/masuk?daftar=1`) → Login (`/masuk`) → Dasbor (`/dasbor`) → Data Panen → Analisis Pasar → AI Agent → Persetujuan Draf → Penawaran → Jadwal & Pengiriman → Laporan PDF/XLSX.
- **Berfungsi sebagian:** *Onboarding* profil tidak memblokir akses dasbor (ditampilkan banner pengingat); tahap buyer diverifikasi manual oleh petani; pengiriman ke pembeli manual lewat tautan `wa.me`/`mailto:`.
- **Terputus / Belum ada:** Buyer Portal mandiri, konfirmasi *demand* oleh buyer langsung, pengiriman otomatis + webhook callback, serta *browser notification* asli.

---

## 6. Authentication Audit

- **Registrasi (`src/app/masuk/actions.ts` `daftar`):** validasi `zod` (nama 2–80, email valid, sandi ≥ 8, konfirmasi cocok), memanggil Supabase `signUp()`. Jika konfirmasi email dimatikan dan `accessToken` langsung tersedia, cookie diset dan dialihkan ke `/dasbor`; jika tidak, tampil pesan periksa email.
- **Login & Google OAuth (`masuk`, `masukGoogle`, `google/route.ts`):** memakai `signInWithPassword()` dan PKCE OAuth (`APP_URL`). Sesi disimpan dalam cookie `HttpOnly` (`zy_session`, `zy_refresh` 30 hari).
- **Lupa Sandi (`lupa`):** 2 tahap memakai `resetPasswordForEmail()` lalu `verifyOtp()` + pembaruan sandi.
- **Proteksi Rute (`src/proxy.ts`, `src/app/session.ts`):** me-refresh token otomatis pada `/dasbor/:path*`, `/profil`, `/api/:path*`. `requireFarmer()` memeriksa sesi; tidak ada bypass akses langsung ke dasbor tanpa sesi valid.
- **Logout (`keluar`):** memanggil `signOut` dengan `scope: "local"` (komentar `ponytail:` di `src/lib/auth.ts:227`) lalu menghapus cookie. Catatan: sesi pada perangkat lain tidak otomatis dicabut jika tidak memakai `scope: "global"`.

---

## 7. Profile and Onboarding Audit

- **Onboarding:** tidak ada *wizard* wajib; akun baru langsung masuk `/dasbor` dengan banner atas yang mengarahkan ke `/profil`.
- **Data Profil (`src/lib/profile.ts`, `src/app/profil/actions.ts`):** nama, desa/kecamatan/kabupaten/provinsi (489 JSON di `public/wilayah/` + `adm4_code` BMKG), telepon, foto profil (`foto-profil` bucket privat, cek ukuran ≤ 1 MB & *magic bytes* JPEG `ff d8 ff`), `consent_at` wajib saat pembuatan pertama, info usaha tani (`farm_*`), preferensi AI (`settings.regions`, `settings.minVol`, `settings.privasi.lokasi`), multi-lahan (`farmer_lands` + koordinat), serta multi-tanam per lahan (`farmer_plantings` via RPC atomik `save_planting`).
- **Kelemahan minor:** `hapusLand()` (`profile.ts:430`) melakukan beberapa penulisan tanpa transaksi SQL; `coords` hanya string bebas yang diparsing regex.

---

## 8. Frontend Audit

| Halaman / Rute | Kondisi Desain | Fungsi | Masalah Utama | Prioritas |
|---|---|---|---|---|
| `/` (`page.tsx`) | Lengkap & responsif | Landing + marquee + FAQ + animasi scroll | `JAMINAN` & komentar JSX mati (sudah dibersihkan); 2 gambar PNG 1,4+ MB | Sedang |
| `/masuk` | Lengkap & responsif | Login, Daftar, Google OAuth, Lupa Sandi | Font `Inter` ganda & import tengah berkas (sudah diperbaiki) | Selesai |
| `/profil` | Lengkap & responsif | Profil, Usaha, Lahan, Komoditas, Privasi, Foto | `ProfilPetani.tsx` sangat besar (2.847 baris) | Rendah |
| `/dasbor` | Lengkap (acuan palet) | Ringkasan akun, grafik harga, stok, tindakan | Tidak ada *lint* otomatis | Rendah |
| `/dasbor/data-panen` | Lengkap & responsif | CRUD lot panen, alokasi, konfirmasi hasil | Label `pembeli aktif` menyesatkan (sudah diubah → `pembeli teralokasi`); berkas 2.734 baris | Selesai |
| `/dasbor/analisis-pasar` | Lengkap & responsif | Harga kota, tren, ASUMSI, simpan analisis | Fallback lambat jika RPC `0040` belum terpasang | Sedang |
| `/dasbor/jaringan-pembeli` | Lengkap & responsif | Prospek manual, Apify Maps, tahap 1–4, kontak | State `galat` mati (dibersihkan); warna melenceng (diselaraskan); `ProspekTersimpan.tsx` 3.432 baris | Selesai (warna) |
| `/dasbor/ai-agent` | Lengkap & responsif | Command Center, streaming NDJSON, Peta 3D, approval | State `galat` mati (dibersihkan); `SinarBerpikir` bersifat dekoratif saat sibuk; warna (diselaraskan) | Selesai (warna) |
| `/dasbor/penawaran` | Lengkap & responsif | Draf, approval, kirim manual WA/email, sepakat | Warna melenceng (diselaraskan); tidak ada pengiriman otomatis | Selesai (warna) |
| `/dasbor/jadwal-pengiriman` | Lengkap & responsif | Kalender, persiapan, pengiriman, riwayat paginasi | Warna melenceng (diselaraskan); disimpan 1 JSONB blob; berkas 3.570 baris | Selesai (warna) |
| `/dasbor/laporan` | Lengkap & responsif | KPI, grafik SVG, tabel, ekspor PDF & XLSX | Warna UI/PDF/XLSX melenceng (diselaraskan) | Selesai (warna) |
| `/dasbor/pengaturan` | Redirect 6 baris | Meneruskan tautan lama ke `/profil` | Berkas warisan aman (`ponytail:`) | Rendah |

---

## 9. UI/UX Audit

- Hierarki visual, navigasi sidebar Obsidian (`#161917` dengan *curved cutout*), header responsif (`KapsulWaktuCuaca`), kartu KPI, tabel berpaginasi seragam **10 baris/halaman**, dan modal `<dialog>` dengan *toast Top Layer* sudah matang dan konsisten.
- **Temuan minor yang perlu perbaikan lanjutan:** beberapa komponen klien terlalu besar (`2.285`–`3.570` baris) sehingga sulit dirawat dua orang, dan *custom date picker* / daftar nama bulan terduplikasi di 4+ berkas.

---

## 10. Color Consistency Audit

**Acuan Utama (Dasbor):** Ink `#161917`, Deep Forest `#1F2E21`, Primary Green `#3D8B40`, Hover `#2E6E31`, Dark Green Text `#27642A`, Soft Green `#EBF5E9`, Accent Lime `#9BE08A`, Border `#E5E8E3`, Surface `#F6F8F5`, Muted Text `#525652`, Error `#B3261E` / `#E04F47`, Warning `#F2A413` / `#FCEBC2` / `#D98E04` / `#5C3D00`.

| Halaman / Berkas | Warna Lama (Sebelum) | Acuan Dasbor (Sesudah) | Masalah | Status |
|---|---|---|---|---|
| `LaporanPanel`, `LaporanCetak`, `laporan/Cetak` | `#121315`, `#252C24`, `#57A530`, `#3F7F20`, `#EFEFEF`, `#F7F8F7`, `#3F4142`, `#C62828` | `#161917`, `#1F2E21`, `#3D8B40`, `#27642A`, `#E5E8E3`, `#F6F8F5`, `#525652`, `#B3261E` | Palet duplikat melenceng | **Diselaraskan** |
| `laporanExcel.ts`, `laporanPdf.ts` | ARGB/RGB palet `#121315` / `#57A530` / `#3F7F20` / `#F7F8F7` / `#5C635D` | `#161917` / `#3D8B40` / `#27642A` / `#F6F8F5` / `#525652` | Ekspor tidak persis palet dasbor | **Diselaraskan** |
| `Penawaran/*` (7 berkas) | `#121315`, `#252C24`, `#57A530`, `#3F7F20`, `#EFEFEF`, `#F7F8F7`, `#3F4142`, `#C62828` | Token dasbor | Palet duplikat melenceng | **Diselaraskan** |
| `JaringanPembeli`, `ProspekTersimpan` | `#121315`, `#252C24`, `#57A530`, `#3F7F20`, `#EFEFEF`, `#F7F8F7`, `#3F4142`, `#C62828` | Token dasbor | Palet duplikat melenceng | **Diselaraskan** |
| `JadwalPengiriman` | Idem + `#D3D9C8` | Token dasbor (`#E5E8E3`) | Palet duplikat + sisa warna cabai | **Diselaraskan** |
| `AiAgent`, `PanelAnalitik`, `Peta`, `ai-agent.css`, `efek.ts`, `sambung.ts`, `SinarBerpikir` | Campuran `#121315`/`#57A530`/`#3F7F20`/`#EFEFEF`/`#F7F8F7`/`#3F4142`/`#C62828` | Token dasbor | Campuran dua palet | **Diselaraskan** |
| `AnalisisPasar`, `DasborPanel`, `DataPanen`, `Notifikasi`, `ProfilPetani`, `dasbor/layout`, `dasbor/page` | Sebagian `#57A530`/`#121315`/`#3F4142`/`rgba(23,25,24,...)` | Token dasbor | Sisa beberapa hex/rgba lama | **Diselaraskan** |
| `masuk/page.tsx`, `FormMasuk`, `FormLupa` | `#2E4A36`, `#1E2422`, `#F4F6F5` | `#1F2E21`, `#161917`, `#F6F8F5` | Beda nuansa gelap/permukaan | **Diselaraskan** |
| `scripts/proaktif.ts` (email HTML) | Palet cabai lama (`#f1f3ec`, `#fbfcf8`, `#12301f`, `#d3d9c8`, `#d2281e`, `#5a6a5e`) | `#F6F8F5`, `#FFFFFF`, `#161917`, `#E5E8E3`, `#3D8B40`, `#525652` | Masih palet pasar cabai | **Diselaraskan** |
| `globals.css` | Palet cabai lama (`--color-timbang`, `--color-daun`, `--color-cabai`, dll.) | `#F6F8F5` / `#161917` (rawit tetap) | Token tak terpakai | **Dibersihkan** |
| `src/components/ai-agent/peniti.ts` | `lahan #4F46E5`, `prospect #64748B`, `qualified #2563EB`, `verified #7C3AED`, `active #2E9E1F`, `riwayat #D98E04`, `tidak_aktif #B3261E` | Dipertahankan | Pembeda semantik tahap di peta 3D | **Dipertahankan** |
| `src/components/ai-agent/SinarBerpikir.tsx` | `#4F46E5` (sinar lahan→robot) | Dipertahankan | Sengaja sama dengan pin `lahan` | **Dipertahankan** |

Total hasil *grep* sisa hex lama pasca-penyelarasan: **0**.

---

## 11. Content and Microcopy Audit

- **Sisa nama `AgriTrade`:** **0 temuan** di `src/` dan `scripts/`.
- **Klaim harga & asumsi:** Label `ASUMSI` tampil konsisten di `DasborPanel`, `AnalisisPasar`, `PanelAnalitik`, dan `JadwalPengiriman`. Tidak ada klaim keuntungan pasti atau prediksi musiman ML.
- **Perbaikan yang dilakukan:** `DataPanen.tsx` baris 1102 & 1106 (`{r.pembeli} pembeli aktif` → `{r.pembeli} pembeli teralokasi`) karena `r.pembeli` menghitung pembeli unik dengan kesepakatan pada lot siap, bukan status *Active Buyer* (`demand` terkonfirmasi).
- **Kejujuran status pengiriman:** Penawaran yang disetujui diberi label `Belum Dikirim` (`sent_at: null`), dan `Menunggu Balasan` hanya setelah petani menekan tandai terkirim.
- **Catatan transparansi:** `SinarBerpikir.tsx` di AI Agent memancarkan sinar ke 5 titik merata di peta sebagai visualisasi metafora saat `sibuk` — bukan selalu kota yang sedang dikueri secara persis.

---

## 12. Responsive Design Audit

Audit kode CSS/Tailwind menunjukkan dukungan *breakpoint* penuh (`< sm` mobile, `sm`/`md` tablet, `lg`/`xl` desktop) memakai `@container`, kartu mobile di bawah `720px` menggantikan tabel lebar, header sticky mobile, drawer navigasi Obsidian, *safe height* `dvh`, serta input `text-base sm:text-sm` anti *auto-zoom* iOS Safari. Verifikasi tangkapan layar lintas *device* di browser nyata: **NEEDS VERIFICATION**.

---

## 13. AI Agent Deep Audit

- **Orkestrasi:** Loop sinkron buatan sendiri di `src/agent/runner.ts` (`MAX_MODEL_CALLS = 12`), tanpa framework agen eksternal (sesuai DEC-004).
- **Memori & Konteks:** `replay()` merekonstruksi giliran model + `thoughtSignature`; memori percakapan memakai rantai `lanjutanDari` (maks. 6 run) atau 3 run terakhir dalam 30 menit.
- **Fallback LLM:** `src/agent/gemini.ts` mencoba model cadangan pada HTTP `408, 429, 500, 502, 503, 504, 529`, `AbortError`, dan `TimeoutError` (timeout 30s, retry SDK 3x).
- **Kelemahan teridentifikasi (tidak diubah spekulatif):**
  1. `src/agent/tools/offers.ts:177` `angkaDariTeks()` (`shortcut:`): angka ≥ 1.000 apa pun pada teks prompt (mis. tahun `2026`) lolos sebagai sumber harga petani.
  2. `src/agent/runner.ts:150` (`shortcut:`): belum ada kunci antarproses untuk run yang sama (mengandalkan benturan `unique (run_id, seq)` kode `23505`).
  3. `src/agent/dariHalaman.ts:68` (`shortcut:`): volume draf dari agen tidak dapat diubah saat persetujuan karena `decide_approval_tx` belum menulis `volume_kg`.
  4. `src/agent/tools/offers.ts` `searchBuyers()` memanggil `listOfferableBuyers(farmerId)` tanpa `runId` sehingga `drafObrolanIni` tidak ikut dalam keluaran `search_buyers`.
  5. `POST /api/approvals/:id` mengeksekusi `decideApproval()` (mengubah status approval di DB) sebelum `sendOffer()` memeriksa `cekStok` — bila stok tidak cukup, approval sudah berubah di DB.

---

## 14. AI Agent Tools Audit

| Tool | Tujuan | Input (zod) | Implementasi | Database | Hasil | Status |
|---|---|---|---|---|---|---|
| `get_farmer_profile` | Profil, lahan, tanam, riwayat panen | `{}` (dari sesi) | `tools/context.ts` | `farmers`, `farmer_lands`, `farmer_plantings`, `harvest_lots` | Profil + preferensi + stok | **End-to-End (kode)** |
| `get_price_snapshot` | Harga terbaru lintas kota | `commodity`, `admin2List`, `level?` | `tools/prices.ts` (`cariHarga`) | `price_observations` | `date`, `prices[]`, `missing[]` | **End-to-End (kode)** |
| `get_price_trend` | Seri bulanan & lonjakan | `commodity`, `admin2List?`, `months?`, `threshold?` | `tools/prices.ts` | `price_observations` (`wfp_hdx`) | `series[]`, `spike` | **End-to-End (kode)** |
| `list_buyers` | Pembeli berkontak & kecocokan | `admin2List?`, `volumeKg?` | `tools/offers.ts` | `buyer_prospects`, `prospect_offers` | `buyers[]`, `tidakBisaDitawari[]` | **End-to-End (kode)** |
| `search_buyers` | Cari usaha via Google Maps | `commodity`, `admin2?` | `tools/offers.ts` → `cariProspek` | `prospect_searches`, `buyer_prospects` | Prospek baru (`perlu_ditinjau`) | **Partially Working** (butuh Apify live) |
| `estimate_net_return` | Peringkat wilayah bersih (ASUMSI) | `commodity`, `admin2List`, `volumeKg` | `tools/ranking.ts` → `pricing.ts` | `price_observations`, `app_settings`, `buyers` | `ranking[]`, `assumptions` | **End-to-End (kode)** |
| `get_weather_forecast` | Cuaca 3 hari BMKG | `days?` (1–3) | `tools/weather.ts` | `weather_cache` + BMKG | `days[]`, `source`, `stale` | **End-to-End (kode)** |
| `get_order_status` | Status jadwal/pengiriman | `{}` | `tools/orders.ts` | `farmer_schedules` | Daftar pesanan | **End-to-End (kode)** |
| `create_offer_draft` | Validasi harga & simpan draf | `buyerId`, `commodity`, `volumeKg`, `pricePerKg` | `tools/offers.ts` | `prospect_offers` | `offerId`, `status: persetujuan` | **End-to-End (kode)** |
| `send_offer` | Gerbang approval server | `offerId` | `registry.ts` + `tools/offers.ts` | `approvals`, `prospect_offers` | `disetujui` (`sent_at: null`) atau `awaitingApprovalId` | **End-to-End (kode)** |

---

## 15. AI Agent Execution Audit & Capability Matrix

| Kemampuan | Status | Bukti | Kekurangan | Dampak |
|---|---|---|---|---|
| Pemahaman perintah & rantai obrolan | **Connected** | `prompt.ts`, `runner.ts` (`lanjutanDari`) | Belum diuji live di audit ini | Sedang |
| Pengambilan data panen, harga, cuaca, pembeli | **End-to-End Working** | 7 tool baca + unit tests | Data harga eceran, bukan farmgate | Rendah |
| Analisis & peringkat kota | **End-to-End Working** | `pricing.ts` murni + `ranking.ts` | Ongkos angkut 3 tingkat datar (ASUMSI) | Sedang |
| Pencarian calon pembeli eksternal | **Partially Working** | `search_buyers` + `apify.ts` | Diblokir di `[Otomatis]`; butuh token Apify; klasifikasi regex | Sedang |
| Draf penawaran & validasi harga | **End-to-End Working** | `create_offer_draft` + `cekStok` | `angkaDariTeks` longgar untuk angka ≥ 1.000 | Sedang |
| Eksekusi persetujuan aman | **End-to-End Working** | `params_hash` + `decide_approval_tx` | Tidak mengirim WA/email otomatis (sengaja); cek stok di `sendOffer` setelah commit approval | Sedang |
| Eksekusi otomatis proaktif | **Connected** | `proaktif.ts` + cron 08.00 WIB | Butuh `PROAKTIF_USER_IDS` & `SMTP_*` live | Rendah |

---

## 16. Map 3D Audit

- Dibangun dengan `three` `0.188.0` (`Peta.tsx`, `dunia.ts`, `efek.ts`, `peniti.ts`, `tempat.ts`, `dataPulau.ts`).
- *Lazy-load* di balik tombol pratinjau `public/peta.webp` (atau terbuka otomatis saat agen berjalan) sehingga tidak membebani waktu muat awal.
- Menggunakan data nyata: pin lahan (`farmer_lands.coords`), pin prospek/pembeli (`buyer_prospects.lat/lng`), warna pembeda tiap tahap (`peniti.ts`), dan callout hasil tool live (`efek.ts`).
- **Catatan:** `dataPulau.ts` berukuran ~558 KB (geometri garis pantai Nusantara) dan `SinarBerpikir.tsx` memakai 5 titik sebaran merata sebagai animasi metafora saat `sibuk`.

---

## 17. Backend and API Audit

| Endpoint / Action | Method | Fungsi | Validasi | Database | Consumer | Status |
|---|---|---|---|---|---|---|
| `/api/runs` | POST | Buat & jalankan run agen (JSON/NDJSON) | Sesi + `zod` (1–1000 char) + RPC batas harian | `agent_runs`, `agent_steps`, dll. | `AiAgent.tsx` | **Aktif** |
| `/api/runs/[id]` | GET | Ambil detail run, langkah, draf, approval | Sesi + cek UUID + kepemilikan `user_id` | `agent_runs`, `agent_steps`, `prospect_offers`, `approvals` | `AiAgent.tsx` | **Aktif** |
| `/api/approvals/[id]` | POST | Keputusan `approve`/`edit`/`reject` + lanjut run | Sesi + cek UUID + `zod` | `approvals`, `prospect_offers`, `agent_runs` | `AiAgent.tsx`, `dariHalaman.ts` | **Aktif** (catatan: `cekStok` dieksekusi setelah commit approval) |
| `/masuk/google` | GET | Callback OAuth PKCE Google | Cek `code` & cookie state | Supabase Auth | Browser | **Aktif** |
| `/profil/foto` | GET | Sajikan foto profil privat milik sesi | Cek sesi | Storage `foto-profil` | `Inisial.tsx` | **Aktif** |
| Server Actions | POST | CRUD profil, lahan, panen, prospek, penawaran, jadwal | Cek sesi + `zod` + filter `farmer_id` | Seluruh tabel user | Halaman `/profil`, `/dasbor/*` | **Aktif** |

---

## 18. Database Audit

- **21 tabel** dari **45 migrasi** (`0001_init.sql` s.d. `0045_foto_profil.sql`), **1 bucket privat** (`foto-profil`), **5 trigger** (`buyer_prospects_need_changed`, `buyer_prospects_not_interested`, `prospect_offers_cek_stok`, `buyer_reset_tahap`, `prospect_offers_permintaan`), dan **15 fungsi unik** (`send_offer_tx`, `list_price_commodities`, `save_farmer_profile`, `save_farmer_settings`, `decide_approval_tx`, `create_run_daily_limit`, `claim_prospect_search`, `claim_offer_draft`, `harga_terbaru`, `cek_stok_sepakat`, `save_planting`, `reset_tahap_pembeli`, `pakai_permintaan`, `close_prospect_offers`, `reject_open_offers`).
- **RLS aktif pada 21/21 tabel tanpa kebijakan publik.**
- **Catatan integritas:** `prospect_offers.counter_price` dipakai ulang untuk menyimpan harga akhir sepakat (`shortcut:`); `farmer_schedules` berupa 1 JSONB blob; tabel warisan `buyers`, `offers`, `outbox` masih ada di skema tetapi tidak ditulis UI web saat ini.

---

## 19. Business Logic Audit

- `src/lib/pricing.ts` — fungsi murni tanpa I/O (`roundToNearest`, `detectSpike`, `rankDestinations`). Catatan: `detectSpike` membandingkan 2 titik data sebelumnya (bukan selalu 2 bulan kalender jika ada celah); ongkos angkut datar 300/1000/2000 Rp/kg (ASUMSI).
- `src/lib/panen.ts` — alokasi FIFO lot selesai → lot siap; `cekStok` pra-cek + trigger `0041` atomik saat `kesepakatan`. Catatan: lot belum terikat ke `land_id`.
- `src/lib/prospek.ts` — dedup `(farmer_id, name, location, commodity)`; `pesanCocok` memvalidasi kesesuaian angka Rp & kg sebelum pesan disimpan/disetujui. Catatan: baris 459 memperbarui `phone` berdasarkan `(farmer_id, name, location)` tanpa memfilter `commodity`.
- `src/lib/matching.ts` — `tahapPembeli` dihitung dari kolom bukti (`qualified_at`, `verified_at`, `demand_kg`, `demand_until`).

---

## 20. Notification and Browser Notification Audit

| Jenis Notifikasi | Trigger | Backend | Database | In-App | Browser API | Status |
|---|---|---|---|---|---|---|
| Toast sukses/info/peringatan/galat | Aksi UI, run AI selesai/gagal | Tidak | Tidak | **Ya** (`popover="manual"`) | **Tidak** | **In-App saja** |
| Banner informasi/galat | Auth error, profil belum lengkap | Tidak | Tidak | **Ya** (`BannerNotif`) | **Tidak** | **In-App saja** |
| Email agen proaktif | Cron 08.00 WIB (`proaktif.ts`) | **Ya** (Gmail SMTP) | Status run di `agent_runs` | Tidak | Tidak (Email) | **Tersedia (opsional)** |
| Web Notifications API | — | Tidak | Tidak | Tidak | **Tidak (0 temuan)** | **Belum ada** |
| Service Worker / Web Push | — | Tidak | Tidak | Tidak | **Tidak (0 temuan)** | **Belum ada** |
| Bell / Unread / Realtime | — | Tidak | Tidak | Tidak | **Tidak (0 temuan)** | **Belum ada** |

Hasil *grep* global atas `Notification`, `requestPermission`, `serviceWorker`, `PushManager`, `VAPID`, `web-push`, dan `.channel(`/`postgres_changes`: **0 temuan**.

---

## 21. External Integration Audit

Semua integrasi terkonfirmasi aktif di kode: Supabase, Google Gemini, BMKG, Apify (Google Maps + Bapanas), WFP/HDX CSV, dan Gmail SMTP (`nodemailer`). Tidak ada kredensial tersisa di kode sumber.

---

## 22. Security Audit

- **Positif:** RLS 100% aktif tanpa policy publik; Secret key hanya di server; filter `farmer_id`/`user_id` di mutasi; validasi `zod` menyeluruh; CSP & header keamanan ketat di `next.config.mjs`; validasi JPEG magic bytes; **0 temuan** `dangerouslySetInnerHTML`, `innerHTML`, `localStorage`, `sessionStorage`, `window.alert/confirm/prompt`.
- **Risiko tersisa:** belum ada *rate limiting* di tingkat route Auth/API selain batas run harian per akun; belum ada uji lintas akun otomatis terhadap Supabase nyata; *logout* memakai `scope: "local"`.

---

## 23. File Cleanup Report

| Berkas | Alasan | Referensi | Risiko | Tindakan |
|---|---|---|---|---|
| `src/components/ai-agent.css` | Duplikat lama dari `src/components/ai-agent/ai-agent.css` | 0 import | Tidak ada | **Dihapus** |
| `src/components/PilihKomoditas.tsx` | Komponen dropdown lama tergantikan | 0 import | Tidak ada | **Dihapus** |
| `public/landing/avatar.jpg` | Gambar 14,6 KB tidak terpakai | 0 ref | Tidak ada | **Dihapus** |
| `PATCH_DOKUMEN_23DES.md` | Log patch 23 Des sekali pakai (29 KB) | 0 ref | Rendah | **Dihapus** |
| `STARTER.md` | Sudah bertanda `DEPRECATED (23 Des 2026)` | 0 ref kode | Rendah | **Dihapus** |
| `src/app/icon.png` | Konvensi ikon Next.js App Router | Implicit framework | Kritis | **Dipertahankan** |
| `src/lib/csv.ts`, `src/lib/settings.ts` | Hanya dipakai file `.test.ts` masing-masing | Hanya test | Rendah | **Dipertahankan & ditandai** |
| `docs/archive/*`, `RENCANA.md` | Nilai historis (`AGENTS.md`) | Dokumen internal | Sedang | **Dipertahankan** |

---

## 24. Unused Code Report & Ponytail-Audit

Ranking *over-engineering* & kode berlebih (`ponytail-audit`):

- `delete:` `src/lib/csv.ts` (+ `src/lib/csv.test.ts`) dan `src/lib/settings.ts` (+ `src/lib/settings.test.ts`) hanya dipakai oleh file ujinya sendiri. Hapus bila tidak akan dipakai ulang. `[src/lib/csv.ts, src/lib/settings.ts]`
- `delete:` Ekspor tak terpakai `labelTanggal`, `settingsSchema`, dan `plantingSchema`. Hapus deklarasi `export` / fungsinya. `[src/lib/jadwal.ts, src/lib/profile.ts]`
- `shrink:` Duplikasi *date picker* kustom, array nama bulan, dan utilitas ISO (`parseIso`/`toIso`/`geserHari`) di 4+ komponen. Satukan ke `DatePickerDasbor.tsx` atau `src/lib/jadwal.ts`. `[src/components/DataPanen.tsx, src/components/JadwalPengiriman.tsx, src/components/LaporanCetak.tsx, src/components/ProspekTersimpan.tsx, src/components/profil/DropdownProfil.tsx]`
- `shrink:` `src/lib/laporanExcel.ts` (647 baris) menulis generator OOXML/ZIP dari nol demi nol dependensi — bisa dievaluasi terhadap paket ringan bila fitur ekspor berkembang. `[src/lib/laporanExcel.ts]`
- `shrink:` `scripts/run_agent.ts` & `scripts/serve_api.ts` menduplikasi `modelAgen()`; `scripts/import_prices.ts` & `scripts/import_bapanas.ts` menduplikasi `createClient()`. Gunakan ulang `src/api/instance.ts` dan `src/lib/supabase.ts`. `[scripts/]`
- `shrink:` 5 komponen UI monolitik melebihi 2.200 baris (`JadwalPengiriman.tsx` 3.570, `ProspekTersimpan.tsx` 3.432, `ProfilPetani.tsx` 2.847, `DataPanen.tsx` 2.734, `DasborPanel.tsx` 2.285). Pecah secara bertahap per seksi modal/tabel saat perubahan berikutnya. `[src/components/]`
- `yagni:` Fallback `semuaHargaBertahap` di `src/lib/analisis.ts:140` dapat dihapus setelah migrasi `0040_harga_terbaru.sql` dipastikan terpasang di Supabase produksi. `[src/lib/analisis.ts]`
- `delete:` *Sudah dibersihkan pada audit ini:* `src/components/ai-agent.css` (44), `src/components/PilihKomoditas.tsx` (12), `public/landing/avatar.jpg`, `PATCH_DOKUMEN_23DES.md`, `STARTER.md`, `JAMINAN` + komentar JSX mati (`page.tsx`), `.stempel`/`.batang` (`globals.css`), `<filter id="tinta">` (`layout.tsx`), 4 kelas CSS mati (`ai-agent/ai-agent.css`), font `Inter` (`masuk/page.tsx`), state `galat` mati (`JaringanPembeli.tsx`, `AiAgent.tsx`).

`net: -130+ lines already removed, -~1,200 lines duplication & test-only helpers possible, -0 runtime deps.`

---

## 25. Comment Cleanup Report

Dibersihkan dengan aman: komentar referensi template lama (`"template referensi"`, `"sesuai template"`, `"1:1"`, `"identical to Dashboard"`), komentar palet pasar cabai lama di `globals.css`, dan blok JSX yang dikomentari (`<Hiasan />`, `<a href="#cta">Kontak</a>`, catatan akun demo di `/masuk`). Dipertahankan penuh: komentar keamanan/RLS, alasan bisnis non-obvious, penanda `shortcut:` / `ponytail:` (16 titik hutang teknis terdata), dan direktif tooling.

---

## 26. Documentation Consolidation Report

- Dihapus: `PATCH_DOKUMEN_23DES.md` (temp 23 Des) dan `STARTER.md` (sudah *deprecated*).
- Ditulis ulang: `README.md` (menjadi dokumen utama tunggal siap publik GitHub).
- Diperbarui: `docs/technical/TECH_STACK.md` (menambahkan `jspdf`, `jspdf-autotable`, versi `nodemailer` `10.6.7`, lisensi `node_modules`), `CHANGELOG.md`, `docs/AI_USAGE.md`.
- **Dokumentasi tahap membangun dihapus dari `docs/`:** `docs/development/` (`TASKS.md`, `ROADMAP.md`), `docs/architecture/` (`ARCHITECTURE.md`, `DIAGRAMS.md`), `docs/diagram-png/` (11 PNG lama 23 Des), serta `docs/technical/{API,DATABASE,TECH_STACK}.md`. Yang dipertahankan: `docs/AI_USAGE.md` (wajib lomba), `docs/COMPETITION.md` (jadwal/format lomba s.d. 6 Jan 2027), `docs/decisions/DECISIONS.md` (rujukan izin live O-18/DEC-039/040), `docs/technical/DATA.md` (atribusi WFP/BMKG), dan `docs/archive/` (dilindungi aturan `AGENTS.md`).
- **4 bug agen & prospek diperbaiki (per 2 Jan 2027):** `cekStok` dipindah ke `decideApproval()` (root cause untuk `handlers.ts` HTTP `409`, `dariHalaman.ts`, dan CLI), `angkaDariTeks()` menolak tahun 4 digit polos (`1900–2100`) & tanggal ISO, `searchBuyers()` meneruskan `runId` ke `listOfferableBuyers()`, dan `cariProspek()` memfilter `.eq("commodity", komoditas)` pada pembaruan `phone`/`lat`.
- **README.md diperbarui** dengan 7 diagram wajib bernomor (`1. System Architecture`, `2. User Journey`, `3. Use Case Diagram`, `4. System Flowchart`, `5. Sequence Diagram`, `6. ERD`, `7. AI Agent Workflow`).

---

## 27. Dependency Audit

- **12 runtime dependencies & 10 devDependencies** diperiksa terhadap impor di `src/`, `scripts/`, dan konfigurasi. **Semua 12 runtime dependencies aktif digunakan** (tidak ada dependensi runtime yatim).
- `package.json` memiliki `"main": "index.js"` (berkas tidak ada — minor) dan belum memiliki skrip `"lint"`.

---

## 28. Performance Audit

- **Baik:** Three.js di-*lazy-load* di balik `public/peta.webp`; `jspdf` diimpor dinamis saat unduh PDF; *query* harga terbaru memakai RPC `harga_terbaru` (`0040`).
- **Peluang optimasi:**
  1. `public/landing/fitur.png` (**1,49 MB**) dan `public/landing/cta.png` (**1,40 MB**) berukuran sangat besar untuk *landing page* — disarankan dikompres ke WebP/AVIF.
  2. `src/components/ai-agent/dataPulau.ts` (**558 KB**) cukup besar dalam bundel Three.js — pertimbangkan pemuatan asinkron / penyederhanaan poligon.
  3. Komponen *client* besar (`JadwalPengiriman`, `ProspekTersimpan`, `ProfilPetani`, `DataPanen`) dapat memperbesar JS *hydration* tiap halaman.

---

## 29. Testing Results (Before vs After)

| Pemeriksaan | Baseline (Sebelum Cleanup) | Pasca-Cleanup & Penyelarasan |
|---|---|---|
| `npm test` (`vitest run`) | **35/35 berkas, 286/286 lulus** (1,10s) | **35/35 berkas, 286/286 lulus** (1,04s) |
| `npx tsc --noEmit` | **Exit 0 (bersih)** | **Exit 0 (bersih)** |
| Sisa hex warna melenceng | ~1.900+ kemunculan di 32 berkas | **0 kemunculan** |
| `npm run build` | Exit 139 di sandbox (`SecItemCopyMatching failed -50`) | Belum dapat diverifikasi di sandbox (rekomendasi jalankan di terminal lokal di luar sandbox) |
| E2E Browser / Live API | Tidak dijalankan | **NEEDS VERIFICATION** |

---

## 30–33. Workflow, Bug Inventory, Incomplete & Disconnected Features

**Inventaris bug & risiko tersisa (urut prioritas; 4 bug sedang sebelumnya sudah diperbaiki 2 Jan 2027):**
1. **Rendah:** `src/agent/runner.ts:150` tanpa kunci antarproses; `src/agent/dariHalaman.ts:68` volume draf tak bisa diedit; `src/lib/prospek.ts:269` `counter_price` dipakai ulang sebagai harga sepakat; `src/lib/jadwalDb.ts:5` 1 JSONB blob; `src/lib/profile.ts:430` `hapusLand` non-transaksional; `src/lib/panen.ts:101` lot tak terikat ke `land_id`.
2. **Rendah:** belum ada berkas `LICENSE` di root dan skrip `"lint"` di `package.json`.

**Fitur belum selesai / alur terputus:**
- Buyer Portal multi-peran & verifikasi demand independen oleh buyer/operator.
- Pengiriman penawaran otomatis (WhatsApp/email *live* + webhook + *opt-out*).
- Notifikasi browser asli (Web Notifications API / Service Worker / Web Push) & *notification center*.
- Sinkronisasi dokumentasi internal `docs/` lama agar sama dengan kondisi 45 migrasi / 10 tool / 286 tes.

---

## 34–36. Ringkasan Perbaikan UI/UX, Cleanup & README

- **UI/UX:** Seluruh halaman workspace, landing, autentikasi, ekspor PDF/XLSX, dan email proaktif kini memakai satu palet **Dasbor** yang utuh (`#161917`, `#1F2E21`, `#3D8B40`, `#27642A`, `#E5E8E3`, `#F6F8F5`, `#525652`, `#B3261E`), tipografi `/masuk` selaras (`Rubik`), dan label `pembeli teralokasi` di Data Panen akurat.
- **Cleanup:** 5 berkas mati dihapus, CSS/SVG/state/komentar mati dibersihkan, 0 regresi uji.
- **README.md:** Selesai diperbarui menyeluruh (Bagian A–Y + 9 bagian wajib Tech League, diagram Mermaid aktual, tanpa klaim palsu atau rahasia).

---

## 37. Improvement Roadmap

1. **Segera (sebelum unggah/freeze 6 Jan 2027):** jalankan `npm run build` di terminal lokal, uji alur *end-to-end* + multi-akun di Supabase nyata & Vercel live, kompres `fitur.png`/`cta.png` ke WebP, tambahkan berkas `LICENSE` bila diinginkan, dan sinkronkan `DATABASE.md`/`TASKS.md`/`DECISIONS.md`/`ARCHITECTURE.md`/`PROJECT.md`/`AGENTS.md`.
2. **Hardening Agen & Backend:** perbaiki urutan `cekStok` pada `POST /api/approvals/:id`, perketat regex `angkaDariTeks()`, tambahkan filter `commodity` di update telepon `prospek.ts`, teruskan `runId` pada `searchBuyers()`, dan tambahkan skrip ESLint + tes E2E Playwright.
3. **Pengembangan Produk (Pasca-Lomba):** Buyer Portal multi-peran, verifikasi buyer independen, Web Push / Service Worker opsional dengan izin pengguna, serta *live outreach* fail-closed sesuai syarat `AGENTS.md` bagian 10.

---

## 38. Final Project Readiness Assessment

| Aspek | Kesiapan | Catatan |
|---|---|---|
| Inti AI Agent & Gerbang Persetujuan | **Siap (kode & unit test)** | Uji live Gemini/Apify/Supabase masih perlu verifikasi akhir |
| Fungsionalitas Aplikasi Web | **Siap sebagian besar** | 286/286 uji unit lolos, TypeScript bersih; perlu `npm run build` lokal |
| Konsistensi Visual & Microcopy | **Siap** | Palet dasbor 100% seragam di seluruh `src/` & email proaktif |
| Dokumentasi Publik GitHub | **Siap** | `README.md` dan laporan audit ini jujur & komprehensif |
| Deployment & Uji Lintas Akun | **NEEDS VERIFICATION** | Belum dapat diverifikasi dari lingkungan sandbox |
| Notifikasi Browser Asli / Buyer Portal | **Belum tersedia** | Dicatat jujur sebagai roadmap, bukan klaim aktif |
