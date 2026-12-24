# DECISIONS.md

> Terakhir diperbarui: 23 Desember 2026. Catatan keputusan teknis dan produk beserta alasannya. **Entri baru ditambahkan di akhir; jangan menulis ulang entri lama** (jika keputusan berubah, tambahkan entri baru yang menggantikan).
> Status: **Disepakati** (disetujui/dipilih pemilik proyek), **Rekomendasi** (usulan asisten yang belum dikonfirmasi eksplisit), **Terbuka** (butuh keputusan).
> Alasan hanya ditulis jika dapat dilacak ke percakapan atau bukti. Terkait: [PROJECT.md](../../PROJECT.md)

## Keputusan

### DEC-001 Memilih AgriTrade Agent (agen pendamping penjualan panen cabai)
- **Status:** Disepakati.
- **Alasan:** niche yang jarang dipilih peserta lain, nyambung dengan penyelenggara (IPB), datanya nyata dan dapat dibuktikan, cocok dengan syarat tema (tool calling, reasoning, human-in-the-loop).
- **Alternatif yang dibahas:** agen kos-kosan (opsi paling mudah dan kecil kemungkinan kembar), keuangan UMKM, rekonsiliasi warung, katering, koperasi/arisan digital, pengecek lowongan/pinjol ilegal, dan lainnya.
- **Dampak:** risiko eksekusi lebih tinggi untuk 2 orang dalam 17 hari; kualitas data harus dijaga jujur (DEC-014).

### DEC-002 Nama tim ZYVORA
- **Status:** Disepakati (usulan pemilik). **Terbuka:** cek bentrok merek (Google, Instagram, DJKI).
- **Catatan:** aturan lomba melarang nama yang memakai merek/lembaga tanpa afiliasi dan yang SARA.

### DEC-003 Stack: TypeScript, Next.js, Supabase (PostgreSQL), Gemini, Vercel
- **Status:** PostgreSQL/Supabase **Disepakati** (keputusan pemilik). Sisanya **Rekomendasi** yang diterima secara umum ("stack bebas, yang paling rekomendasi").
- **Alasan:** satu bahasa untuk dua orang; Gemini karena lomba diselenggarakan GDGoC dan tersedia free tier (belum diverifikasi).
- **Dampak:** Next.js, Gemini, dan Vercel **belum diimplementasikan**; versi dan batas belum diverifikasi (T-013, T-018).

### DEC-004 Loop agen ditulis sendiri, tanpa framework agen
- **Status:** Rekomendasi (belum diimplementasikan).
- **Alasan:** kontrol penuh, dependensi sedikit, mudah dijelaskan pada tanya jawab Final (25% penguasaan teknis).
- **Alternatif:** LangChain atau sejenisnya (ditolak karena abstraksi tersembunyi).

### DEC-005 Gerbang persetujuan ditegakkan di kode server, state agen di database
- **Status:** Diterapkan (21 Des 2026), lihat DEC-024.
- **Alasan:** model tidak boleh bisa "membujuk" sistem melewati persetujuan; state di DB agar run bisa berhenti menunggu manusia dan dilanjutkan di lingkungan serverless.
- **Dampak:** semua aksi keluar lewat satu pintu `callTool()` dengan registri risiko di kode.

### DEC-006 Sumber harga: WFP/HDX sebagai utama; BAPANAS kandidat
- **Status:** WFP/HDX **dipakai**. BAPANAS **Terbuka** (T-020).
- **Alasan:** WFP/HDX tersedia sebagai CSV, terbukti memuat cabai per pasar sampai Nov 2026. PIHPS tidak memiliki API resmi yang ditemukan. BAPANAS menjanjikan harga produsen tetapi belum diperiksa untuk cabai.

### DEC-007 Lingkup dikunci
- **Status:** Rekomendasi diterima.
- **Isi:** cabai merah keriting (utama) dan cabai merah besar; asal Tasikmalaya; tujuan Kota Bandung, Kota Jakarta Timur, Kota Bogor; pembeli dan petani dummy; penawaran disimulasikan.
- **Alasan:** tim 2 orang, 17 hari; **Garut tidak ada di data** sehingga diganti Tasikmalaya.

