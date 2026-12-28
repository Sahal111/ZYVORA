# Audit Menyeluruh ZYVORA · AgriTrade Agent

Tanggal audit: 27 Desember 2026. Repo: `Sahal111/ZYVORA` (commit `2564eaf`). Source code tidak diubah.

**Cara membaca status temuan**

- **Confirmed**: terbukti lewat pembacaan kode, dan bila disebut, direproduksi.
- **Partially Verified**: kodenya jelas, tetapi perilaku di layar atau layanan luar belum dicoba.
- **Unverified**: belum bisa dibuktikan.

Semua path relatif terhadap `src/`, kecuali `supabase/`, `docs/`, `package.json`.

---

## 1. Executive Summary

**Apa sistem ini:** aplikasi web untuk petani. Petani mencatat panen dan calon pembeli, bertanya ke agen AI soal harga, menyetujui penawaran, mengirimnya sendiri lewat WhatsApp atau email, lalu melacak sampai kirim.

**Asumsi beban:** demo lomba dan sedikit petani nyata, bukan ribuan pengguna.

**Penilaian singkat**

- Fondasinya baik. TypeScript bersih, 212 tes lolos, build berhasil (dengan catatan font di bagian 18), 38 migrasi jalan di PostgreSQL 16, RLS aktif di 21 tabel.
- Ini **sudah bisa disebut AI Agent**: ada loop, 8 tool, hasil tool kembali ke model, dan gerbang persetujuan di server.
- Kemampuan agen masih **sempit**: tidak ingat percakapan, tidak bisa mencari pembeli, tidak mencocokkan kebutuhan pembeli, dan berhenti di "penawaran disetujui".
- Tidak ditemukan temuan CRITICAL (kebocoran data antar petani) pada jalur yang dibaca.

**Lima hal yang harus dibereskan dulu**

1. ✅ SELESAI: Harga berumur 2,5 tahun bisa dipakai memeringkat kota tanpa peringatan (BUG-01).
2. ✅ SELESAI: Persetujuan bisa macet selamanya dan tidak bisa ditolak (BUG-02, direproduksi).
3. ✅ SELESAI: Petani tanpa catatan Data Panen bisa dibuatkan draf, tetapi tidak pernah bisa menyetujuinya (BUG-03, direproduksi).
4. ✅ SELESAI: Kartu persetujuan tidak menampilkan isi pesan yang disetujui (BUG-04).
5. ✅ SELESAI: Agen lupa pertanyaan sebelumnya (BUG-05).

Jumlah: **5 HIGH, 12 MEDIUM, 8 LOW, 3 INFO**.

---

## 2. Kondisi Aktual Project

| Pertanyaan | Jawaban |
|---|---|
| Fitur yang berfungsi (menurut kode dan tes) | Masuk/daftar/reset, profil dan lahan, Data Panen, prospek manual, draf dan status penawaran, jadwal, laporan, agen dengan 8 tool |
| Baru tampilan | Kolom "Kebutuhan & Harga" dan "Jadwal Kebutuhan" prospek (BUG-18); "Estimasi Tiba" dan "Lokasi Asal" pengiriman (BUG-15) |
| Backend ada, frontend tidak | Keputusan `edit` lewat API (dipakai UI), tidak ada endpoint yatim. Yang mati adalah tabel (BUG-25) |
| Simulasi / asumsi | Lihat bagian 21 |
| Belum ada | Lihat bagian 22 |
| Data konsisten antarhalaman? | Sebagian besar ya (stok dan kesepakatan diturunkan dari satu sumber). Kecuali BUG-03, 07, 08, 09 |
| Bisa dipakai nyata? | Belum. Perlu BUG-01 sampai 05, deployment terverifikasi, dan uji dengan Supabase, Gemini, Apify nyata |

---

## 3. Repository dan Arsitektur

```
src/app/         halaman, server action, 3 route API
src/components/  UI per halaman (ai-agent/, penawaran/, profil/)
src/agent/       runner, registry, approvals, gemini, prompt, tools/
src/lib/         logika bisnis: panen, prospek, jadwal, pricing, auth, profile
src/api/         handler HTTP
supabase/        38 migrasi + seed
scripts/         impor harga, demo, server lokal
```

```mermaid
flowchart LR
  UI[Halaman AI Agent] -->|POST /api/runs| H[api/handlers]
  H -->|RPC batas harian| DB[(Supabase)]
  H --> R[agent/runner]
  R -->|riwayat| G[Gemini]
  G -->|functionCall| R
  R --> C[registry.callTool: zod, cek nama, gerbang]
  C --> T[8 tool] --> DB
  T --> B[BMKG]
  C -->|risiko tinggi| A[approvals]
  UI -->|POST /api/approvals/:id| H
  R -->|agent_steps| DB
```

| Komponen arsitektur | Ada dan dipakai? | Bukti |
|---|---|---|
| Orchestration / loop | Ya, maksimal 12 panggilan model | `agent/runner.ts:8` |
| System prompt | Ya | `agent/prompt.ts` |
| Tool registry dan validasi zod | Ya, satu pintu | `agent/registry.ts` `callTool` |
| Izin per risiko | Ya (`low`/`medium`/`high`) | idem |
| Riwayat langkah | Ya, `agent_runs`, `agent_steps` | `runner.ts` `addStep` |
| Memori percakapan | **Tidak ada** | BUG-05 |
| Planning eksplisit | Tidak ada (mengandalkan model) | |
| Retry / fallback model | Ya: 3 percobaan, lalu model cadangan | `agent/gemini.ts:46` |
| Penanganan galat tool | Ya, galat dikembalikan ke model | `registry.ts` |
| Persetujuan | Ya, hash isi penawaran | `agent/approvals.ts` |

---

## 4. Inventarisasi Fitur dan Halaman

| Route | Isi | Sumber data | Status |
|---|---|---|---|
| `/` | Landing | statis | Berfungsi; 2 klaim salah (BUG-17) |
| `/masuk`, `/masuk/google` | Masuk, daftar, reset, Google | Supabase Auth | Partially Verified (tanpa Supabase nyata) |
| `/profil` | Identitas, usaha, lahan, komoditas, sandi | DB | Terhubung |
| `/dasbor` | Ringkasan, grafik, tugas | DB | Terhubung |
| `/dasbor/data-panen` | Lot panen | DB | Terhubung |
| `/dasbor/jaringan-pembeli` | Prospek, cari Maps, draf | DB, Apify, Gemini | Sebagian |
| `/dasbor/analisis-pasar` | Harga, tren, catatan | DB, BMKG | Sebagian (grosir/produsen, BUG-12) |
| `/dasbor/ai-agent` | Peta 3D, chat, persetujuan | API, DB | Sebagian |
| `/dasbor/penawaran` | Status penawaran | DB | Terhubung |
| `/dasbor/jadwal-pengiriman` | Kalender sampai riwayat | DB (satu JSON per petani) | Sebagian |
| `/dasbor/laporan` | Nilai kesepakatan, cetak | DB | Terhubung; BUG-09 |
| `/dasbor/pengaturan` | Izin lokasi | DB | Satu pengaturan; BUG-16 |

