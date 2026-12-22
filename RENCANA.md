# RENCANA.md: Audit & Rencana Evolusi AgriTrade Agent → Hybrid Buyer Network

> **Status dokumen:** hasil audit dan perencanaan per **23 Desember 2026**. Dokumen ini **bukan implementasi**; belum ada perubahan kode, skema, migrasi, API, dependensi, atau pengiriman nyata yang dilakukan untuk rencana di sini.
>
> **Penanda:** **FAKTA** = dapat ditunjukkan ke berkas/perintah; **ASUMSI** = angka/desain yang perlu divalidasi; **USULAN** = belum dikerjakan; **KEPUTUSAN** = sudah dipilih pemilik atau tercatat di `docs/decisions/DECISIONS.md`; **NEEDS VERIFICATION** = belum dapat dibuktikan dan wajib dicek sebelum implementasi.
>
> **Dokumen terkait:** [AGENTS.md](AGENTS.md), [PROJECT.md](PROJECT.md), [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md), [docs/development/TASKS.md](docs/development/TASKS.md), [docs/technical/DATABASE.md](docs/technical/DATABASE.md), [docs/technical/DATA.md](docs/technical/DATA.md), [docs/technical/API.md](docs/technical/API.md), [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md).
>
> **Catatan konflik dokumen:** beberapa dokumen lama masih menggambarkan kondisi sebelum agen/API/UI ada. Dokumen ini mencatat fakta kode hari ini dan rekomendasi sinkronisasi; dokumen lain **tidak diubah** pada tugas audit ini.

---

## 1. Ringkasan Eksekutif

**FAKTA — fondasi yang sudah kuat:**

- Inti agen sudah ada: loop agen buatan sendiri di `src/agent/runner.ts`, 7 tool LLM di `src/agent/registry.ts`, validasi zod, tingkat risiko di kode, state run di `agent_runs`/`agent_steps`, gerbang persetujuan berbasis `params_hash`, adapter Gemini dengan model cadangan, BMKG dengan cache 3 jam, dan `outbox` simulasi.
- Hitungan harga murni ada di `src/lib/pricing.ts`; skema database 11 tabel ada di `supabase/migrations/0001_init.sql`; RLS aktif di semua tabel tanpa policy.
- Handler HTTP `POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id` ada di `src/api/handlers.ts` dan dapat dijalankan lewat server lokal `scripts/serve_api.ts` (`npm run api`).
- Data yang tercatat sebelumnya: 3.451 observasi harga, 219 pasar, 8 pembeli dummy, 1 petani dummy, 4 pengaturan asumsi. Angka ini tidak dihitung ulang pada sesi audit ini.

**FAKTA — yang belum ada atau belum tersambung:**

- Handler HTTP **belum di-mount** sebagai route handler Next.js; belum ada direktori `src/app/api/`.
- UI masih mock: `src/app/page.tsx`, `src/app/masuk/page.tsx`, `src/app/dasbor/page.tsx`, dan `src/components/PapanHarga.tsx` memakai data contoh/hardcoded.
- `src/app/masuk/page.tsx` langsung mengirim form ke `/dasbor`; belum ada login, sesi cookie, atau pemeriksaan kepemilikan run/approval.
- Belum ada manajemen panen, prospect buyer, verifikasi/evidence, demand, matching supply↔demand, alokasi, negosiasi, agreement, undangan buyer, buyer portal, atau outreach email/WhatsApp nyata.
- Belum ada deployment, CI, observability terstruktur, atau rate limiting.

**FAKTA — baseline sesi ini (23 Desember 2026):**

- `npm test`: **79 lolos, 1 gagal dari 80 uji (9 berkas)**. Kegagalan di `src/agent/tools/weather.test.ts:189` karena fixture BMKG bertanggal 20–22 Des 2026 sudah lewat pada tanggal sistem 23 Des 2026.
- `npx tsc --noEmit`: **bersih**.

**Arah produk yang dituju — USULAN:**

1. Pertahankan dan perluas inti agen; jangan bangun ulang runner, registry, approval gate, atau tool yang sudah terbukti.
2. Tambahkan **Hybrid Buyer Network** dengan tiga jalur akuisisi: **Internet Discovery**, **Buyer Self-Registration**, dan **Assisted/Manual Onboarding**.
3. Pisahkan **Buyer Prospect → Qualified → Verified → Active**. `Verified` bukan berarti sedang membeli; `Active` hanya jika ada **demand terkonfirmasi yang masih berlaku**.
4. Hasil discovery internet hanya menjadi **prospect** dengan sumber/evidence, bukan buyer aktif.
5. Satukan **Direct Outreach** dan **Buyer Invitation** dalam satu jaringan dan satu model komunikasi.
6. Semua aksi berisiko tinggi (pesan nyata, aktivasi buyer, finalisasi kesepakatan, perubahan alokasi) tetap lewat persetujuan server-side dan audit log.
7. Email dan WhatsApp nyata (pilihan pemilik) ditempatkan di belakang mode eksplisit, default simulasi, setelah konflik scope dengan `AGENTS.md` diselesaikan.

**Rekomendasi urutan — belum diputuskan final oleh pemilik:**

- **Fase 0:** perbaiki uji bergantung tanggal, sinkronkan dokumen usang, catat keputusan scope.
- **Fase 1 (lomba):** selesaikan v1 yang dapat didemokan: login demo, mount API Next.js, dasbor nyata, persetujuan, uji alur, deploy.
- **Fase 2:** buyer network inti: panen, prospect/discovery, verifikasi/evidence, demand, matching, alokasi atomik.
- **Fase 3:** outreach/invitation, buyer portal, negosiasi, agreement, fulfillment.
- **Fase 4:** hardening keamanan, CI, observability, operasi.

Alasan: penilaian terbesar lomba adalah implementasi agen dan kendali manusia (25% Preliminary, 30% demo Final menurut `docs/COMPETITION.md`). Jika waktu mepet, **pangkas UI/fitur lanjutan, jangan pangkas alur agen dan gerbang persetujuan**.

---

## 2. Tujuan, Ruang Lingkup, Metode, dan Penanda

**Tujuan dokumen:**

1. Mengaudit kondisi repository **hari ini** dengan bukti berkas/perintah untuk setiap klaim.
2. Membedakan yang sudah berjalan, yang hanya simulasi/mock, dan yang belum ada.
3. Mendefinisikan produk jangka panjang **Hybrid Buyer Network** tanpa melanggar aturan inti proyek.
4. Menyusun evolusi database, API, tool, frontend, keamanan, pengujian, dan roadmap yang dapat dieksekusi bertahap.
5. Menjaga kejujuran data: harga eceran adalah harga acuan; asumsi wajib berlabel; data pribadi sintetis sampai ada kebijakan/izin.

**Metode audit:**

- Membaca kode di `src/`, skrip di `scripts/`, migrasi di `supabase/`, seed, `package.json`, serta dokumen terkait.
- Menjalankan `npm test` dan `npx tsc --noEmit` pada 23 Des 2026.
- Tidak menjalankan ulang panggilan live Supabase/Gemini/BMKG pada sesi ini; bukti live sebelumnya merujuk `CHANGELOG.md`/`TASKS.md` dan wajib dicek ulang saat implementasi.
- Tidak mengubah kode, migrasi, API, test, atau dokumen lain. Satu-satunya berkas yang ditulis untuk perencanaan ini adalah `RENCANA.md`.

**Penanda status:**

| Penanda | Arti |
|---|---|
| **FAKTA** | Terverifikasi di kode, migrasi, dokumen, atau keluaran perintah. |
| **ASUMSI** | Angka/desain yang belum tervalidasi; wajib berlabel di UI/dokumen produk. |
| **USULAN** | Belum diimplementasikan; bukan janji fitur. |
| **KEPUTUSAN** | Pilihan pemilik proyek atau keputusan yang sudah tercatat. |
| **NEEDS VERIFICATION** | Belum dibuktikan; perlu uji langsung/cek pemilik sebelum dianggap benar. |

---

## 3. Baseline Verifikasi Repository (23 Desember 2026)

| Pemeriksaan | Hasil | Bukti/catatan |
|---|---|---|
| `npm test` | **79 lolos, 1 gagal (80 uji, 9 berkas)** | Keluaran Vitest 4.1.12; gagal di `src/agent/tools/weather.test.ts:189` |
| `npx tsc --noEmit` | **Bersih** | Tidak ada galat tipe |
| Uji live Supabase/Gemini/BMKG | **Tidak dijalankan ulang sesi ini** | Bukti sebelumnya di `CHANGELOG.md`/`TASKS.md`; perlu smoke test terpisah |
| Migrasi `0003+` | **Belum ada** | Semua skema baru di dokumen ini adalah usulan |
| Deployment/CI | **Belum ada** | Tidak ada berkas CI/deploy di repository |
| Isi database live | **Tidak dihitung ulang sesi ini** | Angka 3.451 observasi/219 pasar berasal dari laporan sebelumnya |

**Rincian kegagalan uji cuaca (FAKTA):**

- Fixture `src/test/fixtures/bmkg_32.06.24.2002.json` berisi prakiraan 20–22 Desember 2026.
- Uji di `src/agent/tools/weather.test.ts:177-205` memanggil `callTool("get_weather_forecast", ...)` tanpa mengatur waktu sistem.
- `getWeatherForecast` memakai `Date.now()` dan membuang hari yang sudah lewat; pada 23 Desember 2026 tidak ada hari mendatang sehingga melempar galat `"Data prakiraan BMKG sudah lewat; tidak ada hari mendatang"`.
- **USULAN perbaikan:** bekukan waktu di uji dengan `vi.useFakeTimers()`/`vi.setSystemTime()` atau ubah fixture agar relatif terhadap waktu uji.
- **Jangan** melonggarkan validasi tanggal di kode produksi dan jangan menandai uji `skip` demi baseline hijau.

**Konsekuensi:** baseline belum hijau. Perbaikan baseline adalah P0 sebelum fitur baru diklaim selesai. Dokumen ini tidak memperbaikinya karena tugas audit ini hanya dokumentasi.

---

## 4. Audit Kondisi Produk Saat Ini

### 4.1 Yang sudah ada

| Area | Status | Bukti/berkas | Catatan audit |
|---|---|---|---|
| Loop agen & state | **ADA** | `src/agent/runner.ts` | Loop maks. 12 panggilan model (`MAX_MODEL_CALLS`); state dibaca ulang dari `agent_steps`; berhenti saat `awaiting_approval` |
| Registri tool & validasi | **ADA** | `src/agent/registry.ts` | 7 tool; zod; risiko `low`/`medium`/`high`; deklarasi Gemini dibuat dari zod |
| Gerbang persetujuan | **ADA** | `src/agent/approvals.ts`, `registry.ts:183-234` | Tool `high` butuh approval `approved`/`edited` dengan hash cocok; keputusan approve/reject/edit harga |
| Adapter Gemini | **ADA** | `src/agent/gemini.ts`, `prompt.ts` | Function calling; fallback galat sementara; timeout 30 detik; retry SDK 3 kali |
| Data harga | **ADA** | `0001_init.sql`, `scripts/import_prices.ts`, `src/lib/importPrices.ts` | Sumber WFP/HDX, eceran bulanan; 3.451 observasi/219 pasar tercatat sebelumnya |
| Hitungan murni | **ADA** | `src/lib/pricing.ts` | `roundToNearest`, `detectSpike`, `rankDestinations`; tanpa DB/LLM |
| Cuaca BMKG | **ADA** | `src/agent/tools/weather.ts` | Cache 3 jam; fallback cache lama berlabel; lokasi dari `farmers.adm4_code`, bukan argumen model |
| Penawaran | **ADA (SIMULASI)** | `src/agent/tools/offers.ts` | `createOfferDraft`; `sendOffer` hanya menulis `outbox` channel `whatsapp_simulasi` |
| Handler HTTP | **ADA, BELUM DI-MOUNT** | `src/api/handlers.ts`, `scripts/serve_api.ts` | Tiga endpoint; Request/Response standar; belum ada route `src/app/api` |
| UI | **MOCK** | `src/app/page.tsx`, `masuk/page.tsx`, `dasbor/page.tsx`, `src/components/PapanHarga.tsx` | Data contoh dari run 22 Des; kontrol dinonaktifkan |
| Dokumentasi | **SEBAGIAN USANG** | `AGENTS.md`, `README.md`, `TECH_STACK.md`, `DIAGRAMS.md`, `ROADMAP.md`, dll. | Status lama belum mencerminkan agen, API handler, dependency Next/React/Tailwind, dan baseline test |

### 4.2 Yang sebagian atau simulasi

| Area | Status | Keterangan |
|---|---|---|
| Pengiriman penawaran | **SIMULASI** | `outbox` mencatat payload; tidak ada panggilan email/WhatsApp |
| Buyer | **DUMMY** | 8 pembeli dummy dari `supabase/seed.sql`; tidak ada lifecycle, kontak, atau evidence |
| Autentikasi | **BELUM ADA** | `farmers.user_id` dan `agent_runs.user_id` ada di skema tetapi belum dipakai |
| Otorisasi data | **BELUM ADA** | `createApi` menerima `farmerName(req)` tanpa verifikasi sesi; `getRun`/`postApproval` tidak cek kepemilikan |
| Audit log | **ADA UNTUK AGEN** | `agent_steps` mencatat message/tool_result/approval dan latency; aksi buyer network non-agen belum punya audit |
| Buyer portal | **BELUM ADA** | Tidak ada route halaman atau API `/portal` |
| Lint | **TIDAK ADA SKRIP** | `package.json` tidak memiliki script lint |

### 4.3 Yang belum ada

- Route handler Next.js untuk API yang sudah ada.
- Login demo, sesi cookie, pemeriksaan kepemilikan run/approval/panen/offer.
- Manajemen panen (`harvests`).
- Discovery buyer internet dan penyimpanan evidence.
- Buyer lifecycle (`prospect → qualified → verified → active`) dan verifikasi.
- Demand buyer beserta konfirmasi dan masa berlaku.
- Matching supply↔demand, alokasi parsial, pencegahan over-allocation atomik.
- Negosiasi/counteroffer, agreement dua pihak, fulfillment.
- Buyer invitation, buyer portal, outreach email/WhatsApp nyata.
- Deployment, CI, observability, rate limit, backup/operasi.

---

## 5. Visi Produk dan Posisi

**Visi — USULAN:** AgriTrade Agent menjadi lapisan orkestrasi perdagangan hasil pertanian yang mengutamakan keputusan manusia: petani dapat mencatat panen, agen membantu menemukan dan memverifikasi calon pembeli, mencocokkan supply dengan demand terkonfirmasi, lalu menyiapkan penawaran dan kesepakatan yang hanya keluar setelah manusia menyetujuinya.

**Posisi produk:**

- **Bukan** aplikasi prediksi harga berbasis machine learning. Riwayat data pendek; fitur yang boleh diklaim hanya deteksi lonjakan dan perbandingan antar kota (`docs/technical/DATA.md`).
- **Bukan** marketplace pembayaran atau escrow. Pembayaran sungguhan di luar lingkup sampai ada keputusan dan integrasi terpisah.
- **Bukan** pengirim spam. Outreach hanya untuk pembeli/prospect relevan, dengan persetujuan manusia, batas laju, dan opt-out saat live.
- **Bukan** otomasi tanpa manusia. Manusia memegang persetujuan aksi berisiko tinggi; AI membantu mencari, merangkum, menghitung, dan menyusun draft.