### DEC-008 Hitungan murni dipisah dari database dan LLM (`src/lib/pricing.ts`)
- **Status:** Diimplementasikan dan diuji.
- **Alasan:** mudah diuji dengan nilai nyata, mudah dijelaskan; LLM tidak dibiarkan menghitung angka uang.

### DEC-009 Memakai Secret key Supabase pada variabel `SUPABASE_SERVICE_ROLE_KEY`
- **Status:** Disepakati (dijalankan pemilik).
- **Alasan:** dashboard Supabase kini menamai kunci `sb_secret_...` (pengganti `service_role`). Nama variabel dipertahankan agar kode tidak berubah. Publishable key tidak boleh dipakai di skrip karena RLS tanpa kebijakan menolaknya.

### DEC-010 Wajib Node.js 22
- **Status:** Disepakati (dijalankan pemilik: `nvm install 22`).
- **Bukti:** pada Node 20.19.6, `createClient` melempar galat "Node.js 20 detected without native WebSocket support".
- **Alternatif yang dibahas:** menambah paket `ws` dan opsi `realtime.transport` (diuji bekerja di sandbox, tetapi **tidak dipakai**).
- **Dampak:** README dan AGENTS mewajibkan Node 22; sarankan `nvm alias default 22`.

### DEC-011 Harga minimal petani demo Rp50.000 (bukan Rp55.000)
- **Status:** Diterapkan manual di database oleh pemilik (`UPDATE farmers ...`) dan sudah disinkronkan ke `seed.sql` (T-026).
- **Alasan:** dengan 55.000 hanya Bandung lolos; dengan 50.000 Bandung, Bogor, Tasikmalaya lolos dan Jakarta Timur tetap kena peringatan, sehingga demo menampilkan kedua kasus.
- **Catatan:** angka ini ASUMSI dan harus berlabel di UI/proposal.

### DEC-012 RLS aktif di semua tabel tanpa kebijakan
- **Status:** Diimplementasikan.
- **Alasan:** akses hanya melalui server dengan Secret key; kunci publik tidak boleh mengakses data.

### DEC-013 Pengiriman penawaran disimulasikan (`outbox`)
- **Status:** Rekomendasi diterima (belum diimplementasikan).
- **Alasan:** tidak ada WhatsApp/email sungguhan; hanya data sintetis yang boleh dipakai.

### DEC-014 Klaim dampak harus jujur
- **Status:** Aturan proyek.
- **Isi:** data adalah harga eceran, bukan harga petani; larang klaim "petani untung X%"; tulis "estimasi/harga acuan"; label ASUMSI; tidak menjanjikan prediksi musiman (riwayat pendek).

### DEC-015 Uji memakai klien Supabase tiruan di memori
- **Status:** Diimplementasikan.
- **Alasan:** uji cepat tanpa jaringan dan tanpa rahasia. **Kelemahan:** tidak identik dengan PostgREST (B-07); dilengkapi `npm run demo` pada database asli.

### DEC-016 Proyek CommonJS tanpa top-level `await`
- **Status:** Berlaku (konsekuensi `package.json` hasil `npm init -y`).
- **Bukti:** top-level `await` ditolak oleh `tsx` pada format `cjs` saat uji.
- **Dampak:** skrip memakai `main().catch(...)`.

### DEC-017 Dokumentasi: `PROJECT.md` versi pertama diarsipkan
- **Status:** Diterapkan saat dokumentasi dibuat.
- **Isi:** panduan awal dipindah utuh ke `docs/archive/PROJECT_GUIDE_v1.md`; aturan lomba diekstrak ke `docs/COMPETITION.md`; `PROJECT.md` kini berisi definisi proyek.

### DEC-018 Akses LLM lewat adapter tipis `src/agent/llm.ts`
- **Status:** Rekomendasi (belum diimplementasikan).
- **Alasan:** dokumentasi resmi Gemini (salinan 2 Nov 2026) menampilkan function calling lewat Interactions API yang menyimpan konteks di sisi server (`previous_interaction_id`), sedangkan desain kita menyimpan state run di database sendiri (DEC-005). Adapter memisahkan bentuk API dari loop agen, sehingga bisa diganti tanpa mengubah runner dan gerbang. Pilihan API final diputuskan setelah uji dengan kunci sungguhan (O-4).
- **Catatan:** model tidak mengeksekusi fungsi; aplikasi yang menjalankannya, sesuai gerbang persetujuan.

