> **ARSIP (20 Desember 2026).** Ini isi `PROJECT.md` versi pertama (panduan awal tim), disimpan utuh sebagai riwayat.
> Dokumen yang berlaku sekarang: [`AGENTS.md`](../../AGENTS.md), [`PROJECT.md`](../../PROJECT.md), dan dokumen di `docs/`.
> Jika ada perbedaan, dokumen terbaru yang benar. Perbedaan yang diketahui: harga minimal petani demo kini Rp50.000 (bukan Rp55.000), dan nama kunci Supabase kini "Secret key" (bukan `service_role`).

# PROJECT.md: ZYVORA · AgriTrade Agent

> **Sumber kebenaran tunggal** untuk dua anggota tim dan AI agent pembantu kita.
> Kalau ada konflik antara dokumen ini dan ide spontan, **dokumen ini menang**.
> Kalau perlu mengubah keputusan, ubah dokumen ini dulu, baru kodenya.
> Terakhir diperbarui: 20 Desember 2026.

---

## 0. Cara memakai dokumen ini

**Untuk manusia:** baca bagian 1-8 sekali, lalu pakai bagian 14 (jadwal) dan 15 (checklist) setiap hari.

**Untuk AI agent (Claude, Gemini, Copilot, Cursor, dll.):** baca seluruh dokumen sebelum menulis kode. Patuhi bagian 13 tanpa pengecualian. Dokumen ini boleh disalin ke root repo dan diberi nama `AGENTS.md` atau `CLAUDE.md` kalau tool kalian mengharapkan nama itu.

Tanda di dokumen ini:
- **ASUMSI**: angka buatan tim, harus dilabeli jelas di UI dan proposal.
- **TODO-VERIFIKASI**: belum dicek, jangan dianggap benar sebelum dicek.
- **WAJIB**: aturan lomba, melanggar berarti pengurangan nilai atau diskualifikasi.

---

## 1. Identitas tim

| Butir | Isi |
|---|---|
| Nama tim | **ZYVORA** |
| Cabang lomba | Software Development, Tech League 2026 (GDGoC IPB University) |
| Tema | *Agentic Era: Human-AI Collaboration in the Digital Economy* |
| Fokus | Artificial Intelligence dan Agentic Systems |
| Produk | **AgriTrade Agent** |
| Tagline tim | Reimagine What's Possible. |
| Ketua tim | TODO (nama lengkap, NIM/NISN) |
| Anggota 2 | TODO (nama lengkap, NIM/NISN) |
| Narahubung panitia (Software Development) | Cetta Ananta Maulana, +6281221939403 |
| Dashboard peserta | league.gdgocipb.com |
| Kanal informasi resmi | gdgocipb.com, Instagram @gdgoc.ipb |

Catatan nama: nama tim tidak boleh kasar, bermuatan SARA, atau memakai nama merek/lembaga yang tidak berafiliasi. Sebelum daftar, cari "Zyvora" di Google, Instagram, dan basis data merek (DJKI) untuk memastikan tidak bentrok dengan merek yang sudah ada.

---

## 2. Tujuan tunggal dan prinsip kerja

**Tujuan:** membangun satu agen AI yang *benar-benar bekerja* (bukan chatbot), dengan kendali manusia yang jelas, stabil saat demo, dan bisa kami jelaskan sampai ke baris kodenya.

Urutan prioritas ketika waktu mepet (dari yang paling dilindungi):
1. Alur agen end-to-end (tool calling, otonomi, gerbang persetujuan).
2. Stabilitas dan deployment.
3. Video demo, README, proposal.
4. UI/UX dan poster.
5. Fitur tambahan.

**Satu aturan emas:** kalau harus memangkas, pangkas tampilan dan fitur tambahan. **Jangan pernah memangkas alur agen.**

Prinsip:
- Satu alur utama yang dalam lebih baik daripada banyak fitur dangkal.
- Kami harus paham setiap bagian kode yang kami kumpulkan (ada 25% nilai Final untuk penguasaan teknis).
- Klaim harus jujur dan bisa dibuktikan dari data.
- Semua data pribadi adalah data sintetis.

---

## 3. Fakta kompetisi (WAJIB)

### 3.1 Tanggal penting (semua WIB, UTC+7)

| Kegiatan | Tanggal |
|---|---|
| Pendaftaran reguler (Rp79.000/tim) | sampai **4 Januari 2027** (early bird sudah lewat) |
| **Deadline submission karya** | **6 Januari 2027, 23.59 WIB** (sistem mengunci otomatis, telat 1 menit = ditolak) |
| Seleksi Preliminary | 7-10 Januari 2027 |
| Pengumuman finalis (5 tim) | 11 Januari 2027 (konfirmasi hadir paling lambat 11 Jan 23.59) |
| Voting Juara Favorit | 11-19 Januari 2027 |
| Technical Meeting finalis (Zoom) | 12 Januari 2027 |
| Deadline pitch deck | 16 Januari 2027, 23.59 |
| Presentasi Final (Zoom) | 17 Januari 2027 |
| Pengumuman juara | 20 Januari 2027 |
| Awarding (offline, wajib hadir min. 1 perwakilan, biaya sendiri) | 30 Januari 2027 |

