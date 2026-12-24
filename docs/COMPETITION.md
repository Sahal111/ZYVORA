# COMPETITION.md: Aturan, jadwal, dan checklist lomba

> Sumber: guidebook Tech League 2026 cabang Software Development (GDGoC IPB University), diringkas ke `PROJECT.md` versi pertama pada 20 Desember 2026.
> **Status verifikasi:** ringkasan ini ditulis dari guidebook yang dilampirkan pemilik proyek. Jika guidebook atau pengumuman panitia berubah, **guidebook/dashboard resmi yang berlaku**. Cek ulang tanggal dan format sebelum submit.
> Dokumen terkait: [PROJECT.md](../PROJECT.md) | [TASKS.md](development/TASKS.md) | [ROADMAP.md](development/ROADMAP.md)

## A. Fakta kompetisi (WAJIB)

### A.1 Tanggal penting (semua WIB, UTC+7)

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

### A.2 Berkas Preliminary (semua lewat Dashboard Peserta)

| Berkas | Ketentuan | Nama file |
|---|---|---|
| Proposal teknis | PDF, maks. 10 MB, maks. 10 halaman isi (di luar cover, daftar pustaka maks. 1 hlm, lampiran maks. 5 hlm). Times New Roman 14 judul / 12 isi, spasi 1,5, justified, margin kiri 4 cm, atas/kanan/bawah 3 cm, A4 portrait. Cover wajib pakai template (ipb.link/cover-proposal-tech-league). Daftar pustaka gaya IEEE. | `SoftDev_Nama Tim_Nama Ketua Tim_Proposal` |
| Poster | JPG/PNG, **1080 x 1350 px** (rasio 4:5), maks. 5 MB. Wajib: identitas tim, judul karya, arsitektur/fitur utama, visual antarmuka, **QR Code** ke preview karya (tanpa login, aktif sampai 19 Jan). | `SoftDev_Nama Tim_Nama Ketua Tim_Poster` |
| Surat Pernyataan Orisinalitas | PDF, maks. 2 MB, template di ipb.link/orisinalitas-tech-league, ttd ketua + meterai (boleh digital), nama lengkap, NIM/NISN, tanggal. **Wajib mendeklarasikan penggunaan alat AI.** | `SoftDev_Nama Tim_Nama Ketua Tim_Orisinalitas` |
| Tautan repositori | GitHub/GitLab **publik**, README.md dengan 9 bagian (lihat 3.4) | (URL) |
| Tautan aplikasi berjalan | URL live deployment, aktif tanpa hambatan login (atau sertakan akun demo), **sampai 19 Jan 23.59**, dianjurkan sampai 30 Jan | (URL) |
| Video demonstrasi | 90 detik sampai 3 menit, min. 720p, **satu take** tanpa potongan yang menyembunyikan error, narasi opsional (boleh teks di layar), data sintetis/open data, **versi yang sama dengan deployment dan repo saat deadline**. YouTube (Unlisted) atau Google Drive (Anyone with the link), aktif sampai 19 Jan 23.59. Durasi di luar rentang: -5 poin. | (URL) |

### A.3 Berkas Final (hanya 5 finalis)

- **Pitch deck:** PDF, maks. 20 MB, maks. 15 slide (di luar cover dan lampiran). Wajib memuat daftar library/dependency utama beserta lisensinya dan deklarasi penggunaan alat AI. Nama: `SoftDev_Nama Tim_Nama Ketua Tim_PitchDeck`. Unggah sebelum 16 Jan 23.59.
- **Sesi Final (Zoom):** 10 menit presentasi + live demo, lalu 10 menit tanya jawab. Peringatan di menit ke-8 dan ke-9, lalu dihentikan paksa. Terlambat > 15 menit = mengundurkan diri.
- **Live demo harus software yang berjalan**, bukan putar ulang video. Gangguan: waktu pemulihan maks. 2 menit (timer tetap jalan), lalu beralih ke **video cadangan** (wajib disiapkan).
- **Kode dibekukan** setelah 6 Januari. Boleh: restart server, redeploy commit yang sama, perpanjang hosting, isi ulang kuota/API key, reset/tambah akun demo berdata dummy.
- Mentor/guru/dosen dilarang masuk ruang presentasi. Kedua anggota harus mampu menjelaskan kode, alur fitur, arsitektur, dan logika agen secara mendalam.