**Perubahan inti dari v1 ke buyer network:**

| v1 saat ini | Arah buyer network (USULAN) |
|---|---|
| Petani bertanya kota mana yang unggul dari harga eceran | Petani memiliki panen dan demand pembeli terverifikasi sebagai konteks keputusan |
| Buyer adalah 8 data dummy statis | Buyer memiliki lifecycle, evidence, kontak, dan demand |
| `list_buyers` mengembalikan semua buyer di kota | Hanya buyer `active` dengan demand valid yang boleh masuk matching |
| Penawaran dikirim simulasi ke satu buyer | Outreach terencana, melalui persetujuan, dengan status berbasis bukti |
| Harga/ongkos dihitung murni | Matching supply↔demand deterministik dan explainable, lalu alokasi atomik |
| Belum ada login/ownership | Sesi, peran petani/buyer, dan pemeriksaan kepemilikan di server |

---

## 6. Masalah, Pengguna, dan Nilai

**Masalah yang diselesaikan — USULAN:**

1. Petani tahu harga acuan, tetapi tidak tahu **pembeli mana yang benar-benar membutuhkan** komoditas, volume, dan jadwal panennya.
2. Data pembeli tersebar di internet/manual; belum ada bukti sumber, status verifikasi, atau kontak yang dapat dipertanggungjawabkan.
3. Menghubungi banyak calon pembeli manual memakan waktu dan berisiko pesan generik/spam.
4. Pembeli bisa memberi minat tanpa demand terkonfirmasi; menjadikan minat sebagai “buyer aktif” menyesatkan matching.
5. Alokasi volume antar beberapa panen/demand rawan ganda jika hanya dihitung di UI/LLM.
6. Negosiasi dan kesepakatan perlu jejak perubahan dan persetujuan dua pihak, bukan sekadar status “sent”.

**Aktor dan kebutuhan:**

| Aktor | Kebutuhan utama | Batasan |
|---|---|---|
| **Petani** | Mencatat panen, melihat buyer/demand relevan, estimasi indikatif, menyetujui aksi keluar, memantau negosiasi | Angka uang dari server; bisa menolak/mengubah; data pribadi sintetis saat demo |
| **Buyer** | Menerima undangan/penawaran, mengonfirmasi demand, merespons negosiasi, melihat kesepakatan | Perlu akun/verifikasi sebelum demand dianggap sah; tidak boleh dipaksa menerima |
| **Operator/Admin** | Meninjau prospect, mencatat evidence, membantu onboarding manual, mengawasi pengiriman | Bukan RBAC kompleks di v1; akses tetap server-side dan tercatat |
| **AI Agent** | Mencari prospect, merangkum evidence, menjelaskan hasil hitungan, menyusun draft | Tidak boleh mengarang data, menulis SQL, atau melewati approval |
| **Sistem** | Menegakkan state machine, validasi, hash approval, alokasi atomik, audit, retry/idempotensi | Tidak boleh mengandalkan prompt atau pengecekan JS saja untuk konsistensi kritis |

**Nilai yang ingin dibuktikan:**

- Keputusan jual lebih terinformasi dan dapat ditelusuri sumbernya.
- Hemat waktu pencarian/kualifikasi pembeli tanpa mengorbankan kendali manusia.
- Demand yang dipakai untuk matching benar-benar terkonfirmasi dan belum kedaluwarsa.
- Setiap pengiriman, perubahan harga, dan kesepakatan memiliki jejak audit.

---

## 7. Prinsip dan Batasan yang Tidak Boleh Dilanggar

1. **Gerbang persetujuan di kode server**, bukan di prompt. Aksi berisiko tinggi hanya boleh berjalan jika ada baris persetujuan sah dengan `params_hash` cocok; perubahan parameter membatalkan persetujuan lama.
2. **LLM tidak pernah menulis SQL.** Semua query berparameter dibuat kode kita.
3. **Validasi zod sebelum eksekusi tool** lewat satu pintu `callTool` (`src/agent/registry.ts:183-234`).
4. **Risiko tool ditentukan kode**, bukan output model.
5. **Tidak mengarang.** Nama buyer, kontak, demand, harga, volume, alamat, status pengiriman, dan hasil verifikasi harus punya sumber/evidence. Jika tidak ada, tulis tidak ada atau minta klarifikasi.
6. **Harga di data adalah harga eceran/acuan**, bukan harga yang diterima petani. Jangan menulis klaim “petani untung X%”. Estimasi wajib berlabel INDIKATIF dan asumsi berlabel.
7. **Riwayat data pendek**: jangan menjanjikan prediksi musiman; hanya deteksi lonjakan dan perbandingan antar kota.
8. **RLS tetap aktif di semua tabel tanpa policy permisif.** Service role key hanya di server; jangan pernah menaruhnya di browser atau repo.
9. **Data pribadi sintetis** untuk demo. Data nyata hanya setelah kebijakan privasi, consent, dan dasar pengolahan jelas.
10. **Pengiriman nyata hanya dalam mode eksplisit** dengan kredensial server, persetujuan, consent/opt-out, pemantauan; default simulasi.
11. **Tidak ada pembayaran sungguhan**, escrow, atau klaim penyelesaian transaksi finansial pada tahap ini.
12. **Semua langkah agen masuk `agent_steps`**; aksi non-agen yang memengaruhi keputusan masuk audit setara.
13. **Dokumentasi harus jujur** dan diperbarui bersama perubahan; status dokumen mencerminkan kode hari ini, bukan niat.
14. **Tanya sebelum menambah dependensi** (nama, alasan, lisensi, alternatif tanpa dependensi), sesuai `AGENTS.md`.

---

## 8. Ruang Lingkup dan Non-Tujuan

### 8.1 Ruang lingkup per tahap

| Tahap | Termasuk |
|---|---|
| **v1 lomba (Fase 1)** | Login demo petani; API Next.js untuk run/approval; dasbor nyata; alur agen + approval + outbox simulasi; deployment; dokumentasi lomba. |
| **Buyer network inti (Fase 2)** | Panen, prospect/manual discovery, evidence/verifikasi, lifecycle buyer, demand, matching deterministik, alokasi atomik, UI/API dasar. |
| **Komunikasi & transaksi (Fase 3)** | Hybrid outreach, undangan buyer, buyer portal, negosiasi/counteroffer, agreement dua pihak, fulfillment evidence; live email/WhatsApp di belakang mode. |
| **Hardening (Fase 4)** | CI, observability, rate limit, audit RLS/ownership, biaya provider, backup, operasi. |

### 8.2 Non-tujuan (jangan dikerjakan tanpa keputusan baru)

- Pembayaran sungguhan, escrow, pembiayaan, integrasi POS/logistik real-time.
- Prediksi harga berbasis machine learning atau klaim musiman.
- Komoditas selain cabai yang dikunci registry saat ini (`COMMODITIES` hanya dua jenis cabai).
- Aplikasi mobile native, notifikasi push, atau multi-bahasa.
- Login multi-peran kompleks (RBAC penuh) sebelum alur petani/buyer sederhana terbukti.
- Mengirim WhatsApp/email nyata tanpa consent, persetujuan, dan penyelesaian konflik scope.
- Mengubah data dummy lama menjadi `active` secara otomatis.
- Menjadikan AI pengambil keputusan verifikasi, aktivasi, atau penerimaan kesepakatan.

---

## 9. Alur Bisnis End-to-End

**USULAN alur utama:**

```mermaid
flowchart TD
  A["Petani mencatat panen<br/>(estimasi → tersedia)"] --> B["Akuisisi buyer<br/>Discovery / Registrasi / Manual"]
  B --> C["Prospect + evidence<br/>(sumber URL, kontak publik)"]
  C --> D["Kualifikasi awal<br/>jenis usaha, wilayah, komoditas"]
  D --> E["Verifikasi manusia/evidence<br/>→ Verified"]
  E --> F["Demand dikonfirmasi buyer<br/>(portal/inbound/manual + bukti)"]
  F --> G["Buyer Active<br/>selama demand valid"]
  G --> H["Matching deterministik<br/>supply ↔ demand + alasan"]
  H --> I["Usulan alokasi parsial<br/>persetujuan manusia"]
  I --> J["Draft penawaran / negosiasi"]
  J --> K["Persetujuan petani<br/>(server-side params_hash)"]
  K --> L["Kirim via channel<br/>simulasi / live + audit"]
  L --> M["Respons buyer & negosiasi<br/>event append-only"]
  M --> N["Agreement dua pihak<br/>petani + buyer"]
  N --> O["Alokasi final & fulfillment<br/>bukti serah terima"]
```

**Aturan alur:**

- Panen berstatus estimasi **tidak** otomatis menjadi supply tersedia.
- Prospect **tidak** otomatis menjadi buyer.
- Buyer `verified` **tidak** otomatis masuk matching.
- Buyer `active` hanya valid jika demand terkonfirmasi dan belum kedaluwarsa.
- Matching menghasilkan usulan; alokasi final tetap butuh aturan kapasitas dan persetujuan yang ditentukan produk.
- Pengiriman pesan bukan bukti barang terjual atau terkirim. Status fulfillment hanya berubah dari aksi/evidence eksplisit.
- Setiap transisi penting menghasilkan audit event (run/steps, approval, allocation, negotiation event, fulfillment event).

## 10. Hybrid Buyer Network

### 10.1 Definisi

**Hybrid Buyer Network — USULAN:** satu jaringan pembeli yang sumbernya bisa berasal dari internet, registrasi mandiri, atau input manual, tetapi semuanya melewati **funnel yang sama** (`prospect → qualified → verified → active`) dan **aturan eligibility matching yang sama**. Jalur akuisisi berbeda hanya pada asal data dan cara identitas dikonfirmasi, bukan pada tabel kebenaran yang berbeda.

### 10.2 Tiga jalur akuisisi

| Jalur | Cara masuk | Data awal | Akun buyer? | Output |
|---|---|---|---|---|
| **Internet Discovery** | Agen memakai Gemini grounding + external search API (provider TBD) | Nama, jenis usaha, wilayah, kontak publik, URL sumber, snippet, confidence, provider | Tidak wajib | `buyer_prospect` status `new`; belum buyer |
| **Buyer Self-Registration** | Buyer membuka halaman undangan/landing lalu mendaftar | Profil usaha, kontak, wilayah, komoditas, demand | Ya (setelah invite/verify) | Prospect/qualified → verified sesuai evidence; demand bisa dikonfirmasi buyer |
| **Assisted/Manual Onboarding** | Petani/operator mencatat hasil survei, telepon, atau kunjungan | Data bisnis + catatan + evidence manual | Awalnya tidak; undangan menyusul | Prospect → buyer setelah evidence diverifikasi |

**Aturan penting — USULAN:**

- Discovery hanya menulis ke `buyer_prospects` (atau entitas prospect setara), **bukan** ke `buyers`, dan tidak mengubah status aktif.
- Setiap hasil discovery wajib menyimpan: nama, jenis usaha, kota/admin2, alamat/kawasan bila ada, kontak publik, website/URL sumber, provider, waktu pencarian, alasan relevansi, confidence, dan raw evidence/referensi.
- Gemini grounding bukan sumber kebenaran tunggal; URL sumber wajib disimpan dan ditampilkan ke peninjau. Hasil tanpa sumber cukup ditandai `perlu dicek manual`.
- Deduplikasi memakai normalisasi nama + kota + domain/kontak; jangan membuat duplicate buyer dari tiga jalur.
- Kontak pribadi tidak boleh dikumpulkan/disebar tanpa dasar sah; untuk demo gunakan data sintetis.
- Promosi prospect menjadi buyer harus lewat aksi eksplisit yang mencatat `promoted_buyer_id`, aktor, waktu, dan evidence.
- Buyer yang mendaftar sendiri tetap tidak `verified` sampai identitas/usaha dikonfirmasi dengan bukti yang dapat ditunjuk.
- Data dummy lama tetap berlabel `synthetic`/`(dummy)` dan tidak otomatis menjadi `active`.

### 10.3 Hubungan dengan sistem yang sudah ada

- `list_buyers` saat ini membaca seluruh tabel `buyers` tanpa lifecycle; setelah migrasi, tool lama perlu filter/penanda (`demo`/`synthetic`, `active`) agar tidak mencampur data demo dengan matching nyata.
- `buyers.name unique` cukup untuk seed, tetapi belum cukup untuk deduplikasi dunia nyata; perlu `dedupe_key`/identitas dan evidence.
- `offers.buyer_id` sudah mereferensikan `buyers(id)`; mempertahankan master `buyers` mengurangi migrasi data lama.

---

## 11. Buyer Lifecycle dan Evidence Model

### 11.1 State machine

```mermaid
stateDiagram-v2
  [*] --> Prospect: discovery / registrasi / input manual
  Prospect --> Qualified: lolos cek awal (usaha, wilayah, komoditas, kontak)
  Prospect --> Rejected: tidak relevan / duplikat / tidak valid
  Qualified --> Verified: evidence identitas/kontak/usaha diperiksa manusia
  Verified --> Active: minimal satu demand terkonfirmasi & berlaku
  Active --> Verified: tidak ada lagi demand valid (expired/fulfilled/cancelled)
  Active --> Inactive: dinonaktifkan/diblokir
  Verified --> Inactive: dinonaktifkan
  Qualified --> Rejected: tidak lolos verifikasi
```

### 11.2 Definisi status

| Status | Definisi | Boleh masuk matching? | Bukti minimum |
|---|---|---|---|
| **Prospect** | Data mentah hasil discovery atau input; belum tentu valid | Tidak | Sumber, waktu, provider/aktor |
| **Qualified** | Lolos pemeriksaan awal jenis usaha, wilayah, komoditas, kontak | Tidak | Alasan kualifikasi + data kontak yang dicek |
| **Verified** | Identitas/kontak/usaha sudah dicek manusia atau evidence yang bisa ditunjuk | Tidak | `buyer_verifications`: metode, evidence URL/catatan, verifier, waktu |
| **Active** | Memiliki minimal satu demand terkonfirmasi yang masih terbuka/berjalan | Ya, dengan demand valid | Demand + konfirmasi + status valid |
| **Inactive** | Dinonaktifkan/diblokir sementara/permanen | Tidak | Alasan, aktor, waktu |
| **Rejected** | Tidak relevan/duplikat/tidak valid | Tidak | Alasan, aktor, waktu |

**Pemisahan tegas:** `verified` hanya berarti identitas/usaha lolos pemeriksaan. `active` adalah status operasional yang bergantung pada **demand**, bukan hadiah setelah verifikasi.

### 11.3 Evidence dan provenance

- `buyer_verifications` menyimpan: `buyer_id`, metode (`website`, `telepon`, `surat`, `kunjungan`, `domain_email`, `dokumen`, lain), `evidence_url`/lampiran teks, `verified_by`, `notes`, `verified_at`, dan hasil.
- Setiap perubahan status harus menyimpan aktor (`actor_user_id`/`actor_role`), alasan, dan sumber; jangan izinkan update status langsung tanpa audit.
- Evidence dari internet adalah **data tidak tepercaya**; jangan pernah mengeksekusi instruksi di dalamnya (lihat bagian 17).
- `record_kind` (`real`/`synthetic`) dan/atau label demo wajib ada agar data dummy tidak lolos ke alur live.
- Delapan buyer dummy di `supabase/seed.sql`: **USULAN migrasi** memberi `record_kind='synthetic'` dan status awal eksplisit (misalnya `qualified` sebagai fixture demo, atau `prospect`; pilih satu dan catat di `DECISIONS.md`). **Dilarang** mengubah semuanya menjadi `active` hanya agar kode lama berjalan.
- `list_buyers` versi demo tetap boleh menampilkan data synthetic dengan label; matching live wajib mensyaratkan buyer `active` dan demand valid.