Waktu resmi adalah waktu server Dashboard Peserta. Email/WhatsApp tidak menggantikan unggahan di dashboard. **Target internal: unggah paling lambat 5 Januari.**

### 3.2 Berkas Preliminary (semua lewat Dashboard Peserta)

| Berkas | Ketentuan | Nama file |
|---|---|---|
| Proposal teknis | PDF, maks. 10 MB, maks. 10 halaman isi (di luar cover, daftar pustaka maks. 1 hlm, lampiran maks. 5 hlm). Times New Roman 14 judul / 12 isi, spasi 1,5, justified, margin kiri 4 cm, atas/kanan/bawah 3 cm, A4 portrait. Cover wajib pakai template (ipb.link/cover-proposal-tech-league). Daftar pustaka gaya IEEE. | `SoftDev_Nama Tim_Nama Ketua Tim_Proposal` |
| Poster | JPG/PNG, **1080 x 1350 px** (rasio 4:5), maks. 5 MB. Wajib: identitas tim, judul karya, arsitektur/fitur utama, visual antarmuka, **QR Code** ke preview karya (tanpa login, aktif sampai 19 Jan). | `SoftDev_Nama Tim_Nama Ketua Tim_Poster` |
| Surat Pernyataan Orisinalitas | PDF, maks. 2 MB, template di ipb.link/orisinalitas-tech-league, ttd ketua + meterai (boleh digital), nama lengkap, NIM/NISN, tanggal. **Wajib mendeklarasikan penggunaan alat AI.** | `SoftDev_Nama Tim_Nama Ketua Tim_Orisinalitas` |
| Tautan repositori | GitHub/GitLab **publik**, README.md dengan 9 bagian (lihat 3.4) | (URL) |
| Tautan aplikasi berjalan | URL live deployment, aktif tanpa hambatan login (atau sertakan akun demo), **sampai 19 Jan 23.59**, dianjurkan sampai 30 Jan | (URL) |
| Video demonstrasi | 90 detik sampai 3 menit, min. 720p, **satu take** tanpa potongan yang menyembunyikan error, narasi opsional (boleh teks di layar), data sintetis/open data, **versi yang sama dengan deployment dan repo saat deadline**. YouTube (Unlisted) atau Google Drive (Anyone with the link), aktif sampai 19 Jan 23.59. Durasi di luar rentang: -5 poin. | (URL) |

### 3.3 Berkas Final (hanya 5 finalis)

- **Pitch deck:** PDF, maks. 20 MB, maks. 15 slide (di luar cover dan lampiran). Wajib memuat daftar library/dependency utama beserta lisensinya dan deklarasi penggunaan alat AI. Nama: `SoftDev_Nama Tim_Nama Ketua Tim_PitchDeck`. Unggah sebelum 16 Jan 23.59.
- **Sesi Final (Zoom):** 10 menit presentasi + live demo, lalu 10 menit tanya jawab. Peringatan di menit ke-8 dan ke-9, lalu dihentikan paksa. Terlambat > 15 menit = mengundurkan diri.
- **Live demo harus software yang berjalan**, bukan putar ulang video. Gangguan: waktu pemulihan maks. 2 menit (timer tetap jalan), lalu beralih ke **video cadangan** (wajib disiapkan).
- **Kode dibekukan** setelah 6 Januari. Boleh: restart server, redeploy commit yang sama, perpanjang hosting, isi ulang kuota/API key, reset/tambah akun demo berdata dummy.
- Mentor/guru/dosen dilarang masuk ruang presentasi. Kedua anggota harus mampu menjelaskan kode, alur fitur, arsitektur, dan logika agen secara mendalam.

### 3.4 README.md wajib memuat (9 bagian)

(1) project header, (2) key features, (3) tech stack, (4) system prerequisites, (5) environment variables, (6) getting started, (7) usage example, (8) demo credentials, (9) license dan acknowledgments.

### 3.5 Rubrik penilaian

**Preliminary** (berbasis berkas, juri juga menguji tautan deployment sendiri):

| Kriteria | Bobot |
|---|---|
| Implementasi agen AI dan kolaborasi manusia (tool calling, otonomi, batas kendali manusia yang jelas dan teruji) | **25%** |
| Fungsionalitas dan kualitas teknis produk (stabil, end-to-end, kualitas repo/README) | 20% |
| Identifikasi masalah dan nilai solusi (sektor ekonomi digital, satu pelanggan utama, keunggulan vs sistem eksisting) | 20% |
| Arsitektur sistem dan rekayasa teknis | 15% |
| Rancangan UI/UX dan visual poster | 10% |
| Potensi dampak dan keberlanjutan (manfaat terukur, roadmap) | 10% |

**Final:** demo live dan eksekusi agen **30%**, penguasaan teknis dan tanya jawab **25%**, fungsionalitas dan stabilitas **20%**, kualitas presentasi dan pitch deck 15%, UI/UX dan kesiapan pengguna 10%.

### 3.6 Sanksi

- Ringan (berkas tidak sesuai format): **-5 poin**.
- Sedang (tidak menaati arahan panitia, absen tanpa izin): **-15 poin**.
- Berat (plagiarisme, pemalsuan data/dokumen, **penggunaan AI atau karya pihak lain tanpa deklarasi**, joki, konten terlarang): **diskualifikasi** dan pencabutan penghargaan. Pelanggaran satu anggota berlaku untuk seluruh tim. Biaya pendaftaran tidak dikembalikan.