### A.4 README.md wajib memuat (9 bagian)

(1) project header, (2) key features, (3) tech stack, (4) system prerequisites, (5) environment variables, (6) getting started, (7) usage example, (8) demo credentials, (9) license dan acknowledgments.

### A.5 Rubrik penilaian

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

### A.6 Sanksi

- Ringan (berkas tidak sesuai format): **-5 poin**.
- Sedang (tidak menaati arahan panitia, absen tanpa izin): **-15 poin**.
- Berat (plagiarisme, pemalsuan data/dokumen, **penggunaan AI atau karya pihak lain tanpa deklarasi**, joki, konten terlarang): **diskualifikasi** dan pencabutan penghargaan. Pelanggaran satu anggota berlaku untuk seluruh tim. Biaya pendaftaran tidak dikembalikan.

### A.7 Boleh dan dilarang (ringkas)

**Boleh:** library/framework open source (patuhi lisensi), template generik yang dikustomisasi signifikan, aset berlisensi, **alat AI untuk brainstorming/dokumentasi/debugging/refactoring (wajib dideklarasikan)**, data publik terbuka atau data sintetis.

**Dilarang:** menyalin kode tanpa atribusi/lisensi, membeli atau memesan proyek jadi, memakai karya tim lain, melibatkan pihak luar untuk logika inti/antarmuka utama/arsitektur, menyisipkan kode berbahaya, memuat konten SARA/pornografi/kekerasan, memakai data pribadi nyata tanpa persetujuan tertulis.

**Bahasa:** proposal dan dokumen berbahasa Indonesia yang baik dan benar. Istilah teknis asing ditulis *miring*.

---

## B. Jadwal usulan awal (disusun 20 Des; deadline 6 Jan 23.59 WIB)

> Ini jadwal usulan awal. Versi yang diperbarui dan statusnya ada di [ROADMAP.md](development/ROADMAP.md).

| Tanggal | Fokus | Hasil yang diharapkan |
|---|---|---|
| 20-21 Des | Setup dan verifikasi | **Daftar tim di dashboard.** Repo publik, proyek Next.js + Supabase, kunci Gemini, uji satu panggilan Gemini dan satu panggilan BMKG. Selesaikan verifikasi data (lihat [DATA.md](technical/DATA.md) bagian 5-6 dan [TASKS.md](development/TASKS.md) bagian 6). |
| 22-23 Des | Data dan tool baca | Migrasi skema, impor `cabai_*.csv`, seed pembeli/petani dummy. Tool `get_price_snapshot`, `get_price_trend`, `list_buyers`, `estimate_net_return` + uji. |
| 24-27 Des | **Inti agen** | Loop agen, parse dan plan, `get_weather_forecast` + cache, `create_offer_draft`, **gerbang persetujuan** + `send_offer` simulasi, audit log. Alur lengkap jalan lewat API. |
| 28-30 Des | UI | Target (rancangan, belum seluruhnya ada): tiga halaman (`/`, `/masuk`, `/dasbor`) sudah ada sebagai mock; yang masih harus dibuat adalah sambungan ke API (T-017), kartu persetujuan aktif, linimasa langkah, dan tabel peringkat. Mulai tulis proposal (latar belakang, solusi, arsitektur) paralel. |
| 31 Des-2 Jan | Stabilisasi | Deploy Vercel. Uji alur utama berulang. Penanganan error dan skenario gagal (T-019 di [TASKS.md](development/TASKS.md)). README 9 bagian. Akun demo. |
| 2-3 Jan | Dokumen | Proposal final (PDF sesuai format), poster 1080x1350 + QR, Surat Orisinalitas (isi deklarasi AI dari `AI_USAGE.md`). |
| **4 Jan** | **FREEZE** | Kode dibekukan. Rekam video **satu take** dari versi yang ter-deploy. Unggah ke YouTube Unlisted/Drive dan uji tautan tanpa login. |
| **5 Jan** | **UNGGAH** | Isi dashboard dan unggah semua berkas. Cek ulang nama file, ukuran, format, tautan aktif. |
| 6 Jan | Cadangan | Hanya untuk masalah teknis. Jangan menunda ke sini. |
| 7-16 Jan | (jika lolos) | Pitch deck, video cadangan, latihan demo 10 menit, latihan tanya jawab. |