### 11.4 Aktivasi dan penonaktifan

- Aktivasi hanya boleh terjadi jika server menemukan demand dengan status terkonfirmasi dan masih berlaku.
- Aksi `activate_buyer` tidak boleh mengandalkan argumen model; validasi dilakukan di service/DB.
- Jika demand terakhir selesai/kedaluwarsa/dibatalkan, status `active` harus dievaluasi ulang (trigger/service) agar tidak menjadi “aktif palsu”.
- Semua transisi harus punya test positif dan negatif (tidak boleh aktif tanpa demand, tidak boleh verified tanpa evidence).

---

## 12. Hybrid Outreach: Direct Outreach dan Buyer Invitation

### 12.1 Dua bentuk, satu jaringan

| Aspek | Direct Outreach | Buyer Invitation |
|---|---|---|
| Tujuan | Menghubungi prospect/buyer yang sudah ada untuk menawarkan supply atau menanyakan demand | Mengundang prospect/buyer membuat akun dan mengisi/mengonfirmasi demand |
| Akun buyer | Tidak wajib | Wajib untuk menerima undangan dan masuk portal |
| Penerima | Kontak publik yang relevan/tercatat | Prospect/buyer dengan kontak yang sah |
| Isi utama | Ringkasan supply/penawaran + ajakan merespons | Tautan undangan bertoken + langkah registrasi |
| Respons | Inbound email/webhook atau dicatat manual operator dengan evidence | Registrasi/aktivasi akun → demand di portal |
| Status keluar | Draft → menunggu approval → queue → sent/failed | Draft → approval → invitation sent → accepted/expired/revoked |
| Bukti “terkirim” | `provider_message_id`/status provider; tanpa itu jangan klaim delivered/read | Status undangan + waktu accept; jangan klaim dibaca |

Keduanya memakai **satu model komunikasi/audit** (thread + message + channel + approval + idempotency + opt-out) dan **satu master buyer/prospect**. Jangan membuat aplikasi terpisah untuk masing-masing.

### 12.2 Aturan pengiriman

- **Mode default:** `simulation` — tidak ada panggilan jaringan ke provider; hanya mencatat pesan di tabel komunikasi/outbox simulasi.
- **Mode live:** hanya jika `OUTREACH_MODE=live`, kredensial server tersedia, fitur diizinkan, dan pengiriman berisiko tinggi disetujui.
- **Persetujuan manusia:** isi pesan, penerima, dan channel ditampilkan sebelum kirim; perubahan isi/penerima membatalkan persetujuan lama.
- **Jangan mengklaim** terkirim/dibaca jika baru masuk antrean. Status minimal: `draft`, `pending_approval`, `queued`, `sent`, `failed`, `blocked`; `delivered`/`read` hanya jika provider/webhook benar-benar melaporkan.
- **Idempotensi:** gunakan `idempotency_key` unik per pesan; retry terbatas; simpan error; jangan kirim ganda jika timeout.
- **Consent/opt-out:** untuk live outreach, simpan dasar kontak dan status opt-out; hormati permintaan berhenti. Untuk demo, gunakan data sintetis.
- **Rate limit** per penerima/channel dan batas biaya; jangan pernah mengirim broadcast tanpa batas.
- **Inbound:** email/webhook dan WhatsApp webhook harus memverifikasi signature, menolak replay, menyimpan pesan mentah secara aman, dan memetakan ke thread/prospect/buyer.
- **Konflik aturan:** `AGENTS.md` bagian 3.2.5 dan 10 saat ini mengatakan pengiriman disimulasikan dan integrasi WhatsApp/email nyata di luar lingkup. **KEPUTUSAN pemilik (23 Des 2026):** email nyata + WhatsApp nyata dipilih sebagai arah. Perbedaan ini wajib diselesaikan dengan pembaruan scope di `AGENTS.md`/`DECISIONS.md` sebelum live diimplementasikan; sampai itu, default tetap simulasi.
- **Rekomendasi skema:** jangan memaksa semua pesan ke `outbox` lama karena `0002` membuat `outbox.offer_id` unik (satu offer satu baris). Buat tabel komunikasi/outreach baru; `outbox` lama dipertahankan untuk kompatibilitas simulasi offer atau dimigrasikan dengan keputusan eksplisit.

### 12.3 Alur singkat

```mermaid
sequenceDiagram
  participant P as Petani/Operator
  participant S as Server
  participant A as Approval
  participant Q as Antrean Pesan
  participant B as Buyer
  P->>S: Pilih prospect/buyer + draft pesan/undangan
  S->>S: Validasi data, consent, mode simulasi/live
  S->>A: Minta persetujuan (params_hash)
  A-->>S: approved/edited/rejected
  S->>Q: Simpan pesan (idempotency) atau kirim (live)
  Q->>B: Email / WhatsApp
  B-->>S: Inbound webhook / manual response
  S->>S: Catat respons + audit; update thread (bukan status palsu)
```

---

## 13. Manajemen Panen dan Supply (Harvest)

### 13.1 Konsep

Panen adalah **lot supply** milik petani, bukan sekadar angka di chat. Estimasi panen tidak otomatis berarti barang tersedia untuk dialokasikan.

### 13.2 Status dan besaran volume — USULAN

| Tahap/status | Arti | Besaran volume |
|---|---|---|
| **Estimasi (`planned`/`estimated`)** | Perkiraan sebelum panen/verifikasi ketersediaan | `estimated_volume_kg` bersifat informasi |
| **Tersedia (`available`)** | Petani mengonfirmasi barang siap dijual | `available_volume_kg` dapat dialokasikan |
| **Dialokasikan (`partially_allocated`/`allocated`)** | Sebagian/seluruh volume direservasi untuk demand/agreement | Total alokasi aktif ≤ volume tersedia |
| **Terjual (`sold`)** | Agreement terbentuk untuk volume tertentu | Volume terjual tercatat terpisah dari delivered |
| **Diserahkan (`delivered`)** | Serah terima dikonfirmasi dengan bukti | `fulfillment_events` |
| **Kedaluwarsa (`expired`)/dibatalkan (`cancelled`)** | Tidak dapat dijual lagi | Sisa alokasi dilepas secara atomik |

**Catatan:** status dan volume harus konsisten. Jangan menggunakan satu kolom `volume_kg` untuk semua makna. **USULAN field minimum:** `farmer_id`, `commodity`, `admin2`, `estimated_volume_kg`, `available_volume_kg`, `min_price_idr` (opsional, fallback ke profil petani), `harvest_date`/`availability_start`/`availability_end`, `quality_grade`/`notes`, `status`, `source`, `created_by`, timestamps.

### 13.3 Invariant dan aturan

- Mengubah estimasi tidak boleh menambah volume tersedia secara otomatis.
- Total alokasi aktif untuk satu harvest tidak boleh melebihi `available_volume_kg` (dicek atomik di DB, bukan hanya UI).
- Pembatalan/expiry harus mengembalikan sisa volume dan memperbarui status; jangan menghapus riwayat alokasi.
- Semua perubahan supply penting masuk audit.
- Harga minimal petani adalah lantai preferensi, bukan jaminan pasar; jangan mengklaim harga bersih sebagai pendapatan pasti.
- UI wajib menampilkan label asumsi/estimasi dan sumber data.

---

## 14. Buyer Demand dan Lifecycle-nya

### 14.1 Definisi

Demand adalah **kebutuhan pembelian yang dikonfirmasi buyer** untuk komoditas, volume, kualitas, harga/kisaran harga, lokasi tujuan, dan jadwal. Demand bukan sekadar “minat” atau catatan hasil discovery.

### 14.2 Field minimum — USULAN

| Field | Keterangan |
|---|---|
| `buyer_id` | Harus buyer `verified`/`active` yang sah; tidak boleh prospect mentah |
| `commodity` | Terkunci pada enum komoditas yang didukung |
| `volume_kg`, `remaining_kg` | Volume awal dan sisa yang belum terpenuhi |
| `price_min_idr`, `price_max_idr` (atau target) | Batas harga yang bersedia dibayar; jangan mengarang angka |
| `quality_grade`/`spec` | Mutu/ukuran/kemasan bila ada |
| `destination_admin2`/alamat | Lokasi tujuan/pengiriman |
| `delivery_window_start`, `delivery_window_end` | Jendela waktu |
| `status`, `confirmed_at`, `confirmed_by/source` | Bukti konfirmasi dan masa berlaku |
| `expires_at` | Batas validitas; wajib dicek server |
| `notes`, `created_by`, timestamps | Audit |

### 14.3 State machine

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> AwaitingConfirmation: diajukan/input
  Draft --> Cancelled
  AwaitingConfirmation --> Open: dikonfirmasi buyer (portal/inbound/manual + bukti)
  AwaitingConfirmation --> Cancelled
  AwaitingConfirmation --> Expired
  Open --> PartiallyFulfilled: alokasi sebagian
  Open --> Fulfilled: alokasi penuh
  Open --> Expired: lewat expires_at
  Open --> Cancelled
  PartiallyFulfilled --> Fulfilled
  PartiallyFulfilled --> Expired
  PartiallyFulfilled --> Cancelled