---

## 5. Audit Mendalam AI Agent

| Kemampuan | Kondisi |
|---|---|
| A. Memahami komoditas, volume, lokasi, waktu panen | Lewat model + `get_farmer_profile` (stok, jadwal, tanggal tanam, riwayat). Bisa bertanya balik, tetapi jawaban petani masuk run baru tanpa konteks (BUG-05) |
| B. Mengakses data | Ya, data nyata dari DB: panen, stok, harga, pembeli milik petani, cuaca |
| C. Analisis pasar | Harga eceran per kota, tren, lonjakan, peringkat bersih per kg. Ongkos, susut, faktor grosir = ASUMSI. **Total nilai penjualan tidak dihitung** (BUG-11). Data basi tidak ditandai (BUG-01) |
| D. Mencari pembeli | **Agen tidak bisa.** Pencarian hanya tombol di Jaringan Pembeli (Apify, kata kunci `grosir <komoditas>`, maksimal 5 hasil). Hasil disimpan sebagai prospek "perlu_ditinjau", dedup pada (petani, nama, lokasi, komoditas), koordinat disimpan bila ada. Tidak ada klasifikasi pembeli vs bukan pembeli (BUG-23) |
| E. Pencocokan | **Belum ada di kode.** `list_buyers` mengembalikan daftar berkontak; volume, harga, tanggal selalu `null` (`lib/prospek.ts:75`). Pemilihan diserahkan ke model |
| F. Penawaran | Draf tersimpan, persetujuan wajib, status bisa dilacak. Draf tidak dibatasi stok (BUG-07) |
| G. Eksekusi | Bisa: membuat draf, menyetujui setelah petani setuju. Tidak bisa: kirim pesan (petani klik sendiri), catat balasan, negosiasi, kesepakatan, jadwal |

**Yang sudah kuat**

- Identitas petani datang dari sesi, bukan dari model.
- `send_offer` hanya jalan bila ada persetujuan dengan hash isi yang sama. Harga, volume, atau pesan berubah berarti persetujuan batal (`agent/tools/offers.ts`, update bersyarat).
- Keputusan persetujuan ditulis dalam satu transaksi SQL.
- Nama komoditas dan wilayah karangan model ditolak.

**Jawaban pertanyaan kunci:** ini agen, bukan chatbot biasa, tetapi agen satu giliran. Hambatan terbesar: tanpa memori, tanpa tool lanjutan setelah persetujuan, dan tanpa data kebutuhan pembeli.

---

## 6. Audit Tools

Semua didaftarkan di `agent/registry.ts`, dideklarasikan ke Gemini dari skema zod yang sama, dieksekusi `callTool`, hasilnya dikembalikan ke model, dan dicatat di `agent_steps`. Galat menjadi teks `{error}` untuk model. Tidak ada tool yang terdaftar tetapi tidak bisa dipanggil.

| Tool (risiko) | Input | Proses | DB | Output | Status |
|---|---|---|---|---|---|
| `get_farmer_profile` (low) | - | gabung profil, stok, tanam, jadwal | baca | profil lengkap | Berfungsi; BUG-03 |
| `get_price_snapshot` (low) | komoditas, kota | harga terbaru per kota, jendela 62 hari | baca | rata-rata eceran | Sebagian (BUG-01) |
| `get_price_trend` (low) | komoditas, kota?, bulan? | rata-rata bulanan, lonjakan | baca | seri + tanda | Berfungsi; BUG-01 |
| `list_buyers` (low) | - | prospek berkontak | baca | daftar | Sebagian (tanpa kebutuhan) |
| `estimate_net_return` (low) | komoditas, kota, volume | harga × faktor × susut − ongkos | baca | peringkat per kg | Sebagian (BUG-01, 11) |
| `get_weather_forecast` (low) | hari 1-3 | BMKG, cache 3 jam, cache lama bila gagal | baca/tulis cache | prakiraan | Berfungsi menurut tes; API nyata Unverified |
| `create_offer_draft` (medium) | pembeli, komoditas, kg, harga | cek milik petani, tulis draf | tulis | offerId | Sebagian (BUG-07) |
| `send_offer` (high) | offerId | gerbang, cek stok, ubah status | tulis | disetujui, belum terkirim | Berfungsi menurut tes; BUG-02 |

---

## 7. Kematangan Agent

Tidak diberi persentase. Kategori ditentukan dari ada tidaknya kode dan tes, bukan uji dengan Gemini nyata.

| Kemampuan | Kategori | Bukti | Kekurangan |
|---|---|---|---|
| Memanggil tool berulang | Sudah berfungsi end-to-end (dengan model tiruan) | `runner.test.ts` | Gemini nyata Unverified |
| Gerbang persetujuan | Sudah berfungsi end-to-end (tiruan) | `gate.test.ts` | BUG-02, 04 |
| Analisis harga | Sudah berfungsi sebagian | `tools/prices.ts` | BUG-01 |
| Penyusunan draf | Sudah berfungsi sebagian | `tools/offers.ts` | BUG-07 |
| Dialog lanjutan | Belum diimplementasikan | `runner.ts:51` | BUG-05 |
| Mencari pembeli | Belum diimplementasikan (di agen) | registry | |
| Pencocokan kebutuhan | Belum diimplementasikan | `prospek.ts:75` | |
| Negosiasi, kesepakatan, jadwal oleh agen | Belum diimplementasikan | registry | |
| Siap dipakai nyata | Belum | | bagian 27 |

---

## 8. Audit Frontend per Halaman

| Halaman | Loading / kosong / galat | Temuan |
|---|---|---|
| Semua dasbor | `loading.tsx` ada; kosong umumnya ada; **tidak ada `error.tsx`** | BUG-22 |
| Beranda dasbor | kosong ada; grafik gagal tidak menjatuhkan halaman | grafik memakai komoditas lot pertama (`app/dasbor/page.tsx:59`), bisa bukan komoditas utama (INFO) |
| Data Panen | kosong dan galat ada | BUG-20, 22 |
| Jaringan Pembeli | kosong ada | BUG-18, 20, 23 |
| Analisis Pasar | kosong, data lama, cuaca tidak ada: ada | BUG-12, 19 |
| AI Agent | penghitung detik, status gagal: ada | BUG-04, 05, 10, 12 |
| Penawaran | kosong dan galat ada; **loading tombol tidak ada** | BUG-14 |
| Jadwal | galat simpan ada | BUG-15, 21 |
| Laporan | kosong ada | BUG-09 |
| Pengaturan | menyimpan/tersimpan/gagal ada | BUG-16 |
| Profil | galat form ada | klaim "Perlindungan Kontak" (BUG-17) |

---

## 9. Audit Interaksi dan Tombol

Diperiksa dengan membaca handler, **bukan diklik di browser** (Partially Verified). Tombol tanpa handler tidak ditemukan pada file yang dibaca.