### 3.7 Boleh dan dilarang (ringkas)

**Boleh:** library/framework open source (patuhi lisensi), template generik yang dikustomisasi signifikan, aset berlisensi, **alat AI untuk brainstorming/dokumentasi/debugging/refactoring (wajib dideklarasikan)**, data publik terbuka atau data sintetis.

**Dilarang:** menyalin kode tanpa atribusi/lisensi, membeli atau memesan proyek jadi, memakai karya tim lain, melibatkan pihak luar untuk logika inti/antarmuka utama/arsitektur, menyisipkan kode berbahaya, memuat konten SARA/pornografi/kekerasan, memakai data pribadi nyata tanpa persetujuan tertulis.

**Bahasa:** proposal dan dokumen berbahasa Indonesia yang baik dan benar. Istilah teknis asing ditulis *miring*.

---

## 4. Produk: AgriTrade Agent

### 4.1 Masalah

Petani skala kecil sering menjual ke tengkulak karena tidak punya gambaran harga pasar terkini, perbandingan antar kota, risiko cuaca, dan pembeli alternatif. Keputusan "jual ke mana dan di harga berapa" diambil dengan informasi minim.

### 4.2 Pengguna utama (satu saja)

Petani semua komoditas, skala kecil-menengah (atau ketua kelompok tani). Skenario demo: cabai merah di **Tasikmalaya, Jawa Barat**. Dalam demo, petani adalah akun dummy.

### 4.3 Solusi dalam satu kalimat

Petani menulis perintah singkat ("panen 2 ton cabai merah keriting minggu depan"), agen mengurainya, mengumpulkan harga pasar dan cuaca, membandingkan kota tujuan, menyusun draf penawaran ke pembeli, lalu **berhenti dan menunggu persetujuan petani** sebelum mengirim apa pun.

### 4.4 Lingkup (kunci agar selesai dalam 17 hari)

**DALAM lingkup (v1):**
- Komoditas: cabai merah keriting (utama) dan cabai merah besar.
- Asal: Tasikmalaya. Kota tujuan: **Kota Bandung, Kota Jakarta Timur, Kota Bogor**.
- ±8 pembeli dummy, 1 akun petani demo.
- Pengiriman penawaran **disimulasikan** (tabel `outbox` + endpoint mock), tidak mengirim WhatsApp/email sungguhan.
- Web app (Next.js), 3 halaman utama.

**DI LUAR lingkup (jangan dikerjakan):**
- Pembayaran sungguhan, login kompleks/multi-role, aplikasi mobile, komoditas lain, prediksi harga berbasis machine learning, integrasi WhatsApp sungguhan, notifikasi push, multi-bahasa.

### 4.5 Pernyataan dampak yang JUJUR

- Boleh: "estimasi selisih harga antar kota tujuan", "mengurangi waktu riset harga dari sekian menit menjadi sekian detik (ukur di demo)".
- **Dilarang:** "petani untung X%" atau "harga yang diterima petani", karena sebagian besar data harga adalah harga eceran, bukan harga di tingkat petani. Tulis "harga acuan pasar".

---

## 5. Pemetaan syarat tema ke fitur

| Syarat tema (guidebook hal. 7) | Wujud di AgriTrade |
|---|---|
| 1. Bukan sekadar chatbot teks | Agen memicu komputasi dan perubahan data (kueri DB, panggil API cuaca, tulis draf, catat audit). |
| 2. Tool calling / action execution | Fungsi: ambil harga, tren, cuaca, daftar pembeli, hitung estimasi, buat draf, kirim penawaran. |
| 3. Reasoning dan task decomposition | Perintah tingkat tinggi dipecah menjadi sub-task berurutan/adaptif; rencana ditampilkan di UI. |
| 4. Human-in-the-loop | **Approval gate** berbasis risiko di kode (bagian 7.3). Petani menjadi penentu tujuan dan validator aksi berisiko. |

---

## 6. Alur utama (golden path, ini yang didemokan)

Input petani: *"Panen 2 ton cabai merah keriting minggu depan, lokasi Tasikmalaya. Harga minimal Rp55.000/kg."* (angka harga minimal adalah ASUMSI demo)

1. **Parse:** agen mengurai menjadi komoditas, volume (kg), lokasi, rentang tanggal, harga minimal. Hasil parse ditampilkan untuk dikonfirmasi pengguna.
2. **Plan:** agen membuat daftar sub-task dan menampilkannya.
3. **Harga:** panggil `get_price_snapshot` untuk Tasikmalaya (acuan lokal) dan 3 kota tujuan.
4. **Tren:** panggil `get_price_trend`, deteksi lonjakan harga.
5. **Cuaca:** panggil `get_weather_forecast` untuk lokasi dan periode panen. Tandai risiko jika ada hujan.
6. **Pembeli:** panggil `list_buyers` untuk kota tujuan yang sesuai volume.
7. **Hitung:** panggil `estimate_net_return`, hasilnya peringkat 3 pilihan beserta alasan dan peringatan.
8. **Draf:** `create_offer_draft` untuk pilihan terbaik (status `draft`).
9. **GERBANG PERSETUJUAN:** agen berhenti. UI menampilkan kartu persetujuan (pembeli, volume, harga, peringatan). Petani boleh **setujui**, **ubah** (harga/volume), atau **tolak**.
10. **Eksekusi:** hanya setelah disetujui, `send_offer` dijalankan (simulasi), dicatat di `outbox` dan audit log.
11. **Ringkasan:** agen menyajikan hasil dan langkah berikutnya.