### DEC-019 Verifikasi data eksternal dilakukan dua tahap
- **Status:** Aturan kerja.
- **Isi:** (1) bacaan dari dokumentasi resmi dicatat dengan tanggal salinan; (2) panggilan nyata diuji dari komputer pemilik dan hasilnya disimpan sebagai fixture. Dokumen menyebut tahap mana yang sudah dicapai.
- **Alasan:** lingkungan penyusun dokumen tidak dapat memanggil `api.bmkg.go.id` (daftar izin jaringan), dan halaman dokumentasi dapat berubah.

### DEC-020 Lokasi cuaca demo: Desa Singaparna (`32.06.24.2002`)
- **Status:** Diterapkan oleh pemilik (20 Des 2026).
- **Alasan:** panggilan nyata ke BMKG untuk kode ini mengembalikan `lokasi.desa` = Singaparna (Kab. Tasikmalaya), sesuai wilayah asal petani demo. Respons disimpan sebagai fixture `src/test/fixtures/bmkg_32.06.24.2002.json` (commit `c2fbbdb`).
- **Catatan:** kode cadangan (Kel. Yudanagara `32.78.01.1001`) belum diuji.

### DEC-021 Gemini lewat `generateContent`; model utama `gemini-3.1-flash-lite`, cadangan `gemini-3.5-flash-lite`
- **Status:** Rekomendasi berdasarkan uji nyata (20 Des 2026, `npm run gemini`, hasil tool dummy). Menggantikan bagian "pilihan API final" pada DEC-018.
- **Bukti:** function calling lewat `ai.models.generateContent` berjalan dua putaran (model memilih tool, hasil tool dikirim sebagai pesan baru, model menjawab). `gemini-3.1-flash-lite` (thinking `MINIMAL`): putaran 453-1.799 ms, argumen kota benar pada semua uji yang menampilkan hasil (4 dari 5 percobaan). `gemini-3.5-flash-lite`: 0,8-1,2 detik, tetapi mengarang nama wilayah (`KAB. BANDUNG`). `gemini-3.8-flash`: 26-175 detik per putaran, 503 berulang. `gemini-3.6-flash`: 21 dan 208 detik. `gemini-4-hydrogen`: menolak thinking `MINIMAL` (400), 503 berulang.
- **Alasan:** video demo satu take maksimal 3 menit dan live demo 10 menit, sehingga model lambat tidak layak. Batas laju (DATA.md bagian 7): model lite 15 permintaan/menit dan 500/hari; model lain 5/menit dan 20/hari.
- **Catatan:** satu sampai lima sampel per model dan latensi Google berubah-ubah. Ulangi uji sebelum freeze 4 Jan. Nama wilayah dari model tetap divalidasi `enum` zod di kode (T-012).

### DEC-022 Anggaran panggilan model per run
- **Status:** Rekomendasi (belum diimplementasikan).
- **Isi:** loop dikendalikan model dengan function calling, maksimal 12 langkah per run, target 8 atau kurang. Kegagalan 503 dan 429 dicoba ulang dengan *backoff*, lalu beralih ke model cadangan dari env. `content` model disimpan utuh di `agent_steps` (bisa memuat *thought signature*).
- **Alasan:** kuota dibagi oleh pengujian tim, demo, dan juri. Dengan sekitar 8 panggilan per run, 500 permintaan/hari cukup untuk sekitar 60 run.

### DEC-023 Identitas petani dari sesi, angka uang dari server
- **Status:** Diterapkan (21 Des 2026).
- **Isi:** `callTool(name, args, ctx)` menerima `ToolContext` (`farmerName`) dari runner. Parameter `farmerName` tidak ada di skema yang dikirim ke model (diuji di `registry.test.ts`). `estimate_net_return` mengambil harga, ongkos, asumsi, dan harga minimal petani dari database; model hanya memberi komoditas, kota, dan volume.
- **Alasan:** model tidak boleh memilih petani lain atau mengarang angka uang (DEC-008). Uji Gemini menunjukkan model bisa salah menamai angka di prosa, jadi angka yang ditampilkan harus berasal dari hasil tool.