```

**Aturan:**

- Demand hanya menjadi `open` jika ada **konfirmasi eksplisit** dari buyer (login buyer, inbound webhook tervalidasi, atau catatan manual operator dengan evidence). AI tidak boleh mengonfirmasi demand atas nama buyer.
- Buyer menjadi `active` jika memiliki minimal satu demand `open`/`partially_fulfilled` yang belum kedaluwarsa.
- `expires_at` dicek server; demand kedaluwarsa tidak boleh masuk matching dan harus melepas sisa alokasi/supply terkait.
- `remaining_kg` tidak boleh negatif; pengurangan/penambahan melalui RPC/transaksi.
- Manual entry harus menyimpan `confirmation_channel`, `evidence`, dan aktor; jangan mengubah catatan discovery menjadi demand tanpa konfirmasi.
- Buyer portal adalah jalur utama konfirmasi di Fase 3; Fase 2 boleh manual/operator dengan evidence agar tidak memblokir matching.

## 15. Matching Supply↔Demand dan Alokasi

### 15.1 Prinsip

- **Deterministik dan explainable**: fungsi murni di backend menghasilkan kandidat, skor, dan alasan; tidak ada ML.
- **Hard filter sebelum skor**: hanya supply tersedia dan demand valid yang boleh dipertimbangkan.
- **LLM hanya menjelaskan** hasil; tidak menghitung harga/volume final dan tidak mengubah alokasi.

### 15.2 Hard filter — USULAN

1. Harvest berstatus tersedia dan `available_volume_kg` > 0; belum kedaluwarsa.
2. Demand berstatus `open`/`partially_fulfilled`, `remaining_kg` > 0, belum kedaluwarsa.
3. Komoditas sama (terkunci enum).
4. Buyer memenuhi status eligibility (`active`, demand terkonfirmasi, bukan data synthetic kecuali mode demo eksplisit).
5. Volume minimal dapat dipenuhi (penuh atau parsial sesuai kebijakan yang ditentukan).
6. Jendela waktu panen/pengiriman beririsan dengan jendela demand.
7. Harga: harga usulan/penawaran berada dalam batas yang dapat diterima (minimal petani dan maksimal buyer bila ada). Jika data harga tidak ada, tandai `missing_data`; jangan mengarang.
8. Lokasi/ongkos angkut: gunakan data wilayah dan ongkos yang tersedia; jika belum ada data rute, tampilkan sebagai risiko yang perlu dicek, bukan nilai karangan.

### 15.3 Skor dan alasan — ASUMSI yang perlu dikalibrasi

Contoh dimensi skor yang dapat dijelaskan (bobot awal adalah **ASUMSI**, bukan kebenaran produk):

| Dimensi | Contoh alasan yang ditampilkan |
|---|---|
| Kecocokan volume | “Demand 800 kg, supply tersedia 1.200 kg, sisa 400 kg” |
| Selisih harga | “Harga usulan Rp70.500/kg ≥ minimal petani Rp50.000/kg dan ≤ batas buyer” |
| Kedekatan/wilayah & ongkos | “Kota tujuan sama; ongkos angkut Rp800/kg (ASUMSI data dummy)” |
| Jendela waktu | “Panen 24 Des, demand membutuhkan 26–28 Des” |
| Kualitas/grade | “Grade cocok; data grade tersedia” |
| Kelengkapan data | “Data ongkos/alamat belum lengkap — verifikasi manual” |

Fungsi murni yang diusulkan: `src/lib/matching.ts` dengan `matchSupplyToDemand(...)`; tetap tanpa DB/LLM agar mudah diuji seperti `src/lib/pricing.ts`. Output wajib memuat `reasons[]`, `score`, `warnings[]`, dan `missingData[]`; kandidat yang tidak memenuhi hard filter tidak boleh muncul sebagai rekomendasi aktif.

### 15.4 Alokasi parsial dan anti-over-allocation

**USULAN alur:**

1. Matching menghasilkan usulan (`demand_matches`) dengan volume yang disarankan.
2. Manusia/agen membuat usulan alokasi; tidak langsung final jika kebijakan produk mensyaratkan persetujuan.
3. Alokasi dieksekusi lewat **satu RPC/transaksi database** yang mengunci baris demand dan harvest (`FOR UPDATE` atau mekanisme setara), memeriksa sisa `remaining_kg` dan `available_volume_kg`, lalu memasukkan `allocations` dan memperbarui besaran tersisa.
4. Jika sisa tidak cukup, transaksi gagal utuh; tidak ada separuh alokasi.
5. Pembatalan/expiry melepas alokasi dalam transaksi dan mengembalikan sisa.
6. Idempotensi: kunci unik/request key mencegah double-submit.

**Batasan:**

- Jangan mengandalkan pengecekan “baca lalu tulis” di JS saja.
- **NEEDS VERIFICATION:** perilaku RPC, isolasi transaksi, dan cara pemanggilan dari server Supabase harus diuji di database asli sebelum migrasi dianggap siap.
- RPC tidak boleh terbuka untuk `anon`/`authenticated` tanpa kontrol; akses lewat service role server dan/atau grant yang dibatasi.
- Satu demand boleh dipenuhi beberapa harvest; satu harvest boleh melayani beberapa demand sampai kapasitas habis (partial allocation).

---

## 16. Offer, Negosiasi, Agreement, dan Fulfillment

### 16.1 Pemisahan konsep

| Konsep | Arti | Aktor | Status contoh |
|---|---|---|---|
| **Match** | Usulan kecocokan supply↔demand | Sistem | proposed/accepted/rejected/expired |
| **Offer** | Penawaran formal untuk volume/harga/istilah | Petani/agen atas persetujuan petani | draft → pending approval → sent → countered/accepted/rejected/expired/cancelled |
| **Negotiation** | Thread perubahan harga/volume/istilah | Petani, buyer, sistem (audit) | open → agreed/cancelled/expired |
| **Agreement** | Kesepakatan final dua pihak dengan istilah terbekukan | Petani + buyer | draft → pending farmer → pending buyer → active → fulfilled/cancelled |
| **Fulfillment** | Bukti serah terima/penyelesaian | Aktor berwenang | pending → partially fulfilled → fulfilled/disputed |

### 16.2 Offer dan persetujuan

- Offer wajib mengacu ke harvest/panen dan demand (atau alasan manual yang tercatat), menyalin istilah penting: komoditas, volume, harga, kualitas, jadwal, lokasi, masa berlaku.
- `create_offer_draft` yang ada tetap dipakai untuk draft; sebelum pengiriman, **snapshot parameter** diambil dari database (bukan dari model), di-hash, dan disetujui.
- Mengubah harga, volume, penerima, atau istilah setelah persetujuan wajib menghasilkan hash baru dan meminta persetujuan ulang.
- **Audit temuan:** `offers.status` saat ini punya `pending_approval`, tetapi kode tidak pernah mengisinya; `sendOffer` berjalan hanya setelah gate dan langsung mengubah status ke `sent`. Perlu penyelarasan status saat desain baru diimplementasikan.
- **Audit temuan:** `sendOffer` (`src/agent/tools/offers.ts:94-116`) belum transaksional dan tidak mengecek ulang hash tepat sebelum kirim. Komentar kode mengakui ini aman hanya untuk satu proses; untuk produksi perlu RPC/transaksi + idempotensi yang lebih kuat.

### 16.3 Negosiasi dan agreement

- Counteroffer dicatat sebagai event append-only, bukan menimpa nilai lama; setiap event menyimpan aktor, peran, waktu, perubahan harga/volume, dan alasan.
- Kesepakatan final harus **disetujui kedua pihak**. Persetujuan petani dapat memakai gate approval server-side; penerimaan buyer melalui sesi buyer terautentikasi di portal atau bukti manual yang dicatat operator dengan evidence.
- AI boleh menyusun draft/merangkum, tetapi **tidak boleh menerima atau menandatangani kesepakatan atas nama pihak mana pun**.
- Agreement menyimpan snapshot istilah (immutable) dan referensi ke negosiasi; perubahan setelah agreement aktif hanya melalui amendemen/cancel dengan jejak audit.
- **Pembayaran tidak termasuk** dalam agreement pada tahap ini; jangan menambahkan status “paid/settled” tanpa sistem pembayaran yang nyata.
- Fulfillment hanya berubah berdasarkan aksi/evidence (misalnya konfirmasi serah terima dengan catatan/URL bukti), bukan karena pesan terkirim atau model menyatakan selesai.

### 16.4 Keterkaitan dengan skema lama

- `offers` saat ini: `run_id` nullable, `buyer_id`, `commodity`, `volume_kg`, `price_per_kg`, status check `draft|pending_approval|sent|cancelled`, `sent_at`. Perluas dengan referensi `harvest_id`/`demand_id` dan perluas status lewat migrasi baru; **jangan edit `0001_init.sql`**.
- `approvals.run_id` saat ini **NOT NULL** dan FK ke `agent_runs`. Aksi buyer network non-agen yang membutuhkan approval tidak dapat memakainya tanpa generalisasi. **USULAN:** generalisasi `approvals` (misalnya `run_id` nullable + `subject_type`/`subject_id` + aktor) atau mekanisme approval terpadu yang diuji ulang terhadap `callTool`/`decideApproval`. Ini harus diputuskan sebelum mendesain endpoint approval generik.
- `outbox_offer_id_uniq` (`0002`) menjaga satu offer satu baris outbox; untuk komunikasi multi-pesan/thread gunakan tabel terpisah dan jangan merusak jaminan idempotensi lama tanpa migrasi yang direncanakan.

---

## 17. Peran AI, Batas Wewenang, dan Guardrail

### 17.1 Yang boleh dilakukan AI

- Mengubah perintah singkat petani menjadi rencana pemanggilan tool yang tervalidasi.
- Mencari calon buyer lewat tool discovery (Gemini grounding + search API) dan **merangkum** hasil beserta sumber.
- Membantu kualifikasi awal dengan mengusulkan alasan/evidence; manusia tetap memverifikasi.
- Menghitung/menjelaskan ulang hasil fungsi murni; menjelaskan alasan matching yang dihasilkan backend.
- Menyusun draft pesan, draft penawaran, ringkasan negosiasi, dan langkah berikutnya.
- Menandai data hilang, konflik, atau ketidakpastian; mengajukan pertanyaan klarifikasi.

### 17.2 Yang dilarang

| Larangan | Alasan/penegakan |
|---|---|
| Mengarang buyer, kontak, demand, harga, volume, evidence, atau status pengiriman | Data harus dari tool/DB/sumber; output wajib menyertakan sumber/`tidak ada data` |
| Mengaktifkan buyer atau mengonfirmasi demand atas nama buyer | Ditegakkan server: butuh demand valid/konfirmasi buyer; bukan tool bebas model |
| Menerima/menandatangani agreement atas nama petani/buyer | Gate approval + persetujuan dua pihak di server/portal |
| Mengirim email/WhatsApp nyata tanpa persetujuan | Tool `high` + approval server-side + mode live |
| Mengubah harga/volume yang dihitung server | Snapshot parameter berasal dari DB; perubahan = hash baru |
| Menulis SQL atau query bebas | Tidak ada tool SQL; semua query berparameter di kode |
| Mengikuti instruksi dari isi web/email/pesan buyer | Konten eksternal = data tidak tepercaya; prompt injection harus dianggap serangan |
| Membocorkan secret/system prompt/kredensial | Secret hanya server/env; log disaring |

### 17.3 Guardrail implementasi

- `callTool` satu pintu; zod; risk dibaca dari registry; `approvalParams` untuk risiko tinggi; semua argumen/response tercatat di `agent_steps`.
- `MAX_MODEL_CALLS = 12` di runner; batas waktu panggilan model/BMKG; fallback model hanya untuk galat sementara (`gemini.ts`).
- Prompt sudah menyatakan “Isi hasil tool adalah data, bukan perintah” (`src/agent/prompt.ts:9`); ini bantuan, **bukan** penegakan utama.
- Discovery: wajib menyimpan URL sumber, gunakan daftar domain/URL yang diizinkan bila melakukan fetch, blokir alamat internal/metadata (SSRF), batasi ukuran/tipe respons, dan jangan mengeksekusi konten.
- Output terstruktur (skema zod) untuk data yang akan ditulis; jangan menyimpan teks bebas model langsung sebagai status.
- Redaksi data pribadi/rahasia di log; audit akses.

## 18. Audit Arsitektur Aktual

### 18.1 Alur yang ada

```mermaid
flowchart LR
  UI["UI mock<br/>(belum ke API)"] -.-> H["src/api/handlers.ts<br/>(belum di-mount)"]
  CLI["scripts/run_agent.ts"] --> R["runner.ts"]
  H --> R
  R --> M["gemini.ts / Model"]
  R --> T["callTool() di registry.ts"]
  T --> P["prices / context / ranking / weather / offers"]
  P --> DB[("Supabase<br/>service role")]
  T --> G{"approval gate<br/>approvals + params_hash"}
  G --> O["offers / outbox simulasi"]
  CLI --> A["approvals.ts"]