Skenario kegagalan yang **harus** bisa didemokan atau diuji: API cuaca gagal (pakai cache dan beri label), harga di bawah minimal petani (agen memperingatkan dan tidak menyetujui sendiri), pengguna menolak (run berhenti rapi, tidak ada aksi).

---

## 7. Desain agen

### 7.1 Prinsip desain

- **Loop agen ditulis sendiri** (tanpa LangChain/framework agen). Alasan: kontrol penuh, sedikit dependensi, dan mudah dijelaskan saat tanya jawab Final.
- **State disimpan di database**, bukan di memori server. Setiap request HTTP hanya menjalankan satu langkah (atau beberapa langkah singkat), sehingga aman di lingkungan *serverless* yang punya batas durasi dan agen bisa berhenti menunggu persetujuan lalu dilanjutkan.
- **Gerbang persetujuan ditegakkan di kode server, bukan di prompt.** Model tidak bisa "membujuk" sistem melewati gerbang.

### 7.2 Daftar tool

| Tool | Jenis | Risiko | Persetujuan |
|---|---|---|---|
| `get_price_snapshot(commodity, admin2[], level)` | baca DB | RENDAH | otomatis |
| `get_price_trend(commodity, admin2, months)` | baca DB, hitung lonjakan | RENDAH | otomatis |
| `get_weather_forecast(adm4)` | panggil API BMKG (dengan cache) | RENDAH | otomatis |
| `list_buyers(commodity, admin2[], volume_kg)` | baca DB | RENDAH | otomatis |
| `estimate_net_return(...)` | komputasi murni | RENDAH | otomatis |
| `create_offer_draft(...)` | tulis DB internal | SEDANG | otomatis + dicatat |
| `send_offer(offer_id)` | aksi keluar (disimulasikan) | **TINGGI** | **WAJIB** |

Stretch (hanya jika semua selesai): `confirm_deal(offer_id)` sebagai aksi TINGGI kedua.

### 7.3 Aturan gerbang persetujuan

- Tool berisiko TINGGI **tidak boleh** dieksekusi tanpa baris `approvals` berstatus `approved`/`edited` yang parameternya cocok (`params_hash`). Jika parameter berubah setelah disetujui, persetujuan batal.
- Fungsi `executeTool()` adalah satu-satunya pintu eksekusi. Ia memeriksa tingkat risiko tool di tabel registri, bukan dari keluaran model.
- Harga penawaran di bawah harga minimal petani: tampil sebagai peringatan merah di kartu persetujuan dan tidak bisa disetujui otomatis.
- Semua langkah (rencana, panggilan tool, hasil, persetujuan) masuk `agent_steps` sebagai **audit log** yang bisa dilihat di UI.

### 7.4 Siklus hidup run

```
POST /api/runs            -> buat run (status: running), jalankan loop
loop (maks. 12 langkah):
  model memilih tool_call -> validasi argumen (zod) -> executeTool()
  jika tool TINGGI tanpa persetujuan -> buat approval(pending),
     run.status = awaiting_approval, BERHENTI
POST /api/approvals/:id   -> {decision: approve|edit|reject, params?}
  approve/edit -> run.status = running, lanjutkan loop
  reject       -> run.status = rejected, selesai
selesai -> run.status = completed (atau failed dengan pesan galat)
```

### 7.5 Pagar pengaman

- Argumen tool divalidasi skema **zod**. Model **tidak pernah** menulis SQL mentah; semua kueri berparameter dan dibuat oleh kode kami.
- Batas langkah per run (12), batas coba ulang per tool (1), *timeout* per panggilan eksternal.
- Panggilan model gagal: coba ulang dengan *backoff* maks. 2 kali, lalu run `failed` dengan pesan jelas di UI.
- Data pribadi hanya sintetis. Tidak ada rahasia di prompt atau repo.

---

## 8. Data

### 8.1 Sumber

| Sumber | Isi | Status |
|---|---|---|
| **WFP via HDX** `wfp_food_prices_idn.csv` (sumber asli: BPS dan PIHPS Bank Indonesia) | Harga eceran per pasar (219 pasar, 34 provinsi), bulanan (tanggal 15) | **Sudah dicek** (bagian 8.2) |
| **Panel Harga Pangan BAPANAS** lewat Database Non Komoditas Kementan (datanonkom.pertanian.go.id) | Harga tingkat **Produsen, Grosir, Konsumen**; harian/mingguan/bulanan; provinsi dan kab/kota; ekspor Excel | **TODO-VERIFIKASI** (bagian 8.3) |
| **PIHPS Nasional** bi.go.id/hargapangan | Harga eceran terkini (contoh: tampil 18 Des 2026), tidak ditemukan API resmi | Snapshot manual |
| **BMKG** Prakiraan Cuaca Terbuka | 3 hari, tingkat kelurahan/desa, JSON, update 2x/hari | Dipanggil langsung (bagian 8.4) |
| Pembeli, petani, kontrak, transaksi | Data sintetis buatan tim | Seed dummy |