### DEC-024 Satu pintu `callTool`; gerbang menghash isi dari database
- **Status:** Diterapkan (21 Des 2026).
- **Isi:** di kode, `callTool()` adalah `executeTool()` yang ditulis di dokumen lama. Untuk tool berisiko tinggi, server membaca isi aksi dari database (`approvalParams`), menghitung hash, dan mencari baris `approvals` dengan hash itu. Tidak ada atau masih `pending` berarti berhenti (hasil memuat `awaitingApprovalId`, run menjadi `awaiting_approval`). `rejected` berarti ditolak. `approved` atau `edited` berarti jalan. Isi penawaran yang berubah setelah disetujui mengubah hash sehingga persetujuan batal. Aksi `edit` menulis harga baru ke penawaran dan ke hash, jadi yang disetujui sama dengan yang dikirim. `outbox.offer_id` unik (migrasi 0002) menjadi pagar terakhir terhadap kirim ganda.
- **Alasan:** model tidak boleh bisa membujuk sistem melewati persetujuan, dan petani harus menyetujui isi yang benar-benar dikirim (DEC-005).
- **Batas yang diketahui:** pengiriman belum transaksional dan tidak memeriksa ulang hash saat kirim; cukup untuk satu proses per run. Naikkan ke fungsi SQL (RPC) bila run berjalan paralel. Penawaran yang ditolak tetap berstatus `draft`.
 Terbukti di Supabase dan Gemini sungguhan pada 21 Des 2026 untuk jalur setuju, edit, tolak, dan keputusan ganda (lihat T-014 dan T-015 di TASKS.md).

### DEC-025 Runner: state di database, retry oleh SDK, model cadangan di kode
- **Status:** Diterapkan dan terbukti di sistem asli (21 Des 2026).
- **Isi:** `runAgent(runId, farmerName, model)` menyusun ulang riwayat dari `agent_steps` setiap kali dipanggil, jadi run bisa berhenti menunggu persetujuan dan dilanjutkan tanpa memori. Giliran model disimpan utuh (termasuk thought signature). Panggilan tool yang menunggu persetujuan tidak punya baris `tool_result` dan dijalankan ulang setelah petani memutuskan, tanpa mengulang giliran model. Batas 12 panggilan model. Retry dan timeout memakai `httpOptions.retryOptions` SDK (3 percobaan, jeda 1 sampai 8 detik, timeout 30 detik). Model cadangan (`GEMINI_FALLBACK_MODEL`) dipakai hanya untuk galat sementara (408, 429, 5xx, waktu habis). Galat lain membuat run `failed`.
- **Alasan:** lingkungan serverless tidak menyimpan memori antarpanggilan (DEC-005), dan uji model (DEC-021) menunjukkan 503 dan 429 sering muncul.
- **Temuan uji sungguhan:** pada percobaan pertama model menanyakan konfirmasi lewat chat dan tidak memanggil `send_offer`, sehingga tidak ada persetujuan dan tidak ada yang terkirim. Penyebabnya instruksi sistem kurang tegas; `src/agent/prompt.ts` kini menyuruh model memanggil `send_offer` langsung karena persetujuan diminta oleh sistem. Setelah perbaikan, tiga run berturut-turut berhenti di gerbang. Perilaku model tetap perlu diuji ulang sebelum code freeze 4 Jan.
- **Batas yang diketahui:** tidak ada kunci antarproses (pemanggilan ganda pada run yang sama ditolak oleh unique `(run_id, seq)`); run yang ditolak petani berhenti tanpa model menjelaskannya; retry SDK dan perpindahan ke model cadangan baru diuji dengan galat tiruan, belum dengan 503 sungguhan.

### DEC-026 Web app memakai akun demo (Supabase Auth, email dan sandi)
- **Status:** Rekomendasi untuk Competition MVP (belum diimplementasikan; T-032a dan T-032b). Registrasi petani nyata adalah kebutuhan Product Vision terpisah (DEC-038).
- **Isi:** satu akun demo dibuat di Supabase Auth dan ditautkan ke petani dummy lewat `farmers.user_id`. Kredensial dicantumkan di README. Route handler memverifikasi sesi, mengambil `farmerName` dari `farmers`, dan memeriksa bahwa `agent_runs`/`approvals` milik petani itu sebelum memproses. Akses database tetap lewat Secret key di server; RLS tanpa kebijakan tidak diubah.
- **Alasan:** aturan lomba mengizinkan akun demo yang dicantumkan di README. `user_id` sudah ada di skema.
- **Risiko:** menambah satu titik gagal saat juri mencoba. Mitigasi: uji login pada deployment sebelum freeze 4 Jan, dan siapkan akun cadangan.
- **Catatan:** akun harus khusus demo dan berdata dummy, bukan akun pribadi tim.

