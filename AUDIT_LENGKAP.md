# Audit Lengkap ZYVORA (AgriTrade Agent)

Tanggal audit: 27 Desember 2026. Commit yang diaudit: `8a2d18f` ("first commit").
Audit ini **tidak mengubah kode apa pun**. Satu-satunya file baru di proyek adalah laporan ini.

**Fungsi aplikasi:** membantu petani memutuskan hasil panennya dijual ke mana dan dengan harga berapa. Ada data harga, peringkat kota tujuan, daftar calon pembeli, draf penawaran, jadwal pengiriman, dan agen AI (Gemini) yang harus minta persetujuan petani sebelum menyetujui penawaran. Pesan tidak dikirim otomatis: petani mengirim sendiri lewat WhatsApp atau email.

**Beban yang diasumsikan:** demo lomba sampai puluhan petani.

## Cara pengujian

| Pemeriksaan | Hasil |
|---|---|
| `npm ci` | Berhasil |
| `npx vitest run` | **188 test lulus** (25 file) |
| `npx tsc --noEmit` | Lulus |
| `npm audit` | 0 celah diketahui |
| `next build` | Berhasil, 16 rute. Font Google diganti sementara **di salinan uji** karena jaringan sandbox memblokirnya |
| Lint | **Tidak ada** konfigurasi lint di proyek, jadi tidak bisa dijalankan |
| 34 migrasi di PostgreSQL 16 | Semua berhasil |
| `supabase/seed.sql` | **Gagal** |
| Impor data harga | WFP 3.451 baris, Bapanas 366 baris |
| Jelajah 12 halaman (desktop 1366×768 dan HP 390×844) | Semua 200, tanpa galat JavaScript, tanpa geser horizontal |
| Skenario dua akun petani lewat fungsi server asli | Hasil di bagian G |

Lingkungan uji memakai PostgreSQL + PostgREST lokal dan layanan login tiruan sebagai pengganti Supabase.

**Belum Terverifikasi (tidak bisa diuji di sini):** jawaban Gemini asli, pencarian Apify, cuaca BMKG (tidak terjangkau dari sandbox), login Google dan email Supabase, database dan deployment produksi milik tim, tampilan di HP fisik.

---

## A. Ringkasan Kondisi Sistem

### Kondisi saat ini
Pondasinya **baik**: test lulus, tipe lulus, data tiap petani terpisah (diuji: petani B tidak bisa mengubah, menyetujui, atau menandai terkirim milik petani A), dan gerbang persetujuan agen ditegakkan di server. Kelemahan utama ada pada **alur bisnis setelah penawaran dibuat**, **data yang tidak sama antar halaman**, dan **klaim di tampilan yang belum ada fiturnya**.

### Fitur yang sudah selesai (berfungsi)
Daftar/masuk/keluar, ganti sandi, profil pribadi, informasi usaha, tambah dan ubah lahan, komoditas, Data Panen, Analisis Pasar (simpan riwayat), tambah calon pembeli, ubah status dan kontak pembeli, buat/setujui/tandai terkirim penawaran, catat balasan, kesepakatan pertama, Jadwal Pengiriman, Laporan, dan gerbang persetujuan agen (diuji lewat test dengan model tiruan).

### Fitur yang belum selesai
Verifikasi pembeli, undangan pembeli, konfirmasi kebutuhan oleh pembeli, portal pembeli, kirim otomatis, hapus/ubah calon pembeli, hapus lahan, filter periode laporan, sebagian angka di panel AI Agent.

### Masalah paling kritis
1. **Pembeli yang sudah sepakat tidak bisa ditawari lagi** untuk komoditas yang sama, bahkan setelah barang diterima. Penjualan berulang mustahil.
2. **Stok di agen AI berbeda dari halaman lain** (diuji: agen melihat 0 kg, profil 1.800 kg).
3. **Penawaran bisa disetujui melebihi stok** (diuji: 500 kg disetujui, stok 100 kg).
4. **Halaman depan menjanjikan verifikasi pembeli** yang tidak ada.
5. **`seed.sql` gagal dijalankan**, jadi orang lain yang memasang proyek (misalnya juri) akan tersandung.