### 8.2 Fakta terverifikasi dari `cabai_2024.csv` (analisis tim, 20 Des 2026)

- Sejak 24 Des 2026 database memuat dataset penuh (345.339 observasi, 27 komoditas, 222 pasar); berkas cabai di atas tinggal subset uji., tanggal terakhir 15 Nov 2026. Semua tipe harga **Retail**, satuan KG, mata uang IDR.
- Cakupan waktu **bolong**:

| Komoditas | Periode data |
|---|---|
| Chili (red, curly) | Jul-Nov 2026 (5 bulan) |
| Chili (red, large) | 10 bulan tersebar 2024-2026 |
| Chili (red), bird's eye, dan variannya | Jan-Mei 2024 saja |

- Rata-rata nasional cabai merah keriting (±196-206 pasar): Sep **Rp51.951**, Okt **Rp70.859**, Nov **Rp79.479**.
- Harga cabai merah keriting Nov 2026 (rata-rata pasar per kota), dipakai sebagai **nilai uji** (*sanity test*):

| Kota | Rp/kg |
|---|---|
| Kota Surabaya | 53.750 |
| Kota Semarang | 60.000 |
| Kota Jakarta Timur | 66.075 |
| Kota Tasikmalaya | 71.250 |
| Kota Bogor | 72.500 |
| Kab. Tasikmalaya | 77.500 |
| Kota Bandung | 94.075 |

- **Tidak ada data Garut.** Pakai Tasikmalaya.
- Karena riwayat pendek, **jangan menjanjikan prediksi musiman**. Fitur analitik yang boleh diklaim: *deteksi lonjakan* dan *perbandingan antar kota*.

### 8.3 Kandidat sumber tambahan: Panel Harga BAPANAS (TODO-VERIFIKASI)

Dari tangkapan layar halaman Panel Harga Pangan: ada pilihan tingkat **Produsen / Grosir / Konsumen**, periode Harian / Mingguan / Bulanan, perbandingan antarwilayah dan antarkomoditas, level provinsi dan kab/kota, serta tombol ekspor Excel. Jika terbukti memuat cabai, sumber ini lebih kuat untuk klaim karena ada **harga tingkat produsen** dan **granularitas lebih halus**, sehingga agen bisa membandingkan rantai harga produsen, grosir, dan konsumen.

Yang harus dicek sebelum dipakai (urutkan, catat hasilnya di bagian 16):
1. Apakah komoditas cabai merah keriting/besar ada? (tangkapan layar memilih Bawang Merah)
2. Apakah tingkat Produsen tersedia untuk Jawa Barat dan untuk kab/kota, atau hanya provinsi?
3. Angka **0** di tabel (contoh: kabupaten Aceh Selatan) kemungkinan berarti **data kosong**. Jangan dihitung sebagai harga. Ada tombol "Sembunyikan Data 0".
4. Syarat penggunaan/lisensi dan cara mencantumkan sumber (Badan Pangan Nasional).
5. Apakah ekspor Excel bisa tanpa login? Apakah ada API? (kalau tidak ada, pakai snapshot manual dan tulis tanggal pengambilan)

**Aturan keputusan:** bila harga produsen cabai untuk Jawa Barat tersedia, pakai sebagai acuan harga tingkat petani. Bila tidak, gunakan `WHOLESALE_FACTOR` (ASUMSI) dan beri label jelas.

### 8.4 Cuaca BMKG

- Atribusi BMKG **wajib** ditampilkan di UI dan README.
- Batas akses 60 permintaan/menit/IP. Simpan hasil di `weather_cache` (TTL 6 jam, data diperbarui 2x sehari). Kalau gagal, pakai cache dan beri label "data cache".
- Memakai kode wilayah tingkat IV (kelurahan/desa, Kepmendagri 100.1.1-6117 Tahun 2022). **TODO-VERIFIKASI:** cari kode untuk lokasi demo di Tasikmalaya.
- **TODO-VERIFIKASI:** dokumentasi menampilkan dua bentuk URL (`api.bmkg.go.id/publik/prakiraan-cuaca?adm4=...` di repo resmi, dan `bmkg.go.id/publik/cuaca/{kode}` di halaman data). Uji keduanya, pakai yang berjalan, simpan satu respons contoh sebagai fixture uji.
- Aturan risiko: jika `weather_desc` pada periode panen mengandung "Hujan", beri tanda risiko kualitas/pengiriman.

### 8.5 Asumsi yang harus dilabeli ASUMSI di UI dan proposal

| Parameter | Nilai awal | Catatan |
|---|---|---|
| Harga minimal petani demo | Rp55.000/kg | dummy |
| Ongkos angkut ke Bandung / Jakarta Timur / Bogor | Rp800 / Rp1.500 / Rp1.200 per kg | dummy |
| Susut (kehilangan bobot) | 5% | dummy |
| `WHOLESALE_FACTOR` (harga grosir dari harga eceran) | 0,8 | dipakai hanya jika data produsen/grosir tidak ada |
| Ambang lonjakan harga | +20% dibanding rata-rata 2 bulan sebelumnya | dapat diubah |