### DEC-027 Tool cuaca: lokasi dari server, cache 3 jam, hari relatif dihitung server
- **Status:** Diterapkan dan terbukti di sistem asli (22 Des 2026).
- **Isi:** `get_weather_forecast` mengambil lokasi dari `farmers.adm4_code` (argumen lokasi dari model diabaikan), memvalidasi respons BMKG dengan zod, dan menyimpan hasil parse di `weather_cache`. Cache yang berumur kurang dari 3 jam dipakai langsung. Bila BMKG gagal, cache lama dipakai dan dilabeli `stale: true` dengan catatan "DATA CACHE"; tanpa cache, tool mengembalikan galat, bukan angka karangan. Server menghitung hari ini pada zona waktu lokasi, membuang hari yang sudah lewat, dan memberi tiap hari label `hari ini`/`besok`/`lusa` serta nama hari. Instruksi sistem memuat tanggal hari ini (WIB).
- **Alasan:** BMKG tidak punya batas laju yang terverifikasi (60 permintaan per menit belum dikonfirmasi), dan cache menjaga demo tetap jalan saat BMKG lambat. Identitas lokasi dari server selaras DEC-023.
- **Temuan uji sungguhan:** model menyebut 22 Des sebagai "besok" padahal itu hari ini. Penyebabnya, instruksi sistem tidak memuat tanggal dan hasil tool tidak punya label relatif, sehingga model menganggap hari pertama data sebagai besok. Setelah label dan tanggal ditambahkan, jawaban menyebut besok = 23 Des.
- **Batas yang diketahui:** TTL 3 jam belum dicocokkan dengan frekuensi pembaruan BMKG; jalur cache lama baru diuji dengan klien tiruan; "hari ini" dihitung dari jam server, bukan jam petani.

### DEC-028 Handler HTTP memakai Request/Response standar, run berjalan sinkron
- **Status:** Diterapkan dan terbukti dengan Gemini dan Supabase sungguhan (22 Des 2026).
- **Isi:** `src/api/handlers.ts` mengekspor fungsi `postRun`, `getRun`, dan `postApproval` yang menerima `Request` dan mengembalikan `Response`. Identitas petani dan pembuat model diberikan lewat `deps`, bukan body. Satu request menjalankan loop agen sampai selesai atau berhenti di gerbang. Riwayat run dikirim ke klien tanpa isi giliran model.
- **Alasan:** bentuk ini cocok dengan route handler Next.js App Router sehingga T-017 cukup membuat file tipis, dan bisa diuji tanpa framework dan tanpa dependensi baru. Pendekatan sinkron paling sederhana dan cukup untuk demo.
- **Batas yang diketahui:** run sekitar 15 sampai 18 detik, jadi batas waktu fungsi di Vercel harus diatur (T-018); belum ada pemeriksaan kepemilikan (T-032); tidak ada streaming kemajuan.

### DEC-029 Discovery memakai Gemini grounding + external search API
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** provider search **OPEN**. Belum diimplementasikan.

### DEC-030 Auth memakai `@supabase/supabase-js` + cookie, tanpa `@supabase/ssr`
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** melengkapi DEC-026. Refresh token, cookie, dan CSRF **NEEDS VERIFICATION** (spike sebelum dipakai).

### DEC-031 Arah outreach: email dan WhatsApp Business nyata
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** email dan WhatsApp nyata adalah arah pengembangan produk. Default tetap `simulation`. Mode `live` hanya boleh diaktifkan setelah syarat aktivasi di AGENTS.md (konfigurasi provider, keamanan, consent dan opt-out, persetujuan manusia per pesan, dan izin eksplisit pemilik) terpenuhi dan dicatat (O-18). DEC-013 berlaku sebagai aturan mode sampai izin itu dicatat. Provider **OPEN** (O-12).