| Halaman | Elemen | Handler → tujuan | Catatan |
|---|---|---|---|
| Data Panen | Catat Panen, ubah status, Hapus, cari, tab | server action → `harvest_lots` | validasi server ada; hapus lot teralokasi ditolak |
| Jaringan | Tambah, Cari Maps, Berminat/Tidak, Isi Kontak, Buat Penawaran, Susun, Simpan, Setujui, Hapus | server action | "Tidak" memicu BUG-02; Simpan prospek tanpa status sibuk |
| Penawaran | Setujui, Tolak, Tandai Dikirim, Negosiasi, Sepakat, Detail, tab, cari, filter | server action | BUG-09, 14 |
| AI Agent | Analisis, saran, riwayat, Setujui, Sesuaikan, Tolak, legenda peta | `/api/runs`, `/api/approvals` | Sesuaikan memvalidasi angka dan minta konfirmasi |
| Jadwal | centang tahapan, Kirim, Sudah Tiba, bukti, Selesai, filter, bulan, detail | ubah state → simpan dengan nomor versi | Selesai tanpa konfirmasi (BUG-21) |
| Analisis | pilih komoditas, periode, tab, Simpan Analisis | server action | BUG-19 |
| Pengaturan | toggle lokasi | simpan otomatis | berfungsi menurut kode |
| Profil | tab, modal, aktif/nonaktif, hapus, sandi | server action | |
| Masuk | form, lihat sandi, Google, lupa | server action | |

---

## 10. Audit Backend dan API

| Endpoint | Method | Fungsi | Validasi / auth | DB | Konsumen | Status |
|---|---|---|---|---|---|---|
| `/api/runs` | POST | jalankan agen (NDJSON) | zod, sesi, cek Origin, batas 20/hari | runs, steps | AiAgent | Terhubung |
| `/api/runs/:id` | GET | detail run | uuid, pemilik (404 bila bukan) | runs, steps, offers, approvals | AiAgent | Terhubung; BUG-24 |
| `/api/approvals/:id` | POST | putuskan | uuid, pemilik, zod, Origin | RPC transaksi | AiAgent | Terhubung; BUG-02 |
| `/masuk/google` | GET | balikan OAuth | PKCE | - | Supabase | Unverified |

Server action (dipanggil langsung oleh UI, semuanya memanggil `requireUser`/`requireFarmer`): prospek (cari, tambah, status, hapus, draf, setujui, simpan, kirim, ubah, kontak), panen (3), jadwal (1), analisis (1), pengaturan (1), profil (8), masuk (5).

Tidak ditemukan endpoint yang mengembalikan data dummy. Duplikasi logika: aturan "boleh ditawari" beda antara UI dan agen (BUG-17); nilai jual dihitung di dua tempat (BUG-09).

---

## 11. Audit Database dan Relasi

| Tabel | Fungsi | Dipakai | Relasi | Kondisi |
|---|---|---|---|---|
| `farmers` | profil | ya | `user_id` tanpa FK | unik per user |
| `farmer_crops` | harga minimal, perkiraan | ya | → farmers | |
| `farmer_lands`, `farmer_plantings` | lahan, tanam | ya | cascade | |
| `harvest_lots` | panen | ya | → farmers | |
| `buyer_prospects` | calon pembeli | ya | → farmers | `status` tanpa constraint |
| `prospect_offers` | penawaran | ya | → prospek, run | indeks unik penawaran terbuka |
| `farmer_schedules` | jadwal (JSON) | ya | → farmers | tidak bisa di-query per baris |
| `agent_runs`, `agent_steps`, `approvals` | agen | ya | cascade | tanpa unik (run, aksi, hash) |
| `markets`, `price_observations` | harga | ya | market_id | |
| `market_analyses` | catatan analisis | ya | → farmers | tidak bisa dihapus dari UI |
| `weather_cache`, `app_settings` | cache, asumsi | ya | - | |
| `prospect_searches`, `offer_draft_calls` | kuota harian | ya (RPC) | → farmers | tumbuh terus (kecil) |
| `offers`, `buyers`, `outbox` | warisan | **tidak** | | BUG-25 |

RLS aktif di 21 dari 21 tabel tanpa policy: akses hanya lewat server. Index untuk harga memadai.

---

## 12. Audit Integritas Data

- **Kepemilikan:** query milik petani yang dibaca memfilter `farmer_id` atau `user_id`. Tidak ditemukan akses lintas petani. Uji dua akun pada Supabase nyata belum dilakukan.
- **Status tidak sinkron:** penawaran `ditolak` oleh trigger sementara approval tetap `pending` (BUG-02).
- **Stok:** hanya status `kesepakatan` yang mengunci stok (BUG-13). Cek lalu tulis tidak atomik (sudah ditandai `shortcut:`).
- **Nama komoditas:** teks bebas di prospek (BUG-08).
- **Tanpa transaksi:** `savePlanting` menulis 3 tabel berurutan (sudah ditandai `shortcut:`, `lib/profile.ts:417`).
- **Hanya di frontend:** perubahan jadwal bila simpan gagal. UI memberi tahu untuk memuat ulang.

**Perjalanan data**

| Perpindahan | Cara | Kondisi |
|---|---|---|
| Profil → Data Panen | pilihan lahan+komoditas | Utuh |
| Data Panen → Agent | `muatPanen` | Utuh bila ada lot; BUG-03 |
| Data Panen → Analisis Pasar | tidak lewat lot, lewat komoditas profil | Sebagian |
| Analisis → Agent | catatan analisis tidak dibaca agen | Terputus |
| Prospek → Agent | `list_buyers` | Field kebutuhan hilang |
| Agent → Penawaran | `prospect_offers.run_id` | Utuh |
| Penawaran → Jadwal | status `kesepakatan` | Utuh; asal dan mutu "-" (BUG-15) |
| Jadwal → Laporan | hanya ongkos kirim | Utuh |

---

## 13. Audit Business Logic

| Edge case | Perilaku di kode |
|---|---|
| Beberapa lot panen | Alokasi dari yang paling lama dipetik |
| Masih menunggu panen | Tidak dihitung stok |
| Stok berubah setelah draf | Dicek lagi saat setuju dan saat sepakat |
| Pembeli belum diverifikasi | Tetap bisa ditawari (tidak ada verifikasi) |
| Penawaran ditolak | Status `ditolak`; tidak bisa dihidupkan |
| Kedaluwarsa | Hanya bila ada `need_date`; draf tanpa tanggal tidak pernah kedaluwarsa |
| Batal kesepakatan saat barang jalan | Ditolak |
| API luar gagal | BMKG: cache lama. Gemini: cadangan. Apify: pesan gagal |
| Lokasi tidak ada | Peta tanpa pin, cuaca menampilkan pesan |

---

## 14. Audit Flow End-to-End

