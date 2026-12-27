# PROJECT.md: ZYVORA · AgriTrade Agent

> Dokumen definisi proyek. Untuk aturan kerja AI Agent lihat [AGENTS.md](AGENTS.md).
> Terakhir diperbarui: 25 Desember 2026.
> Panduan awal (versi pertama dokumen ini) diarsipkan di [docs/archive/PROJECT_GUIDE_v1.md](docs/archive/PROJECT_GUIDE_v1.md).

Status fitur: **IMPLEMENTED** (ada di kode dan teruji), **PROPOSED** (belum ada), **DECIDED** (keputusan pemilik), **OPEN** (menunggu keputusan), **NEEDS VERIFICATION**, **DEPRECATED**. Arah produk mengacu pada [RENCANA.md](RENCANA.md), yang merupakan rencana, bukan bukti implementasi.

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

Petani skala kecil sering menjual ke tengkulak. Mereka tidak punya gambaran harga pasar terkini di beberapa kota, tidak tahu apakah harga sedang melonjak, tidak terbantu oleh informasi risiko cuaca saat panen, dan tidak punya daftar pembeli alternatif. Keputusan "jual ke mana dan di harga berapa" diambil dengan informasi minim.

**Bukti pendukung dari data (FAKTA, dari `src/test/fixtures/cabai_2024.csv`, sumber WFP/HDX, harga eceran):**
- Rata-rata nasional cabai merah keriting naik dari Rp51.951 (Sep 2026) ke Rp70.859 (Okt) dan Rp79.479 (Nov): ±53% dalam dua bulan.
- Harga antar kota berbeda jauh pada bulan yang sama (Nov 2026): Surabaya Rp53.750, Semarang Rp60.000, Jakarta Timur Rp66.075, Kota Tasikmalaya Rp71.250, Bogor Rp72.500, Bandung Rp94.075.

**Keterbatasan klaim:** harga adalah harga **eceran**, bukan harga yang diterima petani. Selisih antar kota belum memperhitungkan ongkos kirim dan susut kecuali lewat parameter ASUMSI. Detail di [DATA.md](docs/technical/DATA.md).

## 3. Tujuan dan visi

Dokumen ini memisahkan empat hal: **Product Vision**, **Competition MVP**, **Current Implementation** (bagian 5 dan 9), dan **Proposed Evolution** (roadmap).

### 3.1 Product Vision (DECIDED sebagai arah, PROPOSED sebagai fitur)
AgriTrade Agent menjadi **asisten keputusan dan lapisan orkestrasi perdagangan hasil pertanian yang berpusat pada Buyer Network**. Petani mencatat panen; agen membantu menemukan, memahami, dan mencocokkan calon pembeli; penawaran dan kesepakatan hanya keluar setelah manusia menyetujui.

Alur sembilan tahap: *Farmer Supply → Buyer Discovery → Buyer Network → Demand Confirmation → Matching → Offer & Outreach → Negotiation → Agreement → Fulfillment*. Direct Outreach boleh mengirim penawaran awal sebelum ada demand.

### 3.2 Hybrid Buyer Network (DECIDED; belum diimplementasikan)
Pusat seluruh hubungan dengan calon pembeli dan pembeli terdaftar: discovery, registrasi, kualifikasi, verifikasi, demand, relationship (riwayat), dan status.

Sumber buyer: **Internet Discovery**, **Buyer Self-Registration**, **Assisted/Manual Onboarding**. Semuanya masuk satu jaringan dengan aturan eligibility yang sama.

| Status | Arti | Masuk matching nyata? |
|---|---|---|
| Prospect | Data mentah, belum tentu valid | Tidak |
| Qualified | Relevan menurut pemeriksaan awal | Tidak |
| Verified | Identitas/usaha diperiksa dengan evidence | Tidak |
| Active | Punya demand terkonfirmasi yang belum kedaluwarsa | Ya |