### Tingkat kesiapan
- **Demo dengan alur yang dilatih:** siap, asal hindari penawaran ulang ke pembeli yang sama.
- **Dipakai petani sungguhan:** belum. Butuh perbaikan Critical dan High di bagian J.

---

## B. Hasil Audit Frontend

Kondisi: **Baik** / **Sebagian** / **Bermasalah**.

| Halaman/Fitur | Kondisi | Temuan | Rekomendasi |
|---|---|---|---|
| Landing `/` (`app/page.tsx`) | Bermasalah | Menulis "Buyer Verification", "Smart Matching", dan "Calon pembeli … diverifikasi sebelum pencocokan". Fitur verifikasi tidak ada | Perbaiki: ubah teks menjadi yang benar-benar ada, atau beri label "rencana" |
| Landing, tombol "Coba Simulasi" (`#ai-agent-showcase`) | Sebagian | Hanya menggulir ke bagian bergambar statis. Tidak ada simulasi yang bisa dicoba | Ubah nama tombol menjadi "Lihat cara kerja", atau arahkan ke `/masuk` |
| Landing, menu "Kontak" (`#cta`) | Sebagian | Menuju blok ajakan, tidak ditemukan email atau nomor kontak | Tambahkan kontak atau hapus menu |
| Navigasi landing (`NavLanding.tsx`) | Baik | Tautan jangkar berfungsi sebagai gulir halaman | Pertahankan |
| Masuk / Daftar / Lupa sandi / Google (`app/masuk`) | Baik (Google dan email Belum Terverifikasi) | Form terpisah jelas. Pengguna yang sudah masuk dialihkan ke `/dasbor` | Pertahankan |
| Beranda `/dasbor` (`Dasbor`, `GrafikStok`, `GrafikHarga`) | Sebagian | Grafik harga hanya memakai komoditas lot pertama. Untuk Tasikmalaya + cabai rawit merah hanya ada 1 titik (Januari 2024), tanpa peringatan data lama | Tampilkan tanggal data dan peringatan "data lama"; beri pilihan komoditas |
| Menu samping (`MenuDasbor`, `app/dasbor/layout.tsx`) | Bermasalah | `lg:min-h-[900px]` di dalam panel `sticky` setinggi layar. Di layar 768 px, kartu pengguna dan tombol **Keluar terpotong** | Perbaiki: hapus tinggi minimum, beri gulir |
| Foto profil (`layout.tsx`, `ProfilPetani.tsx`) | Bermasalah | Semua pengguna memakai foto yang sama `/landing/avatar.jpg` | Ganti dengan inisial nama |
| Data Panen (`DataPanen.tsx`) | Baik | Tambah, ubah status, hapus (dengan konfirmasi) berfungsi. Lot yang sudah dialokasikan bisa diubah ke "perencanaan" sehingga alokasi diam-diam menjadi 0 (lihat G7) | Pertahankan, kunci status lot yang dialokasikan |
| Analisis Pasar (`AnalisisPasar.tsx`) | Sebagian | Label ASUMSI ada (bagus). Harga produsen selalu "Belum ada data" karena database hanya berisi harga eceran. Data bisa hampir 3 tahun tanpa peringatan | Sembunyikan kolom produsen sampai ada data; tambahkan peringatan data lama |
| AI Agent, tampilan (`AiAgent.tsx`, `Peta.tsx`) | Sebagian | Peta 3D memenuhi layar; kolom tanya tersembunyi di balik tombol kecil. Fitur utama lomba tidak langsung terlihat. Muat penuh ±9–11 detik di browser uji tanpa GPU (Belum Terverifikasi di perangkat asli) | Perbaiki: chat terbuka sejak awal, peta menjadi pendukung |
| AI Agent, panel analitik (`PanelAnalitik.tsx`) | Bermasalah | "Serapan Terverifikasi", "Lahan", "Mitra", "Produsen" selalu "—". "Stok Siap Panen" menampilkan volume peringkat, bukan stok. "Grosir" = eceran × faktor **tanpa label ASUMSI**; angka bersih per kg tanpa label INDIKATIF | Hapus kotak yang selalu kosong; beri label ASUMSI/INDIKATIF |
| AI Agent, kartu persetujuan (`sambung.ts` `bacaPersetujuan`) | Sebagian | Hanya muncul untuk permintaan `send_offer`. Draf yang hanya dibuat (`create_offer_draft`) terlihat di halaman Penawaran | Tambahkan tautan "lihat draf di Penawaran" |
| Jaringan Pembeli (`JaringanPembeli.tsx`, `ProspekTersimpan.tsx`) | Sebagian | Teks "Perlu verifikasi" dan "Undang pembeli bergabung ke platform" tanpa fiturnya. Label "Temuan web" juga untuk pembeli yang ditambah manual. Tidak ada tombol hapus atau ubah data pembeli. Status tetap "Perlu Ditinjau" walau sudah sepakat | Hapus teks undangan/verifikasi; tambah ubah/hapus; status ikut kesepakatan |
| Penawaran (`components/penawaran/*`) | Sebagian | Angka ringkasan ikut menghitung yang ditolak tetapi tidak ada tab "Ditolak". "Tanggal kirim" disimpan ke `need_date` dan ditampilkan sebagai "Dibutuhkan" | Tambah tab Ditolak atau keluarkan dari hitungan; samakan istilah |
| Jadwal Pengiriman (`JadwalPengiriman.tsx`) | Sebagian | Berfungsi, tetapi status dan penyimpanan punya cacat (G5, G6, G8, G9) | Perbaiki |
| Laporan (`app/dasbor/laporan/page.tsx`) | Sebagian | Data nyata. Tidak ada filter periode atau unduh | Tambah filter periode bila diperlukan |
| Profil `/profil` (`ProfilPetani.tsx`) | Bermasalah | Menulis preferensi penjualan (wilayah tujuan, volume minimum) dan izin data AI "dikelola di Pengaturan". **Tidak benar**: Pengaturan hanya punya satu centang lokasi. "Akun aktif" teks tetap. Lahan tidak bisa dihapus | Hapus kalimat keliru; tambah hapus lahan |
| Profil, tata letak | Sebagian | Berada di luar layout dasbor, punya menu samping dan menu HP sendiri; header HP berbeda | Gabungkan ke layout dasbor |
| Pengaturan (`Pengaturan.tsx`) | Sebagian | Hanya satu centang lokasi dan tautan profil. Centang itu hanya memengaruhi cuaca | Gabungkan ke Profil; perbaiki keterangan |
| Pengguna baru tanpa profil (`requireFarmer`) | Sebagian | Halaman dasbor lain dialihkan ke `/profil` tanpa penjelasan | Tampilkan pesan "lengkapi profil dulu" |
| Blok cuaca | Sebagian | Muncul berulang di Profil, Pengaturan, dan Jadwal | Cukup di Beranda dan Jadwal |

