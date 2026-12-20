# PROJECT.md: ZYVORA · AgriTrade Agent

> Dokumen definisi proyek. Untuk aturan kerja AI Agent lihat [AGENTS.md](AGENTS.md).
> Terakhir diperbarui: 20 Desember 2026.
> Panduan awal (versi pertama dokumen ini) diarsipkan di [docs/archive/PROJECT_GUIDE_v1.md](docs/archive/PROJECT_GUIDE_v1.md).

Penanda: **FAKTA** (terbukti), **ASUMSI** (angka buatan tim, harus berlabel di UI/proposal), **RENCANA** (belum ada), **UNKNOWN / NEEDS VERIFICATION** (belum dicek).

---

## 1. Identitas

| Butir | Isi |
|---|---|
| Nama tim | **ZYVORA** |
| Produk | **AgriTrade Agent** |
| Tagline tim | Reimagine What's Possible. |
| Tagline produk (usulan, belum diputuskan) | "Jual panen lebih cerdas, keputusan tetap di tangan petani." |
| Anggota | 2 orang. Nama ketua dan anggota ke-2: **UNKNOWN** (belum dicatat) |
| Tujuan proyek | Karya lomba Tech League 2026, cabang Software Development, tema *Agentic Era: Human-AI Collaboration in the Digital Economy* (GDGoC IPB University) |
| Bidang / fokus | Software Development; Artificial Intelligence dan Agentic Systems |
| Filosofi nama | ZY: identitas futuristik. V: Vision. ORA: Aura (usulan pemilik) |
| Pendaftaran tim | **NEEDS VERIFICATION** (batas 4 Januari 2027, Rp79.000) |
| Repositori | https://github.com/Sahal111/ZYVORA (remote `origin` terverifikasi). Publik (terverifikasi: clone tanpa login berhasil, 20 Des 2026). Wajib publik saat submit |

Aturan, tanggal, dan checklist lomba: [docs/COMPETITION.md](docs/COMPETITION.md).

## 2. Problem statement

Petani cabai skala kecil sering menjual ke tengkulak. Mereka tidak punya gambaran harga pasar terkini di beberapa kota, tidak tahu apakah harga sedang melonjak, tidak terbantu oleh informasi risiko cuaca saat panen, dan tidak punya daftar pembeli alternatif. Keputusan "jual ke mana dan di harga berapa" diambil dengan informasi minim.

**Bukti pendukung dari data (FAKTA, dari `data/cabai_2024.csv`, sumber WFP/HDX, harga eceran):**
- Rata-rata nasional cabai merah keriting naik dari Rp51.951 (Sep 2026) ke Rp70.859 (Okt) dan Rp79.479 (Nov): ±53% dalam dua bulan.
- Harga antar kota berbeda jauh pada bulan yang sama (Nov 2026): Surabaya Rp53.750, Semarang Rp60.000, Jakarta Timur Rp66.075, Kota Tasikmalaya Rp71.250, Bogor Rp72.500, Bandung Rp94.075.

**Keterbatasan klaim:** harga adalah harga **eceran**, bukan harga yang diterima petani. Selisih antar kota belum memperhitungkan ongkos kirim dan susut kecuali lewat parameter ASUMSI. Detail di [DATA.md](docs/technical/DATA.md).

## 3. Tujuan dan visi

- **Tujuan produk:** satu agen AI yang *benar-benar bekerja* (bukan chatbot): memecah tugas, memanggil tool, menghitung, menyusun draf, lalu **menunggu persetujuan petani** sebelum aksi berisiko.
- **Tujuan lomba:** lolos Preliminary (5 finalis), dengan alur agen end-to-end yang stabil dan bisa dijelaskan sampai tingkat kode oleh kedua anggota.
- **Visi (arah jangka panjang, bukan komitmen lomba):** asisten keputusan penjualan hasil panen yang bisa diperluas ke komoditas lain.

## 4. Target pengguna

