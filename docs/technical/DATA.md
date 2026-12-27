# DATA.md: Sumber, cakupan, dan keterbatasan data

> Terakhir diperbarui: 23 Desember 2026. Semua angka "terverifikasi" berasal dari analisis berkas `cabai_2024.csv` oleh pemilik proyek dan dari keluaran impor/demo.
> Terkait: [DATABASE.md](DATABASE.md) | [PROJECT.md](../../PROJECT.md)

## 1. Sumber

| Sumber                                                                                                                                                                                                                           | Isi                                                                                         | Status pemakaian                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **WFP via HDX**, dataset "Indonesia - Food Prices" (`wfp_food_prices_idn.csv`), bersumber dari BPS dan PIHPS Bank Indonesia. Periode 15 Jan 2007 s.d. 15 Nov 2026, diperbarui bulanan (metadata HDX terakhir diubah 22 Nov 2026) | Harga eceran per pasar, bulanan (tanggal 15)                                                | **Dipakai.** Diimpor penuh; subset cabai 2024+ hanya data uji      |
| **PIHPS Nasional** (bi.go.id/hargapangan)                                                                                                                                                                                        | Harga eceran harian                                                                         | Hanya dilihat manual (tampil data 18 Des 2026). API resmi: **tidak ditemukan** |
| **BAPANAS** lewat Database Non Komoditas Kementan (datanonkom.pertanian.go.id)                                                                                                                                                   | Harga tingkat produsen/grosir/konsumen, harian-bulanan, provinsi dan kab/kota, ekspor Excel | **NEEDS VERIFICATION** (lihat bagian 5)                                        |
| **BMKG** Prakiraan Cuaca Terbuka                                                                                                                                                                                                 | Cuaca 3 hari, kelurahan/desa, JSON, update 2x/hari, 60 permintaan/menit/IP, atribusi wajib  | Dipakai (tool cuaca)                                                                   |
| Petani, pembeli, kontrak                                                                                                                                                                                                         | Data sintetis                                                                               | `supabase/seed.sql`                                                            |

**Atribusi wajib** (README, proposal, UI): WFP (HDX), BPS, PIHPS Bank Indonesia, BMKG (jika dipakai), Badan Pangan Nasional (jika dipakai). Lisensi dataset HDX: **CC BY-IGO** (halaman dataset).

## 2. Cara membuat data uji `src/test/fixtures/cabai_2024.csv`

Dari `wfp_food_prices_idn.csv` (±50 MB, **tidak di-commit**): baris header + baris yang mengandung "chili" dengan tanggal ≥ 2024-01-01 (disaring dengan `head`/`grep`/`awk` pada Terminal). Hasil: 3.451 baris data, ±521 KB.

Berkas penuh disimpan di repo sebagai `data/wfp_food_prices_idn.csv.gz` (dibuat dengan `gzip -9 -k`; buka dengan `gunzip -k`). Impor mengganti semua baris `wfp_hdx`, jadi impor berkas penuh, bukan subset cabai.

Sebagian nama komoditas lama (mis. `Bawang Merah`, `Cabai Rawit Merah`) berhenti di 15 Mei 2024.

## 3. Fakta terverifikasi tentang isi berkas

- **Sejak 24 Des 2026 database memuat dataset penuh (345.339 observasi, 27 komoditas, 222 pasar); berkas cabai di atas tinggal subset uji.** Tanggal terakhir 15 November 2026. Semua `pricetype = Retail`, satuan `KG`, mata uang IDR.
- Tidak ada baris "National Average" pada hasil saringan (importer membuang baris itu jika ada).
- **Cakupan waktu bolong:**