---

## C. Sinkronisasi Fitur

| Fitur 1 | Fitur 2 | Kondisi Integrasi | Masalah |
|---|---|---|---|
| Data Panen (stok) | Agen AI (`getFarmerProfile`) | Terhubung | Agen memakai stok lot; halaman AI dan profil memakai perkiraan profil. Angkanya berbeda |
| Data Panen (stok) | Penawaran | **Tidak diperiksa** | Volume melebihi stok tetap disetujui |
| Kesepakatan | Data Panen (alokasi) | Terhubung | Mengubah status lot menghapus alokasi tanpa peringatan |
| Kesepakatan | Jadwal Pengiriman | Terhubung | Batal kesepakatan menghilangkan pengiriman yang sedang berjalan |
| Kesepakatan | Jaringan Pembeli | Sebagian | Status prospek tidak berubah; "Mitra" tetap 0 |
| Kesepakatan | Penawaran baru | **Rusak** | Penawaran kedua gagal disimpan |
| Kesepakatan | Laporan | Terhubung | "Tanggal kirim" adalah tanggal rencana, bukan realisasi |
| Penawaran "Tanggal kirim" | Kebutuhan pembeli (`need_date`) | Bermasalah | Satu kolom dipakai untuk dua arti |
| Agen AI (persetujuan) | Halaman Penawaran (`dariHalaman.ts`) | Terhubung | Volume draf agen tidak bisa diubah (disengaja, ditandai `shortcut:`) |
| Komoditas di Profil | Halaman lain (`ubahAktifKomoditas`) | Terhubung | Baik |
| Informasi usaha / lahan | Beranda, AI | Sebagian | `simpanUsaha` dan `simpanLahan` hanya menyegarkan `/profil` |
| Data Panen | Beranda | Sebagian | Aksi hanya menyegarkan `/dasbor/data-panen`; beranda mungkin menampilkan data lama sesaat (Belum Terverifikasi) |
| Pengaturan izin lokasi | Cuaca (`weather.ts`, `ai-agent/page.tsx`) | Terhubung | Izin dipatuhi. Halaman AI memanggil BMKG dengan kode terpisah (ganda); sebaiknya pakai `getWeatherForecast` |