Rumus estimasi (indikatif, dipakai untuk **peringkat**, bukan janji pendapatan):
`net_per_kg = harga_acuan_kota_tujuan x (1 - susut) - ongkos_angkut`, di mana `harga_acuan` memakai harga grosir bila tersedia, jika tidak `harga_eceran x WHOLESALE_FACTOR`. Harga usulan = `max(harga_minimal_petani, dibulatkan ke 500 terdekat dari net_per_kg)`.

### 8.6 Atribusi data (wajib di README dan proposal)

WFP (via HDX), BPS, PIHPS Bank Indonesia, Badan Pangan Nasional (jika dipakai), BMKG. **TODO-VERIFIKASI:** lisensi dataset HDX (cek bagian *License* di halaman dataset, tidak ada di berkas metadata).

---

## 9. Stack

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa | **TypeScript** di seluruh proyek | Satu bahasa untuk UI dan API, cocok untuk dua orang |
| Web | **Next.js (App Router)** | UI dan route handler dalam satu repo, deploy mudah |
| UI | Tailwind CSS + shadcn/ui, Recharts | Cepat, konsisten, tampilan rapi tanpa banyak desain manual |
| Database | **Supabase (PostgreSQL)** via `supabase-js`, migrasi SQL di `supabase/migrations` | Sesuai keputusan tim |
| LLM | **Gemini** lewat SDK resmi Google Gen AI (`@google/genai`), function calling | Lomba dari GDG, tersedia *free tier*. Nama model disimpan di env `GEMINI_MODEL`, jangan di-*hardcode* |
| Validasi | zod | Validasi argumen tool dan input API |
| Uji | vitest | Uji fungsi tool dan gerbang persetujuan |
| Deploy | **Vercel** (app) + Supabase | Gratis untuk skala lomba |

**TODO-VERIFIKASI saat setup:** nama model Gemini yang mendukung function calling dan batas *free tier* terkini (dokumentasi resmi Google), batas durasi fungsi Vercel (atur `maxDuration`), dan kebijakan proyek Supabase gratis yang tidak aktif (bisa dijeda; pastikan aktif sampai 30 Jan, kunjungi rutin dan jangan sampai terjeda sebelum Awarding).

Aturan dependensi: catat versi di `package.json` (*pin*), simpan daftar library utama beserta lisensinya di `docs/DEPENDENCIES.md` (dipakai untuk proposal dan pitch deck). Tidak boleh menambah dependensi tanpa alasan tertulis.

---

## 10. Arsitektur

```
Pengguna (browser)
   |
Next.js UI  <--->  Route handlers (/api/runs, /api/approvals, ...)
                        |
                  Agent runner (loop buatan sendiri)
                   |        |         |            |
               Gemini    executeTool()  Supabase   BMKG API
              (function   (gerbang      (Postgres)  (+ cache)
               calling)   persetujuan)
```

Halaman UI (hanya tiga):
1. **Beranda:** kotak perintah, riwayat run.
2. **Detail run:** hasil parse, rencana sub-task, linimasa langkah (tool dan hasilnya), peringkat kota tujuan, draf penawaran, **kartu persetujuan**, audit log.
3. **Pengaturan:** harga minimal, parameter asumsi (bagian 8.5), tentang data dan atribusi (termasuk BMKG).

---

## 11. Skema database (Postgres/Supabase)

> **Versi yang berlaku adalah `supabase/migrations/0001_init.sql`** (sudah diuji). Blok di bawah ini hanya ringkasan. Perbedaan: migrasi menambah tabel `app_settings` (parameter asumsi bagian 8.5), batas unik pada `farmers.name` dan `buyers.name`, dan `unique (run_id, seq)` pada `agent_steps`. Jika ada perbedaan, migrasi yang benar.

```sql
create table markets (
  id bigint generated always as identity primary key,
  name text not null,
  admin1 text,            -- provinsi
  admin2 text,            -- kabupaten/kota
  latitude double precision,
  longitude double precision,
  unique (name, admin2)
);

create table price_observations (
  id bigint generated always as identity primary key,
  obs_date date not null,
  market_id bigint references markets(id),
  admin1 text, admin2 text,
  commodity text not null,
  level text not null check (level in ('retail','wholesale','producer')),
  price_idr numeric not null,
  unit text not null default 'KG',
  priceflag text,          -- actual | aggregate
  source text not null,    -- wfp_hdx | bapanas | pihps_manual
  retrieved_on date
);
create index on price_observations (commodity, admin2, obs_date);

create table farmers (            -- sintetis
  id uuid primary key default gen_random_uuid(),
  user_id uuid,                   -- auth.users (akun demo)
  name text not null,
  admin2 text not null,
  adm4_code text,                 -- kode wilayah BMKG
  min_price_idr numeric not null
);

create table buyers (             -- sintetis
  id bigint generated always as identity primary key,
  name text not null,
  type text,                      -- pasar_induk | katering | restoran
  admin2 text not null,
  min_volume_kg numeric, max_volume_kg numeric,
  transport_cost_per_kg numeric   -- ASUMSI
);

create table weather_cache (
  adm4_code text primary key,
  fetched_at timestamptz not null,
  payload jsonb not null
);

create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  input_text text not null,
  parsed jsonb,
  status text not null check (status in
    ('running','awaiting_approval','completed','rejected','failed')),
  error text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table agent_steps (        -- AUDIT LOG
  id bigint generated always as identity primary key,
  run_id uuid references agent_runs(id) on delete cascade,
  seq int not null,
  kind text not null check (kind in ('plan','tool_call','tool_result','message','approval')),
  tool_name text,
  args jsonb, result jsonb,
  latency_ms int,
  created_at timestamptz default now()
);

create table offers (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references agent_runs(id),
  buyer_id bigint references buyers(id),
  commodity text, volume_kg numeric, price_per_kg numeric,
  status text not null check (status in ('draft','pending_approval','sent','cancelled')),
  created_at timestamptz default now(), sent_at timestamptz
);

create table approvals (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references agent_runs(id),
  action text not null,            -- mis. 'send_offer'
  risk text not null,
  params jsonb not null,
  params_hash text not null,
  status text not null check (status in ('pending','approved','edited','rejected')),
  decided_params jsonb,
  decided_at timestamptz
);

create table outbox (             -- pengiriman SIMULASI
  id bigint generated always as identity primary key,
  offer_id uuid references offers(id),
  channel text, payload jsonb, sent_at timestamptz default now()
);
```