Status tambahan: Inactive dan Rejected. `Verified` tidak otomatis `Active`.

### 3.3 Hybrid Outreach (DECIDED; belum diimplementasikan)
- **Direct Outreach:** AI menemukan dan menganalisis calon pembeli, menyusun draf, petani menyetujui, sistem mengirim lewat kanal yang diaktifkan. Buyer tidak wajib punya akun. Respons dicatat di Buyer Network.
- **Buyer Invitation:** sistem membuat undangan, petani menyetujui, buyer mendaftar, melengkapi profil dan verifikasi, lalu mengonfirmasi demand.

Kedua jalur memakai satu Buyer Network dan **tidak saling bergantung**.

### 3.4 Buyer Discovery dan Buyer Intelligence (PROPOSED)
AI mencari perusahaan dari sumber publik, menyimpan sumber/evidence, memberi alasan relevansi dan confidence, mendeteksi duplikat, dan menyebut apa yang **belum diketahui**. AI tidak boleh mengarang kebutuhan, volume, harga, atau jadwal; hasil pencarian bukan demand maupun bukti transaksi.

### 3.5 Supply, demand, matching, persetujuan (PROPOSED)
Estimasi panen dibedakan dari volume tersedia. Demand harus dikonfirmasi buyer. Matching dihitung backend secara deterministik; AI hanya menjelaskan. Alokasi atomik, idempoten, dan tidak melebihi volume tersedia. Kirim pesan, alokasi, penawaran, kesepakatan, dan aktivasi integrasi live wajib disetujui manusia; persetujuan petani dan buyer adalah tindakan masing-masing.

### 3.6 Competition MVP (PROPOSED, lingkup final **OPEN**)
Minimum yang diusulkan: alur agen 8 tool + persetujuan + audit, login demo, API Next.js, dasbor nyata, outbox simulasi, deployment, dokumen lomba. Bila waktu cukup: irisan Buyer Network dengan data sintetis/terkurasi, Buyer Intelligence, dan draf Direct Outreach simulasi. Fitur Product Vision lain **tidak** wajib untuk lomba.

Tujuan lomba: lolos Preliminary (5 finalis) dengan alur agen end-to-end yang stabil dan bisa dijelaskan sampai tingkat kode oleh kedua anggota.

## 4. Target pengguna

- **Utama:** petani semua komoditas, skala kecil-menengah (atau ketua kelompok tani). Skenario demo memakai cabai merah di **Tasikmalaya, Jawa Barat**. Dalam demo: "Pak Dedi (dummy)".
- **Product Vision:** buyer (Buyer Portal) dan operator/admin (kurasi prospect, evidence). Keduanya bukan pengguna Competition MVP.

## 5. Use case

| ID | Use case | Status |
|---|---|---|
| UC-1 | Petani menulis perintah; agen memilih tool | **IMPLEMENTED** (terminal dan handler HTTP); konfirmasi hasil parse dan UI PROPOSED |
| UC-2 | Harga terbaru, tren, lonjakan | **IMPLEMENTED** |
| UC-3 | Prakiraan cuaca lokasi panen | **IMPLEMENTED** |
| UC-4 | Peringkat kota tujuan dan daftar pembeli (dummy) | **IMPLEMENTED** |
| UC-5 | Draf penawaran | **IMPLEMENTED** |
| UC-6 | Setuju, ubah harga, atau tolak sebelum kirim (simulasi) | **IMPLEMENTED** (server); tombol UI belum aktif |
| UC-7 | Audit log langkah agen | **IMPLEMENTED** di database dan `GET /api/runs/:id`; tampilan UI PROPOSED |
| UC-8 | Kelola panen, Buyer Network, demand, matching, negosiasi, agreement, fulfillment | **PROPOSED** |

## 6. Ruang lingkup