---

## D. Backend / API

| Modul/Endpoint | Kondisi | Temuan | Dampak |
|---|---|---|---|
| `POST /api/runs` (`api/handlers.ts` `postRun`) | Baik | Validasi zod, batas 20 per hari per akun secara atomik | Kuota Gemini terlindungi |
| `GET /api/runs/:id` (`getRun`) | Baik | Memeriksa pemilik | Aman |
| `POST /api/approvals/:id` (`postApproval`) | Baik | Memeriksa pemilik, menolak keputusan ganda (409) | Aman |
| Cek asal permintaan (`api/instance.ts` `sameOrigin`) | Baik | Non-GET dari origin lain ditolak | Melindungi dari CSRF |
| Gerbang tool (`agent/registry.ts` `callTool`) | Baik | Satu pintu, argumen divalidasi, risiko tinggi butuh persetujuan dengan `params_hash` | Poin terkuat untuk penilaian "kendali manusia" |
| Runner (`agent/runner.ts` `runAgent`) | Sebagian | Jika proses mati di tengah jalan, run bisa tertinggal "running" selamanya (dugaan dari kode, Belum Terverifikasi) | Riwayat menggantung |
| Server action Jadwal (`simpanJadwalPetani` → `lib/jadwalDb.ts`) | **Bermasalah** | Data cacat diterima; seluruh jadwal ditimpa | Halaman bisa rusak; perubahan hilang |
| Penawaran (`lib/prospek.ts` `tulisPenawaran`) | **Bermasalah** | Penawaran ulang gagal; tanpa cek stok | Alur jual terputus |
| Status prospek (`ubahStatusProspek`, `simpanKontakProspek`) | Sebagian | Mengembalikan `ok` walau tidak ada baris berubah (misalnya milik orang lain) | Sukses palsu, data tetap aman |
| `ubahAktifKomoditas`, `saveProfile` | Sebagian | Galat database dilempar mentah, tanpa pesan ramah | Pengguna melihat halaman galat |
| Sesi (`masuk/actions.ts` `keluar`) | Sebagian | Hanya menghapus cookie; token tidak dicabut di Supabase | Token yang sudah tercuri tetap berlaku sampai kedaluwarsa |
| Pembatasan percobaan masuk | Belum Terverifikasi | Tidak ada di aplikasi; bergantung pada batas bawaan Supabase | — |
| Header keamanan | Kurang | Tidak ada CSP, `X-Frame-Options`, `nosniff`; `X-Powered-By` terbuka. Tidak ada `next.config` | Halaman bisa dibingkai situs lain (hosting mungkin menambah sebagian) |
| Dokumen `docs/technical/API.md` | Usang | Menyebut balasan berisi `outbox`, "belum ada server produksi", dan `createApi({ farmerName })` | Menyesatkan pembaca |