- **Utama:** petani cabai merah skala kecil-menengah di **Tasikmalaya, Jawa Barat** (atau ketua kelompok tani). Dalam demo: akun dummy "Pak Dedi (dummy)".
- **Tidak ditargetkan (v1):** pembeli sebagai pengguna aplikasi, petani komoditas lain, wilayah lain.

## 5. Use case

| ID | Use case | Status |
|---|---|---|
| UC-1 | Petani menulis perintah ("panen 2 ton cabai merah keriting minggu depan, lokasi Tasikmalaya, harga minimal Rp50.000/kg"); sistem mengurai dan meminta konfirmasi hasil parse | RENCANA |
| UC-2 | Sistem menampilkan harga terbaru dan tren, termasuk tanda lonjakan | Logika dasar **FAKTA** (fungsi tool + uji); belum ada UI/agen |
| UC-3 | Sistem memeriksa prakiraan cuaca di lokasi panen dan menandai risiko hujan | RENCANA |
| UC-4 | Sistem membandingkan kota tujuan dan pembeli, lalu memberi peringkat dengan peringatan jika di bawah harga minimal | Logika peringkat **FAKTA** (fungsi + uji); belum ada agen/UI |
| UC-5 | Sistem menyusun draf penawaran ke pembeli terpilih | RENCANA |
| UC-6 | **Petani menyetujui, mengubah, atau menolak** sebelum penawaran dikirim (simulasi) | RENCANA |
| UC-7 | Petani melihat audit log langkah agen | RENCANA (tabel sudah ada) |

## 6. Ruang lingkup

**Dalam lingkup (v1):**
- Komoditas: cabai merah keriting (utama), cabai merah besar.
- Asal: Tasikmalaya. Kota tujuan: **Kota Bandung, Kota Jakarta Timur, Kota Bogor**.
- 8 pembeli dummy, 1 petani dummy.
- Pengiriman penawaran disimulasikan (tabel `outbox`).
- Web app dengan tiga halaman: Beranda (perintah + riwayat), Detail run (rencana, langkah, peringkat, kartu persetujuan, audit log), Pengaturan (harga minimal, asumsi, atribusi data).

**Di luar lingkup (tidak dikerjakan):** pembayaran sungguhan, login multi-peran, aplikasi mobile, komoditas lain, prediksi harga berbasis machine learning, integrasi WhatsApp/email sungguhan, notifikasi push, multi-bahasa.

## 7. Kebutuhan fungsional

| ID | Kebutuhan | Status |
|---|---|---|
| FR-01 | Menyimpan dan menanyakan data harga per pasar, kota, komoditas, tanggal | **DONE** (tabel + 3.451 baris + `getPriceSnapshot`/`getPriceTrend`) |
| FR-02 | Mendeteksi lonjakan harga (ambang dapat diatur) | **DONE** (`detectSpike`, diuji) |
| FR-03 | Memeringkat kota tujuan dengan estimasi bersih dan peringatan harga minimal | **DONE** sebagai fungsi (`rankDestinations`); **bukan** tool agen |
| FR-04 | Mendaftar pembeli yang muat volume | **DONE** (`listBuyers`) |
| FR-05 | Mengambil prakiraan cuaca BMKG dengan cache | TODO |
| FR-06 | Mengurai perintah bahasa natural menjadi parameter terstruktur | TODO (Gemini function calling) |
| FR-07 | Merencanakan dan mengeksekusi langkah agen dengan tool calling, state di database | TODO |
| FR-08 | Menyusun draf penawaran | TODO |
| FR-09 | Gerbang persetujuan berbasis risiko, ditegakkan di server | TODO |
| FR-10 | Audit log setiap langkah agen | Tabel **ada**; penulisan log TODO |
| FR-11 | Antarmuka web (tiga halaman) | TODO |
| FR-12 | Pengiriman penawaran simulasi (outbox) | Tabel **ada**; logika TODO |

## 8. Kebutuhan non-fungsional