### DEC-032 Hybrid Buyer Network sebagai pusat ekosistem
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** sumber discovery, self-registration, dan assisted/manual; satu funnel dan aturan eligibility. Mencakup Discovery, Registration, Qualification, Verification, Demand, Relationship, Status.

### DEC-033 Direct Outreach independen dari Buyer Invitation/Portal
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** buyer eksternal boleh menerima penawaran awal tanpa akun. Riwayat disambungkan bila kemudian mendaftar.

### DEC-034 Buyer Intelligence dan riwayat hubungan buyer adalah bagian inti
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** alasan potensi + sumber + hal yang belum diketahui; bukan evidence verifikasi dan bukan demand.

### DEC-035 Product Vision dipisahkan dari Competition MVP
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1).
- **Isi:** Fase 0-4 adalah peta Product Vision. Lingkup MVP final **OPEN** (O-19).

### DEC-036 Tugas audit 23 Des hanya menghasilkan `RENCANA.md`
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026; RENCANA.md 33.1). Berlaku untuk tugas audit itu saja.
- **Isi:** tidak mengubah kode, migrasi, config, dependensi.

### DEC-037 Catatan status atas DEC-003, DEC-004, DEC-013, DEC-018, DEC-022
- **Status:** IMPLEMENTED (diperiksa di kode, 23 Des 2026). Entri lama tidak diubah.
- **Isi:** loop agen tanpa framework (DEC-004), outbox simulasi (DEC-013), dan batas 12 panggilan (DEC-022) sudah ada. Next.js, React, Tailwind terpasang (DEC-003); Vercel belum. Adapter LLM berada di `src/agent/gemini.ts`, bukan `llm.ts` (DEC-018).

### DEC-038 Akun demo untuk Competition MVP; registrasi petani nyata untuk Product Vision
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026).
- **Isi:** Competition MVP memakai akun demo dan data sintetis yang diberi label jelas, dan data sintetis tidak dicampur dengan data pengguna nyata. Product Vision mencakup registrasi petani nyata: petani mengelola profil dan informasi panennya sendiri, dengan ownership dan perlindungan data yang benar. Registrasi terbuka hanya boleh diaktifkan setelah autentikasi, otorisasi dan kepemilikan, RLS, validasi, dan perlindungan data siap dan teruji (T-044).
- **Alasan:** kebutuhan registrasi nyata tidak dihapus dari visi produk, tetapi tidak dipaksakan masuk Competition MVP.
- **Catatan:** aturan AGENTS.md 3.3 butir 4 ("jangan memuat data pribadi nyata") dan aturan data sintetis di COMPETITION.md tetap berlaku sampai pemilik mengubahnya secara eksplisit. Kebijakan retensi dan opt-out masih OPEN (O-20). Keputusan teknis yang belum dibuat: identitas petani berbasis `farmers.id` atau nama, dan sumber daftar desa untuk lokasi (O-24 sisa).

### DEC-039 Petani asli, komoditas bebas, dan identitas berbasis `farmers.id`
- **Status:** Disepakati (DECIDED, pemilik, 23 Des 2026). Mengubah sebagian DEC-038.
- **Isi:** petani mendaftar sendiri (surel dan kata sandi), lalu mengisi profil: nama, kontak, lokasi (provinsi, kabupaten atau kota, desa), komoditas yang ditanam, perkiraan volume, dan harga minimal per komoditas. Data petani nyata disimpan dengan persetujuan tercatat (`farmers.consent_at`). Produk tidak lagi terbatas pada cabai atau Tasikmalaya; komoditas dan wilayah yang bisa dipilih adalah yang punya data harga di database. Identitas petani di seluruh kode adalah `farmers.id` (uuid), bukan nama.
- **Alasan:** waktu sebelum batas pengumpulan mepet dan pemilik ingin demo dengan pengguna nyata, bukan data contoh.
- **Syarat tetap berlaku (DEC-038):** pendaftaran terbuka hanya aktif dengan autentikasi, kepemilikan per akun, RLS, validasi, dan perlindungan data. Ditambah batas run harian per akun supaya kuota Gemini tidak habis oleh satu orang.
- **Catatan:** akun demo `Pak Dedi (dummy)` tetap ada sebagai data uji berlabel. Kebijakan retensi dan opt-out tetap OPEN (O-20). Sumber daftar desa (lisensi) tetap OPEN (O-24 sisa); sementara desa diisi petani sebagai teks bebas, dan kode `adm4` untuk cuaca opsional.