---

## E. Database

34 migrasi berhasil. RLS aktif di semua 20 tabel tanpa kebijakan, artinya kunci publik tidak bisa membaca apa pun. Server memakai service key, sehingga **pemisahan data antar petani bergantung pada filter `farmer_id` di kode**. Pada skenario yang diuji, filternya benar.

| Tabel/Relasi | Kondisi | Temuan | Rekomendasi |
|---|---|---|---|
| `supabase/seed.sql` baris 9 | **Rusak** | `on conflict (name)` padahal constraint itu dihapus migrasi 0005. Seluruh seed batal | Perbaiki seed |
| `prospect_offers`, indeks unik `(prospect_id, commodity)` | **Bermasalah** | Baris `kesepakatan` dianggap masih aktif selamanya | Migrasi baru: keluarkan `kesepakatan` dari indeks |
| `farmer_schedules` (satu JSON per petani) | Sebagian | Tanpa versi, sehingga dua tab saling menimpa | Tambah pemeriksaan `updated_at` |
| `buyer_prospects` unik `(farmer_id, name, location)` | Sebagian | Pembeli sama dengan komoditas kedua tidak bisa dicatat | Putuskan: satu pembeli banyak komoditas, atau beri pesan jelas |
| `buyer_prospects.status` | Sebagian | Tanpa check constraint | Tambah constraint |
| `price_observations` | Sebagian | Hanya harga eceran; cabai 2024–2026, Bapanas hanya 2 hari. Sebagian wilayah berhenti di Januari 2024 | Impor data lebih baru atau beri peringatan |
| `offers`, `outbox`, `buyers`, fungsi `send_offer_tx` | Tidak dipakai | Tidak ada pemanggil di kode aplikasi | Hapus lewat migrasi baru |
| `buyer_prospects.offer_message`, `offer_status`, `offer_sent_at` | Tidak dipakai | Nilai dengan nama sama dihitung di `daftarProspek`, bukan dibaca dari kolom | Hapus lewat migrasi baru |
| `farmers.min_price_idr` | Data lama | Masih dipakai sebagai cadangan di `getFarmerMinPrice` | Pindahkan dulu, baru hapus |
| `app_settings` | Sebagian | Catatan seed: "bisa diubah dari halaman Pengaturan". Tidak ada layarnya | Perbaiki catatan |
| Indeks FK | Minor | `price_observations.market_id`, `prospect_offers.farmer_id` tanpa indeks | Tambah bila data membesar |
| Penerapan migrasi | Sebagian | Dijalankan manual di SQL editor. Status di produksi Belum Terverifikasi | Cek daftar migrasi di Supabase tim |
| Dokumen | Usang | README/AGENTS menyebut 33 migrasi; ada 34. README menyebut Beranda dan Laporan memakai data contoh, padahal sudah data nyata | Perbarui |

---

## F. Dummy / Belum Berfungsi

Kelompok: **1** berfungsi penuh, **2** sebagian, **3** dummy/simulasi, **4** belum terhubung, **5** belum dibuat, **6** error/bug.

**Kelompok 1:** masuk/daftar, profil, komoditas, Data Panen, riwayat analisis, tambah pembeli, penawaran pertama sampai kesepakatan, gerbang persetujuan agen.