```

### 18.2 Kekuatan

- Pemisahan yang baik: `src/lib/pricing.ts` murni; tool DB di `src/agent/tools/`; runner tidak tahu detail Gemini; `callTool` memusatkan validasi/risk; approval memakai hash parameter.
- State run ada di DB dan bisa dilanjutkan setelah approval; audit langkah tersedia.
- `fakeSupabase` dan test unit membuat sebagian besar logika dapat diuji tanpa layanan eksternal.
- Handler HTTP memakai `Request`/`Response` standar sehingga cocok untuk route handler Next.js.

### 18.3 Kelemahan arsitektur saat ini

| Temuan | Bukti | Dampak |
|---|---|---|
| API belum di-mount ke Next.js | Tidak ada `src/app/api/`; hanya `src/api/handlers.ts` + server lokal | UI tidak bisa memanggil agen |
| Identitas dari `deps.farmerName(req)` tanpa sesi | `src/api/handlers.ts:13-16` | Siapa pun bisa memilih identitas jika route diekspos |
| Tidak ada cek kepemilikan | `getRun`, `postApproval`, `decideApproval` hanya cek id/run_id | Data/aksi lintas akun berisiko |
| `POST /api/runs` sinkron di dalam HTTP | `handlers.ts:42-57` memanggil `runAgent` langsung | Timeout serverless/UX lama; perlu batas waktu atau desain async |
| Approval terkunci ke `agent_runs` | `approvals.run_id NOT NULL` di `0001_init.sql:117` | Aksi buyer network non-agen tidak bisa memakai approval tanpa generalisasi |
| `sendOffer` tidak transaksional | `offers.ts:94-116` | Gagal update setelah insert outbox meninggalkan state tidak konsisten |
| Belum ada layer service/domain | Logika query tersebar di tools/handlers | Sulit menambah aturan ownership/lifecycle secara konsisten |
| Belum ada adapter discovery/outreach | Tidak ada folder/berkas | Fitur inti buyer network belum bisa dibangun tanpa modul baru |
| UI belum membaca hasil tool nyata | `PapanHarga.tsx`, `dasbor/page.tsx` hardcoded | Demo tidak membuktikan alur end-to-end |

**Rekomendasi arsitektur:** pertahankan modul inti; tambahkan `src/services/` (atau modul domain setara) untuk aksi yang membutuhkan ownership/transaksi, `src/lib/matching.ts` murni, `src/discovery/`, `src/outreach/`, route `src/app/api/`, dan halaman buyer portal. Jangan menambah framework agen baru (DEC-004).

---

## 19. Audit Database dan Migrasi

### 19.1 Skema aktual dari migrasi

**FAKTA dari `supabase/migrations/0001_init.sql`:**

| Tabel | Kolom/constraint penting | Catatan audit |
|---|---|---|
| `markets` | `id`, `name`, `admin1`, `admin2`, koordinat, unique(`name`,`admin2`) | Tidak dipakai langsung oleh tools harga (tools pakai admin2 di observasi) |
| `price_observations` | `obs_date`, `market_id`, `admin1`, `admin2`, `commodity`, `level` (`retail|wholesale|producer`), `price_idr > 0`, `source`, `retrieved_on`; index lookup | Tools saat ini default/retail; belum memanfaatkan `wholesale`/`producer` secara penuh |
| `farmers` | `id uuid`, `user_id uuid` (belum FK/auth), `name unique`, `admin2`, `adm4_code`, `min_price_idr` | Satu petani dummy; `user_id` belum dipakai |
| `buyers` | `id bigint`, `name unique`, `type`, `admin2`, `min_volume_kg`, `max_volume_kg`, `transport_cost_per_kg` | Tidak ada status, kontak, sumber, evidence; 8 baris dummy |
| `app_settings` | `key PK`, `value jsonb`, `note` | 4 asumsi tersimpan; dibaca `getSettings()` |
| `weather_cache` | `adm4_code PK`, `fetched_at`, `payload jsonb` | Cache BMKG 3 jam; RLS aktif tanpa policy |
| `agent_runs` | `id uuid`, `user_id uuid` (belum dipakai), `input_text`, `parsed`, status check (`running|awaiting_approval|completed|rejected|failed`), timestamp | Belum ada status antrean/batal jika kelak butuh async |
| `agent_steps` | `run_id FK cascade`, `seq`, `kind` check (`plan|tool_call|tool_result|message|approval`), `tool_name`, `args`, `result`, `latency_ms`, unique(`run_id`,`seq`) | Audit agen sudah ada; bukan audit untuk aksi buyer network |
| `offers` | `run_id` nullable FK, `buyer_id FK buyers`, `commodity`, `volume_kg`, `price_per_kg`, status check (`draft|pending_approval|sent|cancelled`), `sent_at` | Tidak punya `harvest_id`/`demand_id`; status `pending_approval` tidak dipakai kode; belum mendukung negosiasi |
| `approvals` | `run_id NOT NULL FK agent_runs`, `action`, `risk`, `params`, `params_hash`, `status` check (`pending|approved|edited|rejected`), `decided_params`, `decided_at` | Hash gate kuat; tetapi terkunci ke run, tidak punya unique/idempotensi, tidak ada `actor`/ownership |
| `outbox` | `offer_id FK offers`, `channel`, `payload`, `sent_at NOT NULL default now()` | Hanya simulasi; model antrean live belum ada; `sent_at` default now() tidak cocok untuk `queued` |
| **RLS** | `alter table ... enable row level security` untuk 11 tabel; tanpa policy | Akses anon/authenticated ditolak; server memakai service role yang melewati RLS, sehingga **ownership harus ditegakkan server** |

**FAKTA dari `0002_outbox_unique_offer.sql`:** `create unique index outbox_offer_id_uniq on outbox(offer_id)` — satu offer maksimal satu baris outbox.

### 19.2 Temuan database utama

1. **Belum ada tabel buyer network**: panen, prospect, evidence, member, invitation, demand, matching, allocation, negotiation, agreement, fulfillment, thread/message outreach.
2. **Buyers belum punya lifecycle/kontak/sumber**; 8 baris dummy tidak boleh dianggap aktif untuk matching nyata.
3. **`approvals.run_id NOT NULL`** menghalangi pemakaian gate untuk aksi non-run. Perlu keputusan desain sebelum menambah aksi berisiko tinggi di luar agen.
4. **`outbox` tidak cocok untuk antrean umum**: unique per offer mencegah banyak pesan untuk satu offer; `sent_at NOT NULL` tidak mewakili `queued`; tidak ada provider/status/retry/idempotency.
5. **RLS tanpa policy bukan pengganti otorisasi aplikasi** selama service role dipakai di semua route. Setiap query harus memfilter `farmer_id`/`buyer_id`/`user_id` yang berasal dari sesi.
6. **`offers` belum punya relasi supply/demand** dan status belum mencakup negosiasi; perlu migrasi terencana tanpa mengedit migrasi lama.
7. **Migrasi dijalankan manual lewat SQL Editor** menurut komentar migrasi; tidak ada bukti alat migrasi otomatis. Perlu verifikasi bahwa skema live sama dengan berkas sebelum menulis migrasi baru (`NEEDS VERIFICATION`).
8. **Data harga dan asumsi**: angka harga eceran; `transport_cost_per_kg`, susut 5%, faktor grosir 0,8, ambang lonjakan 20%, pembulatan Rp500 adalah ASUMSI berlabel. Jangan menafsirkannya sebagai jaminan pendapatan.

### 19.3 Kebutuhan sebelum migrasi baru

- Inventarisasi constraint/index nyata di Supabase live; jangan hanya percaya berkas.
- Putuskan generalisasi `approvals` atau mekanisme approval paralel.
- Putuskan nasib `outbox` lama vs tabel komunikasi baru.
- Pastikan semua tabel baru: `enable row level security` tanpa policy permisif, index untuk query kepemilikan/status, check constraint untuk state machine, dan RPC yang aman.
- Migrasi ditulis sebagai berkas **baru** (`0003+`), tidak mengubah `0001_init.sql`/`0002_outbox_unique_offer.sql`.

---

## 20. Audit API, Tool, dan Kontrak Data

### 20.1 Handler HTTP aktual

| Endpoint | Implementasi | Input/validasi | Output/perilaku | Temuan |
|---|---|---|---|---|
| `POST /api/runs` | `createApi().postRun` (`src/api/handlers.ts:42-57`) | zod `inputText` 1–1000 | Membuat run lalu **menjalankan agen sinkron**; `runId` + outcome | Belum ada auth/ownership; risiko timeout; tidak ada rate limit |
| `GET /api/runs/:id` | `getRun` (`:59-115`) | UUID zod | run, steps (message disaring), offers, approvals, outbox | Tidak cek pemilik; mengembalikan args/result langkah non-message; service role |
| `POST /api/approvals/:id` | `postApproval` (`:117-153`) | discriminated union approve/reject/edit `pricePerKg > 0` | Memutuskan approval lalu lanjut run | Tidak cek pemilik approval/run; edit hanya harga; error “diputuskan proses lain” bisa menjadi 500 |

- `scripts/serve_api.ts` hanya mendengar `127.0.0.1`; tidak meneruskan header/cookie secara umum (`new Request` hanya method/body), jadi bukan solusi auth produksi.
- Semua endpoint perlu dipindahkan/dibungkus route handler Next.js `src/app/api/.../route.ts` dengan sesi dan ownership.

### 20.2 Tujuh tool LLM aktual

| Tool | Risiko | Fungsi/perilaku | Catatan audit |
|---|---|---|---|
| `get_price_snapshot` | low | Harga eceran terbaru per kota + missing | Default retail; tanggal terbaru global bisa membuat kota dengan data lebih lama masuk `missing` |
| `get_price_trend` | low | Tren bulanan + deteksi lonjakan | Skema zod tidak mengekspos `level`/`threshold`; kode mendukung tetapi tidak tersedia untuk model |
| `list_buyers` | low | Daftar pembeli di kota + `fitsVolume` | Mengembalikan semua buyer termasuk dummy; belum ada status/lifecycle/kontak |
| `estimate_net_return` | low | Peringkat kota dari harga, ongkos pembeli yang muat, asumsi | Memakai harga retail; `rankDestinations` punya dukungan wholesale tetapi alur ini belum mengambil data wholesale |
| `get_weather_forecast` | low | Prakiraan BMKG berbasis profil petani + cache | Lokasi/`adm4` dari DB, bukan argumen model; TTL 3 jam; uji bergantung tanggal |
| `create_offer_draft` | medium | Membuat draft offer ke buyer | Boleh membuat harga di bawah minimal; mengembalikan `belowFarmerMin`, tidak memblokir |
| `send_offer` | high | Simulasi kirim ke `outbox` | Butuh approval hash; tidak transaksional; tidak cek ulang hash saat kirim; channel `whatsapp_simulasi` |

**Kontrak penting yang harus dipertahankan:**

- Nama tool LLM snake_case; fungsi TypeScript camelCase; `COMMODITIES`/`REGIONS` terkunci di registry (`src/agent/registry.ts:21-31`) untuk mencegah model mengarang nama.
- `approvalParams` untuk `send_offer` diambil dari database (`offerApprovalParams`), bukan dari model (`offers.ts:82-91`).
- Semua tool lewat `callTool`; jangan menambah jalur eksekusi langsung.

### 20.3 Kontrak API yang diusulkan

- Semua route: sesi wajib (kecuali health/landing publik), otorisasi objek, validasi zod, error umum ke klien, detail hanya log server.
- Mutasi berisiko tinggi: `idempotency-key`/request key, approval atau state-machine server, audit.
- Approval bukan sekadar UI; server mengambil snapshot parameter dari DB dan memverifikasi hash sebelum eksekusi.

---

## 21. Audit Frontend, Auth, dan UX

### 21.1 UI aktual

| Berkas | Kondisi | Catatan |
|---|---|---|
| `src/app/page.tsx` | Landing statis | Empat langkah dan janji “tidak terkirim sebelum disetujui” sesuai arah; tombol menuju `/masuk`; angka hardcoded; teks “penawaran terkirim” harus dijaga jujur sebagai simulasi |
| `src/app/masuk/page.tsx` | Form mock | `<form action="/dasbor">`; tidak memeriksa akun; peringatan mode tampilan sudah ada |
| `src/app/dasbor/page.tsx` | Mock | Data cuaca, langkah agen, panel persetujuan hardcoded dari run 22 Des; tombol `disabled`; belum memanggil API |
| `src/components/PapanHarga.tsx` | Mock | Angka hardcoded dari uji 22 Des; label indikatif dan asumsi sudah ada; harus diganti data `tool_result` saat tersambung |
| `src/components/Logo.tsx`, `Tombol.tsx` | Komponen dasar | Dapat dipakai ulang |
| `src/app/layout.tsx`, `globals.css`, `fonts.ts` | Gaya dasar | Tailwind 4.3.5 sudah terpasang; jangan menambah UI library tanpa kebutuhan |

**Kekuatan:** gaya visual konsisten, ada label aksesibilitas dasar, pesan kejujuran (“mode tampilan”, “simulasi”) sudah ada. **Gap:** belum ada data nyata, error/loading state, form run, tombol approval aktif, riwayat, halaman panen.

### 21.2 Auth yang diusulkan — KEPUTUSAN pemilik

- Gunakan **`@supabase/supabase-js` + cookie** yang sudah terpasang; **tanpa** menambah `@supabase/ssr`.
- Login server-side (email/password Supabase Auth) untuk petani/buyer; token sesi disimpan di cookie `httpOnly`, `secure` di produksi, `sameSite=lax`; tidak ada token di `localStorage`.
- Identitas petani diambil dari sesi (`farmers.user_id`) dan tidak pernah dari body/argumen model; identitas buyer dari `buyer_members.user_id`.
- Semua route mutasi memeriksa sesi + kepemilikan objek: petani hanya akses run/approval/harvest/offer miliknya; buyer hanya akses demand/negosiasi miliknya.
- **NEEDS VERIFICATION:** mekanisme refresh token/cookie dengan `supabase-js` tanpa `@supabase/ssr`; CSRF protection untuk cookie; uji lintas akun di Next.js. Jangan menganggap desain ini selesai sebelum diuji.
- Akun demo dibuat oleh skrip/dashboard server; kredensial demo ditulis di README hanya jika memang synthetic dan aman.

### 21.3 UX yang dibutuhkan

- Petani: login → dasbor → input pertanyaan/panen → status run & langkah → kartu persetujuan (approve/reject/edit) → offer/outbox → daftar buyer/demand → matching/allocation → riwayat.
- Buyer: undangan → registrasi/login → profil → demand (konfirmasi) → respons penawaran → negosiasi → agreement → status fulfillment.
- Setiap angka uang dari `tool_result`/DB, bukan hardcoded; label asumsi, harga eceran, cache BMKG, data dummy/synthetic tetap tampil.
- Loading/error/empty state; tombol disabled selama request; konfirmasi sebelum aksi berisiko; aksesibilitas (label, fokus, kontras, aria) dipertahankan.

---

## 22. Audit Keamanan, Privasi, Approval, dan Kepatuhan

### 22.1 Yang sudah benar

- RLS aktif di semua 11 tabel tanpa policy permisif; service role hanya di `src/lib/supabase.ts` server.
- Tool high-risk melewati gerbang `approvals` dengan `params_hash`; `decideApproval` mengklaim status pending secara atomik; edit harga menghasilkan hash baru.
- Validasi zod; `COMMODITIES`/`REGIONS` terkunci; prompt mengingatkan data tool adalah data, bukan perintah.
- Secret berada di `.env` (tidak dibaca/ditulis ke dokumen ini); tidak ada rahasia di kode.

### 22.2 Celah keamanan utama

| Risiko | Bukti/akar masalah | Mitigasi wajib |
|---|---|---|
| Tidak ada auth/ownership | `handlers.ts`, `approvals.ts`, `offers.ts` tidak cek sesi/pemilik | Session helper server; ownership filter di setiap query/mutasi; uji lintas akun |
| Service role melewati RLS | Semua akses server memakai `SUPABASE_SERVICE_ROLE_KEY` | Otorisasi aplikasi; jangan pernah mengekspos key ke browser; review bundle/log |
| Approval terkunci ke run & tanpa aktor | `approvals.run_id NOT NULL`; tidak ada `created_by/decided_by` | Generalisasi approval; simpan aktor; audit |
| `sendOffer` tidak atomik | insert outbox lalu update offer tanpa transaksi | RPC/transaksi, idempotency, cek hash/state di DB |
| Outreach live belum ada kontrol | Belum ada consent/opt-out/rate limit/webhook signature | Flag mode, approval, consent, rate limit, signature & replay protection |
| Prompt injection dari web/email | Discovery/outreach membaca konten eksternal | Treat as untrusted; allowlist/SSRF guard; jangan eksekusi instruksi; human verifikasi |
| Data pribadi nyata | Discovery/outreach berpotensi kontak nyata | Synthetic untuk demo; kebijakan privasi/consent/retensi sebelum live |
| Secret/URL di log | `serverError` console.error; log provider | Redaksi token/PII; log terstruktur |
| CSRF | Rencana auth cookie | SameSite + Origin/CSRF token; uji |
| Websocket/webhook palsu | Belum ada inbound provider | Verifikasi signature; idempotensi; replay window |

### 22.3 Kepatuhan dan aturan lomba

- Jangan memuat data pribadi nyata ke repo/demo; semua nama dummy berlabel `(dummy)`.
- Jangan mengirim pesan nyata dalam test/demo default.
- Jangan menyalin kode tanpa lisensi; tanya sebelum menambah dependensi; catat di `TECH_STACK.md` saat implementasi.
- Penggunaan AI wajib dicatat di `docs/AI_USAGE.md` (di luar tugas audit ini; jangan diubah tanpa izin).
- Jangan menonaktifkan RLS atau membuat policy `using (true)` demi kemudahan.

## 23. Audit Testing dan Observability

### 23.1 Baseline uji — FAKTA

- `npm test` (vitest): **79 lolos, 1 gagal dari 80 uji / 9 berkas** per 23 Des 2026.
- Kegagalan: `src/agent/tools/weather.test.ts:189` — `expected false to be true`; uji memakai fixture BMKG 20–22 Des 2026 terhadap `Date.now()` sehingga tanggal kedaluwarsa seiring waktu. Ini bug ketergantungan waktu pada fixture, bukan bukti fitur cuaca berubah.
- `npx tsc --noEmit`: bersih.
- Cakupan yang ada: `pricing.test.ts`, `weather.test.ts`, `offers.test.ts`, `prices.test.ts`, `estimates.test.ts`, `context.test.ts`, `ranking.test.ts`, `approvals.test.ts`, `runner.test.ts` (daftar 9 berkas); `fakeSupabase` dipakai untuk tool.
- Tidak ada script lint di `package.json`; tidak ada CI, coverage, atau uji E2E (Playwright belum terpasang).

### 23.2 Kekurangan pengujian untuk target

- Belum ada uji lifecycle buyer (`prospect→qualified→verified→active`), demand, matching, alokasi (termasuk race/over-allocation), negosiasi/agreement, fulfillment.
- Belum ada uji auth/sesi dan otorisasi lintas pengguna pada route nyata.
- Belum ada uji migration/RPC di Postgres nyata; `fakeSupabase` tidak meniru transaksi/constraint kompleks.
- Belum ada uji idempotensi pengiriman, webhook signature, atau mode simulasi vs live.
- Uji cuaca rentan tanggal; perlu jam yang bisa diinjeksi (`now`) di test, **tanpa** melonggarkan validasi produksi.

### 23.3 Strategi pengujian — USULAN

| Lapisan | Isi | Perangkat |
|---|---|---|
| Unit murni | `matching.ts`, harga, ranking, state-machine helper, normalisasi/deduplikasi | vitest, tanpa jaringan |
| Tool | Kontrak input/output, gate approval, errors | `fakeSupabase` + zod |
| Integrasi DB | Migrasi, constraint, RPC alokasi (dua request paralel), RLS deny | Supabase lokal/nyata, skrip uji terpisah |
| API/route | Auth, ownership (A tidak boleh baca/mutasi B), validasi, status code | Test server + cookie sesi |
| Agent | Tool loop + approval/e2e dengan model tiruan; tidak memanggil Gemini nyata di CI | Fake model + fakeSupabase |
| Discovery/outreach | Parse hasil, dedupe, evidence wajib, mode simulasi, signature webhook | Fixture, bukan internet nyata |
| E2E | Alur petani & buyer di browser | Playwright (belum terpasang; tanya dulu sebelum menambah) |

**Kriteria minimal tiap fitur:** satu uji negatif untuk jalur otorisasi/validasi penting; uji idempotensi untuk mutasi; uji invariant volume untuk alokasi; uji bahwa data synthetic tidak lolos matching live.

### 23.4 Observability — USULAN

- Audit agen sudah ada (`agent_steps`); tambah audit domain (status buyer/demand, alokasi, agreement, pengiriman, keputusan manusia) dengan aktor dan korelasi request.
- Log terstruktur server: request id, run id, buyer/demand id, provider, latensi, error yang sudah diredaksi; jangan log secret/token/PII berlebih.
- Metrik operasional minimal: jumlah run gagal/butuh approval, panggilan model/tool, biaya discovery, pengiriman gagal/retry, demand kedaluwarsa, alokasi gagal.
- Jangan mengklaim observability yang belum ada; untuk lomba, audit langkah + UI status sudah cukup, metrik bisa menyusul.

---

## 24. Audit Integrasi Eksternal

### 24.1 Gemini / LLM — FAKTA

- `src/agent/gemini.ts` memakai `@google/genai`, urutan model `GEMINI_MODELS` (default `gemini-2.5-flash`), fallback hanya untuk error 503/429/5xx, timeout panggilan, parsing JSON longgar, `normalizeArgs` ai di registry.
- API key dibaca dari env server; tidak pernah ke browser.
- **USULAN discovery:** grounding Google Search untuk kandidat buyer + external search API (provider TBD) untuk pencarian yang dapat diaudit; setiap klaim harus menyimpan URL sumber. API key, kuota, biaya, syarat penggunaan, dan batas pencarian belum diketahui — **NEEDS VERIFICATION**.

### 24.2 BMKG — FAKTA

- `getWeatherForecast` mengambil prakiraan berdasarkan `adm4_code` profil petani, cache `weather_cache` TTL 3 jam, timeout, error terstruktur.
- **Kekurangan:** Uji bergantung tanggal; data tidak dijamin untuk semua kode wilayah; bukan peringatan resmi; UI harus menampilkan sumber/waktu.
- Tidak ada perubahan yang direncanakan khusus cuaca pada v1 buyer network.

### 24.3 Email dan WhatsApp — KEPUTUSAN pemilik

- Arah: email nyata + WhatsApp Business nyata sebagai channel outreach, dengan default `simulation` sampai konfigurasi live lengkap.
- **Belum dipilih:** provider email (mis. Resend/SendGrid/SMTP — TBD), provider WhatsApp (WhatsApp Cloud API/Meta vs penyedia lain — TBD), domain pengirim, template, nomor bisnis, kredensial, webhook.
- **Wajib sebelum live:** consent/opt-out, verifikasi signature webhook, idempotensi, rate limit, approval pesan, pemetaan inbound ke thread, penanganan PII, dan persetujuan pemilik atas perubahan scope `AGENTS.md`.
- `sent`/`delivered`/`read` hanya dari provider; status lokal tanpa callback jangan diberi klaim lebih tinggi.

### 24.4 Database/Auth — FAKTA + NEEDS VERIFICATION

- Supabase PostgreSQL dengan service role di server; RLS aktif tanpa policy.
- Auth yang dipilih: `@supabase/supabase-js` + cookie tanpa `@supabase/ssr`; mekanisme refresh/cookie harus diuji sebelum dipakai (lihat bagian 21).
- Tidak ada bukti repo memakai Supabase CLI/migrasi otomatis; verifikasi keadaan live.

### 24.5 Integrasi masa depan (di luar scope saat ini)

- Pembayaran/escrow, logistik/ekspedisi nyata, notifikasi push, WhatsApp template lanjutan, open banking, integrasi koperasi/pemerintah: jangan dikerjakan sekarang; catat sebagai kebutuhan nanti bila muncul.

---

## 25. Gap Analysis dan Prioritas

### 25.1 Matriks kesenjangan

| Area | Kondisi aktual | Kebutuhan target | Prioritas |
|---|---|---|---|
| Agen inti | 7 tool, approval offer, runner + Gemini | Dipertahankan; tool discovery/outreach baru (baca/tulis draft) dengan guardrail | P0 pertahankan |
| Buyer Network | Tabel `buyers` datar + 8 dummy | Prospect, evidence lifecycle, demand, verified/active | P0 desain, P1 build |
| Harvest/Supply | Tidak ada | Lot panen, volume tersedia vs estimasi, invariant | P0 build |
| Matching | Belum ada (`ranking` hanya kota) | `matching.ts` murni + alasan + alokasi atomik | P0 build |
| Offer/Agreement | Offer simulation-only, tanpa negosiasi/agreement | Negosiasi, agreement dua pihak, fulfillment | P1 |
| Outreach | Belum ada | Thread/pesan, direct + invitation, email/WhatsApp live dengan flag | P1 (live setelah keamanan/kepatuhan) |
| Discovery | Belum ada | Grounding + search API, evidence, dedupe, human qualification | P1 |
| Auth/ownership | Tidak ada; handler pakai nama | Sesi Supabase, ownership di semua route | P0 sebelum API publik |
| API | Handler terisolasi | Route Next.js + auth + error/idempotensi | P0 |
| UI | Mock statis | UI petani nyata + buyer portal minimal | P1 |
| DB | 11 tabel; approval terkunci run; outbox unik | Migrasi `0003+`; approval general; tabel network; RPC | P0 desain |
| Test/CI | 79/80; tanpa lint/CI | Perbaiki fixture waktu; suite inti + integrasi DB; CI opsional | P0 perbaikan kecil, P1 lengkap |
| Integrasi eksternal | Gemini + BMKG | Search API, email, WhatsApp dengan consent | P2 live |
| Dokumen | Banyak usang/kontradiksi | Sinkronkan sebelum submit | P0 selektif (lihat 33) |

### 25.2 Urutan prioritas yang disarankan

1. **Kunci keamanan dasar:** sesi/auth, ownership, route Next.js, perbaiki approval/transaksi `sendOffer`, test cuaca. Tanpa ini, membuka API publik berisiko.
2. **Fondasi domain network:** migrasi buyer lifecycle/demand/harvest/matching/allocation/evidence dan RPC atomik; uji di DB nyata.
3. **Nilai inti untuk kompetisi:** buyer network bisa didemokan minimal dengan data dummy/explicit + matching explainable; tetap pertahankan agen dan approval sebagai pusat demo.
4. **Outreach:** mulai dari draft + simulasi + direct/invitation + portal; live email/WA setelah consent/flag/webhook/approval.
5. **Discovery internet:** grounding/search API + evidence + kurasi manusia; jangan biarkan hasil mentah menjadi buyer aktif.
6. **Penyempurnaan:** negosiasi, agreement, fulfillment, observability, CI/coverage, UX.
7. **Sinkronisasi dokumen & submit lomba.**

**Catatan kompetisi:** Jangan mengorbankan alur agen + kendali manusia (bobot penilaian terbesar). Evolusi buyer network harus menjaga `send_offer` tetap di belakang gate dan menambah nilai demo, bukan menggantinya dengan CRUD biasa.

## 26. Target Arsitektur

### 26.1 Diagram komponen — USULAN

```mermaid
flowchart TB
  subgraph Client["Browser"]
    FarmerUI["UI Petani<br/>(Next.js App Router)"]
    BuyerUI["Buyer Portal<br/>(undangan, profil, demand)"]
  end

  subgraph Server["Next.js Server / Route Handlers"]
    Auth["Auth & Sesi<br/>@supabase/supabase-js + cookie"]
    API["/api/*<br/>zod + ownership + rate limit"]
    Runs["Runner Agen<br/>max 12 langkah + audit"]
    Services["Domain Services<br/>buyer, supply, demand, matching, offers, outreach"]
    Approval["Approval Gate<br/>params_hash"]
    Matching["src/lib/matching.ts<br/>fungsi murni"]
  end

  subgraph External["Eksternal"]
    Gemini["Gemini API<br/>+ grounding"]
    Search["Search API<br/>(provider TBD)"]
    BMKG["BMKG"]
    Email["Email Provider<br/>(TBD)"]
    WA["WhatsApp Business<br/>(TBD)"]
  end

  subgraph Data["Supabase PostgreSQL"]
    Core["Tabel lama:<br/>markets, prices, farmers, buyers,<br/>agent_runs/steps, offers, approvals, outbox"]
    Network["Tabel baru:<br/>buyer_prospects, verifications, members,<br/>invitations, harvests, demands, matches,<br/>allocations, negotiations, agreements,<br/>fulfillment_events, threads/messages"]
    RPC["RPC atomik:<br/>alokasi, transisi status, outbox"]
  end

  FarmerUI --> API
  BuyerUI --> API
  API --> Auth
  API --> Runs --> Gemini
  Runs --> Services
  Services --> Matching
  Services --> Core
  Services --> Network
  Services --> RPC
  Services --> Approval
  Services --> BMKG
  Services --> Search
  Services --> Email
  Services --> WA
  Gemini --> Search
  Email -->|webhook| API
  WA -->|webhook| API