| Alur | Status |
|---|---|
| Daftar → profil → dasbor | Berfungsi end-to-end menurut kode (Auth nyata Unverified) |
| Catat panen → siap jual | Berfungsi end-to-end |
| Cari pembeli → isi kontak → tawarkan | Berfungsi sebagian |
| Tanya agen → draf → setuju → kirim | Berfungsi sebagian (BUG-02, 03, 04); pengiriman manual |
| Balasan → negosiasi → sepakat | Berfungsi, manual, tanpa agen |
| Sepakat → persiapan → kirim → terima | Berfungsi sebagian |
| Pengiriman pesan otomatis | Belum diimplementasikan |

```mermaid
stateDiagram-v2
  [*] --> persetujuan
  persetujuan --> disetujui: petani setuju
  persetujuan --> ditolak
  disetujui --> terkirim: petani menandai
  disetujui --> negosiasi
  terkirim --> negosiasi
  terkirim --> kesepakatan
  negosiasi --> kesepakatan
  kesepakatan --> ditolak: batal, bila belum dikirim
  kesepakatan --> Jadwal
```

---

## 15. Peta 3D dan Floating Assistant

| Pertanyaan | Jawaban |
|---|---|
| Lahan dari DB? Koordinat asli? | Titik **desa** dari BMKG berdasarkan kode wilayah, bukan titik petak. Ditulis di tooltip |
| Koordinat pembeli asli? | Dari Apify. Prospek manual tidak punya; jumlahnya ditampilkan |
| Warna dan legenda | Sesuai 4 status; legenda bisa menyaring pin |
| Diperbarui saat data berubah? | Saat halaman dimuat ulang atau dibuka lagi |
| Animasi mencerminkan kerja nyata? | Ya, diturunkan dari event run (`components/ai-agent/aktivitas.ts`) |
| Input dan tombol Analisis | Benar-benar menjalankan run dan tool |
| Status eksekusi dan gagal | Ditampilkan; kecuali BUG-10 |
| Riwayat | 5 pertanyaan terakhir; bukan percakapan |

---

## 16. Integrasi Eksternal

| Integrasi | Dipanggil | Timeout | Retry / fallback | Cache | Terhubung ke agen | Diuji nyata |
|---|---|---|---|---|---|---|
| Gemini (agen) | ya | 30 s | 3x + model cadangan | - | ya | tidak |
| Gemini (rapikan pesan) | ya, 20/hari | bawaan SDK | templat | - | tidak | tidak |
| BMKG | ya | 8 s | cache lama | 3 jam | ya | tidak (fixture) |
| Apify | ya, 5/hari, maks 1 MB | 120 s | tidak | disimpan sebagai prospek | tidak | tidak |
| Supabase DB/Auth | ya | bawaan | ulang untuk GET | - | ya | tidak (hanya SQL lokal) |
| HDX (WFP) | GitHub Actions bulanan, ada pemeriksaan berkas | | | | data harga | tidak |
| Gmail SMTP | **belum ada** (hanya tautan `mailto:`) | | | | | |
| WhatsApp | hanya tautan `wa.me` | | | | | |

---

## 17. Security

| Area | Hasil |
|---|---|
| Authentication | Token diverifikasi ke Supabase tiap permintaan; cookie httpOnly, `secure` di produksi |
| Authorization / ownership | Baik pada jalur yang dibaca |
| Service role | Hanya server |
| CSRF | Route API cek Origin; server action memakai perlindungan bawaan Next |
| Input | zod di API dan sebagian besar action |
| SQL injection | Tidak ada SQL dari string; query builder dan RPC berparameter |
| XSS | React meng-escape; tidak ditemukan penyisipan HTML mentah pada file yang dibaca |
| Secret | `.env` diabaikan git; `.env.example` kosong. Riwayat commit **tidak dipindai** khusus secret |
| Prompt injection | Nama usaha dari Google Maps masuk ke model. Dampak dibatasi: paling jauh membuat draf; kirim tetap butuh persetujuan |
| Sesi | BUG-26 |
| Header | X-Frame-Options, nosniff, Referrer-Policy; belum ada CSP (INFO) |
| Dependensi | `npm audit`: 0 kerentanan |

---

## 18. Testing dan Stabilitas

| Pemeriksaan | Hasil |
|---|---|
| `tsc --noEmit` | Bersih |
| `vitest run` | 27 file, 212 tes lolos (dokumen menyebut 204) |
| Lint | Tidak ada konfigurasi |
| `next build` di lingkungan audit | **Gagal** karena Google Fonts tidak bisa diunduh (jaringan audit). Di salinan dengan font diganti: **berhasil**, 16 halaman |
| Migrasi 0001-0038 + seed di PostgreSQL 16 | Semua berhasil |
| Coverage | Tidak diukur |

**Tidak ada tes untuk:** komponen UI, server action, route Next, trigger dan fungsi SQL. Klien Supabase tiruan tidak meniru trigger, sehingga BUG-02 lolos.

**Race / async:** dua pemanggilan `runAgent` pada run yang sama dicegah hanya oleh unik `(run_id, seq)`; yang kalah menandai run `failed`. Kemungkinannya kecil pada beban ini.

---

## 19. UI/UX dan Konten

Masalah utama bagi petani: isi pesan tidak terlihat saat menyetujui (BUG-04), kolom yang selalu kosong (BUG-15, 18), label yang menjanjikan lebih dari isi (BUG-12, 16, 17), dan tombol tanpa tanda sedang bekerja (BUG-14). Identitas visual tidak perlu diubah.

---

## 20. Daftar Seluruh Temuan

### BUG-01 · HIGH · Harga bertahun-tahun dipakai seperti harga berlaku · Confirmed · ✅ SELESAI
- **Status (28 Des 2026):** ✅ tool harga, tren, dan peringkat memberi tanda `usang` (lebih dari 62 hari); prompt melarang usulan harga dari data itu; panel AI Agent menampilkan peringatan. Diuji di `tools.test.ts`; belum diuji dengan Gemini nyata. Larangan usulan bergantung pada prompt, bukan dipaksa di kode.
- **Modul / komponen / kategori:** AI Agent / `get_price_snapshot`, `estimate_net_return` / Business Logic
- **Lokasi:** `agent/tools/prices.ts:53`, `agent/tools/ranking.ts:31`
- **Aktual:** tool mengambil tanggal terbaru yang ada, berapa pun umurnya. Tidak ada tanda basi. `dataUsang` hanya dipakai Beranda dan Analisis Pasar.
- **Seharusnya:** data lebih dari 62 hari ditandai atau tidak dipakai untuk usulan harga.
- **Akar masalah:** pemeriksaan umur tidak dipasang di tool.
- **Dampak:** petani bertanya soal "Cabai Rawit Merah" dan mendapat peringkat kota serta usulan harga dari Mei 2024.
- **Bukti:** `data/wfp_food_prices_idn.csv.gz`: Cabai Rawit (semua), Bawang Merah, Beras, Bawang Putih berakhir 2024-05-15. Impor Bapanas bisa menutup sebagian wilayah saja.
- **Perbaikan terkecil:** tambah `stale: dataUsang(date)` di hasil kedua tool dan sebut di prompt.