| Fitur | Jenis Masalah | Lokasi Kode | Kondisi Sebenarnya |
|---|---|---|---|
| Stok di halaman AI | 2 | `app/dasbor/ai-agent/page.tsx` | Memakai perkiraan profil, bukan lot panen |
| Jadwal Pengiriman | 2 | `lib/jadwal.ts` | Konfirmasi "diterima pembeli" dicentang petani sendiri |
| Agen AI | 2 (Gemini asli Belum Terverifikasi) | `agent/runner.ts` | Logika teruji dengan model tiruan |
| Cari pembeli di internet | 2 (Belum Terverifikasi) | `lib/prospek.ts` `cariProspek` | Butuh kunci Apify; batas 5 per hari |
| Pengiriman penawaran | 3 (disengaja, jujur ditulis) | `agent/tools/offers.ts` `sendOffer` | Tidak mengirim; petani kirim sendiri |
| Panel "Serapan", "Lahan", "Mitra", "Produsen" | 3 | `components/ai-agent/PanelAnalitik.tsx` | Selalu "—" |
| Foto profil | 3 | `app/dasbor/layout.tsx`, `ProfilPetani.tsx` | Gambar tetap |
| "Akun aktif" | 3 | `ProfilPetani.tsx` | Teks tetap |
| "Coba Simulasi" | 3 | `app/page.tsx` | Hanya gulir ke gambar statis |
| Preferensi penjualan dan izin data AI di Pengaturan | 4 | `ProfilPetani.tsx` → `Pengaturan.tsx` | Teks mengarah ke layar yang tidak punya isinya |
| Kolom harga produsen | 4 | `AnalisisPasar.tsx` | Tidak ada sumber data |
| Verifikasi pembeli | 5 | `app/page.tsx`, `JaringanPembeli.tsx` | Hanya teks |
| Undangan pembeli | 5 | `JaringanPembeli.tsx` | Hanya teks |
| Konfirmasi kebutuhan pembeli | 5 | `lib/prospek.ts` `tanggalButuh` | Selalu `null` |
| Ubah/hapus calon pembeli, hapus lahan | 5 | `lib/prospek.ts`, `lib/profile.ts` | Tidak ada fungsinya |
| Penawaran ulang | 6 | `lib/prospek.ts` `tulisPenawaran` | Gagal |
| Seed database | 6 | `supabase/seed.sql` | Gagal |

---

## G. Bug

Semua baris bertanda **Diuji** sudah direproduksi.