**Lingkup v1 / Competition MVP:**
- Komoditas: cabai merah keriting (utama) dan cabai merah besar. Asal Tasikmalaya; tujuan Kota Bandung, Kota Jakarta Timur, Kota Bogor.
- 8 pembeli dummy, 1 petani dummy.
- Pengiriman disimulasikan (tabel `outbox`).
- Web app. Halaman yang ada hari ini (diverifikasi pada kode, 23 Des 2026): landing (`/`), `/masuk`, dan `/dasbor`, ketiganya mock dengan data contoh. Belum ada route API, login nyata, atau pemanggilan agen dari UI. Halaman target (tanya agen yang tersambung, kartu persetujuan aktif, linimasa langkah, riwayat run) masih rancangan; lihat TASKS.md bagian 2.1.

**Di luar Competition MVP** (sebagian masuk Product Vision): registrasi petani nyata, Buyer Portal, login multi-peran (RBAC), email/WhatsApp nyata, discovery internet nyata, negosiasi, agreement, fulfillment.

**Akun dan data (DEC-038).** Competition MVP memakai akun demo dan data sintetis berlabel jelas, tanpa mencampur data sintetis dengan data pengguna nyata. Product Vision mencakup registrasi petani nyata: petani mengelola profil dan informasi panennya sendiri dengan ownership dan perlindungan data yang benar. Registrasi terbuka baru boleh diaktifkan setelah autentikasi, otorisasi dan kepemilikan, RLS, validasi, dan perlindungan data siap (T-044).

**Di luar lingkup sampai ada keputusan baru:** pembayaran/escrow, aplikasi mobile, komoditas lain, prediksi harga berbasis machine learning, notifikasi push, multi-bahasa.

## 7. Kebutuhan fungsional

| ID | Kebutuhan | Status |
|---|---|---|
| FR-01 | Menyimpan dan menanyakan data harga | IMPLEMENTED |
| FR-02 | Deteksi lonjakan harga | IMPLEMENTED |
| FR-03 | Peringkat kota dengan peringatan harga minimal | IMPLEMENTED (`estimate_net_return`) |
| FR-04 | Daftar pembeli yang muat volume | IMPLEMENTED (data dummy, tanpa lifecycle) |
| FR-05 | Cuaca BMKG dengan cache | IMPLEMENTED |
| FR-06 | Perintah bahasa natural ke pemanggilan tool | IMPLEMENTED (Gemini function calling) |
| FR-07 | Loop agen dengan state di database | IMPLEMENTED |
| FR-08 | Draf penawaran | IMPLEMENTED |
| FR-09 | Gerbang persetujuan di server | IMPLEMENTED |
| FR-10 | Audit log langkah agen | IMPLEMENTED |
| FR-11 | Antarmuka web tersambung data | PROPOSED (baru mock) |
| FR-12 | Pengiriman simulasi (`outbox`) | IMPLEMENTED (belum transaksional) |
| FR-13 | Login, sesi, pemeriksaan kepemilikan | PROPOSED (T-032) |
| FR-14 | Panen, demand, matching, alokasi | PROPOSED |
| FR-15 | Buyer Network, discovery, outreach, portal | Sebagian: prospek dan pencarian ada; verifikasi buyer, konfirmasi demand, lifecycle, dan portal belum ada |

## 8. Kebutuhan non-fungsional

| ID | Kebutuhan | Status |
|---|---|---|
| NFR-01 | Alur utama stabil: sukses 3 kali berturut-turut di versi ter-deploy sebelum rekam video | TODO |
| NFR-02 | Keamanan: RLS aktif, rahasia hanya di `.env`, Secret key hanya di server | RLS **DONE**; sisanya diterapkan berkelanjutan |
| NFR-03 | Dapat dijelaskan: dua anggota mampu menjelaskan kode dan alur agen | Berkelanjutan |
| NFR-04 | Kejujuran klaim data (eceran, asumsi berlabel, atribusi sumber) | Berkelanjutan |
| NFR-05 | Pengujian otomatis untuk fungsi hitung, tool, dan gerbang persetujuan | Hitung, tool, gerbang, runner, handler **IMPLEMENTED** (171 uji; semua lolos per 25 Des 2026) |
| NFR-06 | Ketahanan: cache cuaca, retry/backoff model, batas langkah agen (12), video cadangan | Cache, retry, batas 12 **IMPLEMENTED**; video cadangan belum |
| NFR-07 | Aplikasi ter-deploy dan aktif sampai 19 Januari 2027 (dianjurkan 30 Januari) | TODO |
| NFR-08 | Data pribadi hanya sintetis | Berlaku (seed berlabel dummy) |