### BUG-02 · HIGH · Persetujuan macet, tidak bisa ditolak · Confirmed (direproduksi) · ✅ SELESAI
- **Status (27 Des 2026):** ✅ diperbaiki lewat migrasi `0039_reject_closed_offer.sql`, diuji di `gate.test.ts` dan PostgreSQL 16 lokal. Migrasi sudah dijalankan di Supabase dan diuji manual oleh pemilik (pembeli `tidak_berminat`, Tolak berhasil).
- **Modul / komponen / kategori:** Persetujuan / `decideApproval`, trigger / Database
- **Lokasi:** `agent/approvals.ts:116`, `supabase/migrations/0025_decide_approval_tx.sql:46`, `0021_close_offers_not_interested.sql:4`
- **Aktual:** agen membuat draf, petani menandai pembeli "Tidak berminat". Trigger mengubah penawaran menjadi `ditolak`, approval tetap `pending`. Menekan Tolak menghasilkan 409 "Penawaran sudah berubah".
- **Seharusnya:** menolak selalu berhasil.
- **Akar masalah:** fungsi SQL mewajibkan penawaran masih `persetujuan` juga saat menolak.
- **Dampak:** run berstatus `awaiting_approval` selamanya dan dibuka lagi tiap kali halaman AI Agent dimuat.
- **Bukti:** PostgreSQL 16 lokal: `ERROR: offer_changed_before_decision`, approval `pending`, run `awaiting_approval`.
- **Perbaikan terkecil:** migrasi baru: bila `p_status = 'rejected'`, terima penawaran yang sudah `ditolak`.

### BUG-03 · HIGH · Draf dibuat, tetapi tidak pernah bisa disetujui · Confirmed (direproduksi) · ✅ SELESAI
- **Status (27 Des 2026):** ✅ `cekStok` dipasang di `createOfferDraft` dan saat menyimpan draf manual (`lib/prospek.ts`). Profil untuk agen kini memisahkan `stokSiapJualKg` (stok nyata) dari `perkiraanProfilKg`. Diuji di `gate.test.ts` dan `registry.test.ts`; belum diuji manual.
- **Modul / komponen / kategori:** Stok / `cekStok` vs `getFarmerProfile` / Business Logic
- **Lokasi:** `agent/tools/context.ts:110`, `lib/panen.ts:141`
- **Aktual:** tanpa lot, agen memakai perkiraan profil sebagai `estVolumeKg`; saat setuju, stok dianggap 0.
- **Seharusnya:** satu aturan stok dipakai dari draf sampai persetujuan.
- **Akar masalah:** dua definisi volume yang bisa dijual.
- **Dampak:** petani baru mentok di akhir alur. Jalur manual Jaringan Pembeli juga terkena.
- **Bukti:** "Stok siap jual Beras hanya 0 kg, penawaran 90.000 kg."
- **Perbaikan terkecil:** panggil `cekStok` di `createOfferDraft` agar agen langsung menyuruh mencatat panen.

### BUG-04 · HIGH · Petani menyetujui pesan yang tidak ditampilkan · Confirmed (kode), tampilan Partially Verified · ✅ SELESAI
- **Status (27 Des 2026):** ✅ kartu persetujuan menampilkan isi pesan. Diuji di `sambung.test.ts`; tampilan belum diuji manual.
- **Modul / komponen / kategori:** AI Agent / kartu Persetujuan / Frontend
- **Lokasi:** `components/ai-agent/sambung.ts:79`, `components/ai-agent/PanelAnalitik.tsx:32`
- **Aktual:** kartu hanya menampilkan pembeli, volume, komoditas, harga, harga minimal. `message` ikut di-hash tetapi tidak dirender.
- **Seharusnya:** semua yang disetujui terlihat.
- **Akar masalah:** baris kartu tidak memuat `p.message`.
- **Dampak:** persetujuan manusia, inti produk, tidak lengkap.
- **Bukti:** array `baris` berisi 3 entri.
- **Perbaikan terkecil:** tampilkan `p.message` di bawah tiga baris itu.

### BUG-05 · HIGH · Agen tidak ingat pertanyaan sebelumnya · Confirmed · ✅ SELESAI
- **Status (28 Des 2026):** ✅ agen menerima tanya-jawab maksimal 3 run dalam 30 menit terakhir milik petani yang sama. Diuji di `runner.test.ts`; belum diuji dengan Gemini nyata. Masih berlaku: `send_offer` hanya untuk draf dari run yang sama.
- **Modul / komponen / kategori:** AI Agent / `replay` / AI Agent
- **Lokasi:** `agent/runner.ts:51`, `api/handlers.ts:25`
- **Aktual:** riwayat model hanya berisi input run itu. API hanya menerima `inputText`.
- **Seharusnya:** jawaban lanjutan ("yang kedua saja") dipahami.
- **Akar masalah:** tidak ada tautan antar run.
- **Dampak:** agen diperintahkan bertanya balik saat nama pembeli ambigu, lalu lupa pertanyaannya. `send_offer` juga hanya melihat penawaran dari run yang sama.
- **Bukti:** `const history = [{ role: "user", parts: [{ text: input }] }]`.
- **Perbaikan terkecil:** sertakan input dan jawaban akhir beberapa run terakhir milik petani.

### BUG-07 · MEDIUM · Draf agen tidak dibatasi stok maupun komoditas pembeli · Confirmed (direproduksi) · ✅ SELESAI
- **Status (28 Des 2026):** ✅ SELESAI. Batas stok lewat BUG-03; komoditas draf harus sama dengan komoditas prospek.
- **Modul / komponen / kategori:** AI Agent / `createOfferDraft` / Business Logic
- **Lokasi:** `agent/tools/offers.ts:56`
- **Aktual:** draf 90.000 kg Beras ke pembeli Cabai, stok 0, berhasil (`ok: true`).
- **Seharusnya:** ditolak atau diperingatkan.
- **Akar masalah:** tidak ada pemeriksaan sebelum insert.
- **Dampak:** draf salah sasaran; baru gagal saat persetujuan.
- **Bukti:** tes reproduksi di salinan repo.
- **Perbaikan terkecil:** `cekStok` dan bandingkan `commodity` dengan prospek.

### BUG-08 · MEDIUM · Komoditas prospek teks bebas · Confirmed · ✅ SELESAI
- **Status (28 Des 2026):** form tambah dan Cari memakai pilihan komoditas profil, divalidasi di server action. Prospek lama berteks bebas tidak diubah. Belum diuji di browser.
- **Modul / komponen / kategori:** Jaringan Pembeli / form tambah dan Cari / Frontend
- **Lokasi:** `components/JaringanPembeli.tsx:564`, `lib/prospek.ts:147`
- **Aktual:** petani mengetik "cabai"; penawaran manual memakai teks itu; lot bernama "Cabai Merah Keriting".
- **Seharusnya:** pilihan dari daftar komoditas yang sama.
- **Akar masalah:** input bebas, cocokkan stok harus persis.
- **Dampak:** persetujuan ditolak "stok 0" walau barang ada.
- **Bukti:** `stokBebas` memakai nama persis (huruf kecil).
- **Perbaikan terkecil:** ganti input dengan `<select>` komoditas petani.