| Bug | Tingkat Keparahan | Lokasi File | Penjelasan | Solusi |
|---|---|---|---|---|
| **G1** Penawaran ulang gagal (Diuji) | Critical | `lib/prospek.ts` `tulisPenawaran`; indeks `prospect_offers` | Setelah sepakat, tawaran kedua ke pembeli + komoditas sama berbalas "Gagal menyimpan." | Migrasi baru: keluarkan `kesepakatan` dari indeks unik, periksa kueri yang menganggap satu baris per komoditas; tambah 1 test | ✅
| **G2** Volume melebihi stok (Diuji) | High | `lib/prospek.ts` `setujuiPenawaranProspek` | 500 kg disetujui saat stok 100 kg; jadwal bisa "Siap dikirim" | Cek stok bebas di server saat menyetujui dan saat sepakat | ✅
| **G3** Stok agen berbeda (Diuji) | High | `app/dasbor/ai-agent/page.tsx` vs `agent/tools/context.ts` `getFarmerProfile` | Agen 0 kg, profil 1.800 kg | Halaman memakai `getFarmerProfile` yang sama | ✅
| **G4** Seed gagal (Diuji) | High | `supabase/seed.sql:9` | `ON CONFLICT` tanpa constraint | Ganti dengan `where not exists` | ✅
| **G5** Jadwal cacat diterima, halaman crash (Diuji) | High | `lib/jadwalDb.ts` `simpanJadwalDb` | `{prepOrders:[{id:"x"}]}` disimpan, lalu `muatJadwal` melempar galat. Hanya merusak data akun sendiri, tetapi permanen | Perketat skema zod per baris | ✅
| **G6** Dua tab saling menimpa (Diuji) | Medium | `lib/jadwalDb.ts` `simpanJadwalDb` | Perubahan tab pertama hilang | Tolak simpan bila `updated_at` berubah | ✅
| **G7** Alokasi hilang diam-diam (Diuji) | Medium | `lib/panen.ts` `ubahStatusLot` | Lot "dialokasikan" bisa jadi "perencanaan"; alokasi 0, kesepakatan tetap ada | Tolak perubahan atau minta konfirmasi | ✅
| **G8** Batal saat barang di jalan (Diuji) | Medium | `lib/prospek.ts` `ubahPenawaranProspek` | Hanya riwayat yang menghalangi; pengiriman aktif lenyap | Tolak batal bila ada pengiriman aktif | ✅
| **G9** "Diterima pembeli" tidak bisa ditarik (Diuji) | Medium | `lib/jadwal.ts` `ubahBuktiPengiriman` | Centang dilepas, status tetap; bisa loncat tanpa "Tiba" | Hitung ulang status dari centang | ✅
| **G10** Pembeli ganda ditolak | Low | `lib/prospek.ts` `tambahProspek` | Nama + lokasi sama, komoditas lain: muncul "sudah ada" | Izinkan atau tawarkan ubah komoditas | ✅
| **G11** Sukses palsu (Diuji) | Low | `lib/prospek.ts` `ubahStatusProspek` | `ok:true` tanpa perubahan | Periksa jumlah baris | ✅
| **G12** Tombol Keluar terpotong (Diuji) | Medium | `app/dasbor/layout.tsx` | Layar tinggi 768 px | Hapus `lg:min-h-[900px]` | ✅
| **G13** Teks profil keliru (Diuji) | Medium | `components/profil/ProfilPetani.tsx` | Menunjuk fitur yang tidak ada | Hapus kalimat | ✅
| **G14** Angka asumsi tanpa label | High (penilaian lomba) | `components/ai-agent/PanelAnalitik.tsx` | Melanggar aturan `AGENTS.md`: asumsi harus diberi label | Tambah label ASUMSI/INDIKATIF | ✅
| **G15** Data lama tanpa peringatan (Diuji) | Medium | `app/dasbor/page.tsx`, `AnalisisPasar.tsx` | Data 15 Januari 2024 tampil seperti data berlaku | Peringatan bila umur data > 62 hari | ✅

### Kualitas kode
- Tidak ada lint, skrip `typecheck`, atau CI (`.github` kosong/tidak ada).
- Test kuat di agen dan `lib`. **Tidak ada test** untuk server action, komponen halaman, atau alur kesepakatan → penawaran ulang (penyebab G1 lolos).
- File besar: `app/page.tsx` (±1.200 baris), `ProfilPetani.tsx` (±2.200), `JadwalPengiriman.tsx` (±1.000). Sulit diperiksa; pecah hanya saat sedang diubah.
- Gambar besar: `public/landing/harga.png` (3,3 MB) dan `peta.jpg` **tidak dipakai**; `fitur.png` dan `cta.png` ±1,4 MB.
- `app/dasbor/pengaturan/actions.ts`: dua `return` yang sama (mubazir).
- Potongan JavaScript terbesar 701 KB (kemungkinan peta/3D).

---

## H. Evaluasi Flow Sistem

**Aktor:** hanya **petani** (masuk). Pembeli tidak punya akun. Tidak ada admin.

**Akses:** `proxy.ts` menjaga `/dasbor`, `/profil`, `/api`; tiap halaman memanggil `requireFarmer()`/`requireUser()`; kueri disaring per `farmer_id`. Alur ini baik.

**Jalur data:**
`Profil → Data Panen → Analisis Harga / Agen AI → Calon Pembeli → Draf → Persetujuan petani → Kirim manual → Balasan → Kesepakatan → Jadwal → Riwayat → Laporan`