Keamanan: aktifkan RLS pada semua tabel. Kunci `service role` hanya dipakai di sisi server (route handler) dan **tidak pernah** diekspos ke browser. Rahasia disimpan di variabel lingkungan, bukan di repo.

---

## 12. Struktur repo

```
/
├─ PROJECT.md            (dokumen ini; boleh juga AGENTS.md)
├─ README.md             (9 bagian wajib lomba)
├─ docs/
│  ├─ AI_USAGE.md        (catatan penggunaan AI, lihat bagian 13)
│  ├─ DEPENDENCIES.md    (library + lisensi)
│  ├─ DATA.md            (sumber, tanggal pengambilan, hasil verifikasi)
│  └─ DECISIONS.md       (keputusan penting + alasan)
├─ data/
│  └─ cabai_*.csv        (hasil saringan kecil; JANGAN commit CSV 50 MB mentah)
├─ supabase/migrations/
├─ scripts/              (impor data, seed dummy)
└─ src/
   ├─ app/               (halaman + route handler)
   ├─ agent/             (runner, tools/, registry risiko, gerbang, prompt)
   ├─ lib/               (supabase, bmkg, harga, estimasi)
   └─ components/
```

---

## 13. Aturan untuk AI agent (WAJIB dipatuhi)

1. **Baca PROJECT.md dulu.** Jangan membangun apa pun di luar bagian 4.4 (lingkup).
2. **Jangan mengubah stack, skema, atau aturan gerbang** tanpa persetujuan manusia dan pembaruan dokumen ini.
3. **Minta persetujuan sebelum menambah dependensi.** Sebutkan nama, alasan, dan lisensi.
4. **Gerbang persetujuan hanya boleh ditegakkan di kode server** (bagian 7.3). Jangan pernah memindahkannya ke prompt.
5. Model tidak boleh menulis SQL mentah. Semua tool memakai kueri berparameter.
6. **Jangan mengarang data.** Angka harga berasal dari berkas/DB. Kalau data tidak ada, katakan tidak ada.
7. Tidak ada rahasia (API key, service role key) di kode, log, atau repo. Pakai `.env` dan sertakan `.env.example`.
8. Data pribadi hanya sintetis.
9. **Tulis kode yang bisa dijelaskan dua manusia dalam tanya jawab.** Sederhana, tanpa abstraksi berlebihan, komentar singkat untuk logika yang tidak jelas. Setelah menulis bagian penting, jelaskan cara kerjanya dalam bahasa sederhana.
10. Setiap tool dan gerbang punya uji (vitest). Jangan menyatakan selesai sebelum uji dan alur utama dijalankan.
11. Commit kecil dengan pesan jelas. Jangan memaksa-*push* atau menulis ulang riwayat.
12. **Catat penggunaan AI** di `docs/AI_USAGE.md`: tanggal, bagian yang dibantu, jenis bantuan (brainstorming/dokumentasi/debugging/refactoring/pembuatan kode). Ini bahan Surat Pernyataan Orisinalitas. Penggunaan AI yang tidak dideklarasikan = diskualifikasi.
13. Teks UI dan dokumen berbahasa Indonesia yang baik dan benar. Istilah asing di dokumen resmi ditulis *miring*.
14. Jangan menyalin kode dari sumber lain tanpa atribusi dan lisensi yang jelas.
15. Jika ada yang tidak jelas atau bertentangan dengan dokumen ini, **tanya dulu**, jangan menebak.

---

## 14. Jadwal (hari ini 20 Des, deadline 6 Jan 23.59 WIB)