### BUG-09 · MEDIUM · Harga sepakat selalu harga tawar pembeli · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Penawaran, Laporan / `FormSepakat` / Business Logic
- **Lokasi:** `app/dasbor/laporan/page.tsx:16`, `app/dasbor/penawaran/page.tsx:24`, `components/penawaran/Penawaran.tsx:86`
- **Aktual:** dialog Sepakat hanya meminta tanggal. Nilai = `counter_price || price_per_kg`. Kartu negosiasi memang menulis bahwa harga tawar dipakai.
- **Seharusnya:** petani mencatat harga yang benar-benar disepakati.
- **Akar masalah:** tidak ada isian harga akhir.
- **Dampak:** bila akhirnya sepakat di harga lain, Laporan salah. Jalan memutar: catat balasan lagi.
- **Bukti:** kode di atas.
- **Perbaikan terkecil:** tambah isian harga di dialog, terisi harga tawar.

### BUG-10 · MEDIUM · Run bisa tertinggal `running` dan tampil "Selesai." · Confirmed (kode), kejadian Partially Verified · ✅ SELESAI
- **Modul / komponen / kategori:** AI Agent / runner, UI / Backend
- **Lokasi:** `components/ai-agent/AiAgent.tsx:133`, `app/api/runs/route.ts:4`
- **Aktual:** bila server berhenti di tengah (batas 300 detik), tidak ada yang menutup run. UI menulis "Selesai." untuk status apa pun selain gagal dan menunggu.
- **Seharusnya:** run lama ditandai gagal; status ditulis apa adanya.
- **Akar masalah:** tidak ada pemulihan.
- **Dampak:** petani mengira analisis beres; keputusan yang sudah diambil bisa tidak dijalankan.
- **Bukti:** cabang `else` berisi "Selesai.".
- **Perbaikan terkecil:** tampilkan "Belum selesai, coba lagi" untuk `running`.

### BUG-11 · MEDIUM · Estimasi gagal tanpa harga minimal, dan tanpa total rupiah · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** AI Agent / `estimate_net_return` / Business Logic
- **Lokasi:** `agent/tools/context.ts:41`, `agent/tools/ranking.ts`
- **Aktual:** komoditas di luar profil membuat seluruh peringkat galat. `volumeKg` diterima tetapi tidak dikalikan; prompt melarang model menghitung uang.
- **Seharusnya:** peringkat tetap keluar; total nilai dihitung server.
- **Akar masalah:** harga minimal dianggap wajib.
- **Dampak:** bertentangan dengan prompt "bebas menjual komoditas apa pun"; petani tidak mendapat perkiraan pendapatan total.
- **Bukti:** `getFarmerMinPrice` melempar galat.
- **Perbaikan terkecil:** harga minimal opsional; tambah `netTotal = netPerKg × volumeKg`.

### BUG-12 · MEDIUM · Menjanjikan harga grosir/produsen yang tidak ada · Confirmed ✅ SELESAI
- **Modul / komponen / kategori:** Analisis Pasar, AI Agent / judul dan saran cepat / Frontend
- **Lokasi:** `components/AnalisisPasar.tsx:190`, `components/ai-agent/AiAgent.tsx:21`, `agent/registry.ts:65`
- **Aktual:** 347.002 baris WFP semuanya `Retail`. "Grosir" = eceran × 0,8 (diberi label ASUMSI), produsen kosong. Tombol "Cek Harga Acuan" meminta harga produsen dan grosir, padahal agen tidak punya tool untuk itu.
- **Seharusnya:** teks hanya menyebut yang tersedia.
- **Akar masalah:** teks UI tertinggal dari data.
- **Dampak:** harapan salah.
- **Bukti:** hitungan kolom `pricetype`.
- **Perbaikan terkecil:** ubah dua teks itu.

### BUG-13 · MEDIUM · Penawaran disetujui tidak mengunci stok · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Penawaran / `muatPanen` / Business Logic
- **Lokasi:** `lib/panen.ts` (`muatPanen`, filter `kesepakatan`)
- **Aktual:** 100 kg bisa disetujui dan dikirimkan ke lima pembeli.
- **Seharusnya:** minimal petani diperingatkan.
- **Akar masalah:** alokasi hanya dari kesepakatan.
- **Dampak:** janji ganda. Kesepakatan kedua ditolak, sesudah pembeli menerima tawaran.
- **Bukti:** `.eq("status", "kesepakatan")`.
- **Perbaikan terkecil:** tampilkan "sedang ditawarkan X kg" saat menyetujui. Mengunci stok adalah keputusan produk.

### BUG-14 · MEDIUM · Tombol Setujui di Penawaran tanpa tanda bekerja · Confirmed (kode) · ✅ SELESAI
- **Modul / komponen / kategori:** Penawaran / `pindah` / Frontend
- **Lokasi:** `components/penawaran/Penawaran.tsx:125`
- **Aktual:** tidak ada status sibuk; untuk draf agen, aksi menunggu satu panggilan Gemini.
- **Seharusnya:** tombol nonaktif dan ada teks memproses.
- **Akar masalah:** tidak memakai `useTransition`.
- **Dampak:** klik ganda, pesan galat palsu pada klik kedua.
- **Bukti:** `async function pindah` tanpa state sibuk.
- **Perbaikan terkecil:** satu state `sibuk`.

### BUG-15 · MEDIUM · Data pengiriman selalu "-" · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Jadwal / persiapan dan pengiriman / Business Logic
- **Lokasi:** `lib/jadwal.ts:166`, `lib/jadwal.ts:239`
- **Aktual:** `storage`, `packing`, `grade`, `etaDate` diisi "-" dan tidak ada isian untuk mengubahnya.
- **Seharusnya:** asal diambil dari lot, atau kolomnya tidak ditampilkan.
- **Akar masalah:** nilai awal tidak pernah diperbarui.
- **Dampak:** "Lokasi Asal: -", "Estimasi Tiba: -" selamanya.
- **Bukti:** baris di atas.
- **Perbaikan terkecil:** sembunyikan kolom kosong.

### BUG-16 · MEDIUM · Label izin lokasi salah · Confirmed ✅ SELESAI
- **Modul / komponen / kategori:** Pengaturan / toggle / Frontend
- **Lokasi:** `components/Pengaturan.tsx:217`, `agent/tools/weather.ts:59`
- **Aktual:** judul "untuk ongkos kirim"; saklar hanya mematikan cuaca dan pin lahan. Ongkos tetap memakai kabupaten.
- **Seharusnya:** label sesuai efek.
- **Akar masalah:** teks.
- **Dampak:** petani salah paham soal privasi.
- **Bukti:** `privasi.lokasi` hanya dibaca di `weather.ts`.
- **Perbaikan terkecil:** "Izin lokasi untuk cuaca dan peta".