Kalau tertinggal pada 27 Des: pangkas UI dan fitur tambahan, **bukan** alur agen.

---

## C. Checklist submission (centang sebelum klik unggah)

- [ ] Tim terdaftar, status **diterima** di menu Status Tim.
- [ ] Repo **publik**; README memuat 9 bagian; ada `.env.example`; tidak ada rahasia di riwayat commit.
- [ ] Aplikasi ter-deploy; bisa dibuka **tanpa login** atau dengan akun demo di README; aktif sampai 19 Jan (dianjurkan 30 Jan).
- [ ] Alur utama sukses 3 kali berturut-turut di versi ter-deploy.
- [ ] Video 90 detik-3 menit, min. 720p, satu take, menampilkan: alur pengguna, eksekusi agen (tool call terlihat), dan titik persetujuan manusia sebelum aksi kritis; tautan bisa dibuka tanpa login.
- [ ] Proposal: PDF, maks. 10 MB, format sesuai (A.2), memuat deklarasi AI/proyek sebelumnya bila ada, sumber data dan keterbatasan, daftar pustaka IEEE.
- [ ] Poster 1080x1350, QR berfungsi tanpa login.
- [ ] Surat Orisinalitas ditandatangani, deklarasi alat AI diisi, PDF maks. 2 MB.
- [ ] Nama file tepat sesuai guidebook; tidak ada berkas yang melebihi batas ukuran.
- [ ] Semua data di UI/video adalah sintetis atau data terbuka dengan atribusi; atribusi BMKG tampil.
- [ ] Diunggah **sebelum 6 Jan 23.59 WIB** (target 5 Jan).

---

## D. Risiko dan mitigasi

| Risiko | Mitigasi |
|---|---|
| Waktu hanya 17 hari untuk 2 orang | Lingkup dikunci ([PROJECT.md](../PROJECT.md) bagian 6), prioritas jelas ([ROADMAP.md](development/ROADMAP.md) bagian 5), freeze 4 Jan |
| API cuaca atau model gagal saat demo | Cache cuaca, *retry/backoff*, video cadangan, fixture uji |
| Data harga bolong/eceran | Jujur di klaim, tulis keterbatasan di proposal, jangan jual "prediksi musiman" |
| Kode dibuat dengan bantuan AI tapi tidak dipahami | Aturan konvensi di [AGENTS.md](../AGENTS.md) bagian 4, latihan tanya jawab, pembagian peran yang saling mengenal kode satu sama lain |
| AI tidak dideklarasikan | `AI_USAGE.md` diisi sejak hari pertama |
| Aplikasi mati sebelum 19/30 Jan | Pantau, jangan biarkan Supabase terjeda, simpan kunci/kuota cadangan |
| Terlambat unggah | Target 5 Jan; waktu server dashboard yang berlaku |

## E. Lingkup demonstrasi (diperbarui 23 Des 2026; lingkup final OPEN, O-19)

| Komponen | Kondisi 23 Des | Untuk demo |
|---|---|---|
| Agen 8 tool, persetujuan, audit | Berjalan (terminal/API lokal) | Wajib, tampil di dasbor |
| Login demo, route API, dasbor nyata, deploy | Belum | Wajib diusahakan |
| Pengiriman penawaran | Simulasi | Tetap simulasi dan disebut jujur |
| Data | Harga eceran nyata (data terbuka); petani/pembeli dummy | Berlabel |
| Irisan Buyer Network + Buyer Intelligence + draf Direct Outreach | Belum | Opsional, hanya dengan data sintetis/terkurasi |
| Buyer Portal, discovery nyata, negosiasi, agreement, fulfillment, live email/WA | Belum | Tidak wajib; boleh disebut sebagai roadmap |

**Bila waktu kurang:** pangkas irisan opsional dan hiasan UI dulu. Jangan pangkas alur agen, gerbang persetujuan, kejujuran data, dan keamanan dasar. Video, deployment, dan repo harus versi yang sama.

---

*Akhir dokumen. Setiap perubahan keputusan: ubah di sini, catat alasan di `docs/DECISIONS.md`.*