### DEC-040 Pengiriman email nyata terbatas lewat SMTP Gmail; domain dan Resend menyusul
- **Status:** Disepakati (DECIDED, pemilik, 24 Des 2026). Memberi izin eksplisit yang diminta O-18 untuk **email saja**, dengan batas di bawah. WhatsApp tetap `simulation`.
- **Isi:** mode `live` email boleh diaktifkan untuk penerima yang punya `consent_at` terisi (buyer asli yang sudah setuju, atau alamat tim sebagai buyer uji). Pengiriman memakai `nodemailer` ke SMTP Gmail dengan sandi aplikasi. Setelah ada domain saat hosting, penyedia diganti ke Resend dengan mengganti satu modul (`sendEmail`) dan env, tanpa mengubah agen, gerbang persetujuan, atau `outbox`.
- **Alasan:** tidak ada email nyata ke alamat mana pun yang gratis dan andal tanpa domain; Gmail adalah jalur nyata tercepat tanpa biaya.
- **Batas:** `live` tetap gagal tertutup per penerima: tanpa `consent_at` atau tanpa persetujuan petani, kirim ditolak. Status yang dicatat hanya `accepted` (diterima server SMTP); `delivered` dan `read` tidak diklaim. Tidak ada pesan nyata dalam video demo kecuali pemilik menyetujuinya.
- **Dependensi baru:** `nodemailer` (MIT; alternatif: Resend lewat `fetch`, butuh domain), disetujui pemilik 24 Des 2026.

### DEC-041 Daftar dengan nomor HP tanpa OTP (24 Des 2026, menunggu persetujuan pemilik)

- **Keputusan:** akun nomor HP disimpan di Supabase Auth sebagai `62…@hp.zyvora.invalid`, dibuat lewat API admin dan langsung terkonfirmasi.
- **Alasan:** desain meminta "Email atau nomor HP"; belum ada penyedia SMS.
- **Konsekuensi:** kepemilikan nomor tidak diverifikasi (orang lain bisa mendaftarkan nomor lebih dulu); akun HP tidak bisa reset sandi; jalur ini tidak lewat batas pendaftaran publik Supabase. Ganti ke OTP SMS sebelum dipakai petani sungguhan.

## Keputusan yang masih Terbuka