| ID | Kebutuhan | Status |
|---|---|---|
| NFR-01 | Alur utama stabil: sukses 3 kali berturut-turut di versi ter-deploy sebelum rekam video | TODO |
| NFR-02 | Keamanan: RLS aktif, rahasia hanya di `.env`, Secret key hanya di server | RLS **DONE**; sisanya diterapkan berkelanjutan |
| NFR-03 | Dapat dijelaskan: dua anggota mampu menjelaskan kode dan alur agen | Berkelanjutan |
| NFR-04 | Kejujuran klaim data (eceran, asumsi berlabel, atribusi sumber) | Berkelanjutan |
| NFR-05 | Pengujian otomatis untuk fungsi hitung, tool, dan gerbang persetujuan | Hitung+tool **DONE** (15 uji); gerbang TODO |
| NFR-06 | Ketahanan: cache cuaca, retry/backoff model, batas langkah agen (12), video cadangan | TODO |
| NFR-07 | Aplikasi ter-deploy dan aktif sampai 19 Januari 2027 (dianjurkan 30 Januari) | TODO |
| NFR-08 | Data pribadi hanya sintetis | Berlaku (seed berlabel dummy) |

## 9. Status pengembangan ringkas

| Area | Status |
|---|---|
| Database (skema, seed, impor data) | **Selesai, terverifikasi di Supabase** |
| Hitungan murni (lonjakan, estimasi, peringkat) | **Selesai, diuji** |
| Tool baca (harga, tren, pembeli, pengaturan, petani) | **Selesai, diuji** (database tiruan + Supabase asli via demo) |
| Cuaca BMKG | Endpoint dan lokasi demo terverifikasi, fixture ada; tool `get_weather_forecast` belum |
| Agen (loop, LLM, rencana) | Belum |
| Gerbang persetujuan, `send_offer` simulasi | Belum |
| API HTTP, UI web, deployment | Belum |
| Dokumen lomba (proposal, poster, video, surat orisinalitas) | Belum |

Rincian per tugas: [docs/development/TASKS.md](docs/development/TASKS.md).

## 10. Batasan sistem (diketahui)

1. Seluruh data harga di database bertipe **retail**. Belum ada data produsen/grosir (sumber kandidat: BAPANAS, belum diverifikasi).
2. Data harga bulanan (tanggal 15). Cabai merah keriting hanya tersedia Jul-Nov 2026; varian lain tersebar atau hanya Jan-Mei 2024.
3. Tidak ada data Garut. Tasikmalaya dipakai sebagai wilayah asal.
4. Estimasi bersih bergantung pada ASUMSI (susut 5%, faktor grosir 0,8, ongkos angkut dummy). Peringkat bersifat indikatif.
5. Ongkos angkut dalam demo saat ini dirata-rata dari pembeli dummy di kota tujuan.
6. Detail teknis batasan kode: [TASKS.md](docs/development/TASKS.md) bagian "Bug dan keterbatasan".

## 11. Peta dokumentasi

| Dokumen | Isi |
|---|---|
| [README.md](README.md) | Cara menjalankan |
| [AGENTS.md](AGENTS.md) | Aturan kerja AI Agent |
| [CHANGELOG.md](CHANGELOG.md) | Riwayat perubahan |
| [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | Arsitektur (aktual dan rencana) |
| [docs/technical/TECH_STACK.md](docs/technical/TECH_STACK.md) | Teknologi dan lisensi |
| [docs/technical/DATABASE.md](docs/technical/DATABASE.md) | Skema aktual dan ERD |
| [docs/technical/DATA.md](docs/technical/DATA.md) | Sumber dan keterbatasan data |
| [docs/technical/API.md](docs/technical/API.md) | Kontrak tool; endpoint (rencana) |
| [docs/development/TASKS.md](docs/development/TASKS.md) | Status tugas |
| [docs/development/ROADMAP.md](docs/development/ROADMAP.md) | Tahapan |
| [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md) | Keputusan dan alasan |
| [docs/COMPETITION.md](docs/COMPETITION.md) | Aturan, jadwal, checklist lomba |
| [docs/AI_USAGE.md](docs/AI_USAGE.md) | Catatan penggunaan AI (untuk deklarasi lomba) |