| Komoditas (nama di data)                                   | Periode                                                      | Bulan | Jenis `priceflag`                                |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ----- | ------------------------------------------------ |
| Chili (red, curly)                                         | Jul-Nov 2026                                                 | 5     | `actual`                                         |
| Chili (red, large)                                         | Jan-Mei 2024 dan Jul-Nov 2026 (celah Jun 2024 s.d. Jun 2026) | 10    | `actual` (529 baris) dan `aggregate` (329 baris) |
| Chili (red)                                                | Jan-Mei 2024                                                 | 5     | `aggregate`                                      |
| Chili (bird's eye), (bird's eye, green), (bird's eye, red) | Jan-Mei 2024                                                 | 5     | `aggregate`                                      |

- **Rata-rata nasional cabai merah keriting** (±196-206 pasar per bulan): Jul Rp48.730, Agu Rp46.943, Sep Rp51.951, Okt Rp70.859, Nov Rp79.479.
- **Nilai uji (Nov 2026, cabai merah keriting, rata-rata pasar per kota):** Bandung 94.075 | Jakarta Timur 66.075 | Bogor 72.500 | Kota Tasikmalaya 71.250 | Kab. Tasikmalaya (`TASIKMALAYA`) 77.500. Nilai ini dikunci di uji otomatis dan dicek lagi saat impor ke Supabase.
- **Tidak ada data Garut.**

## 4. Keterbatasan (wajib dicantumkan di proposal)

1. **Harga eceran**, bukan harga produsen. Dilarang mengklaim "harga yang diterima petani".
2. **Riwayat pendek untuk cabai merah keriting** (5 bulan): tidak cukup untuk klaim pola musiman. Fitur yang sah: deteksi lonjakan dan perbandingan antar kota.
3. Data bulanan (satu titik per pasar per bulan), bukan harian.
4. Beberapa komoditas hanya `aggregate` (bukan observasi aktual).
5. Jumlah pasar per kota kecil (2 pasar per kota untuk kota-kota demo); rata-rata per kota rentan terhadap pasar yang hilang.
6. Faktor grosir 0,8, susut 5%, dan ongkos angkut adalah **ASUMSI** tim, bukan data.
7. Nilai `price_idr` ≤ 0 ditolak pada tabel. Pada sumber BAPANAS, angka **0** kemungkinan berarti data kosong dan tidak boleh diimpor sebagai harga (**NEEDS VERIFICATION**).

## 5. Verifikasi BAPANAS (belum dilakukan)

Dari satu tangkapan layar (komoditas terpilih: Bawang Merah, tahun 2026, tingkat Konsumen, 38 provinsi). Yang harus dicek sebelum dipakai:

1. Apakah cabai merah keriting/besar tersedia?
2. Apakah tingkat Produsen tersedia untuk Jawa Barat dan sampai kab/kota?
3. Arti angka 0 pada tabel (diduga kosong).
4. Syarat penggunaan dan cara mencantumkan sumber.
5. Apakah ekspor Excel dapat tanpa login; apakah ada API.

**Aturan keputusan:** jika harga produsen cabai Jawa Barat tersedia, jadikan acuan harga tingkat petani; jika tidak, tetap pakai `wholesale_factor` (ASUMSI, berlabel).

## 6. Cuaca BMKG (diverifikasi, 22 Des 2026).

**Terverifikasi dari repo resmi BMKG** ([infoBMKG/data-cuaca](https://github.com/infoBMKG/data-cuaca); salinan yang dibaca tertanggal 7 Des 2026):

- Endpoint: `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=<kode>` (contoh dari repo: `adm4=31.71.01.1001`).
- Respons JSON: `lokasi` (`desa`, `kecamatan`, `kotkab`, `provinsi`, `lat`, `lon`, `timezone`) dan `data[0].cuaca` berupa larik hari, tiap hari larik entri dengan `local_datetime`, `weather_desc`, `image`, `t` (°C), `hu` (%), `ws` (km/jam), `wd`, `vs_text`.
- **Atribusi BMKG wajib** ditampilkan di aplikasi.
- Batas laju tidak tertulis di README repo. Angka 60 permintaan/menit/IP berasal dari halaman data BMKG yang ditemukan sebelumnya; anggap perlu diverifikasi.
- Bentuk URL alternatif `bmkg.go.id/publik/cuaca/{kode}` yang sempat ditemukan: **tidak dipakai**; pakai endpoint di atas.

**Terverifikasi dengan panggilan nyata (20 Des 2026):** `curl -sL` ke endpoint di atas untuk `adm4=32.06.24.2002`, dijalankan dari komputer pemilik, mengembalikan 7.883 byte. `lokasi.desa` = Singaparna. Struktur respons cocok dengan daftar di atas: `data[0].cuaca` berisi 3 hari (hari pertama hanya sebagian, mis. 2 entri; hari berikutnya 8 entri per hari), dengan field `local_datetime`, `weather_desc`, `t`, `hu`, `ws`, `wd`, `vs_text`, dan `image`. Nilai `weather_desc` berbahasa Indonesia ("Cerah", "Berawan", "Cerah Berawan", "Hujan Ringan"). Respons disimpan di `src/test/fixtures/bmkg_32.06.24.2002.json`. Domain `api.bmkg.go.id` tetap ditolak dari lingkungan penyusun dokumen. **Belum dicek:** batas 60 permintaan/menit/IP.

**Kode wilayah (`adm4`) kandidat untuk demo.** Format: `<prov>.<kab/kota>.<kecamatan>.<desa/kelurahan>`; desa berawalan 2xxx, kelurahan 1xxx. Daftar kode diambil dari repositori terbuka `kodewilayah/permendagri-72-2019` (`dist/base.csv`). **Peringatan:** itu berbasis Permendagri 72/2019, sedangkan BMKG memakai Kepmendagri 100.1.1-6117/2022; kode bisa berbeda di beberapa wilayah, jadi hasil harus dicocokkan dengan `lokasi.desa` dari respons BMKG.
Catatan: `api.bmkg.go.id` mengalihkan (301) ke `www.bmkg.go.id`; klien HTTP harus mengikuti redirect (`fetch` melakukannya secara bawaan, `curl` perlu `-L`).

| Wilayah                          | Kode                         | Catatan                                                                      |
| -------------------------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| Kab. Tasikmalaya (kabupaten)     | `32.06`                      | Wilayah asal petani demo (`admin2 = TASIKMALAYA`)                            |
| Kec. Singaparna                  | `32.06.24`                   | Cocok dengan penamaan dokumen resmi daerah ("320624 ... Kec. Singaparna")    |
| **Desa Singaparna (demo)**       | **`32.06.24.2002`**          | **Terverifikasi 20 Des 2026: respons BMKG mengembalikan `desa: Singaparna`** |
| Kota Tasikmalaya                 | `32.78`                      | 10 kecamatan                                                                 |
| Kec. Cihideung / Kel. Yudanagara | `32.78.01` / `32.78.01.1001` | Cadangan (kelurahan)                                                         |

Diterapkan di T-011 (DEC-027): cache di `weather_cache` dengan TTL 3 jam, dan cache lama dipakai dengan label bila panggilan gagal. Tool menghitung jumlah slot yang `weather_desc`-nya memuat "hujan" atau "petir" sebagai `rainSlots`. Verifikasi dengan panggilan nyata lewat tool (22 Des 2026): skema respons, upsert cache, dan cache hit semuanya berjalan. Yang belum diverifikasi: batas 60 permintaan per menit dan seberapa sering BMKG memperbarui datanya.

## 7. Gemini API (dokumentasi resmi; kemudian diuji dengan kunci pada 20-21 Des, lihat DEC-021)

Sumber: halaman resmi ai.google.dev (salinan tertanggal 2 Nov 2026; halaman bisa sudah berubah, cek ulang saat implementasi).

- SDK JavaScript/TypeScript: paket `@google/genai`, `new GoogleGenAI({})`.
- Daftar model yang berstatus **stabil** mencakup `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`. Contoh function calling resmi memakai `gemini-3.8-flash`. `gemini-2.0-flash` dan `2.0-flash-lite` **sudah dimatikan**; keluarga 2.5 hanya untuk pengguna lama. Halaman model tidak menyebut model mana yang mendukung function calling.
- **Batas gratis: angka TIDAK dicantumkan di dokumentasi**; halaman rate limit hanya menyatakan batas berlaku **per proyek** (bukan per kunci), kuota harian direset tengah malam Waktu Pasifik, dan merujuk ke AI Studio untuk angka aktif. Ketersediaan tiap model di tingkat gratis harus dilihat di AI Studio.
- Contoh function calling di dokumentasi memakai **Interactions API** (`client.interactions.create`, langkah `function_call` / `function_result`, `previous_interaction_id`, `tool_choice` dengan mode `auto`/`any`/`none`/`validated`). Halaman itu **tidak** menyebut apakah `generateContent` masih dianjurkan untuk function calling. Model tidak mengeksekusi fungsi sendiri; aplikasi yang menjalankannya (cocok dengan gerbang persetujuan kita).
- Implikasi desain: lihat DEC-018 dan DEC-021 di DECISIONS.md.
- **Batas laju nyata** (halaman Rate Limit AI Studio, proyek "Default Gemini Project", 20 Des 2026; tier tidak tertera di halaman itu). Berlaku per proyek:

| Model | Permintaan/menit | Token/menit | Permintaan/hari |
|---|---|---|---|
| `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite` | 15 | 250 ribu | 500 |
| `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-4-hydrogen`, Helium | 5 | 250 ribu | 20 |

## 8. Data Buyer Network dan supply (aturan; sebagian besar PROPOSED)

| Jenis data | Status | Aturan |
|---|---|---|
| Harga | IMPLEMENTED (WFP/HDX) | **Eceran**, bukan *farmgate* (harga di tingkat petani). Data farmgate belum ada |
| Cuaca | IMPLEMENTED (BMKG) | Tampilkan sumber, waktu, dan label cache |
| Buyer | 8 data sintetis | Berlabel dummy; bukan buyer aktif; tidak masuk matching nyata |
| Prospect hasil discovery | PROPOSED | Wajib `source_url`, provider, waktu, cuplikan/evidence, confidence. Belum tentu valid |
| Buyer Intelligence | PROPOSED | Analisis; bukan evidence verifikasi, bukan demand. Cantumkan yang belum diketahui |
| Demand | PROPOSED | Hanya sah bila dikonfirmasi buyer, dengan kanal, bukti, aktor, dan masa berlaku |
| Panen | PROPOSED | Estimasi dipisah dari volume tersedia |

**Kualitas dan batasan:** bedakan `real` dan `synthetic`; data yang tidak ada ditulis tidak diketahui, tidak dikarang; data pribadi nyata tidak dipakai sebelum ada consent, kebijakan retensi, dan opt-out (O-20).

## Data kode wilayah (form profil)

- Sumber: [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT, lisensi di `public/wilayah/LICENSE.txt`), mengikuti Kepmendagri No. 300.2.2-2430 Tahun 2025.
- Dibuat ulang: `npx tsx scripts/buat_wilayah.ts path/ke/db/wilayah.sql`.
- ASUMSI: kode desa ini diterima BMKG. BMKG menyebut Kepmendagri 2022, jadi desa hasil pemekaran setelahnya mungkin belum dikenal BMKG.