### BUG-17 · MEDIUM · Klaim publik tidak sesuai kode · Confirmed ✅ SELESAI
- **Modul / komponen / kategori:** Landing, Profil / teks / Frontend
- **Lokasi:** `app/page.tsx:375`, `app/page.tsx:446`, `components/profil/ProfilPetani.tsx:829`, `lib/prospek.ts:89`
- **Aktual:** (a) "penawaran hanya untuk pembeli berkontak": UI manual mengizinkan tanpa kontak (direproduksi), hanya agen yang menolak; (b) "hasil dan durasi tiap tool bisa dilihat": UI hanya menampilkan nama langkah; (c) "kontak dibagikan setelah persetujuan": tidak ada mekanisme berbagi.
- **Seharusnya:** klaim benar, terutama untuk penjurian.
- **Akar masalah:** teks tertinggal.
- **Dampak:** juri bisa mematahkan klaim.
- **Bukti:** `prospekDitawari` hanya menyaring `tidak_berminat`.
- **Perbaikan terkecil:** koreksi tiga kalimat.

### BUG-18 · LOW · Kebutuhan pembeli tidak bisa dicatat · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Jaringan Pembeli / tabel / Frontend
- **Lokasi:** `components/ProspekTersimpan.tsx:171`, `components/JaringanPembeli.tsx:576`
- **Aktual:** tidak ada isian harga dan tanggal kebutuhan; kolomnya tampil.
- **Seharusnya:** kolom disembunyikan bila kosong.
- **Akar masalah:** form dibuang, kolom tertinggal.
- **Dampak:** "Belum dicatat" permanen untuk prospek baru.
- **Bukti:** skema `Prospek` tanpa kedua field.
- **Perbaikan terkecil:** hapus kolom.

### BUG-19 · LOW · Wilayah di dialog Simpan Analisis mengikuti komoditas lama · Confirmed (kode) · ✅ SELESAI
- **Modul / komponen / kategori:** Analisis Pasar / modal / Frontend
- **Lokasi:** `components/AnalisisPasar.tsx:1022`, `:1039`
- **Aktual:** ganti komoditas di dialog, daftar wilayah tetap milik komoditas halaman.
- **Seharusnya:** daftar ikut berubah.
- **Akar masalah:** `select` tidak terikat state.
- **Dampak:** "Tidak ada data harga" yang membingungkan.
- **Bukti:** `d.banding.map`.
- **Perbaikan terkecil:** hapus pilihan komoditas, pakai komoditas aktif.

### BUG-20 · LOW · Teks dan angka kecil yang salah · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Jaringan Pembeli, Data Panen, Jadwal / teks / Frontend
- **Lokasi:** `components/JaringanPembeli.tsx:316`, `:462-466`, `components/DataPanen.tsx:663`, `lib/jadwal.ts:292`
- **Aktual:** "aplikasi ." (spasi sebelum titik); "Menampilkan N" tidak mengikuti filter; "registrasi platform" padahal tidak ada; semua lot "menunggu" dicap "Mendekati jadwal" walau masih berbulan-bulan.
- **Seharusnya:** teks sesuai data.
- **Akar masalah:** teks statis.
- **Dampak:** kebingungan ringan.
- **Bukti:** baris di atas.
- **Perbaikan terkecil:** koreksi teks.

### BUG-21 · LOW · "Selesai" pengiriman tanpa konfirmasi · Confirmed (kode) · ✅ SELESAI
- **Modul / komponen / kategori:** Jadwal / tombol Selesai / Frontend
- **Lokasi:** `components/JadwalPengiriman.tsx:760`
- **Aktual:** langsung diarsipkan, tidak bisa dibatalkan. "Konfirmasi Pembeli" dicentang oleh petani sendiri.
- **Seharusnya:** ada konfirmasi; label jujur.
- **Akar masalah:** tidak ada `confirm`.
- **Dampak:** salah klik permanen.
- **Bukti:** `onClick` langsung `setData`.
- **Perbaikan terkecil:** tambah `window.confirm`.

### BUG-22 · LOW · Tidak ada halaman galat; dua modal tidak bisa ditutup dengan Esc · Confirmed (kode) · ✅ SELESAI
- **Modul / komponen / kategori:** Dasbor, modal / Frontend
- **Lokasi:** `app/` (tidak ada `error.tsx`), `components/DataPanen.tsx:688`, modal tambah prospek
- **Aktual:** galat DB menampilkan halaman galat bawaan; modal memakai `div`.
- **Seharusnya:** pesan berbahasa Indonesia; `<dialog>` seperti di Penawaran.
- **Akar masalah:** belum dibuat.
- **Dampak:** UX dan aksesibilitas.
- **Bukti:** daftar file `app/`.
- **Perbaikan terkecil:** satu `app/dasbor/error.tsx`; ganti dua `div`.

### BUG-23 · LOW · Cari Maps: hasil lama dihitung sukses, tanpa saringan jenis · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** Jaringan Pembeli / `cariProspek` / Integration
- **Lokasi:** `lib/prospek.ts:300`, `:325`
- **Aktual:** `n` naik walau prospek sudah ada; semua hasil pencarian disimpan apa adanya.
- **Seharusnya:** bilang "tidak ada calon baru".
- **Akar masalah:** memeriksa `r.ok`, bukan `r.baru`.
- **Dampak:** kuota terpakai, daftar tampak tidak berubah.
- **Bukti:** `if (r.ok) n++`.
- **Perbaikan terkecil:** `if (r.ok && r.baru) n++`.

### BUG-24 · LOW · Membaca run butuh kunci Gemini · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** API / `getApi` / Backend
- **Lokasi:** `api/instance.ts:29`
- **Aktual:** `modelAgen()` dipanggil saat API dirakit; tanpa kunci, GET juga 500.
- **Seharusnya:** kunci hanya dibutuhkan saat menjalankan agen.
- **Akar masalah:** pemeriksaan terlalu awal.
- **Dampak:** riwayat tidak terbaca bila konfigurasi Gemini bermasalah.
- **Bukti:** `model: modelAgen()`.
- **Perbaikan terkecil:** `model: () => modelAgen()()`.

### BUG-25 · LOW · Kode mati dan dokumen usang · Confirmed · ✅ SELESAI
- **Modul / komponen / kategori:** repo / Database, dokumen
- **Lokasi:** `supabase/migrations/0001`, `0004`, `package.json:25`, `AGENTS.md:15`
- **Aktual:** `offers`, `buyers`, `outbox`, `send_offer_tx` tidak dipakai aplikasi; `maplibre-gl` tidak diimpor di mana pun; `AGENTS.md` menyebut kirim disimulasikan lewat `outbox` dan dasbor belum memakai data nyata.
- **Seharusnya:** sesuai kenyataan.
- **Akar masalah:** sisa desain lama.
- **Dampak:** membingungkan juri dan agen AI berikutnya.
- **Bukti:** pencarian seluruh `src` dan `scripts`.
- **Perbaikan terkecil:** hapus dependensi, perbarui dokumen; tabel dihapus nanti lewat migrasi baru.