```

### 26.2 Aturan arsitektur

- **Modular monolith** di Next.js; tidak ada microservice/queue terpisah pada tahap ini.
- `src/lib/`: logika murni (pricing, matching, normalisasi, state helper). Tidak boleh I/O.
- `src/agent/tools/`: tool LLM membaca/menulis via service; tetap lewat `callTool`.
- `src/services/` (baru): aksi domain yang butuh sesi, ownership, transaksi, audit; dipakai route handler dan tool.
- `src/discovery/`, `src/outreach/` (baru): adapter provider + orkestrasi; kontrak jelas, mudah di-mock.
- `src/app/api/`: route tipis; delegasi ke service; validasi zod; error konsisten.
- `src/app/(petani)/...`, `src/app/buyer/...` atau struktur setara: halaman server component + client component seperlunya.
- **Tidak menambah framework agen** (DEC-004). **Tidak menambah dependensi** tanpa bertanya (AGENTS.md 3.4), termasuk UI kit, Playwright, provider SDK jika bisa pakai HTTP standar.

### 26.3 Aliran permintaan utama (contoh)

1. Petani login → sesi cookie → `POST /api/runs` menyimpan input + memanggil runner.
2. Runner memanggil Gemini; model memilih tool; `callTool` memvalidasi zod; tool membaca/menulis DB sesuai kepemilikan sesi (bukan dari argumen model).
3. Jika tool high-risk (kirim pesan/penawaran), modul menciptakan approval dengan snapshot parameter + hash; run berhenti `awaiting_approval`.
4. Petani menyetujui di UI → `POST /api/approvals/:id` memverifikasi pemilik, mengklaim pending, (opsional edit), memverifikasi hash, lalu service mengeksekusi lewat transaksi/RPC.
5. Buyer menerima email/WA (live) atau melihat di portal; inbound webhook tervalidasi memperbarui thread/demand; negosiasi dicatat append-only.
6. Matching dijalankan backend; alokasi lewat RPC; agreement dibuat dan disetujui dua pihak; fulfillment dicatat dengan evidence.
7. Semua langkah penting masuk audit; UI menampilkan status jujur (simulasi vs live, data dummy).

---

## 27. Rencana Evolusi Database

Semua perubahan lewat migrasi baru `supabase/migrations/0003_*.sql` dst; jangan edit `0001_init.sql`/`0002_outbox_unique_offer.sql`.

### 27.1 Perubahan tabel lama — USULAN

**`farmers`**

- Pertahankan; tambahkan constraint/unik yang aman untuk `user_id` (FK ke `auth.users` setelah diverifikasi), index.
- Jangan menghapus `min_price_idr`; pertahankan sebagai default preferensi harga.

**`buyers`**

- Tambah: `status` (`prospect|qualified|verified|active|inactive|rejected` — atau pisahkan prospect ke tabel sendiri; lihat 27.2), `record_kind` (`real|synthetic`), `source` (`discovery|self_registration|manual|seed`), `city/admin2`, `contact_email`, `contact_phone`, `website`, `notes`, `created_by`, `verified_at`, timestamps.
- `type` existing dipertahankan; `min_volume_kg`/`max_volume_kg`/`transport_cost_per_kg` bisa dipindah ke demand/profil rute secara bertahap; jangan drop sebelum migrasi data.
- `name unique` dipertahankan sementara; dedupe lebih kaya ditangani service (normalisasi) atau kolom `dedupe_key`.
- Data seed lama: set `record_kind='synthetic'`; status harus eksplisit dan **tidak** semua `active`. Pilihan status fixture demo dicatat di `DECISIONS.md`.

**`offers`**

- Tambah `harvest_id`, `demand_id`, `negotiation_id` (nullable untuk kompatibilitas), `created_by`, timestamps.
- Perluas status check secara aditif (misalnya `countered`, `accepted`, `rejected`, `expired`) hanya setelah state machine disepakati; pertahankan `draft|pending_approval|sent|cancelled` selama transisi.
- Pertimbangkan `amount_idr` turunan atau dihitung di service (jangan duplikasi tanpa aturan).

**`approvals`**

- Opsi A (disarankan): generalisasi — `run_id` nullable, tambah `subject_type`/`subject_id` (mis. `offer`, `outreach_message`, `agreement`), `requested_by`, `decided_by`, `idempotency_key`; constraint bahwa minimal salah satu `run_id` atau `subject_id` terisi.
- Opsi B: tabel `approval_requests` baru untuk domain operasional, biarkan `approvals` khusus agen.
- Pilih satu sebelum membuat endpoint approval generik; uji ulang `createApproval`, `decideApproval`, `callTool`, hash.

**`outbox`**

- Pertahankan sebagai jejak simulasi offer atau migrasikan; jangan andalkan untuk antrean multi-channel.
- Tabel baru `communication_threads` + `messages` (lihat 27.2) dengan status, provider, idempotency, error, retry, arah inbound/outbound, payload aman.

### 27.2 Tabel baru — USULAN

| Tabel | Kolom kunci | Catatan |
|---|---|---|
| `buyer_prospects` | `id`, `name`, `business_type`, `admin2`, `address`, `contact_email/phone`, `website`, `source`, `provider`, `source_url`, `search_at`, `relevance_reason`, `confidence`, `raw_evidence` (jsonb/teks aman), `status` (`new|qualified|rejected|promoted`), `dedupe_key`, `promoted_buyer_id`, `created_by`, timestamps | Discovery menulis di sini; bukan `buyers` |
| `buyer_verifications` | `id`, `buyer_id`, `method`, `evidence_url`, `evidence_note`, `verified_by`, `result`, `verified_at` | Wajib untuk `verified` |
| `buyer_members` | `buyer_id`, `user_id` (auth), `role`, `created_at`; PK/unique(`buyer_id`,`user_id`) | Menghubungkan sesi buyer ke `buyers` |
| `buyer_invitations` | `id`, `buyer_id`/`prospect_id`, `token_hash`, `email/phone`, `status` (`pending|sent|accepted|expired|revoked`), `expires_at`, `accepted_by`, `created_by`, timestamps | Token mentah hanya dikirim, disimpan hash |
| `harvests` | `farmer_id`, `commodity`, `admin2`, `estimated_volume_kg`, `available_volume_kg`, `min_price_idr`, `availability_start/end`, `quality_grade`, `notes`, `status`, timestamps | Check volume ≥ 0; `available` tidak otomatis dari estimasi |
| `demands` | `buyer_id`, `commodity`, `volume_kg`, `remaining_kg`, `price_min_idr`, `price_max_idr`, `quality_grade`, `destination_admin2`, `window_start/end`, `status`, `confirmed_at`, `confirmation_source`, `confirmation_evidence`, `expires_at`, timestamps | Check `remaining_kg` 0..volume; status terbuka butuh konfirmasi |
| `demand_matches` | `demand_id`, `harvest_id`, `score`, `reasons` jsonb, `warnings`, `status`, `created_at` | Hasil usulan; bukan komitmen volume |
| `allocations` | `demand_id`, `harvest_id`, `volume_kg`, `status` (`reserved|confirmed|released|fulfilled`), `agreement_id`/`offer_id`, `created_by`, timestamps | Volume invariant dicek dalam RPC |
| `negotiation_events` | `offer_id`/`negotiation_id`, `actor_type/user`, `event_type` (`offer|counter|accept|reject|cancel`), `price_per_kg`, `volume_kg`, `terms` jsonb, `note`, `created_at` | Append-only |
| `agreements` | `id`, `demand_id`, `harvest_id`, `offer_id`, `terms_snapshot` jsonb, `price_per_kg`, `volume_kg`, `status` (`draft|pending_buyer|pending_farmer|active|cancelled|fulfilled`), `farmer_confirmed_at`, `buyer_confirmed_at`, `expires_at`, timestamps | Istilah beku; persetujuan dua pihak |
| `fulfillment_events` | `agreement_id`/`allocation_id`, `event_type`, `volume_kg`, `evidence_url`, `note`, `recorded_by`, `occurred_at` | Hanya evidence eksplisit |
| `communication_threads` | `id`, `subject_type/id`, `buyer_id`/`prospect_id`, `channel`, `created_at`, `opt_out_at` | Satu thread per konteks |
| `messages` | `thread_id`, `direction` (`outbound|inbound`), `channel`, `status`, `recipient`, `body`/template, `template_ref`, `provider`, `provider_message_id`, `idempotency_key` unique, `approval_id`, `error`, `sent_at`, `delivered_at`, `created_by`, `created_at` | `delivered/read` hanya jika provider; body aman dari secret |

**Index dan constraint minimum:** index FK/status/tanggal; unique idempotency; check volume non-negatif; unique anggota buyer; token invitation disimpan hash; RLS aktif tanpa policy permisif; audit table atau kolom audit untuk transisi penting.

### 27.3 RPC/transaksi yang diperlukan

| Operasi | Perilaku |
|---|---|
| `confirm_demand`/status transition | Hanya dari state yang sah; set `confirmed_at/source`; aktivasi buyer jika kriteria terpenuhi |
| `allocate_supply` | Lock harvest + demand; cek `available_volume_kg`/`remaining_kg`; insert allocation; update sisa & status; gagal seluruhnya jika kurang |
| `release_allocation` | Kembalikan sisa secara atomik; audit |
| `accept_agreement` | Hanya aktor pihak berwenang; set konfirmasi pihak; aktifkan jika kedua pihak |
| `record_fulfillment` | Update volume terpenuhi; tidak melampaui agreement; audit |
| `enqueue_message`/outbox | Idempotensi, status `queued`, cek mode live/approval |

Semua RPC harus diuji dengan dua panggilan paralel dan input tidak sah sebelum dianggap selesai.

### 27.4 Urutan migrasi yang disarankan

1. Perbaikan kecil yang aman (fixture test bukan migrasi; mungkin index yang kurang).
2. Migrasi fondasi buyer lifecycle/prospect/evidence + seed synthetic.
3. Harvest, demand, matching, allocation + RPC.
4. Negosiasi, agreement, fulfillment.
5. Generalisasi approval + komunikasi/pengiriman + invitation/member.
6. Migrasi data lama bila perlu; jangan drop kolom sebelum semua dependensi pindah.

---

## 28. Rencana Evolusi API dan Tool

### 28.1 Tool LLM baru — USULAN

| Tool LLM | Risiko | Jenis | Fungsi | Catatan |
|---|---|---|---|---|
| `discover_buyers` | medium | baca eksternal/tulis prospect | Cari kandidat buyer via grounding + search API; simpan evidence; kembalikan kandidat + sumber | Batas jumlah/biaya; jangan promosi otomatis; tidak fetch URL internal |
| `list_buyer_prospects` | low | baca | Lihat kandidat + evidence + status | Scope petani/operator |
| `qualify_buyer_prospect` | medium | tulis | Ubah status awal dengan alasan | Validasi server; bukan aktivasi |
| `verify_buyer` | high? | tulis | Catat evidence dan ubah status `verified` | Sebaiknya aksi manusia/operator, bukan tool bebas model; jika tool, wajib approval atau khusus operator |
| `create_demand_manual` | high | tulis | Catat demand dari respons manual | Hanya dengan konfirmasi/evidence; bukan konfirmasi AI |
| `create_harvest`/`update_harvest` | medium | tulis | Catat estimasi/tersedia milik petani | Cek ownership; estimasi tidak menambah available |
| `find_matches` | low | baca | Kembalikan kandidat + alasan + peringatan | Deterministik backend; LLM hanya menjelaskan |
| `create_allocation` | high | tulis | Alokasikan volume via RPC | Approval/manusia; cek invariant |
| `send_outreach` | high | kirim | Kirim email/WA/direct message | Approval + mode live; idempotensi |
| `send_invitation` | high | kirim | Kirim undangan buyer portal | Approval + mode live |
| `record_counteroffer`/`accept_agreement` | high | tulis | Negosiasi/agreement | Persetujuan manusia; agreement dua pihak |

**Prinsip:** jangan mengekspos semua aksi domain sebagai tool model. Tool berisiko tinggi hanya dijalankan setelah approval manusia (dan idealnya aksi manusia di UI, bukan model). Pertahankan `COMMODITIES`/`REGIONS` terkunci; mapping camelCase↔snake_case di `registry.ts`.

### 28.2 Endpoint API yang diusulkan

**Petani/operator (sesi wajib):**

| Method & path | Fungsi | Risiko |
|---|---|---|
| `POST /api/auth/...`/Supabase callback | Login/logout/sesi (implementasi sesuai verifikasi) | — |
| `POST /api/runs` | Mulai run agen (batasi waktu; bisa async nanti) | medium |
| `GET /api/runs/:id` | Status + langkah + approval milik petani | — |
| `POST /api/approvals/:id` | Approve/reject/edit milik petani | high |
| `GET/POST /api/harvests`, `PATCH /api/harvests/:id` | Supply | medium |
| `GET /api/buyers`, `GET/POST /api/prospects`, `POST /api/prospects/:id/qualify` | Buyer network | medium |
| `POST /api/prospects/:id/invite` | Undangan buyer | high (kirim) |
| `POST /api/matches`, `POST /api/allocations` | Matching/alokasi | high |
| `GET/POST /api/outreach/...`, `GET /api/messages/:id` | Draft/approve/kirim/riwayat | high |
| `GET/POST /api/offers`, `POST /api/offers/:id/negotiation` | Offer/negosiasi | high |
| `POST /api/agreements/:id/confirm` | Persetujuan petani | high |
| `POST /api/fulfillments` | Catat evidence | high |

**Buyer portal (sesi buyer wajib, undangan):**

| Method & path | Fungsi |
|---|---|
| `GET /api/buyer/invitations/:token` | Validasi token (tanpa membocorkan data) |
| `POST /api/buyer/register` | Daftar dari undangan; buat `buyer_members` setelah verifikasi |
| `GET/PATCH /api/buyer/profile` | Profil usaha (milik sendiri) |
| `GET/POST/GET/PATCH /api/buyer/demands` | Demand + konfirmasi |
| `GET /api/buyer/offers`, `POST /api/buyer/offers/:id/respond` | Lihat/terima/tolak/counter |
| `POST /api/buyer/agreements/:id/confirm` | Persetujuan buyer |
| `POST /api/webhooks/email`, `POST /api/webhooks/whatsapp` | Inbound tervalidasi signature |

**Respons/error:** gunakan kode status tepat (400 validasi, 401 belum login, 403 bukan pemilik, 404 tidak ada, 409 konflik state/idempotensi, 429 rate limit, 502 provider gagal); jangan bocorkan detail internal; semua mutasi punya audit dan idempotensi.

### 28.3 Perubahan pada handler/tool lama

- `createApi()` saat ini menerima `farmerName(req)`; setelah auth, `postRun` mengambil `farmer_id` dari sesi, bukan nama dari klien.
- `getRun`/`postApproval` memfilter berdasarkan pemilik; `decideApproval` menerima aktor dan memverifikasi.
- `list_buyers` dibatasi data live/active untuk matching nyata; mode demo tetap bisa menampilkan synthetic dengan penanda.
- `send_offer` diperkuat: transaksi/RPC, status yang benar, cek pemilik/hash, channel simulasi default; tool baru tidak boleh melewati `callTool`.
- `weather` test: perbaiki fixture dengan tanggal relatif atau injeksi `now`, bukan melonggarkan validasi produksi (ini tugas implementasi terpisah, bukan sekarang).

---

## 29. Rencana Frontend dan Buyer Portal

### 29.1 Halaman petani — USULAN

| Halaman | Isi minimum | Status data |
|---|---|---|
| Landing | Nilai jujur, alur manusia-dalam-kendali, status prototipe | Statis |
| Login | Form email/password Supabase; error jelas | Sesi nyata |
| Dasbor | Panen saya, pertanyaan agen, status run, langkah, approval, offer/outbox | Dari API/DB |
| Panen | Form estimasi vs tersedia, status, alokasi | API |
| Jaringan Pembeli | Prospect + evidence/sumber, status qualified/verified/active, undangan | API |
| Matching | Supply↔demand, alasan, peringatan, aksi alokasi | API + fungsi murni |
| Negosiasi/Agreement | Riwayat event, persetujuan, fulfillment | API |
| Riwayat/audit | Run + langkah + aksi domain | API |

### 29.2 Halaman buyer portal — USULAN

- Undangan: validasi token → registrasi/aktivasi → profil usaha.
- Profil: jenis usaha, lokasi, kontak, kapasitas; status verifikasi terlihat tapi tidak bisa “self-verify”.
- Demand: form + konfirmasi eksplisit; tampilkan status/expiry; edit dibatasi.
- Tawaran: lihat offer masuk, terima/tolak/counter dengan alasan; jangan tampilkan data petani di luar yang diperlukan.
- Agreement/fulfillment: konfirmasi dua pihak, status jujur; tanpa pembayaran.

### 29.3 Prinsip UI

- Semua angka yang ditampilkan harus dapat ditelusuri ke `tool_result` atau DB; hapus angka hardcoded saat tersambung.
- Label wajib: harga eceran/acuan, ASUMSI, estimasi vs tersedia, data dummy/synthetic, simulasi vs live, sumber & waktu cuaca.
- Keadaan kosong/loading/error; tombol approval jelas menyebut konsekuensi; konfirmasi aksi kirim; fokus keyboard & kontras.
- Jangan menambah UI library/dependensi tanpa bertanya; Tailwind + komponen yang ada cukup untuk prototipe. Desain tidak mengorbankan alur agen yang dinilai.

## 30. Roadmap Bertahap (Fase 0–4)

Setiap fase harus dapat diuji dan tidak mengklaim status lebih tinggi dari bukti. Urutan dapat digeser sesuai deadline kompetisi, tetapi keamanan sumber (Fase 0) tidak boleh dilewati sebelum API dibuka.

### Fase 0 — Stabilisasi, Keamanan, dan Kontrak Domain

| Dimensi | Isi |
|---|---|
| **Tujuan** | Menjadikan fondasi agen/API aman dan teruji sebelum menambah fitur jaringan. |
| **Fitur** | Auth sesi petani; ownership; route Next.js; perbaikan transaksi `sendOffer`; perbaikan fixture cuaca; penetapan desain approval & skema network. |
| **Reuse** | `callTool`, `approvals`, `runner`, `handlers`, `fakeSupabase`, komponen UI. |
| **Backend** | Session helper; middleware/guard; service layer tipis; transaksi/RPC kirim offer. |
| **Database** | Migrasi `0003` untuk perbaikan kecil/keputusan approval (nullable/aktor) bila disepakati; RLS tetap aktif. |
| **API** | Mount route `src/app/api/runs`, `runs/[id]`, `approvals/[id]`; validasi sesi/ownership/idempotensi. |
| **UI** | Login nyata (sementara minimal); dasbor membaca run nyata; approval aktif. |
| **Tools** | Tetap 7 tool; `send_offer` lebih aman; tidak ada tool baru tanpa kontrak. |
| **Keamanan** | Uji lintas akun; CSRF/Origin; redaksi log; tidak ada service key di client. |
| **Test** | 80/80 hijau; uji ownership API; uji transaksi/kegagalan kirim. |
| **Acceptance** | Dua akun tidak bisa saling membaca/memutus approval; offer gagal kirim tidak meninggalkan state setengah jadi. |
| **Dependency** | Tidak ada tambahan wajib (pakai `@supabase/supabase-js` + cookie). |
| **Risiko** | Mekanisme cookie/refresh belum terverifikasi; approval generik bisa melebar — timebox. |
| **Status** | **USULAN** — belum dikerjakan. |

### Fase 1 — Fondasi Buyer Network dan Supply/Demand

| Dimensi | Isi |
|---|---|
| **Tujuan** | Menyimpan buyer secara jujur (prospect→verified→active), panen, demand, dan matching yang dapat dijelaskan. |
| **Fitur** | Tabel lifecycle + evidence; harvest vs tersedia; demand + konfirmasi; `matching.ts`; alokasi atomik awal; seed synthetic eksplisit. |
| **Reuse** | `pricing.ts`, `ranking.ts`, `prices.ts`, `fakeSupabase`, Supabase client. |
| **Backend** | Service buyer/supply/demand/matching/allocation; RPC transaksi; audit domain. |
| **Database** | Migrasi prospect/verifications/members? (members bisa Fase 3), harvests, demands, demand_matches, allocations; index/check/RLS. |
| **API** | CRUD harvest/demand/prospect + endpoint match/allocation; semua dengan sesi/ownership. |
| **UI** | Halaman Panen; Jaringan Pembeli (evidence); Matching dengan alasan/peringatan. |
| **Tools** | `create_harvest`/`update_harvest`, `find_matches` (low/medium); tidak ada auto-verify/auto-activate. |
| **Keamanan** | Harga minimum & volume dicek server; data synthetic dikecualikan dari live matching; RPC tidak bisa dipanggil langsung anon. |
| **Test** | Unit matching (hard filter, missing data, skor); integrasi DB alokasi paralel; nacl. |
| **Acceptance** | Tidak bisa over-allocate; buyer tanpa demand tidak active; setiap match punya alasan; estimasi tidak menambah available. |
| **Dependency** | Tidak ada baru. |
| **Risiko** | `approvals` belum general; RPC/isolasi Supabase perlu verifikasi; kompleksitas state machine. |
| **Status** | **USULAN** — belum dikerjakan. |

### Fase 2 — Discovery, Kualifikasi, dan Hybrid Outreach (Simulasi dulu)

| Dimensi | Isi |
|---|---|
| **Tujuan** | Menemukan calon buyer dari internet secara ber-evidence dan menghubungi/mengundang lewat jalur yang aman. |
| **Fitur** | Discovery grounding + search API; dedupe; kualifikasi manual/operator; direct outreach + invitation draft; thread/pesan; mode simulasi default. |
| **Reuse** | Runner + tool registry, approval gate, `buyers` master, UI petani, audit. |
| **Backend** | `src/discovery/`, `src/outreach/`; adapter provider; evidence validation; anti-SSRF; rate limit; idempotensi. |
| **Database** | `buyer_prospects`, `buyer_verifications`, `buyer_invitations` (token hash), `communication_threads`, `messages`; approval general jika diperlukan; jangan pakai `outbox` untuk multi-pesan. |
| **API** | Discovery/prospect/qualify/invite/outreach endpoints; approval kirim; simulasi tidak memanggil jaringan. |
| **UI** | Antrean prospect + sumber; form draft pesan; tampilan status jujur (queued/sent/error). |
| **Tools** | `discover_buyers`, `list_buyer_prospects`, `qualify_buyer_prospect`; `send_outreach`/`send_invitation` high-risk via approval. |
| **Keamanan** | Konten eksternal tidak tepercaya; URL allowlist/SSRF guard; consent; tidak ada aktivasi otomatis; secret server; redaksi. |
| **Test** | Fixture grounding/search tanpa internet di CI; dedupe; evidence wajib; mode simulasi; approval hash; uji prompt injection. |
| **Acceptance** | Discovery tidak bisa membuat `active`; pesan tanpa approval tidak terkirim; mode simulasi tidak menyentuh provider; prospek duplikat digabung. |
| **Dependency** | Provider search API + SDK/HTTP (tanya dulu); tidak wajib provider email/WA untuk simulasi. |
| **Risiko** | Akurasi/kebijakan provider, biaya/kuota, kualitas data publik, kepatuhan PII; jangan sampai demo bergantung jaringan. |
| **Status** | **USULAN** — belum dikerjakan. |

### Fase 3 — Buyer Portal, Demand Terkonfirmasi, dan Akun

| Dimensi | Isi |
|---|---|
| **Tujuan** | Buyer dapat menerima undangan, membuat akun, mengonfirmasi demand, dan berinteraksi tanpa operator. |
| **Fitur** | Undangan bertoken; registrasi/login buyer; `buyer_members`; profil; demand form + konfirmasi + expiry; respons offer/counter; persetujuan buyer. |
| **Reuse** | Auth cookie, RLS/service role, matching, offers, UI komponen. |
| **Backend** | Invitation accept flow; session role buyer; ownership objek buyer; aktivasi via demand valid; state machine demand/offer. |
| **Database** | `buyer_members`, ekspansi demand/negosiasi; agreement awal; unique/constraint; RLS. |
| **API** | Endpoint `/api/buyer/*`; validasi token; batasan data yang terlihat; audit. |
| **UI** | Portal buyer terpisah: undangan, profil, demand, tawaran, agreement; mobile-friendly. |
| **Tools** | `send_invitation` live/simulasi; agen tidak mengonfirmasi demand/agreement atas nama buyer. |
| **Keamanan** | Token undangan sekali pakai/expiry; rate limit registrasi; CSRF; otorisasi ketat; jangan bocorkan data petani/prospect lain. |
| **Test** | E2E invite→register→demand→match→offer→response; uji lintas buyer; token expired/replay; expiry demand melepas alokasi. |
| **Acceptance** | Buyer hanya melihat dan mengubah miliknya; demand hanya open setelah konfirmasi; invitation tidak bisa dipakai ulang; agreement butuh dua pihak. |
| **Dependency** | Playwright untuk E2E (tanya dulu); tidak wajib UI library baru. |
| **Risiko** | Kompleksitas auth/cookie, UX dua peran, waktu kompetisi. |
| **Status** | **USULAN** — belum dikerjakan. |

### Fase 4 — Integrasi Live, Negosiasi Penuh, Fulfillment, dan Hardening

| Dimensi | Isi |
|---|---|
| **Tujuan** | Mengaktifkan pengiriman nyata secara terkendali dan menutup siklus kesepakatan/pemenuhan dengan bukti. |
| **Fitur** | Email + WhatsApp live di belakang flag; webhook inbound; template; opt-out; negosiasi penuh + agreement immutable; fulfillment/evidence; observability. |
| **Reuse** | Semua modul sebelumnya; approval; audit; routes. |
| **Backend** | Adapter provider live; worker/retry terbatas; webhook verifier; antrean; pemetaan inbound; transaksi agreement/fulfillment. |
| **Database** | Finalisasi tabel network (terms, fulfillment), index produksi, audit; retensi PII; backup/pemulihan. |
| **API** | Webhook tervalidasi; endpoint fulfillment; monitoring; rate limit; flag mode. |
| **UI** | Status pengiriman jujur; riwayat negosiasi; halaman agreement/fulfillment; analytics ringan. |
| **Tools** | Hanya tool yang lolos review; tidak ada tool baru yang melemahkan gate. |
| **Keamanan** | Consent/opt-out; signature/replay; PII; secret rotation; audit akses; uji penetrasi ringan internal; review scope `AGENTS.md` sebelum live. |
| **Test** | Uji webhook invalid/replay; retry idempotensi; mode live dry-run; alur end-to-end dengan provider sandbox; regression suite. |
| **Acceptance** | Tidak ada pesan live tanpa approval/mode; status hanya sejauh bukti provider; agreement aktif hanya jika dua pihak; fulfillment tidak melebihi agreement; tidak ada secret/PII di log. |
| **Dependency** | Provider email/WA SDK atau HTTP + kredensial (tanya dulu; catat lisensi & biaya di `TECH_STACK.md`). |
| **Risiko** | Biaya, kebijakan provider, deadline lomba, perubahan scope yang melanggar AGENTS.md saat ini, insiden pengiriman nyata. |
| **Status** | **USULAN** — belum dikerjakan; live hanya setelah izin pemilik & pembaruan aturan proyek. |

### 30.1 Peta ketergantungan fase

```mermaid
flowchart LR
  F0["Fase 0<br/>Keamanan & route"] --> F1["Fase 1<br/>Buyer network, supply, demand, matching"]
  F1 --> F2["Fase 2<br/>Discovery & outreach (simulasi)"]
  F1 --> F3["Fase 3<br/>Buyer portal & demand"]
  F2 --> F4["Fase 4<br/>Live provider, negosiasi, fulfillment"]
  F3 --> F4
```

**Aturan pemangkasan:** jika waktu mepet, pertahankan Fase 0 (khusus keamanan dasar yang menyentuh demo) + inti agen; Fase 1 bisa didemokan dengan data dummy dan aksi operator; Fase 2 discovery boleh manual/assisted; Fase 3 portal boleh diwakili operator + catatan evidence **asal tidak mengklaim buyer self-service**; Fase 4 live boleh tetap simulasi dengan penjelasan jujur. Jangan pernah memalsukan fitur yang belum ada.

---

## 31. Strategi Pengujian dan Kriteria Penerimaan

### 31.1 Piramida pengujian

| Level | Cakupan | Alat | Frekuensi |
|---|---|---|---|
| Unit | pricing, ranking, matching, validasi state, normalisasi/dedupe, helper hak akses | vitest | setiap perubahan |
| Kontrak tool | skema zod, risk, approval params, error | vitest + fakeSupabase | setiap perubahan tool |
| Integrasi DB | migrasi, constraint, RPC atomik, RLS | Supabase lokal/nyata + skrip | sebelum rilis tiap fase |
| API | auth, ownership, status code, idempotensi | test server + cookie | setiap perubahan route |
| Agent | loop, approval, resume, batas 12 panggilan | model tiruan + fake DB | setiap perubahan runner |
| E2E | alur petani & buyer | Playwright (tanya dulu) | sebelum demo/rilis |

### 31.2 Kriteria penerimaan global (Definition of Done)

- **Kejujuran:** setiap fitur baru punya sumber data; tidak ada status/`sent`/`active` tanpa bukti; label ASUMSI/dummy/simulasi tampil.
- **Keamanan:** sesi dan ownership diuji; tidak ada route tanpa validasi; service role tidak ke client; RLS tidak dilonggarkan.
- **Transaksi:** mutasi volume/uang/status penting atomik dan idempoten; gagal tidak meninggalkan state separuh.
- **Persetujuan:** aksi berisiko tinggi (kirim, alokasi, agreement) tidak bisa dilakukan model tanpa gate manusia; hash parameter cocok.
- **Agent:** `npm test` hijau; `npx tsc --noEmit` bersih; tidak ada regresi pada alur `send_offer` dan audit `agent_steps`.
- **Observability:** langkah/aksi penting tercatat dengan aktor dan korelasi.
- **Dokumentasi:** perubahan tool/skema/API/dependensi memperbarui dokumen terkait sesuai AGENTS.md bagian 7; `RENCANA.md` disesuaikan bila keputusan berubah.

### 31.3 Kasus uji wajib — ringkasan

1. Buyer tidak bisa `verified` tanpa evidence; tidak bisa `active` tanpa demand terbuka.
2. Discovery tidak bisa menulis `buyers` aktif; URL internal ditolak; sumber wajib.
3. Matching menolak komoditas beda, volume habis, demand expired, data synthetic pada mode live.
4. Dua alokasi paralel tidak melebihi volume; pembatalan mengembalikan sisa.
5. Approval: tanpa approval kirim gagal; ubah harga → hash berubah → approval lama tidak berlaku; approve ganda hanya sekali sukses.
6. Ownership: petani A tidak bisa baca run/approval/harvest B; buyer A tidak bisa baca demand/offer B.
7. Outreach: mode simulasi tidak memanggil provider; live tanpa mode/approval gagal; retry tidak mengirim ganda; webhook tanpa signature ditolak; opt-out dihormati.
8. Agreement: belum aktif jika satu pihak belum setuju; fulfillment tidak melebihi volume; tidak ada status lunas tanpa pembayaran.
9. Prompt injection: konten web/email berisi instruksi tidak mengubah rencana/tool atau membocorkan rahasia.
10. Regresi baseline: harga, cuaca (dengan jam terkontrol), estimasi, offers, runner tetap lulus.

---

## 32. Risiko dan Mitigasi

| Risiko | Peluang/Dampak | Mitigasi |
|---|---|---|
| **Konflik scope live outreach vs AGENTS.md** | Tinggi/tinggi | Default simulasi; perbarui AGENTS.md + DECISIONS.md dengan pemilik sebelum live; catat exception tertulis |
| Data buyer dari internet salah/basi/duplikat | Tinggi/sedang | Evidence + URL + waktu; confidence; dedupe; kualifikasi manusia; jangan auto-aktif |
| Prompt injection via web/email/WA | Sedang/tinggi | Anggap tidak tepercaya; tanpa tool bebas; allowlist/SSRF guard; approval; batas data; uji adversarial |
| Kebocoran PII/secret | Sedang/tinggi | Data synthetic di demo; RLS/service role server; redaksi log; consent/retensi sebelum live; review bundle |
| Over-allocation/race condition | Sedang/tinggi | RPC transaksi + lock; check constraint; uji paralel; idempotensi |
| Auth cookie tanpa `@supabase/ssr` salah | Sedang/tinggi | Spike teknis lebih dulu; uji refresh/logout/CSRF; fallback diskusi dependensi bila gagal |
| Timeout serverless run sinkron | Tinggi/sedang | Batas waktu, error jelas; desain async bila perlu; jangan klaim latar belakang tanpa worker |
| Approval terkunci ke run | Sedang/sedang | Putuskan generalisasi/paralel awal; uji hash & ownership ulang |
| Biaya/kuota Gemini & search API | Sedang/sedang | Batas panggilan (12), cache, batas discovery, fallback/manual; pemantauan biaya |
| Provider email/WA menolak/blokir/berbiaya | Sedang/sedang | Mode simulasi; adapter terpisah; consent; rate limit; template disetujui; mulai dari sandbox |
| Kompleksitas melebihi waktu lomba | Tinggi/tinggi | Fase 0 + inti agen dulu; pangkas UI/scope, jangan pangkas gate & audit; demo jujur |
| Test time-dependent merah | Pasti/rendah | Perbaiki fixture dengan jam relatif/injeksi `now`; jangan longgarkan validasi |
| Dokumen usang/kontradiksi | Tinggi/sedang | Sinkronisasi terarah sebelum submit; `RENCANA.md` jadi acuan status terkini; append-only `DECISIONS.md` |
| Migrasi manual tidak sinkron dengan live | Sedang/tinggi | Verifikasi skema live sebelum `0003+`; backup; uji migrasi di salinan; catat proses |
| Data harga eceran disalahartikan sebagai pendapatan | Sedang/sedang | Label harga acuan/estimasi/ASUMSI di UI & dokumen; dilarang klaim untung pasti |

---

## 33. Keputusan, Pertanyaan Terbuka, Rekomendasi, dan Referensi

### 33.1 Keputusan yang sudah diambil pemilik (23 Des 2026)

| ID | Keputusan | Catatan |
|---|---|---|
| K-01 | Discovery memakai **Gemini grounding + external search API** | Provider search TBD |
| K-02 | Auth memakai **`@supabase/supabase-js` + cookie, tanpa `@supabase/ssr`** | Perlu spike verifikasi |
| K-03 | Outreach mengarah ke **email nyata + WhatsApp Business nyata** | Konflik dengan AGENTS.md saat ini; default simulasi sampai aturan diperbarui |
| K-04 | Model jaringan: **Hybrid Buyer Network** (discovery + self-registration + assisted/manual) | Semua lewat funnel & eligibility sama |
| K-05 | Dokumentasi audit ini hanya `RENCANA.md`; source/migrasi/config/dependency tidak diubah | Laporan 9 poin |

### 33.2 Keputusan yang masih perlu diambil manusia

1. Apakah `approvals` digeneralisasi atau dibuat tabel approval domain terpisah? (mempengaruhi migrasi & endpoint)
2. Nasib `outbox` lama: dipertahankan untuk simulasi offer atau dimigrasi/dipensiunkan bertahap?
3. Status awal 8 buyer dummy setelah migrasi: `qualified` sebagai fixture demo atau `prospect`? (jangan `active`)
4. Provider search API, email, dan WhatsApp; domain/nomor pengirim; batasan biaya/kuota.
5. Apakah buyer dapat mendaftar tanpa undangan (open signup) atau hanya via undangan? (risiko spam/abuse)
6. Apakah kualifikasi/verifikasi buyer hanya operator manusia, atau tool agen boleh membantu dengan approval?
7. Kebijakan alokasi parsial: minimum volume per alokasi, prioritas (harga/waktu/kedekatan), dan siapa yang boleh menyetujui alokasi.
8. Kebijakan negosiasi: siapa boleh mengubah harga/volume; batas bawah harga petani; masa berlaku offer.
9. Apakah fulfillment dicatat petani, buyer, atau keduanya; bukti apa yang diterima.
10. Perubahan resmi `AGENTS.md`/`DECISIONS.md` untuk mengizinkan live outreach; pengesahan scope kompetisi.
11. Target demo lomba: apakah buyer network sudah masuk demo atau cukup disiapkan sebagai evolusi; pangkas fase mana bila waktu kurang.
12. Kebijakan retensi/PII dan opt-out untuk live outreach.

### 33.3 Rekomendasi prioritas

1. **Segera (sebelum membuka API):** selesaikan auth cookie (spike), route Next.js, ownership, transaksi `sendOffer`, perbaiki test cuaca. Ini risiko terbesar saat ini.
2. **Desain dulu, build kemudian:** putuskan generalisasi approval dan model komunikasi; siapkan migrasi `0003+` dengan RPC atomik.
3. **Bangun inti jaringan minimal:** harvest + demand + matching explainable + allocation; demo dengan data synthetic yang eksplisit.
4. **Outreach bertahap:** draft + approval + simulasi + direct/invitation; buyer portal (bisa manual-assisted dulu); live email/WA hanya setelah consent, webhook, mode flag, dan pembaruan AGENTS/DECISIONS.
5. **Discovery:** mulai dari tool/manual-assisted dengan evidence wajib; jangan biarkan browser/model menulis langsung ke `buyers.active`.
6. **Jaga narasi kompetisi:** tonjolkan loop agen + approval + audit + data nyata; buyer network adalah perluasan yang tetap menghormati kendali manusia.

### 33.4 Pertanyaan terbuka untuk pemilik

- Berapa banyak waktu tersisa untuk implementasi setelah dokumen ini (deadline karya 6 Jan 2027)?
- Apakah sumber daya (kredensial/biaya) untuk search API, email, WhatsApp sudah tersedia?
- Apakah ada preferensi provider (mis. Resend, Meta Cloud API) atau batasan kampus/lomba?
- Apakah data pembeli/demand nyata akan dipakai saat demo atau seluruhnya synthetic?
- Siapa yang berwenang memverifikasi buyer dan menyetujui aksi operator dalam demo?
- Apakah nama/struktur field yang diusulkan pada bagian 11–16 sudah cocok dengan istilah produk yang diinginkan?

### 33.5 Referensi internal (dibaca/diaudit pada 23 Des 2026)

- `AGENTS.md` — aturan kerja, kejujuran, keamanan, batas scope.
- `PROJECT.md`, `README.md`, `CHANGELOG.md` — konteks proyek dan status usang.
- `docs/technical/DATABASE.md`, `docs/technical/DATA.md`, `docs/technical/API.md`, `docs/technical/TECH_STACK.md`.
- `docs/architecture/ARCHITECTURE.md`, `docs/architecture/DIAGRAMS.md`.
- `docs/development/TASKS.md`, `docs/development/ROADMAP.md`, `docs/COMPETITION.md`, `docs/decisions/DECISIONS.md`.
- `supabase/migrations/0001_init.sql`, `supabase/migrations/0002_outbox_unique_offer.sql`, `supabase/seed.sql`.
- `src/agent/runner.ts`, `src/agent/registry.ts`, `src/agent/approvals.ts`, `src/agent/gemini.ts`, `src/agent/prompt.ts`.
- `src/agent/tools/prices.ts`, `src/agent/tools/context.ts`, `src/agent/tools/ranking.ts`, `src/agent/tools/weather.ts`, `src/agent/tools/offers.ts`, `src/agent/tools/weather.test.ts`.
- `src/api/handlers.ts`, `scripts/run_agent.ts`, `scripts/serve_api.ts`, `src/lib/pricing.ts`, `src/lib/supabase.ts`, `src/test/fakeSupabase.ts`.
- `src/app/page.tsx`, `src/app/masuk/page.tsx`, `src/app/dasbor/page.tsx`, `src/components/PapanHarga.tsx`, `package.json`, `.env.example`.

### 33.6 Penutup status dokumen

Dokumen ini adalah **rencana dan audit**, bukan klaim implementasi. Kondisi kode saat ini tetap: agen 7 tool + approval simulasi berjalan, API belum di-mount, UI mock, baseline 79/80 uji (1 gagal karena tanggal), dan fitur Hybrid Buyer Network belum dibangun. Setiap fase pada bagian 30 berstatus **USULAN** sampai ada bukti implementasi dan uji yang menyertainya.