| Tanggal | Fokus | Hasil yang diharapkan |
|---|---|---|
| 20-21 Des | Setup dan verifikasi | **Daftar tim di dashboard.** Repo publik, proyek Next.js + Supabase, kunci Gemini, uji satu panggilan Gemini dan satu panggilan BMKG. Selesaikan verifikasi data (bagian 8.3, 8.4, 16). |
| 22-23 Des | Data dan tool baca | Migrasi skema, impor `cabai_*.csv`, seed pembeli/petani dummy. Tool `get_price_snapshot`, `get_price_trend`, `list_buyers`, `estimate_net_return` + uji. |
| 24-27 Des | **Inti agen** | Loop agen, parse dan plan, `get_weather_forecast` + cache, `create_offer_draft`, **gerbang persetujuan** + `send_offer` simulasi, audit log. Alur lengkap jalan lewat API. |
| 28-30 Des | UI | Tiga halaman, kartu persetujuan, linimasa langkah, tabel peringkat. Mulai tulis proposal (latar belakang, solusi, arsitektur) paralel. |
| 31 Des-2 Jan | Stabilisasi | Deploy Vercel. Uji alur utama berulang. Penanganan error dan skenario gagal (bagian 6). README 9 bagian. Akun demo. |
| 2-3 Jan | Dokumen | Proposal final (PDF sesuai format), poster 1080x1350 + QR, Surat Orisinalitas (isi deklarasi AI dari `AI_USAGE.md`). |
| **4 Jan** | **FREEZE** | Kode dibekukan. Rekam video **satu take** dari versi yang ter-deploy. Unggah ke YouTube Unlisted/Drive dan uji tautan tanpa login. |
| **5 Jan** | **UNGGAH** | Isi dashboard dan unggah semua berkas. Cek ulang nama file, ukuran, format, tautan aktif. |
| 6 Jan | Cadangan | Hanya untuk masalah teknis. Jangan menunda ke sini. |
| 7-16 Jan | (jika lolos) | Pitch deck, video cadangan, latihan demo 10 menit, latihan tanya jawab. |

Kalau tertinggal pada 27 Des: pangkas UI dan fitur tambahan, **bukan** alur agen.

---

## 15. Checklist submission (centang sebelum klik unggah)

- [ ] Tim terdaftar, status **diterima** di menu Status Tim.
- [ ] Repo **publik**; README memuat 9 bagian; ada `.env.example`; tidak ada rahasia di riwayat commit.
- [ ] Aplikasi ter-deploy; bisa dibuka **tanpa login** atau dengan akun demo di README; aktif sampai 19 Jan (dianjurkan 30 Jan).
- [ ] Alur utama sukses 3 kali berturut-turut di versi ter-deploy.
- [ ] Video 90 detik-3 menit, min. 720p, satu take, menampilkan: alur pengguna, eksekusi agen (tool call terlihat), dan titik persetujuan manusia sebelum aksi kritis; tautan bisa dibuka tanpa login.
- [ ] Proposal: PDF, maks. 10 MB, format sesuai (3.2), memuat deklarasi AI/proyek sebelumnya bila ada, sumber data dan keterbatasan, daftar pustaka IEEE.
- [ ] Poster 1080x1350, QR berfungsi tanpa login.
- [ ] Surat Orisinalitas ditandatangani, deklarasi alat AI diisi, PDF maks. 2 MB.
- [ ] Nama file tepat sesuai guidebook; tidak ada berkas yang melebihi batas ukuran.
- [ ] Semua data di UI/video adalah sintetis atau data terbuka dengan atribusi; atribusi BMKG tampil.
- [ ] Diunggah **sebelum 6 Jan 23.59 WIB** (target 5 Jan).

---

## 16. Keputusan terbuka dan TODO-VERIFIKASI (isi hasilnya di sini)

| # | Item | Status / hasil |
|---|---|---|
| 1 | Nama ketua dan anggota ke-2 (untuk berkas dan nama file) | TODO |
| 2 | Pastikan nama ZYVORA tidak bentrok dengan merek yang sudah ada | TODO |
| 3 | Tagline produk (usulan: "Jual panen lebih cerdas, keputusan tetap di tangan petani") | TODO diputuskan |
| 4 | BAPANAS: ada cabai? harga produsen Jawa Barat/kab-kota? | TODO |
| 5 | BAPANAS: arti angka 0, lisensi/syarat pakai, ekspor tanpa login | TODO |
| 6 | Lisensi dataset HDX (WFP) | TODO |
| 7 | BMKG: URL mana yang berjalan, kode adm4 lokasi demo | TODO |
| 8 | Gemini: nama model, batas free tier | TODO |
| 9 | Vercel: batas durasi fungsi; Supabase: kebijakan jeda proyek gratis | TODO |
| 10 | Apakah cabai merah keriting punya riwayat lebih panjang (saring ulang dari 2018)? | TODO (opsional) |

---

## 17. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Waktu hanya 17 hari untuk 2 orang | Lingkup dikunci (4.4), prioritas jelas (bagian 2), freeze 4 Jan |
| API cuaca atau model gagal saat demo | Cache cuaca, *retry/backoff*, video cadangan, fixture uji |
| Data harga bolong/eceran | Jujur di klaim, tulis keterbatasan di proposal, jangan jual "prediksi musiman" |
| Kode dibuat dengan bantuan AI tapi tidak dipahami | Aturan 9 di bagian 13, latihan tanya jawab, pembagian peran yang saling mengenal kode satu sama lain |
| AI tidak dideklarasikan | `AI_USAGE.md` diisi sejak hari pertama |
| Aplikasi mati sebelum 19/30 Jan | Pantau, jangan biarkan Supabase terjeda, simpan kunci/kuota cadangan |
| Terlambat unggah | Target 5 Jan; waktu server dashboard yang berlaku |

---

*Akhir dokumen. Setiap perubahan keputusan: ubah di sini, catat alasan di `docs/DECISIONS.md`.*