### BUG-26 · MEDIUM · Keluar tidak mencabut sesi · Confirmed ✅ SELESAI
- **Modul / komponen / kategori:** Auth / `keluar` / Backend
- **Lokasi:** `app/masuk/actions.ts:94`
- **Aktual:** hanya menghapus cookie; token penyegar (30 hari) tetap sah.
- **Seharusnya:** sesi dicabut di Supabase.
- **Akar masalah:** `signOut` tidak dipanggil.
- **Dampak:** token yang sudah tersalin tetap bisa dipakai.
- **Bukti:** dua `jar.delete`.
- **Perbaikan terkecil:** panggil `auth.admin.signOut(token)` sebelum menghapus cookie.

### BUG-27 · HIGH · Agen beralih ke pembeli lain bila pembeli yang disebut tidak punya kontak · Confirmed (uji manual) · ✅ SELESAI
- **Status (28 Des 2026):** ✅ `list_buyers` kini juga mengembalikan `tidakBisaDitawari` beserta alasannya. Diuji di `gate.test.ts`; belum diuji dengan Gemini nyata.
- **Aktual:** petani menyebut "test bug 3" (tanpa kontak), agen menjawab soal "test 7".
- **Akar masalah:** pembeli tanpa kontak disaring dari hasil tool, jadi model tidak tahu pembeli itu ada.

### BUG-28 · HIGH · Harga "tidak tersedia" padahal ada di kota atau jenis lain · Confirmed (uji manual) · ✅ SELESAI
- **Status (28 Des 2026):** ✅ `get_price_snapshot` memeriksa kabupaten dan kota bernama sama serta jenis lain komoditas. Diuji di `tools.test.ts`; belum diuji dengan Gemini nyata.
- **Aktual:** "Harga Beras di Bogor" dijawab tidak tersedia; agen hanya mencari `BOGOR` + `Beras`.
- **Akar masalah:** pencocokan nama wilayah dan komoditas harus persis.

### INFO
- **INFO-01:** gerbang persetujuan, pengikatan hash, dan pemeriksaan kepemilikan adalah bagian terkuat. Pertahankan.
- **INFO-02:** cache analisis di memori (`lib/analisis.ts:62`) tidak pernah membuang entri lama. Aman pada beban ini.
- **INFO-03:** belum ada CSP.

---

## 21. Fitur Dummy, Asumsi, atau Simulasi

| Hal | Jenis |
|---|---|
| Susut 5%, faktor grosir 0,8, ongkos 300/1000/2000 per kg | ASUMSI (diberi label) |
| Pengiriman pesan | Manual lewat tautan; tidak ada kirim otomatis |
| Konten landing | Demonstrasi (dinyatakan di halaman) |
| `Pak Dedi (dummy)` di seed | Data contoh |
| Bukti pengiriman | Centang oleh petani, tanpa berkas |

## 22. Fitur Belum Diimplementasikan

Memori percakapan; pencarian pembeli oleh agen; pencocokan kebutuhan; verifikasi buyer; konfirmasi demand; portal buyer; kirim email/WhatsApp otomatis; balasan masuk; unggah foto bukti. Sebagian memang di luar lingkup lomba menurut `AGENTS.md`; jangan dikerjakan tanpa keputusan pemilik.

## 23. Flow yang Terputus

1. ✅ SELESAI: Penawaran ditutup trigger → approval menggantung (BUG-02).
2. ✅ SELESAI: Draf tanpa stok → tidak bisa disetujui (BUG-03).
3. ✅ SELESAI: Agen bertanya balik → jawaban kehilangan konteks (BUG-05).
4. Catatan Analisis Pasar → tidak dipakai agen.
5. Run terhenti → tidak pernah dilanjutkan (BUG-10).

## 24. Matriks Sinkronisasi

| Fitur | Frontend | Backend | Database | Agen |
|---|---|---|---|---|
| Profil, lahan | ya | ya | ya | baca |
| Panen dan stok | ya | ya | ya | baca; BUG-03 |
| Prospek | ya | ya | ya | baca sebagian |
| Cari pembeli | ya | ya | ya | tidak |
| Penawaran | ya | ya | ya | draf dan setuju |
| Negosiasi, kesepakatan | ya | ya | ya | tidak |
| Jadwal | ya | ya | JSON | tidak |
| Laporan | ya | ya | ya | tidak |

## 25. Prioritas Perbaikan

| Prioritas | Temuan |
|---|---|
| 1 Fundamental | BUG-02 ✅ SELESAI, 03 ✅ SELESAI, 01 ✅ SELESAI |
| 2 Fungsi inti | BUG-04 ✅ SELESAI, 05 ✅ SELESAI, 07, 10, 11 |
| 3 Integrasi dan konsistensi | BUG-08, 09, 13, 15 |
| 4 UI/UX | BUG-12, 14, 16, 17, 18, 19, 20, 21, 22, 23 |
| 5 Hardening | BUG-26, 24, 25, tes SQL, CSP |

Catatan: nomor BUG-06 sengaja tidak dipakai (digabung ke bagian 22 sebagai fitur belum ada).

## 26. Tahapan Penyelesaian

Tenggat di `AGENTS.md`: 6 Januari 2027, sekitar 10 hari lagi.

1. BUG-02, 03, 04, 01. Semuanya perubahan kecil; tambah satu tes untuk masing-masing.
2. BUG-12, 16, 17. Hanya teks, penting untuk penjurian.
3. BUG-05, 07, 14, 10.
4. Deploy, lalu jalankan alur penuh dengan Supabase, Gemini, BMKG, Apify nyata dan dua akun.
5. Sisanya bila sempat.

## 27. Kesimpulan Kesiapan

**Siap untuk demo terkendali** bila memakai komoditas yang datanya masih baru dan petani yang sudah punya lot "Siap Dijual". **Belum siap untuk petani nyata** sampai BUG-01 sampai 05 beres dan deployment diuji.

### Batas audit ini (belum seluruhnya selesai)

- Tidak ada uji di browser, dan tidak ada panggilan ke Supabase, Gemini, BMKG, atau Apify nyata.
- Dibaca hanya sebagian (lewat pencarian interaksi): `ProfilPetani.tsx`, landing page, `Peta.tsx`, `JadwalPengiriman.tsx`, `AnalisisPasar.tsx`, `Pengaturan.tsx`, form masuk.
- Tidak dibaca: `dunia.ts`, `efek.ts`, CSS, `Grafik.tsx`, `lib/settings.ts`, `lib/wilayah.ts`, `PilihDesa`, `PilihKomoditas`, skrip demo/agent/server lokal, isi file tes, sebagian besar `docs/`.
- Typo di bagian yang tidak dibaca mungkin terlewat.