## 9. Status pengembangan ringkas (Current Implementation, 23 Des 2026)

| Area | Status |
|---|---|
| Database (11 tabel, seed, impor) | IMPLEMENTED |
| Hitungan murni, 8 tool agen, runner, Gemini, cuaca | IMPLEMENTED |
| Gerbang persetujuan, `send_offer` simulasi | IMPLEMENTED |
| Handler HTTP | IMPLEMENTED, belum dipasang di route Next.js |
| UI web | Mock statis (data hardcoded) |
| Login, ownership, deployment, CI | PROPOSED |
| Buyer Network, panen, demand, matching, outreach | Sebagian: CRUD/pencarian prospek ada; demand belum terkonfirmasi buyer dan buyer aktif tidak dibentuk oleh kode saat ini |
| Uji (23 Des) | `npm test` 79/80: 1 uji cuaca gagal karena fixture bertanggal 20-22 Des sudah lewat. `npx tsc --noEmit` bersih |
| Dokumen lomba (proposal, poster, video, orisinalitas) | Belum |

Rincian: [docs/development/TASKS.md](docs/development/TASKS.md). Uji live Supabase/Gemini/BMKG tidak diulang pada 23 Des.

## 10. Batasan sistem (diketahui)

1. Data harga di database bertipe **retail**. Data produsen/grosir belum ada (BAPANAS belum diverifikasi).
2. Data harga bulanan. Cabai merah keriting hanya Jul-Nov 2026.
3. Tidak ada data Garut.
4. Estimasi bersih bergantung pada ASUMSI (susut 5%, faktor grosir 0,8, ongkos dummy); peringkat indikatif.
5. API belum punya autentikasi dan pemeriksaan kepemilikan; jangan diekspos publik sebelum T-032.
6. `sendOffer` belum transaksional.
7. `buyers` tidak punya status, kontak, sumber, atau evidence.

## 11. Peta dokumentasi

| Dokumen | Isi |
|---|---|
| [README.md](README.md) | Cara menjalankan |
| [RENCANA.md](RENCANA.md) | Audit dan rencana evolusi (acuan arah; bukan bukti implementasi) |
| [AGENTS.md](AGENTS.md) | Aturan kerja AI Agent |
| [CHANGELOG.md](CHANGELOG.md) | Riwayat perubahan |
| [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) | Arsitektur (aktual dan rencana) |
| [docs/technical/TECH_STACK.md](docs/technical/TECH_STACK.md) | Teknologi dan lisensi |
| [docs/technical/DATABASE.md](docs/technical/DATABASE.md) | Skema aktual dan ERD |
| [docs/technical/DATA.md](docs/technical/DATA.md) | Sumber dan keterbatasan data |
| [docs/technical/API.md](docs/technical/API.md) | Kontrak tool; endpoint aktual dan usulan |
| [docs/development/TASKS.md](docs/development/TASKS.md) | Status tugas |
| [docs/development/ROADMAP.md](docs/development/ROADMAP.md) | Tahapan |
| [docs/decisions/DECISIONS.md](docs/decisions/DECISIONS.md) | Keputusan dan alasan |
| [docs/COMPETITION.md](docs/COMPETITION.md) | Aturan, jadwal, checklist lomba |
| [docs/AI_USAGE.md](docs/AI_USAGE.md) | Catatan penggunaan AI (untuk deklarasi lomba) |