| # | Pertanyaan | Catatan |
|---|---|---|
| O-1 | Nama ketua dan anggota ke-2 | Dibutuhkan untuk nama berkas lomba |
| O-2 | Bentrok merek "Zyvora"? | T-024 |
| O-3 | Dipakai atau tidak BAPANAS | T-020 |
| O-4 | ~~Model, bentuk API, batas laju Gemini~~ **Selesai 20 Des 2026:** lihat DEC-021 | T-013 |
| O-5 | Mekanisme masuk web app (akun demo) | Diputuskan di DEC-026; implementasi T-032 |
| O-6 | Lisensi repo | Belum ditentukan |
| O-8 | ~~Kode `adm4` demo valid di BMKG?~~ **Selesai 20 Des 2026:** `32.06.24.2002` valid, lihat DEC-020 | T-010 |
| O-7 | Tagline produk | Usulan: "Jual panen lebih cerdas, keputusan tetap di tangan petani." |
| O-9 | `approvals` digeneralisasi atau tabel approval domain terpisah? | OPEN |
| O-10 | `outbox` lama dipertahankan atau dimigrasikan? | OPEN |
| O-11 | Status awal 8 buyer dummy: `qualified` atau `prospect` (bukan `active`) | OPEN |
| O-12 | Provider search, email, WhatsApp; domain/nomor; batas biaya | OPEN |
| O-13 | Open signup buyer atau hanya undangan? | OPEN |
| O-14 | Siapa yang mengualifikasi/memverifikasi buyer; boleh dibantu tool dengan approval? | OPEN |
| O-15 | Kebijakan alokasi parsial dan siapa yang menyetujui | OPEN |
| O-16 | Kebijakan negosiasi: siapa mengubah harga/volume, batas bawah, masa berlaku | OPEN |
| O-17 | Pencatat fulfillment dan bukti yang diterima | OPEN |
| O-18 | ~~Izin eksplisit pemilik untuk `live`~~ **Email: diizinkan dengan batas (DEC-040, 24 Des 2026).** **WhatsApp: tetap OPEN**, simulasi default. Pengesahan lingkup lomba untuk pesan nyata di demo: OPEN | Sebagian OPEN |
| O-19 | Lingkup final Competition MVP dan yang dipangkas bila waktu kurang | OPEN |
| O-20 | Retensi data pribadi dan opt-out | OPEN |
| O-21 | ~~Prio Produk T-036, T-037, T-043~~ **Selesai 23 Des 2026:** T-036 dan T-037 P0, T-043 P1 (Prio Lomba: T-036 dan T-037 Opsional, T-043 tidak wajib). Lihat TASKS.md bagian 3 | |
| O-22 | ~~RENCANA.md bagian 23.1 menyebut enam berkas uji yang tidak ada~~ **Selesai 23 Des 2026:** daftar diganti dengan sembilan berkas aktual (`gate`, `gemini`, `registry`, `runner`, `tools`, `weather`, `handlers`, `importPrices`, `pricing`); diverifikasi dengan `git diff` pada commit `b79e321` (hanya baris itu yang berubah) dan `find src scripts -name "*.test.ts"` | |
| O-23 | ~~RENCANA.md bagian 24.1 menyebut `GEMINI_MODELS` default `gemini-2.5-flash`, `normalizeArgs`, dan "parsing JSON longgar" yang tidak ada di kode~~ **Selesai 23 Des 2026:** model dibaca dari `GEMINI_MODEL` (wajib) dan `GEMINI_FALLBACK_MODEL` (opsional); timeout 30 detik dijelaskan sebagai timeout satu permintaan ke model Gemini, bukan batas Agent Run; diverifikasi dengan `git diff` pada `RENCANA.md` | |
| O-24 | ~~Akun demo atau registrasi terbuka~~ **Diputuskan (DEC-038, lalu DEC-039 24 Des 2026):** registrasi petani nyata masuk Competition MVP; identitas = `farmers.id` (selesai, migrasi `0005`). **Sisa OPEN:** sumber daftar desa (lisensi dataset kode wilayah) | Sebagian OPEN |
| O-25 | NEEDS VERIFICATION: batas durasi fungsi Vercel pada deployment nyata. Kondisi repo (23 Des 2026): tidak ada `vercel.json`, `.vercel/`, `next.config.*`, atau `export const maxDuration`; aplikasi belum dideploy dan paket Vercel belum dipilih. Dokumentasi platform (halaman "Configuring Maximum Duration for Vercel Functions", `lastUpdated` 2026-12-16, salinan tersimpan diambil 22 Des 2026): dengan Fluid compute durasi default fungsi Node.js 300 detik pada semua paket; maksimum 300 detik untuk Hobby dan 800 detik untuk Pro dan Enterprise. Ini belum diverifikasi pada deployment nyata. Langkah verifikasi: setelah T-018 jalankan `vercel inspect <url-deployment> --json`, catat nilai `timeout`, dan uji satu run penuh (sekitar 15-18 detik, DEC-028) di URL itu | NEEDS VERIFICATION |
| O-26 | ~~Label tugas T-036 dan T-037~~ **Selesai 23 Des 2026:** pemetaan empat tanggung jawab. T-036 tetap buyer lifecycle, prospect, dan evidence; T-045 (baru) manajemen panen dan supply petani; T-046 (baru) demand dan konfirmasi kebutuhan buyer; T-037 (ID lama, dipersempit) supply-demand matching dan alokasi. Semua P0 Prio Produk dan Opsional Prio Lomba (O-19); T-046 P0 karena demand terkonfirmasi adalah prasyarat buyer `active` dan matching. Konfirmasi demand lewat operator atau assisted onboarding hanya pendekatan sementara; jalur final tetap OPEN (O-13, O-14). Persetujuan manusia untuk alokasi belum diputuskan (O-9, O-15: OPEN). Lihat TASKS.md bagian 3.2 | |
| O-27 | ~~Prio Produk T-044~~ **Diputuskan 24 Des 2026 (DEC-039): P0 untuk Produk dan untuk Lomba** | Selesai |