| Tahap | Penilaian |
|---|---|
| Profil → Panen | Baik. Ada dua sumber volume (perkiraan profil dan lot), sumber kebingungan |
| Harga → Keputusan | Logis, tetapi datanya eceran dan sebagian lama |
| Cari pembeli → Kontak | Pembeli web harus diisi kontak manual dulu. Masuk akal |
| Draf → Persetujuan | **Baik.** Titik terkuat |
| Kirim → Kesepakatan | Semua dicatat petani sendiri; pembeli tidak mengonfirmasi |
| Kesepakatan → Pengiriman | Tidak memeriksa stok; bisa dibatalkan saat barang di jalan |
| Setelah selesai | **Buntu.** Pembeli tidak bisa ditawari lagi |

---

## I. Rekomendasi

**Dipertahankan**
- Gerbang persetujuan dan pencatatan `agent_steps` (aman dan bisa diaudit).
- Pemeriksaan pemilik di server (teruji).
- Label ASUMSI di Analisis Pasar (jujur).
- Pengiriman manual lewat WhatsApp/email (jujur dan sesuai lomba).
- 188 test yang ada.

**Diperbaiki**
- G1–G5 dan G14 (memutus alur, merusak kepercayaan angka, atau menghambat pemasangan).
- Teks landing, Jaringan Pembeli, dan Profil agar sesuai fitur nyata (juri bisa mengecek).
- Halaman AI: chat tampil di depan (fitur yang dinilai harus terlihat).
- Dokumen usang (README, API.md, jumlah migrasi).

**Digabungkan**
- Pengaturan ke dalam Profil (isinya hanya satu centang).
- Tata letak Profil ke layout dasbor (satu menu, bukan dua).

**Dipindahkan**
- Blok cuaca: cukup di Beranda dan Jadwal.

**Dihapus**
- Kotak "—" di panel AI, teks undangan/verifikasi, tabel `offers`/`outbox`/`buyers`, `send_offer_tx`, kolom `offer_*` di `buyer_prospects`, `harga.png`, `peta.jpg`. Alasan: tidak dipakai atau memberi kesan fitur yang tidak ada.

**Perlu ditambahkan (hanya yang menutup lubang nyata)**
- Cek stok saat menyetujui.
- Peringatan data harga lama.
- Ubah/hapus calon pembeli dan hapus lahan.
- Test alur "sepakat → selesai → tawarkan lagi".
- CI sederhana yang menjalankan test dan `tsc`.

Portal pembeli dan kirim otomatis **tidak disarankan** sebelum batas lomba.

---

## J. Prioritas

Saran urutan untuk batas unggah 6 Januari 2027.

| Prioritas | Item |
|---|---|
| **Critical** | G1 penawaran ulang |
| **High** | G4 seed; G3 stok agen; G2 cek stok; G14 label asumsi; teks klaim verifikasi di landing; G5 validasi jadwal |
| **Medium** | G13 teks profil; G12 tombol Keluar; G15 data lama; chat AI di depan; G7, G8, G9, G6; kotak "—"; header keamanan |
| **Low** | G10, G11; kode dan tabel tak dipakai; gambar besar; dokumen usang; gabung Pengaturan; lint/CI |

---

## K. Kesimpulan Akhir

**Vonis: pondasi sehat, alur jualnya belum tuntas.** Bagian yang paling sulit (agen dengan persetujuan manusia dan pemisahan data) dikerjakan dengan baik. Yang perlu dibereskan lebih dulu adalah G1, lalu angka yang tidak konsisten (G2, G3, G14), lalu klaim tampilan yang melebihi kenyataan.

**Perkiraan pembersihan:** sekitar 3 tabel, 3 kolom, 1 fungsi database, dan ±3,4 MB aset bisa dihapus. Tidak ada dependency yang perlu dihapus secara jelas.

**Tidak diperiksa:** layanan luar (Gemini, Apify, BMKG, Google, email), produksi, perangkat HP asli, uji beban, audit aksesibilitas penuh, dan isi `docs/` selain sebagian dokumen teknis. Komponen halaman yang besar dibaca per bagian penting, tidak setiap baris; sebagian tombol dinilai dari kode dan tampilan, belum semuanya diklik.
