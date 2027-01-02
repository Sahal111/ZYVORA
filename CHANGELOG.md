# CHANGELOG.md

> Format: tanggal terbaru di atas. **Catatan verifikasi:** `git log --oneline` (20 Des 2026) menampilkan lima commit (`c22347e`, `1c15c59`, `49d5cb0`, `dd82f10`, `c2fbbdb`); empat yang pertama berjudul "first commit". Pemetaan entri di bawah ke commit tertentu **tidak dapat dipastikan**, jadi entri diturunkan dari pekerjaan yang terbukti pada hari itu (keluaran terminal dan tangkapan layar pemilik proyek). Tambahkan hash commit yang sesuai saat commit berikutnya dibuat.

## [Belum dirilis] — 2027-01-02

### Perbaikan 4 bug agen/prospek, hapus docs tahap membangun, & diagram AI Agent Workflow

- `src/agent/approvals.ts`, `src/agent/dariHalaman.ts`, `src/api/handlers.ts`, & `src/api/handlers.test.ts`: pindahkan validasi `cekStok` ke `decideApproval()` sebelum `decide_approval_tx` (hapus duplikasi di `dariHalaman.ts`) dan petakan galat stok ke HTTP `409` di `POST /api/approvals/:id` (+ uji regresi).
- `src/agent/tools/offers.ts` & `src/agent/tools/offers.test.ts`: `angkaDariTeks()` menolak tahun 4 digit polos (`1900–2100`) & pola tanggal ISO (+ uji regresi), serta teruskan `runId` ke `listOfferableBuyers(farmerId, runId)` pada `searchBuyers()`.
- `src/lib/prospek.ts`: tambahkan filter `.eq("commodity", komoditas)` pada backfill `phone`/`lat` di `cariProspek()` agar tidak mereset verifikasi pembeli komoditas lain.
- Hapus dokumen tahap membangun yang sudah usang (`docs/development/`, `docs/architecture/`, `docs/diagram-png/`, `docs/technical/{API,DATABASE,TECH_STACK}.md`); pertahankan `AI_USAGE.md`, `COMPETITION.md`, `DATA.md`, `DECISIONS.md`, dan `archive/`.
- `README.md` & `AUDIT_MENYELURUH_ZYVOPLAN.md`: lengkapi ke-7 diagram wajib bernomor (termasuk **7. AI Agent Workflow**) dan hapus tautan ke berkas `docs/` yang telah dihapus.

### Audit menyeluruh, pembersihan kode, penyelarasan palet dasbor, & dokumentasi GitHub

- **Hapus 5 berkas mati:** `src/components/ai-agent.css` (duplikat lama), `src/components/PilihKomoditas.tsx`, `public/landing/avatar.jpg`, `PATCH_DOKUMEN_23DES.md`, dan `STARTER.md` (sudah *deprecated*).
- **Pembersihan kode, CSS, dan komentar:** hapus `<filter id="tinta">` di `src/app/layout.tsx`, aturan mati `.stempel`/`.batang` & token pasar cabai lama di `src/app/globals.css`, kelas tak terpakai di `src/components/ai-agent/ai-agent.css`, `JAMINAN`/komentar JSX mati/desimal SVG berlebih di `src/app/page.tsx`, import font `Inter` ganda & import tengah berkas & komentar demo di `src/app/masuk/page.tsx`, state `galat` mati di `src/components/JaringanPembeli.tsx` dan `src/components/ai-agent/AiAgent.tsx`, serta komentar boilerplate template.
- **Penyelarasan warna & microcopy (2.045 penggantian di 33 berkas):** seragamkan seluruh hex/RGBA/ARGB/RGB ekspor PDF/XLSX dan email `scripts/proaktif.ts` ke palet Dasbor (`#161917`, `#1F2E21`, `#3D8B40`, `#27642A`, `#E5E8E3`, `#F6F8F5`, `#525652`, `#B3261E`); perbaiki label `pembeli aktif` → `pembeli teralokasi` pada `src/components/DataPanen.tsx`.
- **Dokumentasi:** tulis ulang `README.md` (showcase GitHub + diagram Mermaid aktual bagian A–Y), buat `AUDIT_MENYELURUH_ZYVOPLAN.md`, dan perbarui `docs/technical/TECH_STACK.md` serta `docs/AI_USAGE.md`. Verifikasi: `npx tsc --noEmit` bersih dan `vitest run` **35/35 berkas (286/286 uji) lulus**.

### Animasi marquee hero & penyelarasan warna landing page dengan dasbor

- `src/components/ScrollLanding.tsx`, `src/app/globals.css`, & `src/app/page.tsx`: menambahkan sistem koreografi animasi scroll tanpa dependensi baru — bilah progres tipis `#3D8B40 → #9BE08A` di tepi atas layar via `rAF`/`scaleX`, *parallax* halus pada foto latar hero (`data-parallax-hero`), gerak masuk hero berurutan (`.hero-enter`), serta *scroll-reveal* bertahap (`data-reveal="up" | "scale" | "left" | "right" | "fade"` dengan kurva `cubic-bezier(0.22, 1, 0.36, 1)`) di seluruh seksi landing page (aman tanpa JS lewat `html[data-motion-ready="true"]`, langsung membuka elemen untuk tautan hash `/#faq`, dan menghormati `prefers-reduced-motion`).

- `src/components/NavLanding.tsx` & `src/app/page.tsx`: menyelaraskan **navbar** (saat di atas maupun di-scroll) dan **footer** landing page dengan tema gelap Obsidian `#161917` milik sidebar dasbor (item aktif pil putih teks `#161917` + aksen `#3D8B40`, tombol `#3D8B40` / hover `#2E6E31`, menghapus gambar latar cokelat-hijau di footer, kartu brand `bg-white/[0.04]` seragam dengan sidebar); serta merapikan **FAQ** agar **semua 9 item tertutup secara default** (hapus `open={i === 0}`), tinggi tiap kartu seragam (`min-h-[54px]` di `<summary>`), dan item ke-9 ditengahkan simetris pada desktop (`lg:col-span-2 lg:mx-auto lg:w-[calc(50%-0.375rem)]`).

- `src/app/page.tsx`, `src/components/NavLanding.tsx`, & `src/app/globals.css`: mengubah strip fitur bawah hero (`Perencanaan Otomatis`, `Pengambilan Data Otomatis`, `Pencocokan Pembeli`, `Estimasi Biaya`, `Kendali Penuh Petani`) menjadi marquee berjalan melingkar tanpa putus (`landing-marquee-track` 2 salinan identik `-50%`, tepi gradasi halus, berhenti saat *hover*, menghormati `prefers-reduced-motion`); serta menyelaraskan seluruh palet warna landing page dan navbar dengan sistem warna dasbor (`#161917` Obsidian, `#3D8B40` / `#2E6E31` hijau utama & hover, `#27642A` teks hijau kontras, `#9BE08A` aksen lime pada permukaan gelap, `#EBF5E9` / `#DFEFE0` soft green, `#F6F8F5` surface, `#E5E8E3` garis batas, `#525652` teks isi, `#9A9E99` ikon netral).

### Penyesuaian responsif halaman AI Agent Command Center (mobile, tablet, laptop)

- `src/components/ai-agent/AiAgent.tsx`: merapikan kartu perintah **`Asisten AI Zyvoplan`** di mobile (`< sm`) — mengunci header satu baris agar **`+ Obrolan Baru`** tidak turun ke baris baru saat sibuk (pill `Memproses` disembunyikan di `< sm`), menyatukan baris input & tombol **`Kirim` / `Analisis`** secara horizontal (`flex-row`, `h-9 sm:h-8`, tombol menjadi lingkaran spinner `w-9` saat `sibuk` di `< sm` dengan teks `sr-only`), serta merampingkan chip **`Saran cepat`** menjadi satu baris kecil (`9.5px`, `px-2 py-0.5`, label visual disembunyikan di `< sm` dan dipertahankan via `aria-label`, dengan scroll horizontal tersembunyi bila nama komoditas terlalu panjang).
- `src/components/ai-agent/Peta.tsx`, `src/components/ai-agent/efek.ts`, & `src/components/ai-agent/ai-agent.css`: memperbaiki tumpang tindih overlay peta di mobile (`< lg`) dengan memisahkan pembungkus `relative` khusus kanvas peta dari `{children}` (`Asisten AI Zyvoplan`) sehingga `lapisan` callout terukur tepat sebesar kanvas WebGL (bukan termasuk kartu perintah di bawahnya), serta `InfoPinKartu`, tombol pratinjau `!siap`, dan indikator live `Agen sedang berpikir…` tetap berada di dalam batas peta (tidak lagi menimpa **`SARAN CEPAT`**); membatasi callout `.peta-callout` di layar sempit (`< 500px`) maksimal `2` dengan prioritas `#1` (`is-utama`), menjaga semua callout di dalam batas atas/bawah/kiri/kanan kanvas, dan merampingkan ukuran `.peta-callout` pada `< 640px`.

- `src/components/ai-agent/AiAgent.tsx`, `src/components/ai-agent/Peta.tsx`, & `src/components/ai-agent/PanelAnalitik.tsx`: mengoptimalkan tata letak responsif `/dasbor/ai-agent` tanpa mengubah tata letak desktop `xl+` — mencegah luapan horizontal (`overflow-x-clip`), merapikan header peta 2 baris di `< sm` (judul + badge status di baris 1, peringatan lokasi + `Panduan peta ▾` di baris 2), menyesuaikan tinggi peta per layar (`clamp(300px,46dvh,420px)` mobile → `clamp(380px,54dvh,520px)` tablet → `clamp(480px,64dvh,640px)` laptop → `xl:h-full`), merapatkan kontrol peta (`h-8 sm:h-9`, dock kanan `ml-auto sm:ml-0`, dropdown tahap rata kanan di `< sm` agar tidak terpotong, lebar dibatasi `calc(100vw-3rem)`), memindahkan `InfoPinKartu` ke bagian bawah kanvas peta di `< sm` agar tidak bertabrakan dengan kontrol, melebarkan kartu perintah penuh di `< lg` dengan target sentuh `h-10` & `text-base` (mencegah *auto-zoom* iOS Safari pada input dan modal ubah harga), menyembunyikan teks petunjuk header kartu perintah di `< sm`, melonggarkan `kotakObrolan` (`max-h-[50dvh]`), serta merapikan padding panel analitik, ukuran teks ubin `Stok`/`Grosir`/`Eceran` (`text-[11px] sm:text-xs`), dan tinggi tombol persetujuan (`py-2 sm:py-1.5`).

## [Belum dirilis] — 2027-01-01

### Perapian desain & animasi halaman AI Agent Command Center

- `src/components/ai-agent/SinarBerpikir.tsx`: mengubah animasi kilatan data menjadi siklus 3 fase berurutan (`~4.6s`): **1) lokasi petani (`.pin-lahan` / `.nama-pusat`) → robot** (sinar indigo `#4F46E5` + gema `#9BE08A`), **2) robot → menyebar ke 5 titik peta merata barat–timur** (riakan pemindaian saat mendarat), dan **3) titik peta → kembali ke robot** (mengumpulkan data sebelum siklus berulang; menghormati `prefers-reduced-motion`).
- `src/components/ai-agent/sambung.ts`, `src/components/ai-agent/sambung.test.ts`, & `src/components/ai-agent/AiAgent.tsx`: menambahkan fungsi murni `ringkasLangkah(steps)` untuk menampilkan detail nyata tiap langkah tool pada chip **`LANGKAH:`** (mis. `harga pasar · Bawang Merah`, `harga pasar · Beras SPHP`, `draf penawaran · Toko A`) dan menggabungkan pemanggilan yang benar-benar identik (case-insensitive, menjaga kapitalisasi asli) dengan lencana `×N` tanpa memakai `join`/`split(" → ")` yang rawan bentrok.
- `src/components/ai-agent/efek.ts` & `src/components/ai-agent/ai-agent.css`: mendesain ulang callout hasil tool di atas peta (seperti `Kota Bogor · Rp15.200/kg`, cuaca, dan draf) dari kapsul hitam padat menjadi pil kaca putih ringan `.peta-callout` selaras label kota (`Medan`, `Pontianak`, `Makassar`), dipisah garis vertikal tipis antara nama wilayah (`#525652`) dan nilai harga/angka (`tabular-nums`, `#161917`) dengan titik warna status (`#57A530`/`#3B82F6`/`#F2A413`/`#E04F47`); tampilan Obsidian `#161917` dengan nilai `#9BE08A` kini hanya dipakai pada peringkat teratas (`is-utama`), dan jarak tumpuk diperlega (`2px` → `5px`, `di.y + 1.0`).
- `src/components/ai-agent/PanelAnalitik.tsx` & `src/components/ai-agent/Peta.tsx`: memindahkan robot maskot, gelembung pikiran, dan satelit dari `top-[58%]` ke tepat tengah vertikal layar (`top-1/2`) serta menyeimbangkan rentang vertikal `#right-analytics-drawer` (`xl:top-[212px] xl:bottom-[clamp(64px,18dvh,192px)]`) agar panel output tampak lebih terpusat antara atas dan bawah tanpa menutupi kontrol kamera; serta memindahkan tombol **`Nama tempat`** dari kiri atas ke samping tombol rumah (`⌂`) di dock kontrol kanan atas sebagai tombol ikon `T` (`aria-pressed`, `aria-label`, `title`, aksen `#EBF5E9`/`#27642A` saat aktif).
- `src/components/ai-agent/AiAgent.tsx`: memperkecil dan menyelaraskan proporsi kartu perintah **`Asisten AI Zyvoplan`** (`max-w-[620px]` → `max-w-[520px]`, padding/gap/radius dirapatkan `rounded-[18px]`, bayangan kaca lebih halus), menyamakan tinggi optik input dan tombol **`Kirim` / `Analisis`** (`h-9 sm:h-8` dengan lingkaran panah `h-6 w-6` konsentris `pr-1.5 sm:pr-1`), serta merampingkan ikon sparkle (`h-6 w-6`), judul (`11px`), tombol **`+ Obrolan Baru`**, dan chip **Saran cepat** (`10.5px`).
- `src/components/ai-agent/SinarBerpikir.tsx`, `src/components/ai-agent/PanelAnalitik.tsx`, `src/components/ai-agent/AiAgent.tsx`, & `src/components/ai-agent/ai-agent.css`: menambahkan animasi loading imersif saat AI berpikir — panel output tetap tertutup di desktop `xl+` selama `sibuk` agar peta terbuka penuh, sementara komponen `SinarBerpikir` menembakkan kilatan cahaya komet dari titik lokasi nyata (pin & nama kota di peta 3D) langsung menuju robot maskot lengkap dengan riak serapan dan *pulse* lembut pada robot; di sekitar robot muncul gelembung pikiran Obsidian `#161917` (3 butir penghubung, teks langkah berputar otomatis, timer detik `tabular-nums`), 3 ikon mikro satelit (`pin`, `chart`, `cloud`) mengorbit halus, serta animasi mata berpikir (`eye-think`). Begitu jawaban selesai atau gagal, panel output langsung terbuka otomatis. (Menghormati `prefers-reduced-motion`.)
- `src/components/ai-agent/ai-agent.css`, `src/components/ai-agent/peniti.ts`, `src/components/ai-agent/Peta.tsx`, & `src/components/ai-agent/AiAgent.tsx`: menyempurnakan estetika peta agar lebih modern, tenang, dan tidak mencolok — mengganti bentuk pin bola/kerucut menjadi pin cakram matte datar berbingkai putih tipis (`28px`/`30px`) dengan batang rambut vertikal `2px`, ikon rumah SVG untuk lahan, serta cincin halus hanya pada pin lahan (warna tahap tetap berbeda: indigo, slate, biru, violet, hijau, amber, merah); mengganti deretan panjang tab tahap pembeli (`Semua`, `1. Prospect`, dst.) menjadi dropdown ringkas **`Tahap ▾`** di samping **`Semua wilayah ▾`** dan **`Nama tempat`** (popover 1 kolom berangka `tabular-nums`, saling menutup otomatis dengan dropdown wilayah); serta memindahkan peringatan `"4 tanpa lokasi peta"` / `"Belum ada pin pembeli"` dari strip bawah peta ke pil ringan minimalis di baris header **`Peta Lahan & Calon Pembeli`** (indikator live saat `bekerja` berada tenang di sudut kiri bawah dalam kanvas).
- `src/components/ai-agent/Peta.tsx` & `src/components/ai-agent/AiAgent.tsx`: menghapus pill permanen `● Analisis selesai.` yang menutupi pojok kanan atas peta (`right-3 top-14`), memindahkan indikator langkah live hanya saat AI **`bekerja`** ke strip bawah peta (berseberangan dengan peringatan lokasi peta), serta mengirim toast global otomatis (`toast.sukses` / `toast.peringatan` / `toast.galat` / `toast.info`) saat *run* selesai agar otomatis menutup.
- `src/components/ai-agent/Peta.tsx`: mengganti popup info titik/klaster pin menjadi komponen `InfoPinKartu` bergaya notifikasi Obsidian `#161917` (border hijau tipis `#57A530`, titik `#9BE08A`, tombol tutup `×`, dan daftar isi berpemisah tipis) yang **menutup otomatis dalam 5,5 detik**, dilengkapi bilah progres hitung mundur `2px`, jeda saat kursor diarahkan (*pause-on-hover*), dan reset timer otomatis saat pengguna mengklik pin lain.
- `src/components/ai-agent/PanelAnalitik.tsx`: merapikan kartu **Hasil Analisis** (`DaftarPeringkat` jadi kartu terpisah beraksen hijau halus untuk peringkat `#1`; peringatan harga minimal dipersingkat menjadi pil satu baris `< harga min.` bertipe `title` penuh sehingga tidak patah baris; tanggal harga diformat Indonesia `27 Des 2026 – 29 Des 2026` dan digabung dengan catatan `ASUMSI`/`Indikatif`; serta 3 ubin `STOK`/`GROSIR`/`ECERAN` disejajarkan di garis atas `justify-start` dengan pil `ASUMSI` rapi di bawah angka `Grosir`).
- `src/components/ai-agent/PanelAnalitik.tsx`: mengeluarkan `keluaran` (obrolan, tautan WhatsApp/Email, langkah, dan riwayat) dari dalam kartu gelap `#persetujuan-card` agar tidak menumpuk putih-dalam-hitam-dalam-putih; menampilkan footer tombol **`Setujui` / `Sesuaikan` / `Tolak`** hanya saat draf menunggu keputusan (`persetujuan.aktif`), memindahkan catatan hasil keputusan ke dalam `#persetujuan-card`, serta menampilkan label status asli (`Draf Disetujui` / `Ditolak` / `Menunggu`) pada badge header.
- `src/components/ai-agent/PanelAnalitik.tsx`, `src/components/ai-agent/Peta.tsx`, & `src/components/ai-agent/AiAgent.tsx`: menyematkan tombol **`Setujui` / `Sesuaikan` / `Tolak`** beserta catatan persetujuan ke footer tetap (`shrink-0`) di bawah panel agar selalu terlihat tanpa scroll saat ada draf; mengganti ikon & badge header mode draf menjadi perisai + **`● Menunggu`** amber; membatasi tinggi `Isi pesan` (`max-h-36 overflow-y-auto`); menghapus scrollbar ganda desktop di `kotakObrolan`; memperbaiki ubin harga `Grosir` (`ASUMSI` tampil utuh di bawah angka tanpa terpotong); serta menyeragamkan tombol **`Detail harga`**, **`Lengkapi`**, dan **`Cari pembeli`** menjadi tombol kapsul bertema Zyvoplan (`#161917` / `#3D8B40` / `#57A530`).
- `src/components/ai-agent/PanelAnalitik.tsx`: memisahkan syarat tampil `Hasil Analisis` (`sibuk || !!p`) dan `Persetujuan Draf` (`sibuk || !!persetujuan.aktif || !!persetujuan.baris`) agar run yang menghasilkan draf/keputusan (seperti `Draf dibuat`, `Draf Disetujui`, atau `Ditolak`) tetap menampilkan kartu `Persetujuan Draf` tanpa blok peringkat kosong.
- `src/components/ai-agent/PanelAnalitik.tsx`: mengubah `#right-analytics-drawer` menjadi rel vertikal `xl:top-[198px] xl:bottom-6 xl:justify-center xl:pointer-events-none` agar panel `Obrolan AI` / `Hasil Analisis` kembali terpusat di tengah di samping maskot dan melebar seimbang ke atas & bawah saat kontennya bertambah panjang, namun tetap berhenti di bawah kontrol zoom dan di-scroll secara internal.
- `src/components/ai-agent/PanelAnalitik.tsx`, `src/components/ai-agent/AiAgent.tsx`, `src/components/ai-agent/dunia.ts`, & `src/components/ai-agent/ai-agent.css`: memperbaiki panel `Obrolan AI` agar tidak terpotong ke atas viewport (memisahkan tombol maskot dan drawer masing-masing `xl:fixed` tanpa parent ber-transform, mengunci `xl:top-[198px] xl:max-h-[calc(100dvh-222px)]` dengan header pinned & isi ber-scroll internal), menghapus bingkai ganda di mode `Obrolan AI`, memperkecil pill status `Selesai.` menjadi kapsul lembut `#EBF5E9` (Obsidian hanya saat bekerja/gagal), serta menghaluskan awan diorama (bola putih lembut `SphereGeometry` + `MeshBasicMaterial` transparan, bukan batu abu-abu) dan menipiskan riak kapal (`#a8dce9`).
- `src/components/ai-agent/AiAgent.tsx`: merapikan chip **Saran cepat** (tidak lagi menandai tombol pertama hitam palsu saat belum dipilih; chip aktif `#161917` bertitik `#9BE08A`, klik memfokuskan input, baris dapat digeser horizontal di layar sempit), memperbarui badge status `FASE_META` & pill status keluaran ke gaya Obsidian `#161917`, dan menambahkan animasi AI bekerja (`agent-scan-beam` di tepi atas kartu, ping + putaran lembut ikon sparkle, badge `Memproses`, gelombang 3-bar `#9BE08A`, dan spinner pada tombol **Agen bekerja…**).
- `src/components/ai-agent/PanelAnalitik.tsx`: menampilkan blok **Hasil Analisis**, ubin harga, dan **Persetujuan Draf** hanya saat AI sedang bekerja/menganalisis, ada peringkat, atau ada draf aktif (`adaAnalisis`); saat idle atau chat biasa, bagian analisis disembunyikan dan panel berubah menjadi **Obrolan AI** (menghapus hover-pop tak sengaja di desktop `xl+`, tetap bisa dibuka lewat klik maskot). Menambahkan skeleton shimmer saat menganalisis serta animasi cincin radar & mata memindai pada tombol maskot.
- `src/components/ai-agent/Peta.tsx`, `src/components/ai-agent/dunia.ts`, `src/components/ai-agent/efek.ts`, & `src/components/ai-agent/ai-agent.css`: memindahkan deretan 11 tombol wilayah dari atas peta ke dropdown mengambang **Semua wilayah ▾** + toggle **Nama tempat** di pojok kiri atas peta; menyatukan kontrol kamera menjadi kapsul horizontal berikon SVG (`+`, `−`, putar kiri/kanan, reset) di pojok kanan atas peta; merapikan tab tahap pembeli (`Prospect`, `Qualified`, dll.) menjadi segmented pill dock `#161917` dengan badge angka; mengubah peringatan `"N prospek belum ada lokasi peta."` dan `"Belum ada calon pembeli berkoordinat."` menjadi kapsul notifikasi Obsidian `#161917` beraksen `#F2A413`/`#9BE08A` bertautan **Lengkapi →**; serta meningkatkan realisme animasi peta (fly-to kamera halus, awan melayang tipis, riak ombak kapal, banking pesawat, pin spring-pop, cincin radar ganda emerald `#57A530`/`#9BE08A`, dan label peta Obsidian, menghormati `prefers-reduced-motion`).

### Penyeragaman batas 10 baris per halaman di seluruh tabel

- `src/components/DataPanen.tsx`: merapikan badge peringatan di kolom `Jadwal Panen` dan kartu mobile dari pil kuning 2 baris (`Waktunya panen · perlu konfirmasi`) menjadi satu baris **`● Perlu konfirmasi`** bergaya Obsidian `#161917` beraksen `#F2A413` (`whitespace-nowrap`, teks penuh tetap di atribut `title`), serta menambahkan `whitespace-nowrap` pada nama komoditas dan kode lot (`#PLN-2701-19`) agar tidak patah baris.
- `src/components/DataPanen.tsx`, `src/components/JaringanPembeli.tsx`, `src/components/penawaran/TabelPenawaran.tsx`, & `src/components/LaporanPanel.tsx`: menaikkan ukuran halaman tabel dari `6` menjadi **`10`** baris per halaman (`PAGE_SIZE` / `PER_HALAMAN`). `src/components/AnalisisPasar.tsx` sudah memakai `PER_HALAMAN = 10`.
- `src/components/JadwalPengiriman.tsx`: menambahkan paginasi **`10`** baris per halaman (`PER_HALAMAN_RIWAYAT = 10`, navigasi `< 1 / N >`, ringkasan `Menampilkan X–Y dari Z riwayat pengiriman`, reset halaman saat filter berubah/direset) pada kartu mobile dan tabel desktop tab **Riwayat Pengiriman**. Tabel ringkasan pratinjau 5 komoditas di `/dasbor` (`DasborPanel.tsx`) tetap dibiarkan ringkas 5 baris.

### Pemindahan notifikasi keluar dari modal ke toast pojok tanpa blur

- `src/components/Notifikasi.tsx` & `src/app/dasbor/page.tsx`: menyelaraskan desain `BannerNotif` dan banner tautan atas dasbor (`topBanner`) dengan gaya notifikasi Obsidian `#161917` (border aksen tipis semantik `#57A530`/`#9BE08A`/`#F2A413`/`#E04F47`, lingkaran ikon padat atau titik `●` pada varian `ringkas`, judul putih, isi putih lembut, tombol tutup `×` gelap, dan bayangan halus; warna dikunci via inline `style`). Varian `gelap` memakai lapisan gelap transparan beraksen agar tetap terpisah jelas di atas kartu `#161917`.
- `src/components/Notifikasi.tsx` & `src/app/globals.css`: merapikan posisi & tampilan toast `popover="manual"` agar selalu sama dengan desain kapsul bawah-kanan Obsidian `#161917` bertitik indikator warna (`●` `#57A530`/`#9BE08A`/`#F2A413`/`#E04F47`, teks `font-semibold`, tanpa garis tepi putih tebal, padding asimetris `pl-4 pr-2.5` pada toast ber-tombol `×`). Memindahkan aturan posisi wadah ke kelas unlayered `.zyv-toast-layer` (desktop `bottom: 20px; right: 20px;`, mobile `bottom: 16px; inset-inline: 16px;`) dan mengunci warna kapsul, border halus, titik, serta bilah progres lewat inline `style` agar tidak jatuh ke `top: 0` / border putih / titik transparan di Safari saat CSS HMR tertinggal.
- `src/components/Notifikasi.tsx`: menaikkan wadah toast ke browser Top Layer memakai `popover="manual"` + `showPopover()` dengan `MutationObserver` untuk mempromosikan ulang saat `<dialog open>` baru muncul di belakangnya, sehingga toast selalu tampil tajam (tidak ikut blur `::backdrop` dari `<dialog>.showModal()`). Menambahkan reset `w-auto` pada wadah popover agar toast mobile `< 640px` tetap terpusat di bawah layar (`inset-x-4`) dan tetap menempel di pojok kanan bawah pada `sm+`.
- `src/components/ProspekTersimpan.tsx`, `src/components/JaringanPembeli.tsx`, `src/components/DataPanen.tsx`, `src/components/penawaran/Penawaran.tsx`, `src/components/ai-agent/AiAgent.tsx`, `src/components/profil/ProfilPetani.tsx`, & `src/components/profil/UnggahFoto.tsx`: memindahkan seluruh notifikasi galat/peringatan/sukses yang dipicu dari dalam modal ke toast global `useToast()` di luar modal dan menghapus kotak galat inline di dalam modal (`Hapus Entitas Pembeli`, `Detail`, `Draf`, `Kontak`, `FormTahap` kualifikasi/verifikasi/permintaan, `Tambah Prospek`, `Catat Panen`, `Konfirmasi Hasil Panen`, `Hapus Lot`, `FormSepakat`, `Sesuaikan Harga Draf`, serta seluruh 6 modal `ProfilPetani` + `UnggahFoto` varian `bar`). Kotak informasi konteks statis (seperti `"Konfirmasi Penghapusan"`, peringatan jadwal kedaluwarsa, dan peringatan stok yang sedang ditawarkan) tetap dipertahankan.

### Penyeragaman sistem notifikasi, peringatan, toast, loading, dan error

- `src/components/Notifikasi.tsx`, `src/app/layout.tsx`, & `src/app/globals.css`: membangun sistem notifikasi terpadu (`ToastProvider`, `useToast`, `BannerNotif`, `IndikatorMemuat`) mengikuti desain kapsul gelap Obsidian `#161917` bertitik indikator (`#57A530` sukses `3.5s`, `#9BE08A` info `4s`, `#F2A413` peringatan **`6.5s`**, `#E04F47` galat **`7s`**, dan spinner `memuat`). Toast peringatan & galat dilengkapi tombol tutup `×`, bilah hitung mundur tipis (`toast-progress`), dan *pause-on-hover* agar tidak cepat hilang saat dibaca; animasi menghormati `prefers-reduced-motion`.
- `src/components/DataPanen.tsx`: mengganti popup bawaan terakhir `window.prompt` menjadi modal in-page **Konfirmasi Hasil Panen** (`#confirm-harvest-volume-modal`), menyatukan seluruh alert & badge `"Waktunya panen · perlu konfirmasi"`, dan menghubungkan toast ke `useToast`.
- `src/components/JaringanPembeli.tsx`, `src/components/ProspekTersimpan.tsx`, `src/components/penawaran/Penawaran.tsx`, `src/components/JadwalPengiriman.tsx`, `src/components/AnalisisPasar.tsx`, `src/components/ai-agent/AiAgent.tsx`, `src/components/ai-agent/PanelAnalitik.tsx`, `src/components/ai-agent/Peta.tsx`, `src/components/LaporanCetak.tsx`, `src/components/profil/ProfilPetani.tsx`, & `src/components/profil/UnggahFoto.tsx`: menghapus duplikasi toast `#action-toast`/`#offer-toast`, menyatukan warna peringatan/galat (`#B3261E`, `#F2A413`/`#FCEBC2`/`#5C3D00`, `#3D8B40`/`#EBF5E9`), dan mengubah pill status peta 3D menjadi kapsul gelap Obsidian `#161917`.
- `src/app/dasbor/loading.tsx`, `src/app/dasbor/error.tsx`, `src/app/dasbor/page.tsx`, `src/app/masuk/page.tsx`, `src/app/masuk/FormMasuk.tsx`, & `src/app/masuk/FormLupa.tsx`: merancang ulang tampilan *loading* (skeleton terstruktur + kapsul `IndikatorMemuat` `"Memuat halaman…"`), halaman galat `/dasbor`, banner tautan atas `/dasbor`, serta notifikasi autentikasi `/masuk`.

### Redesign halaman Profil & Pengaturan + kapsul waktu & cuaca header seragam

- `src/components/KapsulWaktuCuaca.tsx` & `src/app/dasbor/layout.tsx`: menambahkan komponen kapsul terpadu dua-bagian (kiri putih ikon jam lembut `#EBF5E9` + tanggal & jam WIB; kanan pil gelap `#161917` + kota + suhu `#9BE08A` + ikon awan `#3D8B40`) dengan mode `compact` responsif mobile (`< sm` menampilkan tanggal & suhu, `min-[460px]+` menampilkan jam, `sm+` menampilkan kota penuh). `DasborLayout` meneruskan cuaca BMKG lewat `CuacaHeaderProvider` (memakai ulang `getWeatherForecast` berbatas waktu 2 detik agar tidak menahan render bila offline/tanpa izin lokasi).
- `src/components/DatePickerDasbor.tsx`, `src/components/DasborPanel.tsx`, `src/components/DataPanen.tsx`, `src/components/JaringanPembeli.tsx`, `src/components/AnalisisPasar.tsx`, `src/components/penawaran/Penawaran.tsx`, `src/components/LaporanPanel.tsx`, `src/components/ai-agent/AiAgent.tsx`, & `src/components/JadwalPengiriman.tsx`: menyeragamkan kapsul tanggal/waktu/cuaca header desktop & mobile di seluruh halaman dasbor memakai `KapsulWaktuCuaca` (dengan `DatePickerDasbor` tetap interaktif di `/dasbor`, tanggal harga jujur `Data: ...` dipertahankan pada subjudul `Analisis Pasar`, serta kode `JamPill`/`IkonKalender`/`jam` yang tak terpakai dibersihkan).
- `src/components/profil/ProfilPetani.tsx`: merapikan responsif mobile halaman Profil & Pengaturan agar selaras dengan halaman workspace lain — strip 4 metrik berubah menjadi grid 2×2 ringkas di `< lg` (ubin ke-4 gelap `#161917`, tetap 4 kolom horizontal putih di `lg+`), header `Informasi Pribadi` & `Informasi Usaha Tani` sejajar satu baris dengan tombol `Edit` di kanan, serta `<dl>` tampil 2 kolom ringkas di mobile tanpa sel kosong (`Email` & `Alamat domisili` `col-span-2` di `< sm`, kembali 3×2 di `sm+`).
- `src/components/profil/ProfilPetani.tsx`: mendistribusikan tinggi 3 kartu poin (`Lokasi petani`, `Data lahan`, `Komoditas & preferensi`) pada panel kanan `Bagaimana Profil Ini Membantu AI Agent` dengan `flex-1 items-center` (`h-10 w-10`, `rounded-2xl`, `p-4`) agar tidak menyisakan ruang kosong di atas tombol `Buka AI Agent`.
- `src/components/Inisial.tsx`, `src/components/profil/UnggahFoto.tsx`, `src/components/profil/DropdownProfil.tsx`, `src/components/profil/PilihDesa.tsx`, & `src/components/profil/ProfilPetani.tsx`: merancang ulang halaman `/profil` mengikuti template (`#161917`, `#3D8B40`, `#27642A`, `#9BE08A`, `#EBF5E9`, `#F6F8F5`, `#E5E8E3`, `#B3261E`) — menyelaraskan sidebar & drawer mobile Obsidian `#161917`, kartu hero + strip 4 metrik terpadu (tanpa angka dummy/hardcoded `Bergabung 2018` atau `2026`), 4 kartu tab (`Identitas & Usaha`, `Data Lahan`, `Komoditas Tani`, `Akun & Pengguna`), layout 8+4 asimetris untuk `Identitas & Usaha` + `Bagaimana Profil Ini Membantu AI Agent`, kartu `Data Lahan` dengan chip komoditas `+N lainnya`/`Ringkas`, kartu `Komoditas Pertanian` (menggantikan tabel horizontal sambil menjaga seluruh kolom: lahan, varietas, tanggal tanam, perkiraan hasil, harga minimal, realisasi dipanen, status, aktifkan/nonaktifkan, dan hapus), kartu gelap `Privasi & Lokasi` ber-toggle switch + ringkasan cuaca BMKG & petak berkoordinat nyata, modal bersih (`rounded-3xl`, `UnggahFoto` varian `bar` di modal edit profil, `DropdownProfil`, `DropdownTanggalProfil`, serta modal konfirmasi hapus menggantikan `window.confirm`). Seluruh server action dan atribut `name` formulir dipertahankan utuh.

### Penyesuaian responsif landing page & navigasi mobile

- `src/components/NavLanding.tsx`: menyelaraskan navigasi mobile dengan pola drawer gelap Obsidian `#121315` (`rounded-[20px]`, backdrop blur, penanda seksi aktif `#3F7F20` bertitik putih, penutup `Escape`, CTA `Mulai Sekarang` berlingkaran panah), ikon SVG hamburger/tutup menggantikan karakter `☰`/`×`, dan proporsi logo `h-8 w-8 sm:h-9 sm:w-9` dengan ring `#57A530/25`.
- `src/app/page.tsx`: menyempurnakan tata letak responsif mobile/tablet di semua seksi tanpa mengubah konten maupun label `DEMO` — hero (`clamp(28px,8.5vw,40px)`, CTA grid 1 kolom sejajar di `< sm`, strip fitur 2 kolom dengan item ke-5 `col-span-2` tanpa celah kosong), `Tentang` (4 pilar 2×2 ringkas di mobile dengan padding lebih rapat), `Cara Kerja` (6 kartu langkah horizontal putih rapi di `< lg`, gelombang desktop tetap utuh), `Fitur` (tinggi & padding kartu mobile proporsional), `AI Agent` (grid 2 kolom + 1 penuh untuk ringkasan panel `Zyvoplan`), `FAQ` (jawaban selebar penuh di mobile tanpa margin `ml-11`), `CTA`, dan `Footer` (logo `36×36` ber-ring, tombol aksi lebar penuh + tombol kembali ke atas, teks rata tengah di `< sm`).

### Penyesuaian proporsi logo sidebar & header mobile

- `src/app/dasbor/layout.tsx` & `src/components/profil/ProfilPetani.tsx`: menyesuaikan ukuran `public/logo.png` dari `40×40` menjadi `32×32` (`h-8 w-8`) dengan halo `ring-[3px] ring-[#57A530]/20` agar sebanding dengan tinggi optik wordmark `Zyvoplan` / `by ZYVORA` (`text-[14px] leading-tight` + `mt-0.5 text-[11px] leading-tight`, padding kartu `py-2.5`), serta memperkecil logo header mobile dari `32×32` menjadi `28×28` (`h-7 w-7`).

### Redesign dialog Unduh Laporan, PDF, dan Excel (CSV)

- `src/components/LaporanCetak.tsx`: mengganti `<dialog>` bawaan berbatas `#ccc` dengan modal editorial `rounded-[20px]` selaras workspace (header berikon + tombol tutup bulat, rentang tanggal memakai `DropdownTanggalPanen` kustom yang diselaraskan 1:1 dengan dropdown tanggal `Data Panen` — pill bulan `< >`, pill tahun gelap `#161917`, preset `Hari Ini`/`-7 Hari`/`-30 Hari`, sorotan tanggal berdata, dan `Hapus tanggal`, pemilih `Jenis Laporan` 3 kartu segmen `Lengkap`/`Ringkasan`/`Transaksi`, dropdown pil kustom `StatusCetakDropdown` dengan popover ke atas agar tidak terpotong, toggle switch `Sertakan grafik batang komoditas`, pratinjau live jumlah/nilai/volume, serta guard `terbalik`).
- `src/app/dasbor/laporan/Cetak.tsx`, `src/lib/laporanExcel.ts`, `src/lib/laporanExcel.test.ts`, & `src/components/LaporanPanel.tsx`: menyelaraskan tombol `Excel` (`UnduhExcel`, mendukung mode `ringkas` dengan ikon hijau lembut setinggi `Unduh PDF`), menempatkan tombol `Excel` & `Unduh PDF` di samping blok judul + keterangan `Laporan` pada mobile/tablet (bertumpuk sama lebar `items-stretch`/`w-full` dan ringkas `h-7` berikon `h-5 w-5` di `< sm`, sejajar `sm:flex-row` di `sm+`), serta mengganti ekspor `.csv` menjadi file `.xlsx` sungguhan (generator OOXML ZIP tanpa kompresi, nol dependensi baru) bertema Zyvoplan: banner `#121315` + aksen `#57A530`, gridlines tersembunyi, kartu metadata, 4 kartu KPI, `Rekapitulasi Komoditas` + `Detail Kesepakatan` berbaris zebra dengan format angka `Rp`/`kg`/`%`, pill warna status barang, rumus `=SUM(...)` asli beserta nilai cache, kotak `Catatan & Penafian`, setup cetak Landscape A4 fit-1-halaman, dan teks `inlineStr` aman dari injeksi rumus. (`src/lib/csv.ts` tetap dipertahankan utuh.)
- `src/lib/laporanPdf.ts`: merancang ulang PDF (`jspdf` + `jspdf-autotable`) mengikuti identitas visual Zyvoplan — banner header Obsidian-Forest `#121315`/`#252C24` beraksen hijau `#57A530` dengan logo, kartu metadata 2 kolom, 4 kartu KPI (kartu gelap `Nilai Kesepakatan` + 3 kartu putih), judul seksi berbatang hijau, tabel `plain` zebra tanpa grid vertikal kasar dengan header gelap + baris `Total`, grafik batang pil hijau bulat (`grafik=true`), titik warna status barang, kotak catatan beraksen kiri, dan running footer `Halaman X dari Y`.

## [Belum dirilis] — 2026-12-31

### Redesign UI halaman Jadwal & Pengiriman

- `src/components/DasborShell.tsx`: menambahkan `/dasbor/jadwal-pengiriman` ke `hasCustomMobileHeader` untuk header sticky mobile terpadu tanpa bar ganda.
- `src/components/JadwalPengiriman.tsx`:
  - Seluruh kueri, server action (`simpanJadwalPetani` dengan `versi`/antrean), dan fungsi logika murni (`src/lib/jadwal.ts`, `perkiraanOngkir`) dipertahankan tanpa perubahan; tanpa data dummy.
  - Header responsif: bar sticky mobile `60px` dengan tanggal WIB + strip cuaca BMKG ringkas; desktop header dengan `JamPill` dan pill cuaca BMKG nyata.
  - 3 kartu KPI mengikuti template (`Dalam Persiapan` dengan total kg nyata dari pesanan persiapan, `Sedang Berjalan` dengan rute aktif nyata atau `Belum ada rute`, dan kartu gelap `#121315` → `#252C24` untuk `Tunggu Konfirmasi`). Di mobile tersusun 2 kartu sejajar + 1 banner gelap horizontal penuh.
  - Panel kerja terpadu (`rounded-[20px]`) dengan judul + jumlah dinamis, legenda titik status (`Siap`/`Proses`/`Rencana`/`Kendala`), dan tab switcher pil tersegmen (`Kalender`, `Persiapan Pesanan`, `Pengiriman`, `Riwayat Pengiriman`).
  - Komponen dropdown pil kustom (`PillDropdown` dan `BulanTahunPicker`) menggantikan `<select>` bawaan; seluruh opsi filter (`Jenis Aktivitas` kalender, `Status` persiapan, `Status` pengiriman, serta `Periode`, `Komoditas`, dan `Pembeli` riwayat) diturunkan dinamis dari data nyata (tanpa opsi `0`, badge jumlah dinamis, fallback otomatis ke `all` bila nilai terpilih hilang, dan dropdown disembunyikan saat data kosong), dengan titik hijau pada bulan/tahun yang memiliki agenda.
  - Kalender 2 kolom seimbang (`lg:h-[498px]`): grid 7 kolom kiri memakai `lg:auto-rows-fr` sehingga baris minggu mengisi tinggi kartu secara merata (4/5/6 minggu tanpa ruang kosong berlebih), sementara daftar agenda kanan dibatasi ±6 item terlihat dengan scroll internal khusus kolom kanan (`stock-scroll overflow-y-auto`, item `shrink-0`, batas `max-h-[452px]` di `< lg`).
  - Kartu lebar `Persiapan Pesanan` dengan bar progres stok + checklist 4 tahap pil interaktif + `FormKirim` hijau ber-ASUMSI tarif, kartu `Pengiriman` dengan stepper rute asal→tujuan + kartu transportasi/biaya jujur (tanpa klaim verifikasi armada) + `FormTerima` & `Koreksi`, serta `Riwayat Pengiriman` (kartu mobile `< md`, tabel 10 kolom termasuk `Bukti` di `md+`, footer ringkas).
  - Toolbar `Riwayat Pengiriman` dirapikan satu baris di `xl+` (`Arsip selesai & rincian biaya kirim.`, 3 filter `showTriggerCount={false}` tanpa pengulangan badge `6` pada tombol pemicu — jumlah tetap tampil di dalam popover, tombol `Reset` bersyarat saat ada filter aktif, dan pill `Total Biaya`).
  - Toolbar tab `Persiapan Pesanan`, `Pengiriman`, dan `Riwayat Pengiriman` diselaraskan sejajar di samping teks pada layar kecil: dropdown status `Persiapan` dan `Pengiriman` diposisikan di kanan teks (`flex items-center justify-between gap-2.5`, tanpa `fullWidthMobile`, `showTriggerCount={false}`), sementara `Riwayat` memakai `xl:contents` agar pill `Total Biaya` berada sejajar di kanan teks pada `< xl` dan tetap satu baris (`xl:order-1`/`2`/`3`) di `xl+` tanpa duplikasi ID `#riwayat-total-biaya`.
  - Di tab `Pengiriman` pada `< sm`, teks toolbar diringkas (`Status Diterima wajib nama & catatan penerima.`, kalimat penuh tetap di `sm+`) agar tidak memanjang 7 baris di samping dropdown, dan baris rute `Asal → Tujuan` memakai `grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]` dengan konektor kompak agar label `Asal` tidak terpotong oleh nama tujuan panjang.
  - Responsif mobile modal detail pada `Penawaran` (`src/components/penawaran/DetailPenawaran.tsx`) dan `Jadwal & Pengiriman` (`ModalDetail` di `src/components/JadwalPengiriman.tsx`) diselaraskan dengan modal detail `Jaringan Pembeli` (`src/components/ProspekTersimpan.tsx`): modal mengambang terpusat (`p-2.5`, `rounded-[20px]`, `max-h-[88dvh]`, backdrop `bg-[#121315]/45`, `stock-scroll`), header/ikon/judul/tombol tutup proporsional, stepper tahap `grid-cols-2` (`lg:grid-cols-4`, kartu 3 span penuh saat total 3 tahap), kedua kartu info tetap berbingkai di mobile dengan kotak sorotan sejajar label–nilai dan `<dl>` baris ledger berpemisah `#EFEFEF`, serta footer tetap ringkas (modal `Penawaran` tetap baca-saja tanpa tombol aksi).
  - `FormKirim` di tab `Persiapan Pesanan` dirapikan: `<select>` bawaan diganti dropdown pil kustom (`AngkutanDropdown`, ikon truk, popover `rounded-[20px]` selaras `PillDropdown`, validasi inline saat kosong, `useId()` untuk ID unik), input `Biaya Kirim` diselaraskan menjadi pill tanpa panah spinner bawaan, serta ketiga kontrol (`Pilih Angkutan`, `Biaya Kirim`, `Kirim Sekarang`) memakai tinggi seragam `h-9 sm:h-10` dan label `leading-none` agar sejajar lurus.
  - Kotak sorotan `ModalDetail` (`Pesanan & Jadwal` dan `Detail Distribusi`) dilonggarkan agar tidak menumpuk/terpotong: `Pembeli`, `Komoditas & Volume`, dan `Rute Pengiriman` ditumpuk vertikal berpemisah tipis di mobile tanpa `truncate`, sementara di `sm+` rute & biaya memakai `sm:grid-cols-[minmax(0,1fr)_auto]` sehingga teks rute panjang leluasa dan biaya rata kanan; jarak antarbaris `<dl>` dinaikkan ke `sm:gap-x-4 sm:gap-y-3`.
  - Kolom `Bukti` dihapus dari tabel desktop `Riwayat Pengiriman` (`10`→`9` kolom, `min-w-[820px]`) dan baris `Bukti:` dihapus dari kartu mobile, lalu dipindahkan ke dalam seksi **`Bukti Penerimaan`** di `ModalDetail` (tampil saat ada `proof` pada riwayat terkait, termasuk saat dibuka dari tab `Kalender`).
  - Teks penerimaan berformat `Diterima <nama>: <catatan>` pada `ModalDetail` ditampilkan dalam kartu **`Penerima & Catatan`** (ikon pengguna di lingkaran abu-abu, satu kotak dalam `#F7F8F7/65` berisi 2 kolom **`Nama Penerima`** dan **`Catatan Penerimaan`** dengan teks tebal tanpa sekat garis vertikal, fallback 1 kolom untuk format lama) serta dipisah rapi di `Riwayat Perubahan Status`.
  - Alamat panjang (seperti alamat lengkap Google Maps) di `ModalDetail` diringkas pada subjudul header dan kotak `Rute Pengiriman` lewat helper murni `ringkasLokasi` (tetap menyertakan alamat penuh di tooltip `title`), sementara `Lokasi Asal` & `Lokasi Tujuan` melebar `sm:col-span-2` (dan bertumpuk vertikal di mobile) bila melebihi 36 karakter agar tinggi kartu `Pesanan & Jadwal` dan `Detail Distribusi` seimbang.
  - Tampilan mobile mengikuti template referensi: KPI ringkas (`Persiapan`/`Berjalan` sejajar angka–badge + banner gelap penuh `Tunggu Konfirmasi`), tab switcher `grid-cols-2` (`Persiapan`, `Riwayat`), toolbar kalender 2 baris dengan tombol `Hari Ini`, kartu agenda mobile 2 baris (`Detail` kanan), kartu persiapan/pengiriman responsif dengan `FormKirim` 2 kolom dan tombol aksi lebar penuh, serta kartu riwayat 3 kolom (`Kirim` | `Terima` | `Biaya Kirim`) disertai baris `Bukti` bila ada.
  - Modal detail editorial adaptif (`ModalDetail`): menyembunyikan bidang & tahap yang tidak memiliki data (`-`, `—`, kosong, `Batas -`, serta `Biaya: Diisi saat kirim`), menyesuaikan jumlah kolom grid secara otomatis (`1`–`4` tahap, `1`–`2` kolom highlight & `<dl>`, serta sembunyikan kartu `Detail Distribusi` jika seluruh isinya kosong), dengan tampilan bottom-sheet di mobile dan daftar riwayat perubahan status; `ModalKonfirmasiSelesai` menggantikan `window.confirm`.

### Tinggi halaman peta AI Agent pas satu layar desktop

- `src/components/ai-agent/AiAgent.tsx` & `src/components/ai-agent/Peta.tsx`: mengganti tinggi peta tetap `88vh` (inline style) menjadi layout fleksibel pas satu layar pada desktop `xl+` (`xl:h-dvh xl:overflow-hidden`, `xl:min-h-0 xl:flex-1`, `xl:h-full xl:min-h-0`, dan padding/gap dirapatkan) agar header `AI Agent Command Center`, bar wilayah, peta 3D, kartu `Asisten AI Zyvoplan`, dan catatan bawah muat tanpa scroll halaman; pada `< xl` (`lg` ke bawah di mana panel analitik berada di bawah peta), halaman tetap bisa digulir normal dengan tinggi peta `max(480px, min(720px, 76dvh))`.

### Pemindahan riwayat obrolan ke dalam kotak output AI Agent

- `src/components/ai-agent/AiAgent.tsx`: memindahkan `Riwayat obrolan` (`<details>`) keluar dari kartu perintah `Asisten AI Zyvoplan` di atas peta ke dalam kotak output putih (`keluaran` pada `PanelAnalitik`), agar kartu di atas peta lebih ringkas. Kotak `keluaran` tetap tampil saat `status === null` jika ada riwayat (`daftarRiwayat.length > 0`); `role="status"`/`aria-live="polite"` dibatasi hanya pada area percakapan & status aktif agar riwayat tidak memicu pembacaan layar berulang. Desain `<summary>` dirapikan dengan ikon jam `#3F7F20`, badge jumlah pill, dan chevron berputar (`max-h-36 overflow-y-auto`).

### Tombol dropdown panduan peta di samping badge status agen

- `src/components/ai-agent/Peta.tsx` & `src/components/ai-agent/AiAgent.tsx`: mengganti paragraf tutorial statis di bawah peta menjadi satu tombol pil dropdown **`Panduan peta`** (`PanduanPetaDropdown`, state terpisah dari scene 3D, diekspor dari `Peta.tsx`) yang diletakkan tepat di samping badge status fase (`Siaga`/`Bekerja`/`Menunggu persetujuan`/`Selesai`/`Gagal`) pada header seksi `Peta Lahan & Calon Pembeli` (tampil berdampingan di desktop, tablet, dan mobile; `z-30` agar popover mengambang di atas kontrol peta `z-20`). Tinggi pill diselaraskan dengan badge `Siaga`, popover `rounded-[20px]` `dasbor-drawer-enter`, penutup klik luar & `Escape`. Seluruh informasi kontrol (putar/zoom/geser), legenda angka hitam, pin perkiraan bersyarat, dan sumber lokasi lahan (`Profil`/`BMKG`) tetap ada di dalam dropdown; catatan status data (`!data.titik.length` dan `tanpaLokasi`) tetap tampil ringkas di bawah peta saat berlaku. Logika 3D/WebGL tidak diubah.

### Redesign UI halaman AI Agent (peta tidak disentuh)

- `src/components/DasborShell.tsx`: menambahkan `/dasbor/ai-agent` ke `hasCustomMobileHeader` untuk header sticky mobile terpadu tanpa bar ganda.
- `src/components/ai-agent/AiAgent.tsx` & `src/components/ai-agent/PanelAnalitik.tsx`:
  - Seluruh berkas dan komponen peta (`Peta.tsx`, `dunia.ts`, `dataPulau.ts`, `tempat.ts`, `peniti.ts`, `efek.ts`, `ai-agent.css`, `public/peta.webp`) **tidak disentuh**; alur agen, `useReducer`/polling API, dan gerbang persetujuan server tetap utuh.
  - Header responsif (mobile sticky `60px` dengan jam WIB + strip cuaca ringkas + badge fase agen; desktop dengan pill jam & cuaca BMKG), judul seksi peta dilengkapi badge status fase nyata (`Siaga`/`Bekerja`/`Menunggu persetujuan`/`Selesai`/`Gagal`) dan keterangan langkah aktif.
  - Kartu perintah `Asisten AI Zyvoplan` dirapikan (`rounded-[20px]`, latar putih kaca bersih, input pill, CTA gelap + panah hijau, saran cepat pill, dan riwayat obrolan `<details>` berikon).
  - Gelembung percakapan diselaraskan (`#121315` pengguna, `#F7F8F7` agen), indikator status bertitik hidup, tautan `Buka halaman Penawaran` / `WhatsApp` / `Email` / `Isi kontak pembeli dulu`, dan breadcrumb pill langkah agen.
  - `PanelAnalitik`: kartu `Hasil Analisis` putih bersih (peringkat bernomor berprogres bar, ubin `Stok`/`Grosir`/`Eceran`, peringatan harga lama & asumsi), kartu `Persetujuan Draf` gelap bergradien `#121315` → `#252C24` dengan tombol `Setujui`/`Sesuaikan`/`Tolak`, tombol tutup saat disematkan di `xl+`, serta indikator perhatian di tombol maskot.
  - Dialog `<dialog>` `ModalSesuaikanHarga` menggantikan `window.prompt`/`window.alert`/`window.confirm` sambil tetap memakai validasi `bacaHarga`.

### Redesign UI halaman Laporan

- `src/components/DasborShell.tsx`: menambahkan `/dasbor/laporan` ke `hasCustomMobileHeader` untuk header sticky mobile terpadu tanpa header ganda (`print:hidden`).
- `src/app/dasbor/laporan/Cetak.tsx`: tombol `Cetak` diselaraskan dengan CTA pil gelap `#121315` dan ikon cetak bulat hijau `#57A530` (varian ringkas di mobile, `print:hidden`).
- `src/components/LaporanPanel.tsx` & `src/app/dasbor/laporan/page.tsx`:
  - Seluruh kueri dan rumus data asli dipertahankan (penambahan hitungan murni `volume` dan `jumlah` per komoditas serta `kode` `#OFF-XXXX` tautan ke `/dasbor/penawaran?lihat=…`).
  - Header responsif (mobile sticky `60px` + desktop dengan tanggal WIB & `Cetak`), 4 kartu KPI responsif (di mobile: banner gelap horizontal `Nilai kesepakatan` dengan `Belum tentu lunas`, 2 kartu ringkas sejajar `Volume` & `Kesepakatan` berangka kiri–badge kanan, serta banner putih horizontal `Biaya kirim`; `sm+` 2×2 dan `xl+` 4 kolom).
  - Baris analitik 2 panel berbasis SVG murni tanpa dependensi baru: **`Nilai per komoditas`** (bagan batang horizontal interaktif pada `< sm` agar teks tetap terbaca, grafik batang vertikal SVG dengan garis grid putus-putus, sumbu Y `Rp…rb/jt/M`, label `%`, dan sorotan hover/klik pada `sm+`/cetak; pengelompokan `Lainnya` bila `> 8` komoditas) dan **`Status barang`** (bagan donat/cincin SVG interaktif `144px` mobile / `160px` `sm+` dengan angka tengah dan legenda klik/sorot per status nyata).
  - Panel `Daftar Kesepakatan` dengan filter status pil kustom satu-mount (ditumpuk penuh lebar di mobile `< sm` agar judul tidak bertabrakan dengan dropdown pada layar sempit `~310px`), pencarian, tabel 8 kolom (`@[720px]+`), kartu mobile 2×2 (`< 720px`), footer ringkasan volume (tanpa pill nilai total ganda), paginasi 6 baris/halaman, empty state + CTA `Buka Penawaran`, serta tabel lengkap khusus cetak (`print:block`, tanpa paginasi).

### Responsif & template mobile halaman Penawaran

- `src/components/penawaran/` (`Penawaran.tsx`, `Ringkasan.tsx`, `TabKategori.tsx`, `KartuPenawaran.tsx`, `TabelPenawaran.tsx`, `DetailPenawaran.tsx`):
  - Header sticky mobile (`60px`) diselaraskan dengan token template mobile (`border-[#EFEFEF]`, pill tanggal `bg-[#F7F8F7]/70`, lingkaran ikon `#57A530/10 text-[#3F7F20]`), judul/subjudul mobile sesuai template, dan tombol ringkas `Buat` ke `/dasbor/jaringan-pembeli`.
  - KPI mobile `grid-cols-2`: 4 kartu ringkas dengan ikon `24px`, angka kiri & badge kanan (`Total`, `Persetujuan`, `Disetujui`, `Balasan`), plus kartu gelap horizontal `Kesepakatan` (`col-span-2`) yang otomatis kembali ke vertikal pada `sm+` (`xl:grid-cols-5`).
  - Header panel `Daftar Penawaran` memakai CSS grid dengan **satu mount** `DropdownKategori` (tanpa duplikasi `id`): judul + dropdown sebaris di mobile (`right-0`), legenda status, dan pencarian penuh lebar; berpindah rapi pada `sm` (`left-0`) dan `xl+` (`right-0`).
  - Kartu mobile diselaraskan dengan template dan dirapikan: wadah `rounded-2xl border-[#EFEFEF] bg-[#F7F8F7]/50 p-3.5`, `#OFF-XXXX` + status pill + tombol `⋮` (`28px`, rata atas), nama pembeli + lokasi, kotak putih 2×2 seimbang (`Komoditas` / `Nilai Total` di atas, `Volume & Harga` / `Dibutuhkan` atau `Diterima` di bawah) tanpa teks terpotong, plus baris tanggal/harga tawar utuh bila tersedia.
  - Header panel `Daftar Penawaran`: judul tidak lagi terbungkus dua baris di mobile (hitungan tampil rapi di bawah judul pada `< sm`, sebaris dengan `·` pada `sm+`), dan titik legenda `Menunggu Balasan` dibuat cincin hijau berlubang agar jelas berbeda dari `Sepakat`.
  - Modal `DetailPenawaran` menjadi **bottom sheet** di mobile (`items-end rounded-t-[20px] max-h-[92dvh]`), alur 4 tahap berupa baris horizontal ringkas di `< sm` dengan pill putus-putus `Belum` (kembali ke kartu grid pada `sm+`), pemisah seksi tipis di mobile lalu kartu 2 kolom pada `md+`.
  - Menghapus pill/ubin agregat `nilai total` di footer bawah tabel dan daftar kartu penawaran; ringkasan `volume` dan paginasi tetap ditampilkan.
  - Toast `#offer-toast` tampil di bawah-tengah pada mobile dan kanan-atas pada `sm+`.

### Redesign UI halaman Penawaran

- `src/app/globals.css`: menghapus direktif duplikat `@source not "../components/penawaran";` agar utilitas Tailwind v4 dibuat langsung untuk komponen Penawaran (selaras Data Panen & Jaringan Pembeli).
- `src/components/DasborShell.tsx`: menambahkan `/dasbor/penawaran` ke `hasCustomMobileHeader` untuk menghindari header mobile ganda.
- `src/components/penawaran/` (`data.ts`, `ikon.tsx`, `Ringkasan.tsx`, `TabKategori.tsx`, `KartuPenawaran.tsx`, `TabelPenawaran.tsx`, `DetailPenawaran.tsx`, `Penawaran.tsx`):
  - Redesign mengikuti template referensi (palet `#121315`, `#57A530`, `#3F7F20`, `#252C24`, `#F7F8F7`, `#EFEFEF`, `#C62828`, font Rubik, `tabular-nums`) dengan **data dan alur asli** (tanpa status/label dummy).
  - Header responsif (`MobileMenuButton`, `MobileBrand`, badge tanggal WIB, tombol `Buat Penawaran` ke `/dasbor/jaringan-pembeli`).
  - 5 kartu KPI (`Total Penawaran`, `Persetujuan`, `Disetujui`, `Menunggu Balasan`, dan kartu gelap `Kesepakatan`) dengan grid `grid-cols-2 sm:grid-cols-3 xl:grid-cols-5`.
  - Panel terpadu `Daftar Penawaran` dengan legenda titik status nyata, dropdown filter kategori pil kustom (termasuk `Ditolak`) berhitung nyata, pencarian pil, tabel 9 kolom (`@[720px]+`), kartu responsif mobile (`< 720px`) berprogres 4 tahap, menu aksi melayang `⋮` via portal (`Setujui`, `Tandai Sudah Dikirim`, `WhatsApp`/`Email`/`Isi kontak dulu`, `Sepakat`, `Jadwal & Pengiriman`, `Lihat Detail`, `Tolak`/`Batalkan Kesepakatan`), empty state + `Reset filter`, ringkasan volume & nilai total di footer, serta paginasi 6 baris/halaman.
  - Modal `DetailPenawaran` editorial putih bersifat baca-saja (alur 4 tahap dengan badge status sejajar di kanan atas setiap kartu — `Selesai`, `Aktif`/`Final`, `Ditolak`, dan pill putus-putus `Belum` yang lebih lembut, garis progres penuh, kartu `Informasi Pembeli` & `Rincian Penawaran`, `Isi Pesan Penawaran`, `Status & Jejak Tanggal` dari tanggal tersimpan di DB, dukungan tutup via `✕`, klik latar, atau `Escape`); seluruh tindakan dipusatkan di dropdown aksi `⋮` pada tabel/kartu (dengan catatan footer `Kontrol Mutlak Petani · Kelola tindakan melalui menu Aksi di tabel`).
  - Dialog `FormSepakat` bergaya editorial putih (`counter_price`, `need_date`), `ModalKonfirmasi` `<dialog>` menggantikan `window.confirm` (termasuk peringatan stok `ditawarkanKg`), dan toast notifikasi `#offer-toast`.
  - Menghapus `src/components/penawaran/penawaran.css` yang sudah tidak dipakai.

### Ganti diorama peta 3D di AI Agent

- `src/components/ai-agent/dunia.ts` dan `dataPulau.ts`: adegan diganti dengan diorama `Nusantara_3D_Zyvoplan` (daratan, sawah, kebun, pohon, desa, kota, candi, pura, bandara). Sumber data garis pantainya NEEDS VERIFICATION.
- Ikut dipindah: label nama tempat (`tempat.ts`), tombol lompat wilayah, dan gaya pin 3D (warna tahap tetap; lahan ungu). Rute dan pin contoh dari Jakarta tidak dipindah karena bukan data akun.
- Sebelum agen bekerja, peta hanya menampilkan pin lahan. Saat agen bekerja, pin pembeli muncul satu per satu dan kilatan rute berjalan dari lahan (paling banyak 12 rute). Garis putus-putus SVG diganti rute 3D.
- Perbaikan: pin lahan tidak lagi tergeser dari koordinatnya.
- Pin menempel di koordinatnya saat peta digeser atau diputar: tidak lagi digeser menjauh, dirata-rata, atau naik-turun.
- Animasi peta: asap gunung, mobil, kapal, pesawat, dan burung bergerak (mati bila perangkat meminta gerak dikurangi).
- Label nama tempat dirapikan: lebih kecil, bertitik di koordinatnya, tidak menimpa pin, dan hanya kota utama saat peta jauh.
- Label nama ungu kini menandai kabupaten/kota petani di titik lahannya, bukan selalu Jakarta.
- `public/peta.webp` dibuat ulang.

## [Belum dirilis] — 2026-12-30

### Responsif halaman Jaringan Pembeli (selaras Dasbor & Data Panen)

- `src/components/DasborShell.tsx`: menambahkan `/dasbor/jaringan-pembeli` ke `hasCustomMobileHeader` agar memakai bar atas sticky mobile kustom tanpa header ganda.
- `src/components/JaringanPembeli.tsx` & `src/components/ProspekTersimpan.tsx`:
  - Header sticky mobile `60px` terpadu (`MobileMenuButton`, `MobileBrand`, dan badge tanggal pil WIB) + baris judul dan CTA `Tambah Prospek` sejajar pada `< lg`.
  - Kontainer `@container` dengan 3 kartu KPI ringkas `grid-cols-3` di mobile (`Aktif`, `Ditinjau`, kartu gelap `Semua`) dan rincian penuh pada `sm+`.
  - Bar informasi, finder Google Maps (`@[780px]`), dan toolbar filter (`grid-cols-2` dropdown status/komoditas dengan popover rata kiri/kanan agar aman di layar sempit) berpindah ke satu baris pada `@[920px]`.
  - Pergantian kartu ↔ tabel 5 kolom berbasis container query `@[720px]` (kartu mobile berpola Data Panen dengan bar progres 4 segmen), padding modal & footer `DetailProspek` responsif, serta toast penuh lebar di `< sm`.

### Redesign UI halaman Jaringan Pembeli

- `src/components/JaringanPembeli.tsx` & `src/components/ProspekTersimpan.tsx`: redesign menyeluruh mengikuti template referensi (tipografi Rubik, palet `#121315` / `#57A530` / `#3F7F20` / `#F7F8F7` / `#EFEFEF`) tanpa mengubah backend, API, database, autentikasi, atau halaman lain:
  - 3 kartu KPI ringkas (`Pembeli Aktif`, `Perlu Ditinjau`, dan kartu gelap `Semua Prospek` dengan rincian aktual `Prospect`/`Qualified`/`Tidak Aktif`).
  - Bar informasi ramping (`Direct Outreach` & `Aturan Prospek`) dan bar pencarian Google Maps (`CariProspek`) dengan dropdown pil kustom berbasis komoditas profil petani.
  - Panel `Daftar Prospek & Pembeli` dengan legenda titik status, dropdown filter status & komoditas kustom berhitung nyata, pencarian pil, tabel 5 kolom (`md+`) dengan bar progres 4 tahap (`1/4`–`4/4`/`Arsip`), daftar kartu ringkas responsif (`< md`), menu aksi baris melayang `⋮` (via portal di luar tabel dan `position: fixed` di dalam dialog agar tidak terklip), empty state + `Reset Filter`, serta ringkasan footer.
  - Seluruh modal (`Tambah Prospek`, `DetailProspek`, `ModalHapus` menggantikan `window.confirm`, `FormTahap` kualifikasi/verifikasi/permintaan dengan date picker kalender bergaya dasbor, `FormPenawaran`, dan `FormKontak`) serta notifikasi toast mengikuti gaya editorial putih template dengan seluruh validasi dan server action asli dipertahankan.

### Riwayat Analisis Pasar dihapus

- Tombol `Simpan Analisis`, dialog, dan tab riwayat dihapus dari `/dasbor/analisis-pasar`, beserta `ambilRiwayat`/`simpanAnalisis`. Tabel `market_analyses` dan datanya dibiarkan.

### Modal detail & perampingan tabel Jaringan Pembeli

- `src/lib/prospek.ts`: `daftarProspek()` ikut memilih kolom bukti/waktu yang sudah ada di skema (`created_at`, `qualified_note`, `verify_method`, `verify_note`, `demand_note` pada `buyer_prospects` dan `created_at` pada `prospect_offers`). Tanpa migrasi baru.
- `src/components/JaringanPembeli.tsx` & `src/components/ProspekTersimpan.tsx`: tabel dirampingkan dari 6 kolom menjadi 5 kolom (`Pembeli`, `Komoditas`, `Sumber & Kontak`, `Tahap`, `Aksi`) dengan nama pembeli dapat diklik + tombol `Detail`. Menambahkan modal `DetailProspek` (stepper 4 tahap `Prospect → Qualified → Verified → Active` beserta bukti/catatan DB, kartu Kontak & Sumber lengkap dengan `Periksa ↗`/`Isi Kontak`/`WhatsApp`/`Email`, kartu Kebutuhan & Pencocokan, riwayat lengkap `prospect_offers`, dan seluruh aksi sekunder `Berminat`/`Tidak`/`Hapus`/`Ubah Permintaan`/`Buat Penawaran`) serta helper `Modal` bersama untuk 4 dialog di `ProspekTersimpan.tsx`.

## [Belum dirilis] — 2026-12-29

### Penggabungan Pengaturan dan Profil

- Halaman `/dasbor/pengaturan` (`src/components/Pengaturan.tsx`, `src/app/dasbor/pengaturan/actions.ts`) dihapus dan digabung ke `/profil` (`Profil & Pengaturan`), dengan `/dasbor/pengaturan` diarahkan (`redirect`) ke `/profil` agar tautan lama tidak 404.
- Toggle `Izin lokasi untuk cuaca dan peta` (`privasi.lokasi`) dipindah ke tab `Akun & Pengaturan` di `src/components/profil/ProfilPetani.tsx` dan disimpan langsung saat diubah lewat `simpanPengaturan` di `src/app/profil/actions.ts` (tanpa debounce `useEffect`).
- Menu navigasi (`src/components/MenuDasbor.tsx` dan drawer mobile di `ProfilPetani.tsx`) kini menampilkan satu item `Profil & Pengaturan`.

### F19, F25, F28

- Beranda tidak lagi menunggu cuaca BMKG dan riwayat analisis; data harga dimuat paralel.
- Header Content-Security-Policy ditambahkan di `next.config.mjs`.
- Jumlah tool, migrasi, dan uji di dokumen disamakan dengan kode.

### Redesign responsif halaman Data Panen

- `src/components/DataPanen.tsx`: redesign menyeluruh mengikuti template baru sambil mempertahankan seluruh logika (`simpanLot`, `ubahStatus`, `hapus`, `bacaKg`, `ringkasPanen`, `statusTampil`, `MUTU`, `STATUS_LOT`) dan sidebar Dasbor yang ada:
  - Header `Data Panen` dengan badge tanggal (`tgl(hariIni)`) bergaya pil dan tombol `Catat Panen` bulat gelap + lingkaran ikon `+` hijau.
  - 3 kartu KPI (`Stok Siap Dijual`, `Volume Dialokasikan`, dan kartu gelap `Total Terdaftar`) dengan `@container` (`2+1` di `< 520px`/`560px`, 3 kolom sejajar di `@[560px]+`).
  - Panel `Daftar Lot Panen` dengan dropdown filter status kustom + pencarian pil, daftar kartu responsif pada `< 720px`, tabel 7 kolom pada `@[720px]+` dengan floating row status dropdown, tombol hapus pil, dan pagination `6` lot/halaman.
  - Banner kebijakan `Pemisahan Stok Aktif` dipindah ke bawah tabel sesuai template.
  - Modal `Catat Data Panen` dengan dropdown kustom (Lahan & Komoditas terkelompok, Status Panen, Kualitas/Mutu), date picker kalender pil (tetap mengizinkan tanggal lalu untuk panen aktual), dan modal konfirmasi hapus lot kustom. `overflow-y-auto` dipindah ke backdrop modal agar popover tidak terklip.
  - Tampilan mobile (`< lg` / `< 720px`) mengikuti template Data Panen Mobile: header sticky `60px` terpadu via `MobileBrand`/`MobileMenuButton`/`MobileNavDrawer` (dengan `DasborShell.tsx` melewati bar default untuk `/dasbor/data-panen`), baris judul + tombol `Catat Panen`, 3 kartu KPI ringkas 3 kolom, toolbar flex tanpa `display: contents`, kartu lot ringkas (progress bar jujur sesuai status & alokasi, pil status berwarna, ikon hapus bulat), footer 2 kartu ringkasan + pagination di atas, serta grid 2 kolom di modal mobile.

### UI responsif halaman Dasbor (mengikuti template mobile)

- `src/components/DasborShell.tsx`, `src/components/MenuDasbor.tsx`, `src/app/dasbor/layout.tsx`: menambahkan `MobileBrand`, top bar sticky `60px` pada `< lg` (dengan `backdrop-blur-sm`), dan drawer navigasi mobile gelap (`#161917`) dengan backdrop, dukungan tutup via klik luar/`Escape`, serta tautan akun & tombol keluar ringkas.
- `src/components/DatePickerDasbor.tsx`, `src/components/CommodityDropdown.tsx`: penyesuaian ukuran tombol, padding, serta opsi lebar penuh mobile (`fullWidthMobile`, `fullWidthPopoverMobile`).
- `src/app/dasbor/page.tsx`: grid KPI responsif 3 kolom pada `< xl` (baris 1: 3 kartu; baris 2: 1 kartu + kartu gelap Referensi Pasar `col-span-2`) dan kembali ke 5 kolom utuh pada `xl+` tanpa mengubah logika data; label/nilai singkat khusus `< sm` agar tidak terpotong di layar sempit (`320–360px`).
- `src/components/DasborPanel.tsx`: header mobile sticky terpadu (hamburger + brand + pemilih tanggal), baris sapaan & CTA `Jalankan AI Agent` sejajar, urutan section mobile `Perlu Ditindaklanjuti` → `Grafik Harga` → `Stok Panen` (kembali ke layout 8/4 dan 5/7 pada `xl+`), toolbar filter pill ringkas, tooltip grafik di-clamp agar tidak terpotong tepi layar, serta daftar kartu ringkas untuk `Ringkasan Analisis Pasar` pada `< md` (tabel penuh tetap tampil pada `md+`).

### Draf gagal karena prospectId karangan model

- Pesan galat dan prompt kini menyuruh agen memanggil `list_buyers` lalu mengulang.

### Panel AI Agent setelah draf dibuat

- Menampilkan ringkasan draf dan tautan ke halaman Penawaran, bukan "Belum ada draf".

### Wilayah estimasi (F06) dan stok saat Sepakat (F07)

- `estimate_net_return` memakai pencarian wilayah yang sama dengan `get_price_snapshot`.
- Migrasi `0041`: Sepakat bersamaan tidak bisa melampaui stok.

### Angka di pesan penawaran dicek (F05)

- Pesan wajib menyebut harga dan volume yang tercatat, saat simpan, setuju, dan ubah lewat persetujuan agen. Nominal `ongkir Rp ...` diperbolehkan. Hasil rapikan Gemini yang tidak cocok atau menambah ongkir diganti templat.

### Rebranding (F03)

- Nama produk di UI, judul tab, dan dokumen aktif menjadi "Zyvoplan by ZYVORA".


### Kebutuhan pembeli dipakai agen (F02)

- `list_buyers` mengembalikan `volumeKg`, `pricePerKg`, `needDate` catatan petani dengan `kebutuhanTerkonfirmasi: false`; data bertanggal lewat diabaikan. Label form menyebut "belum dikonfirmasi".

### Validasi sumber harga draf agen (F04, lolos uji web)

- `createOfferDraft` (`src/agent/tools/offers.ts`) menolak `pricePerKg` yang tidak berasal dari angka di pesan petani (`input_text`, selain volume `kg`), `suggestedPrice` `estimate_net_return` segar (`usang=false`, komoditas sama) di run itu, `price_per_kg` pembeli terkonfirmasi, atau `minPrice` petani; mengembalikan `priceSource`.
- Perbarui deskripsi `create_offer_draft` di `src/agent/registry.ts`, `docs/technical/API.md`, dan tes unit (`gate.test.ts`, `runner.test.ts`, `dariHalaman.test.ts`, `preferences.test.ts`, `handlers.test.ts`).

### Tool `search_buyers` pada AI Agent (F01, lolos uji web)

- Tambah `searchBuyers` di `src/agent/tools/offers.ts` (membungkus `cariProspek` yang sudah ada dengan kuota harian 5/hari dan status `perlu_ditinjau`), daftarkan sebagai tool `search_buyers` di `src/agent/registry.ts`, perbarui instruksi di `src/agent/prompt.ts`, dan tambah label/sorotan peta di `src/components/ai-agent/sambung.ts` dan `aktivitas.ts`.
- Tambah tes unit di `src/agent/gate.test.ts` dan `src/components/ai-agent/aktivitas.test.ts`; perbarui `docs/technical/API.md`.

### Redesign 1:1 halaman dasbor mengikuti template visual

- Ambil daftar dropdown komoditas & perbandingan wilayah di [src/app/dasbor/page.tsx](src/app/dasbor/page.tsx) dan [src/components/DasborPanel.tsx](src/components/DasborPanel.tsx) **khusus** dari komoditas aktif di Profil Petani (`farmer_crops`, tanpa mencampur Data Panen `lots`). Komoditas tanpa riwayat bulanan (mis. hanya Bapanas) tetap muncul di dropdown beserta harga terbaru dan perbandingan wilayah dari `data.semua`, sementara area grafik menampilkan pesan jujur tanpa batang fiktif.
- Hapus kolom pencarian di [src/components/CommodityDropdown.tsx](src/components/CommodityDropdown.tsx) sehingga dropdown komoditas pada grafik dasbor langsung menampilkan seluruh komoditas dari data akun tanpa filter pencarian (`max-h-[280px]`, sama seperti template).
- Tambah [src/components/DatePickerDasbor.tsx](src/components/DatePickerDasbor.tsx) (popover kalender interaktif dinamis dengan preset `Hari Ini` / `Kemarin` / `Terbaru`, navigasi bulan, sorotan bulan data aktif, dan sinkronisasi ke bulan grafik) serta [src/components/CommodityDropdown.tsx](src/components/CommodityDropdown.tsx) (popover komoditas kustom berikon daun, harga di kanan, dan tanda centang aktif).
- Tambah animasi hover grafik SVG (`#price-active-col`, `#price-crosshair`, `#price-active-dot`, angkat batang `.is-hovered`, redup `.is-dimmed`) di [src/app/globals.css](src/app/globals.css) dengan dukungan `prefers-reduced-motion`, bersama gaya navigasi sidebar lengkung putih (`.sidebar-nav-item`) dan scrollbar tipis.
- Perbarui [src/components/DasborPanel.tsx](src/components/DasborPanel.tsx) dan [src/app/dasbor/page.tsx](src/app/dasbor/page.tsx) mengikuti template v2: toolbar kontrol grafik terpadu, strip 3 metrik bersekat vertikal (`divide-x`), grafik 3 batang dengan gradien kolom aktif, crosshair, titik baseline, & tooltip kaca 3-tingkat saat hover; kolom kanan bertumpuk (**Stok Panen per Komoditas** + **Perlu Ditindaklanjuti** berikon aksi); serta filter komoditas independen di **Perbandingan Antarwilayah**.
- Tetap pakai navigasi sidebar gelap 1:1 dari [src/components/MenuDasbor.tsx](src/components/MenuDasbor.tsx), [src/components/DasborShell.tsx](src/components/DasborShell.tsx), [src/app/dasbor/layout.tsx](src/app/dasbor/layout.tsx), dan skeleton [src/app/dasbor/loading.tsx](src/app/dasbor/loading.tsx) — seluruhnya tersambung data nyata Supabase tanpa angka dummy dan tetap menandai `Asumsi` / `Eceran`.

## [Belum dirilis] — 2026-12-28

### Dependensi tak terpakai dan dokumen usang dibersihkan

- Hapus `maplibre-gl` dari `package.json` dan `package-lock.json` (27 paket terhapus, tidak dipakai di `src/` atau `scripts/`) (BUG-25).
- Perbarui `AGENTS.md` (39 migrasi, 233 uji, Beranda & Laporan sudah memakai data akun, dan status pengiriman manual tanpa `outbox` warisan) serta `docs/technical/TECH_STACK.md` (BUG-25). Tabel warisan (`offers`, `buyers`, `outbox`, `send_offer_tx`) sengaja belum dihapus — tunggu migrasi terpisah.

### Isian harga akhir pada dialog Sepakat

- Dialog **Sepakat** di halaman Penawaran menambahkan isian **Harga akhir per kg (Rp)** (terisi `hargaTawar` bila ada, atau harga penawaran) dan divalidasi di `ubahPenawaranProspek` (BUG-09). Teks kartu negosiasi disesuaikan.

### Status run `running` tidak lagi tampil "Selesai."

- `AiAgent.tsx` dan `aktivitas.ts` menampilkan `"Belum selesai, coba lagi."` saat status run masih `running`, bukan `"Selesai."` / `"Analisis selesai."` (BUG-10).

### Tanda sibuk pada tombol aksi Penawaran

- `Penawaran` menambah state `sibuk` pada `pindah` untuk menonaktifkan tombol aksi (`Setujui`, `Tolak`, `Tandai Sudah Dikirim`, `Batalkan Kesepakatan`) dan menampilkan `"Memproses…"` selama server memproses (BUG-14).

### Field pengiriman kosong disembunyikan

- Kartu Persiapan dan Pengiriman di Jadwal & Pengiriman menyembunyikan `grade`, `storage`, `packing`, `origin`, dan `etaDate` yang bernilai `"-"`; panel detail pengiriman tidak lagi menampilkan `(ETA -)` (BUG-15).

### Peringatan stok yang sedang ditawarkan saat menyetujui

- Tambah `sedangDitawarkan` di `src/lib/panen.ts` untuk menghitung penawaran aktif berstatus `disetujui`, `terkirim`, dan `negosiasi` per komoditas tanpa mengunci stok (BUG-13).
- Tampil di dialog Draf Penawaran (Jaringan Pembeli), kartu Persetujuan Draf (AI Agent), dan konfirmasi `Setujui` di halaman Penawaran (BUG-13).

### Estimasi tetap keluar tanpa harga minimal dan memuat total rupiah

- `estimate_net_return` memperlakukan harga minimal petani sebagai opsional (`getFarmerMinPrice(..., false)`), memberi `belowMin: null`, dan menyertakan `netTotal = Math.round(netPerKg × volumeKg)` (BUG-11). Pembuatan dan persetujuan penawaran tetap mewajibkan harga minimal.

### Membaca riwayat run tidak lagi butuh kunci Gemini

- `buildApi` menunda pemanggilan `modelAgen()` sampai model benar-benar dipakai (`model: () => modelAgen()()`), sehingga `GET /api/runs/:id` dan penolakan persetujuan tidak ikut gagal 500 saat env Gemini belum diisi (BUG-24).

### Pencarian Maps membedakan hasil duplikat

- `cariProspek` hanya menghitung prospek baru (`r.ok && r.baru`) dan menampilkan "Tidak ada calon pembeli baru ditemukan." bila semua hasil sudah tersimpan (BUG-23).

### Konfirmasi sebelum menyelesaikan pengiriman

- Tombol "Selesai" di Jadwal & Pengiriman meminta `window.confirm` sebelum mengarsipkan, dan label "Konfirmasi Pembeli" ditandai "(dicatat petani)" (BUG-21).

### Dialog Simpan Analisis memakai komoditas aktif

- Pilihan komoditas terpisah di dialog Simpan Analisis diganti komoditas aktif (`d.nama`) agar daftar wilayah tujuan selalu sesuai (BUG-19).

### Komoditas pembeli dan draf agen

- Draf agen ditolak bila komoditasnya beda dengan kebutuhan prospek (BUG-07).
- Komoditas pada Tambah Prospek dan Cari dipilih dari komoditas profil dan divalidasi di server (BUG-08).

### Halaman galat dasbor dan modal `<dialog>`

- Tambah `src/app/dasbor/error.tsx` berbahasa Indonesia dengan tombol "Coba lagi" (`retry()`) untuk galat runtime/DB di halaman dasbor (BUG-22).
- Modal Catat Data Panen dan Tambah Prospek Pembeli diganti ke elemen `<dialog>` asli agar mendukung penutupan dengan Esc dan fokus modal (BUG-22).

### Teks dan hitungan tampilan diperbaiki

- Jaringan Pembeli: spasi sebelum titik pada "aplikasi.", label sumber menjadi "input manual", dan hitungan "Menampilkan N" mengikuti filter (BUG-20).
- Data Panen: hitungan "Menampilkan N lot" mengikuti filter (BUG-20).
- Jadwal Panen: status lot `menunggu` diubah dari "Mendekati jadwal" menjadi "Menunggu panen" agar tidak keliru untuk jadwal yang masih jauh (BUG-20).

### Kolom kosong di tabel prospek dihapus

- Kolom "Jadwal Kebutuhan" dan teks "Harga belum dicatat" pada tabel Jaringan Pembeli dihapus; kolom "Kebutuhan & Harga" disederhanakan menjadi "Kebutuhan" (BUG-18).

### Keluar mencabut sesi di Supabase

- `keluar` memanggil `auth.admin.signOut(token, "local")` lewat `cabutSesi` sebelum menghapus cookie, sehingga token penyegar sesi ini ikut dicabut (BUG-26).

### Harga lama ditandai

- Data harga lebih dari 62 hari diberi tanda di hasil tool agen dan di panel AI Agent (BUG-01).

### Harga dicari juga di kota dan jenis komoditas terkait

- "Bogor" memeriksa kabupaten dan kota; jenis lain komoditas ikut dilaporkan (BUG-28).

### Agen ingat percakapan singkat

- Jawaban lanjutan memakai tanya-jawab maksimal 3 run dalam 30 menit terakhir (BUG-05).

### Agen tidak lagi mengganti pembeli yang disebut petani

- Pembeli tanpa kontak atau tidak berminat dijelaskan alasannya, bukan diganti pembeli lain (BUG-27).

## [Belum dirilis] — 2026-12-27

### Draf dicek stoknya dan isi pesan terlihat sebelum disetujui

- Draf penawaran (agen dan manual) ditolak bila stok siap jual kurang (BUG-03).
- Agen dan panel AI Agent tidak lagi menyebut perkiraan profil sebagai stok (BUG-03).
- Kartu persetujuan AI Agent menampilkan isi pesan (BUG-04).

### Persetujuan tidak lagi macet (perlu migrasi `0039`)

- Penawaran yang sudah ditutup (pembeli "Tidak berminat" atau kebutuhan berubah) tetap bisa ditolak (BUG-02).

### AI Agent membaca panen yang sudah dipetik

- `get_farmer_profile` juga memuat `sudahDipanenKg`, `belumDipanenKg`, dan `hariSetelahTanam`.
- `get_farmer_profile` memuat `riwayatPanen` dan `hariSejakTanam`, supaya pertanyaan panen tetap terjawab tanpa jadwal.

### Tanda konfirmasi panen

- Lot yang belum dipetik dan sudah sampai tanggal panennya diberi tanda di Data Panen.
- Saat lot dikonfirmasi sudah dipetik, petani mengisi jumlah kg yang benar-benar dipanen.

### AI Agent membaca jadwal tanam dan panen

- `get_farmer_profile` memuat `penanaman` dan `jadwalPanen`. Status panen tetap dikonfirmasi petani, tidak berubah otomatis.

### Data Lahan menjadi induk komoditas (perlu migrasi `0037`)

- Satu lahan bisa punya beberapa komoditas. Form identitas tidak lagi meminta komoditas. Data Panen memilih lahan dan komoditas.
- Masa/musim diganti tanggal tanam (migrasi `0038`); hitungan dipanen mulai dari tanggal itu. Form komoditas mengisi otomatis data lama.
- Tabel komoditas menampilkan jumlah yang sudah dipanen dibanding perkiraan.

### Data Panen memakai Data Lahan

- Form Catat Data Panen: pilih lahan dari dropdown; komoditas dan lokasi terisi dari lahan itu. Tanpa lahan, petani diarahkan ke Profil.
- Komoditas lahan hanya boleh dari Komoditas Pertanian (diperiksa di server); koordinat dan catatan dilipat sebagai isian opsional.

### Profil untuk seluruh Indonesia

- Pilihan provinsi dan kabupaten/kota mencakup seluruh Indonesia. Daerah tanpa data pasar memakai rata-rata nasional (sudah dilabeli); tujuan jual diambil dari provinsi petani.

### Kode wilayah cuaca terisi otomatis

- Form profil: petani memilih kecamatan lalu desa; `adm4_code` terisi sendiri. Data Kepmendagri 300.2.2-2430/2025 di `public/wilayah/`.

### Klaim verifikasi pembeli dan cuaca AI Agent

- Teks landing dan Jaringan Pembeli tidak lagi menyebut verifikasi atau undangan pembeli yang belum ada.
- Pin lahan di halaman AI Agent memakai `getWeatherForecast` (cache 3 jam), bukan panggilan BMKG terpisah.

### Lebih banyak komoditas di Analisis Pasar

- Menampilkan sampai 12 komoditas, dan membuka yang datanya masih berlaku.

### Data uji dipindah

- `cabai_2024.csv` pindah dari `data/` ke `src/test/fixtures/cabai_2024.csv`; folder `data/` untuk dataset penuh.

### Impor harga otomatis

- GitHub Actions mengunduh dan mengimpor data HDX sebulan sekali; berkas terpotong atau usang ditolak.

### Komoditas utama dan data penuh

- Analisis Pasar mengutamakan nama komoditas yang datanya masih diperbarui.
- README dan DATA.md: cara impor dataset penuh terkompres dan lisensi CC BY-IGO.

### Peringatan data harga lama (G15)

- Beranda dasbor dan Analisis Pasar memberi peringatan bila harga bulanan terakhir berumur lebih dari 62 hari.

### Sukses palsu ubah status prospek (G11)

- Ubah status prospek yang tidak mengenai satu baris pun sekarang tampil "Gagal menyimpan.".

### Pembeli sama, komoditas lain (G10)

- Pembeli dengan nama dan lokasi sama bisa dicatat lagi untuk komoditas berbeda. **Butuh migrasi `0036`.**

### Status bukti pengiriman (G9)

- Melepas centang bukti menurunkan status dari "Diterima pembeli" kembali ke "Tiba di tujuan".
- Status "Diterima pembeli" hanya bisa dicapai setelah pengiriman ditandai tiba.

### Alokasi dan batal kesepakatan (G7, G8)

- Di Data Panen, lot siap yang habis dialokasikan otomatis tampil Selesai; kembali Siap Dijual bila kesepakatan batal.
- Status lot tidak bisa diturunkan atau lot dihapus bila alokasi kesepakatan jadi tidak tertampung.
- Kesepakatan tidak bisa dibatalkan saat barang sedang dikirim.

### Simpan jadwal (G5, G6)

- Tiap baris jadwal divalidasi sebelum disimpan.
- Simpan dari tab dengan data usang ditolak, tidak menimpa.

### Teks profil dan tombol Keluar (G13, G12)

- Profil tidak lagi menunjuk preferensi penjualan dan persetujuan AI yang tidak ada di Pengaturan.
- Sidebar dasbor tidak dipaksa setinggi 900 px, sehingga tombol Keluar tidak terpotong.

### Label angka asumsi (G14)

- Panel analitik AI Agent memberi label INDIKATIF/ASUMSI pada estimasi bersih, harga usulan, dan harga grosir turunan.

### Stok agen dan perkiraan profil (G3)

- Form komoditas di profil menampilkan stok siap jual dari Data Panen; agen menerima stok dan perkiraan profil.

### Cek stok sebelum menyetujui dan sepakat (G2)

- Persetujuan penawaran (halaman dan agen) serta kesepakatan ditolak bila volume melebihi stok siap jual yang bebas di Data Panen.

### Batalkan kesepakatan

- Kesepakatan bisa dibatalkan dari detail penawaran selama pengirimannya belum selesai; stok, jadwal, dan Laporan ikut menyesuaikan.

### Filter, status pengiriman, klaim landing, dan menu

- Filter Riwayat Pengiriman diisi dari data petani; status yang tidak pernah terjadi dihapus.
- Tombol "Sudah Tiba" pada pengiriman yang sedang berjalan.
- Klaim landing disamakan dengan kemampuan (cuaca 3 hari, sumber harga WFP dan Bapanas).
- Menu HP ganda, kode tak terpakai, dan variabel email keluar di `.env.example` dihapus.

### Peringkat kota tidak lagi memakai pembeli dummy

- `estimate_net_return`, Analisis Pasar, dan daftar wilayah agen memakai wilayah dari data harga, bukan tabel `buyers`.
- Ongkos angkut ASUMSI per kg: sekota Rp300, seprovinsi Rp1.000, luar provinsi Rp2.000.
- Halaman `/privasi` dan persetujuannya di form daftar dihapus.

### Sambungan antar fitur dan pembersihan data contoh

- Beranda: grafik stok per komoditas dan tren harga 12 bulan dari data akun; panel contoh dihapus.
- Laporan dihitung dari kesepakatan (menggantikan data dummy).
- Jadwal panen dibaca dari Data Panen; form "Buat Jadwal" dihapus; biaya dan angkutan diisi saat kirim.
- "Sepakat" meminta tanggal kirim; form "Catat Kebutuhan" dihapus.
- Stok yang dilihat AI Agent mengikuti Data Panen; lot panen bisa dihapus.
- Sesi disegarkan otomatis (`src/proxy.ts`).
- Dihapus: tab Integrasi, form dukungan, OTP, bagian harga contoh di landing, komponen tak terpakai.
- Belum diuji di browser atau dengan Supabase nyata. Peringkat kota masih memakai tabel `buyers`.

## [Belum dirilis] — 2026-12-26

### Persetujuan agen, penutupan penawaran, dan jadwal

- Mengubah catatan kebutuhan hanya menutup penawaran komoditas pembeli itu (migrasi `0034`, **harus dijalankan di Supabase**).
- Menolak satu persetujuan tidak lagi mematikan run yang masih punya persetujuan lain.
- Galat keputusan draf agen tampil sebagai pesan, bukan galat 500.
- Simpan jadwal menyegarkan cache halaman, supaya tombol Back tidak menampilkan data lama.
- Diuji dengan `npm test`, `npx tsc --noEmit`, dan migrasi `0001`–`0034` di PGlite. Belum diuji di browser atau Supabase nyata.

## [Belum dirilis] — 2026-12-26

### Login hanya email dan Google

- Masuk dan daftar dengan nomor HP serta OTP SMS dihapus. Akun lama yang dibuat dengan nomor HP tidak bisa masuk lagi. Nomor telepon di profil petani tetap ada sebagai kontak.

### Draf menunggu dibuka lagi, batas harian "Susun Pesan"

- Halaman AI Agent memuat run terakhir berstatus `awaiting_approval` saat dibuka.
- "Susun Pesan" dibatasi 20 panggilan Gemini per petani per hari WIB (migrasi `0033`, **harus dijalankan di Supabase**). Lewat batas, pesan diisi templat.
- Diuji lokal dengan `npm test` dan `npx tsc --noEmit`. Belum diuji di browser atau dengan Supabase nyata.

## [Belum dirilis] — 2026-12-26

### Hapus contoh angka dan status "Aktif"

- Bagian "Alur Pemenuhan" (angka contoh tetap) dihapus dari halaman Jadwal.
- KPI, tab, dan legenda "Aktif" dihapus dari Jaringan Pembeli karena belum ada konfirmasi pembeli.
- Diuji lokal dengan `npm test` dan `npx tsc --noEmit`. Belum diuji di browser.

## [Belum dirilis] — 2026-12-26

### Alur Jadwal sampai Riwayat, dan stok siap

- Pesanan yang semua tahapnya dicentang punya tombol "Kirim"; pengiriman berstatus "Diterima pembeli" punya tombol "Selesai" yang memindahkannya ke Riwayat.
- "Sudah Siap" terisi penuh saat semua tahap selesai.
- Diuji lokal dengan `npm test` dan `npx tsc --noEmit`. Belum diuji di browser atau dengan Supabase nyata.

## [Belum dirilis] — 2026-12-26

### Halaman Penawaran memakai jalur persetujuan agen

- Setujui/tolak draf agen di Penawaran dan Jaringan Pembeli sekarang tercatat di `approvals` (`src/agent/dariHalaman.ts`).
- Volume draf agen tidak bisa diubah dan draf agen tidak bisa disimpan ulang.
- Diuji lokal dengan Supabase dan model tiruan. Belum diuji di browser.

## [Belum dirilis] — 2026-12-26

### Status run saat masih ada persetujuan tertunda

- `src/agent/runner.ts`: saat runner berhenti menunggu, status run diset `awaiting_approval`. Sebelumnya, bila satu dari dua draf disetujui, run tetap `running`.
- Diuji lokal: 185 uji lulus, `npx tsc --noEmit` bersih. Belum diuji di browser atau dengan Supabase nyata.

## [Belum dirilis] — 2026-12-26

### Kalender jadwal mengikuti bulan berjalan

- Kalender, form jadwal panen, dan label tanggal di `src/lib/jadwal.ts` serta `src/components/JadwalPengiriman.tsx` tidak lagi terkunci Desember 2026: bulan bisa digeser, jumlah hari mengikuti bulan, dan tanggal default memakai hari ini (Asia/Jakarta).
- Diuji lokal: 184 uji lulus, `npx tsc --noEmit` bersih. Belum diuji interaksi UI di browser.

## [Belum dirilis] — 2026-12-26

### Visual diorama peta 3D

- Geometri peta dipindah ke `src/components/ai-agent/dunia.ts`: tebing berlapis, relief dan gunung, air ber-shader, vegetasi, permukiman, pelabuhan, jembatan, kapal, bayangan kontak. Kamera menyesuaikan ukuran layar. Penanda, filter, dan rute tetap memakai data yang sama.
- Skala utara-selatan diregangkan dan pantai dilebarkan demi tampilan; pulau karang kecil, permukiman, jembatan, dan kapal hanya hiasan.
- Diuji lokal: 177 uji lulus, `npx tsc --noEmit` bersih, klik penanda dan filter diperiksa di Chromium dengan data uji. Belum diuji dengan Supabase nyata dan GPU desktop.

## [Belum dirilis] — 2026-12-26

### Pulau 3D di halaman AI Agent

- Peta pulau 3D (Three.js) dengan titik dan rute **data contoh**; peta asli tetap ada di bawahnya.

## [Belum dirilis] — 2026-12-25

### OTP SMS untuk pendaftaran nomor HP

- Pendaftaran nomor HP memakai Supabase phone auth: akun aktif setelah kode OTP diverifikasi, lalu sandi pemegang OTP dipasang. Pembuatan akun lewat API admin tanpa verifikasi dihapus.
- Syarat: Phone provider, penyedia SMS, dan "Confirm phone" aktif di Supabase. Akun HP lama (surel internal) tetap bisa masuk dan tetap belum terverifikasi.
- Diuji lokal: 176 uji lulus, `npx tsc --noEmit` bersih. Belum diuji dengan Supabase dan SMS nyata.

## [Belum dirilis] — 2026-12-25

### Batasi pencarian prospek Apify

- Maksimal 5 pencarian per akun per hari WIB lewat RPC atomik `claim_prospect_search` (migrasi `0028`). Jalankan migrasi sebelum deploy; tanpa itu pencarian ditolak.
- Respons Apify dibaca paling banyak 1 MB (500 byte untuk isi galat) dan hanya meminta kolom yang dipakai.
- Diuji lokal: 173 uji lulus, `npx tsc --noEmit` bersih, 20 klaim bersamaan di Postgres 16 meloloskan tepat 5. Belum diuji di Supabase dan Apify nyata.

## [Belum dirilis] — 2026-12-25

### Batas run harian atomik

- `POST /api/runs` tidak lagi menghitung run lalu membuat run dalam dua operasi terpisah; RPC `create_run_daily_limit` (migrasi `0027`) mengunci per akun + hari WIB, menghitung, dan membuat run dalam satu transaksi. Permintaan bersamaan tidak dapat melewati batas.
- Tambah index `(user_id, created_at desc)` pada `agent_runs` dan uji permintaan bersamaan.
- Diuji lokal: 171 uji lulus dan `npx tsc --noEmit` bersih; penerapan migrasi di Supabase dan uji dengan Postgres nyata belum diverifikasi.

## [Belum dirilis] — 2026-12-25

### Pisahkan persetujuan penawaran dari pengiriman

- Persetujuan kini menulis status `disetujui` dan `approved_at`; `terkirim` dan `sent_at` hanya diisi saat petani menekan **Tandai Sudah Dikirim** setelah mengirim lewat WhatsApp/email.
- Tambah migrasi `0026_offer_approved_status.sql`; baris `terkirim` lama yang belum pernah dikirim dikembalikan menjadi `disetujui`.
- Halaman Penawaran dan Jaringan Pembeli memakai label jujur (`Belum Dikirim` / `Ditandai Terkirim`), sementara prompt agen diarahkan ke pengiriman manual oleh petani.
- Diuji lokal: 170 uji lulus dan `npx tsc --noEmit` bersih; penerapan migrasi di Supabase dan uji browser belum diverifikasi.

## [Belum dirilis] — 2026-12-25

### Cegah kebutuhan yang belum dikonfirmasi berstatus aktif

- Kebutuhan yang dicatat petani tetap berstatus `berminat`; tanggal, volume, dan harga itu tidak diberikan ke agen sebagai demand buyer.
- Prospek berstatus `aktif` dari data lama ditampilkan sebagai `berminat` sampai jalur konfirmasi buyer dan bukti tersedia.
- Label UI tidak lagi menyebut prospek `berminat` sebagai `terverifikasi`. 165 uji lulus; alur konfirmasi buyer belum tersedia.

## [Belum dirilis] — 2026-12-25

### Atomikkan keputusan persetujuan agen

- `decideApproval` sekarang memakai RPC database dalam satu transaksi untuk mengubah approval, penawaran terkait, dan status run. Jika penawaran berubah atau update gagal, keputusan approval ikut dibatalkan.
- Tambah migrasi `0025_decide_approval_tx.sql` dan uji regresi untuk kegagalan update penawaran.
- Diuji lokal: 164 uji lulus dan `npx tsc --noEmit` bersih; penerapan migrasi di Supabase belum diverifikasi.

## [Belum dirilis] — 2026-12-25

### Penawaran tanpa konfirmasi kebutuhan, pengaturan disederhanakan

- Chat WA, Email, dan Buat Penawaran tersedia untuk semua prospek kecuali "Tidak Berminat". Volume dan harga diisi saat membuat penawaran.
- Agen memakai semua prospek berkontak. Status `Active` tetap hanya untuk kebutuhan yang dicatat petani.
- Pengaturan notifikasi, preferensi penjualan (termasuk wilayah tujuan dan minimum volume), konfirmasi, dan kontak dihapus. Nilai lama di database diabaikan.
- Persetujuan petani di server tidak berubah. 163 uji lolos; belum diuji di browser atau Supabase nyata.

## [Belum dirilis] — 2026-12-25

### Hapus pengaturan mode kerja AI

- Tab dan ringkasan mode AI di `Pengaturan.tsx` dihapus; halaman AI Agent dan gerbang persetujuan tetap ada.
- Backend tidak membaca `ai.mode` lama dan mengabaikan field `ai` pada penyimpanan/profil. Pengiriman tetap mensyaratkan persetujuan server yang cocok.
- Tes regresi diperbarui untuk memastikan nilai `Analisis` lama tidak menghalangi draf dan tidak melewati gerbang pengiriman. Belum dijalankan.

### Hentikan loop autosave Pengaturan

- `simpanPengaturan` tidak lagi memanggil `revalidatePath` setelah setiap autosave. Refresh props memicu ulang effect autosave dan menghasilkan POST berulang.
- Nilai tetap tersimpan di database; pemuatan ulang halaman mengambil nilai terbaru.

### Cegah perubahan Pengaturan saling menimpa

- `saveSettings` kini memanggil `save_farmer_settings`; migrasi `0015` mengunci baris petani dan menggabungkan patch tiap bagian `settings` dengan nilai terbaru.
- Uji regresi menutup kasus dua patch sebagian yang sebelumnya bisa menghapus bagian pengaturan lain. Uji belum dijalankan; migrasi belum diterapkan atau diverifikasi di Supabase.

## [Belum dirilis] — 2026-12-24

### Nomor telepon Pengaturan memakai cadangan profil

- `page.tsx` mengirim `phone: phone || profil?.phone || ""` ke `Pengaturan`, sehingga akun email yang nomornya tersimpan di profil tidak lagi melihat `—` pada teks notifikasi WhatsApp.
- 154 uji lolos (19 file), `tsc --noEmit` bersih. Belum diuji di browser atau Supabase nyata.

### Nilai awal preferensi Pengaturan tidak lagi mengarang

- `Pengaturan.tsx` memakai `regions: ""` dan `minVol: ""` sampai petani mengisinya; komoditas prioritas diambil hanya dari `crops` aktif (`active !== false`) dan kosong bila tidak ada, bukan fallback `Cabai Rawit`.
- Halaman `/dasbor/pengaturan` mengirim status `active` komoditas ke komponen; `estVolumeKg` tidak lagi dipakai untuk mengisi minimum volume.
- 154 uji lolos (19 file), `tsc --noEmit` bersih. Belum diuji di browser atau Supabase nyata.

### Agen membaca pengaturan petani (mode, wilayah tujuan, minimum volume)

- `getAgentPreferences` membaca `farmers.settings`; `get_farmer_profile` mengembalikan `preferences` dan `destinationRegions` dibatasi ke wilayah tujuan yang cocok.
- Mode `Analisis` menolak `create_offer_draft` dan `send_offer`; `pref.minVol` (kg/ton) menolak draf di bawah batas; `pref.regions` (nama kota/kabupaten, nama provinsi diabaikan) membatasi `admin2List` tool serta pembeli pada draf, persetujuan, dan pengiriman.
- Belum ditegakkan: radius, prioritas pembeli, notifikasi; nama provinsi belum dipetakan ke kabupaten.
- 154 uji lolos (19 file), `tsc --noEmit` bersih. Belum diuji di browser atau Supabase nyata.

### Privasi Pengaturan: OTP jujur dan izin lokasi dicek server

- Checkbox OTP di `Pengaturan.tsx` kini berlabel “belum tersedia”, tidak tercentang, dan `disabled`; field `privasi.otp` dihapus dari tipe, `settingsSchema`, dan data contoh.
- `getWeatherForecast` membaca `farmers.settings`; bila `privasi.lokasi === false`, server menolak mengambil prakiraan BMKG (termasuk lewat tool agen) sehingga halaman menampilkan “Cuaca belum tersedia”.
- 148 uji lolos (18 file), `tsc --noEmit` bersih. Belum diuji di browser atau dengan Supabase nyata.

### Pengaturan disimpan di database

- Kolom `farmers.settings` (jsonb, migrasi `0014`) menyimpan preferensi `notif`, `pref`, dan `privasi`; kunci `ai` lama diabaikan oleh aplikasi; `integrasi` tetap lokal dan tidak dipersist.
- Hanya field yang diubah petani yang disimpan (`hanyaPerubahan` di `src/lib/settings.ts`); nilai lain selalu mengikuti profil terbaru, dan status BMKG selalu dari server (`cuaca.aktif`). `simpanProfil` juga me-revalidate `/dasbor/pengaturan`.
- `settingsSchema` menerima perubahan sebagian dan memvalidasi tiap field; `saveSettings` dan server action `simpanPengaturan` memakai `user_id` dari sesi. `getProfile` mengembalikan `settings` parsial yang sudah tervalidasi.
- `Pengaturan.tsx` tidak lagi memakai `localStorage`; perubahan tersimpan otomatis (debounce 500 ms) dengan indikator `Menyimpan…`/`Tersimpan`/`Gagal menyimpan`. Label `(dummy)`/`(mode demo)` pada bagian yang kini tersimpan dihapus.
- 147 uji lolos (18 file), `tsc --noEmit` bersih, `next build` lolos. Migrasi `0014` belum dijalankan di Supabase dan alur belum diuji di browser.

### Ringkasan kesepakatan memakai data nyata

- Kartu `Kesepakatan Penjualan` di `/profil` menghitung baris `approvals` berstatus `approved`/`edited` yang run-nya milik pengguna (`agent_runs.user_id`); kartu `Riwayat Panen` menampilkan `—` karena tabel panen belum ada.
- Catatan mode demo `(dummy)` pada ringkasan dan kepala halaman dihapus.
- 144 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos. Hitungan belum diuji dengan data Supabase nyata.

### Fitur Ajukan Penghapusan Akun dihapus

- Tombol, modal, aksi server `ajukanPenghapusanAkun`, fungsi `saveDeletionRequest`, tesnya, dan migrasi `0014_deletion_requests.sql` dihapus; teks di halaman Pengaturan yang menyebut penghapusan akun disesuaikan.
- 143 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos.

### Klaim OTP dan Sesi Perangkat palsu dihapus dari Profil

- Tab `Kata Sandi & Akun` (`src/components/profil/ProfilPetani.tsx`) tidak lagi menampilkan kartu `Sesi Perangkat (dummy)` maupun teks bahwa perangkat baru selalu memerlukan OTP; kode login memang tidak memakai OTP perangkat.
- Baris “Keamanan sistem, OTP & izin data” diganti menjadi “Persetujuan AI & izin data”; keterangan mode demo di kepala halaman tidak lagi menyebut Sesi Perangkat dan ikon `monitor` yang tidak terpakai dihapus.
- 143 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos. Belum diuji visual di browser.

### Ubah kata sandi lewat Supabase Auth

- `gantiSandiAkun` (`src/lib/auth.ts`) mengambil akun dari `auth.admin.getUserById` (email Auth aktual, termasuk surel internal akun HP), memverifikasi sandi lama dengan `signInWithPassword`, lalu menyimpan sandi baru lewat `auth.admin.updateUserById`; sesi sementara selalu dicabut dengan `signOut({ scope: "local" })`.
- Akun tanpa provider `email` (Google saja) ditolak terpisah dengan `akun_google`; `userFromToken` mengembalikan `hasPassword` agar UI menyembunyikan tombol Ubah dan menampilkan “Dikelola oleh akun Google”.
- Server action `ubahSandi` (`src/app/profil/actions.ts`) memakai identitas sesi, memvalidasi isian, dan memetakan hasil; `FormSandiModal` memanggil action tersebut menggantikan pemberitahuan mode demo.
- 143 uji lolos (17 file), `tsc --noEmit` bersih. Belum diuji dengan akun Supabase Auth asli atau di browser.

### Daftar komoditas kosong untuk pengguna baru

- `ProfilPetani` tidak lagi memakai tiga komoditas contoh atau localStorage `profil-demo`; tabel hanya membaca `profil.crops`, dan menampilkan pesan kosong bila belum ada.
- Prop `userId` yang tidak terpakai dihapus dari `ProfilPetani` dan halaman `/profil`.
- 138 uji lolos (17 file), `tsc --noEmit` bersih.

### Data Lahan disimpan di database

- Tabel `farmer_lands` (migrasi `0013`): `farmer_id` (FK ke `farmers`, cascade), `name`, `location`, `area_ha`, `commodity`, `ownership`, `coords`, `notes`, `created_at`, indeks `(farmer_id, created_at)`, RLS aktif.
- `getProfile` mengembalikan `lands`; `saveLand` menyimpan lahan baru atau mengubah lahan hanya jika `farmer_id` milik sesi; server action `simpanLahan`.
- `getFarmerProfile` (`get_farmer_profile`) menyertakan petak lahan sebagai konteks agen.
- Bagian Data Lahan memakai data database; tiga data contoh (`L1`–`L3`) dan label dummy dihapus. Pengguna baru diarahkan melengkapi profil pribadi dulu.
- 138 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos. Migrasi `0012` dan `0013` belum dijalankan di Supabase; belum diuji visual dengan akun nyata.

### Informasi Usaha Tani disimpan di database

- Tujuh kolom baru di `farmers` (migrasi `0012`): `farm_name`, `farm_type`, `farm_role`, `farm_since`, `farm_scale`, `main_commodity`, `farm_desc`.
- `getProfile` mengembalikan `farm`; server action `simpanUsaha` (`saveFarmProfile`) menyimpan dari form Edit Usaha, hanya untuk petani milik sesi dan setelah profil pribadi ada.
- Form Edit Usaha memakai data database; label dummy dan data "Tani Makmur" dihapus dari bagian Informasi Usaha Tani. Pengguna baru melihat `—` dan diarahkan melengkapi profil pribadi dulu.
- 135 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos. Migrasi `0012` belum dijalankan di Supabase.

### Detail komoditas disimpan di database

- Varietas, luas tanam, masa/musim, dan grade disimpan di `farmer_crops` (migrasi `0011`) dan bisa diisi dari kedua form. Migrasi wajib dijalankan sebelum kode ini dipakai.

### Nonaktifkan komoditas berlaku untuk agen

- Status aktif disimpan di `farmer_crops.active` (migrasi `0010`); agen hanya membaca komoditas aktif, dan menyimpan profil tidak mengembalikan statusnya. Migrasi wajib dijalankan sebelum kode ini dipakai.

### Halaman Laporan sesuai template Stitch

- `/dasbor/laporan` (`src/components/Laporan.tsx`, `src/lib/laporan.ts`) dibangun 1:1 dari `stitch_stitch_design_project-14.zip`: header dengan jam dan cuaca BMKG, 4 KPI, grafik interaktif 7/30/90 hari, rincian komoditas, tabel transaksi, modal detail transaksi, modal ringkasan dengan tombol Cetak (`window.print()`), dan panel evaluasi AI.
- Data nyata: nama/lokasi/komoditas dari profil, cuaca BMKG, dan sesi login. Transaksi, pembayaran, grafik, dan ringkasan belum punya tabel/endpoint, jadi memakai data contoh berlabel `Data demo (dummy)`.
- Tautan Laporan di `MenuDasbor`, `Pengaturan`, `ProfilPetani`, dan `JadwalPengiriman` diarahkan ke `/dasbor/laporan`; CSS cetak modal ringkasan ditambahkan di `globals.css`.
- 130 uji lolos (17 file), `tsc --noEmit` bersih, `next build` lolos. Belum diuji visual di browser dengan akun Supabase asli.

### Halaman Jadwal & Pengiriman sesuai template Stitch

- `/dasbor/jadwal-pengiriman` (`src/components/JadwalPengiriman.tsx`, `src/lib/jadwal.ts`) dibangun 1:1 dari `stitch_stitch_design_project-13.zip`: 6 KPI reaktif, 5 tab (Kalender, Jadwal Panen, Persiapan Hasil Panen, Pengiriman, Riwayat Pengiriman), modal detail, modal jadwal panen, dan pencatatan bukti.
- Data backend yang tersedia dipakai untuk lokasi/cuaca header serta default komoditas/lokasi pada form. Jadwal, pengiriman, armada, kurir, dan bukti belum punya tabel/endpoint, jadi dijalankan sebagai **mode demo** berlabel `Data demo (dummy)` di `localStorage`.
- Menu `MenuDasbor`, `Pengaturan`, `ProfilPetani`, dan tombol Jadwal & Pengiriman di halaman Penawaran diarahkan ke rute ini.
- 125 uji lolos (16 file), `tsc --noEmit` bersih, `next build` lolos. Belum diuji visual di browser dengan akun Supabase asli.

### Halaman Pengaturan sesuai template Stitch

- `/dasbor/pengaturan` (`src/components/Pengaturan.tsx`) dibangun 1:1 dari `stitch_stitch_design_project-12.zip`: 4 kartu KPI reaktif, 6 tab (Notifikasi, AI Agent, Preferensi Penjualan, Privasi & Keamanan, Integrasi, Bantuan), dan modal glass.
- Data nyata: email/telepon di target notifikasi, wilayah/komoditas/estimasi volume awal dari profil, cuaca BMKG (status integrasi BMKG mengikuti ketersediaan data), tautan ke Profil Petani dan AI Agent, serta tombol Keluar di sidebar (`MenuDasbor`).
- Preferensi yang belum punya backend (notifikasi, mode AI, preferensi penjualan, privasi, integrasi, kirim pesan dukungan) berjalan dalam **mode demo** berlabel dummy di `localStorage`; persetujuan AI tetap ditampilkan sebagai aturan server yang tidak dapat dimatikan.
- Menu Pengaturan di `MenuDasbor` dan tautan dari `/profil` diarahkan ke `/dasbor/pengaturan`.
- 119 uji lolos, `tsc --noEmit` bersih, `next build` lolos. Belum diuji visual di browser dengan akun Supabase asli.

### Halaman Profil Petani sesuai template Stitch

- `/profil` (`src/components/profil/ProfilPetani.tsx`) dibangun ulang 1:1 dari `stitch_stitch_design_project-11.zip`: sidebar, jam berjalan, cuaca BMKG (bila `adm4_code` ada), 4 KPI, 4 tab, dan modal glass.
- Data nyata dari backend: nama, email/nomor HP, telepon, provinsi/kabupaten, desa, kode BMKG, dan komoditas (`farmer_crops`) lewat `saveProfile`; tombol Keluar memakai aksi `keluar`. Edit Profil menyimpan ke `save_farmer_profile`; Tambah Komoditas menambah komoditas nyata.
- Bagian yang belum ada di backend (Informasi Usaha, Data Lahan, varietas/luas/siklus/grade/status komoditas, sesi perangkat, ubah sandi, hapus akun, metrik riwayat & kesepakatan) berjalan dalam **mode demo** (data contoh berlabel dummy, disimpan sementara di `localStorage`; aksi sandi/hapus akun hanya menampilkan pemberitahuan mode demo).
- `FormProfil.tsx` dihapus; `simpanProfil` sekarang mengembalikan `ok` dan memanggil `revalidatePath` alih-alih redirect.
- 119 uji lolos, `tsc --noEmit` bersih, `next build` lolos. Belum diuji visual di browser dengan akun Supabase asli.

### AI Agent menjadi komponen React

- `isi.ts` (HTML string dan script DOM) diganti `AiAgent.tsx`, `Peta.tsx`, `PanelAnalitik.tsx`; data dan hitungan murni tetap di `sambung.ts`. Tampilan dan alur tidak berubah.
- 119 uji lolos, `tsc --noEmit` bersih; tampilan dibandingkan pixel dengan versi lama di Chromium (1440 px, API tiruan). Belum diuji di Supabase dan Gemini asli.

### Halaman Penawaran (tampilan saja)

- `/dasbor/penawaran` dari template Stitch; menu Penawaran diarahkan ke sana. **Data masih contoh**, tidak tersambung database atau agen; perubahan status hilang saat halaman dimuat ulang.
- Ditulis ulang sebagai komponen React (tanpa `innerHTML`); tampilan dibandingkan dengan template.

### Analisis Pasar tersambung ke database

- `/dasbor/analisis-pasar` membaca harga, pembeli, profil, dan cuaca. Periode menjadi 3/6/12 bulan karena data bulanan. Tanpa data produsen, grosir diperkirakan dan berlabel ASUMSI.
- Simpan Analisis dan riwayat memakai tabel baru `market_analyses` (migrasi `0008`, harus dijalankan di Supabase). Rencana migrasi outbox T-049 bergeser ke `0009`.
- 119 uji lolos, `tsc --noEmit` bersih. Diuji di browser dengan database tiruan dari `data/cabai_2024.csv`. Belum diuji di Supabase asli.

### Halaman daftar sesuai desain (DEC-041)

- `/masuk?daftar=1`: nama lengkap, email atau nomor HP, kata sandi, konfirmasi, dan persetujuan Ketentuan & Privasi. Halaman masuk menerima email atau nomor HP. Nama dan nomor terisi awal di `/profil`.
- 115 uji lolos, `tsc --noEmit` bersih. Diuji di browser dengan Supabase tiruan. Belum diuji: Supabase asli dan `next build` (Google Fonts tidak bisa diunduh di lingkungan uji).

### Ditambahkan dan diubah (kode)

- Petani nyata (T-044, DEC-039): migrasi `0005_real_farmers.sql` (kolom profil dan `consent_at` di `farmers`, tabel `farmer_crops`, kolom kontak dan consent di `buyers`); identitas berbasis `farmers.id` (`ToolContext.farmerId`, `getFarmer(id)`); `0007_save_farmer_profile.sql` (simpan profil atomik); `src/lib/profile.ts` (skema validasi, `listLocations`, `saveProfile`, `getProfile`, `profileFromForm`); halaman `/profil`; pendaftaran di `/masuk?daftar=1`; `signUp` dan `userFromToken` di `src/lib/auth.ts`.
- Multi-komoditas (T-047): `0006_list_price_commodities.sql`, `src/agent/tools/options.ts` (`assertKnownOptions`), tool `get_farmer_profile` (agen kini 8 tool), harga minimal per komoditas lewat `getFarmerMinPrice`. Enum komoditas dan wilayah di registri diganti string yang divalidasi terhadap database.
- Impor dataset WFP penuh: 345.339 observasi, 27 komoditas, 222 pasar (rentang 2016-07-15 sampai 2026-11-15). `.gitignore` mengabaikan `data/*.csv` kecuali `data/cabai_2024.csv`.
- Batas run harian per akun (T-048): 429 pada `POST /api/runs`, bawaan 20, env `DAILY_RUN_LIMIT`.
- Landing, halaman masuk, dan dasbor didesain ulang (dasbor dengan empat subhalaman berisi data contoh tetap).
- 105 uji lolos, `npx tsc --noEmit` bersih. Terverifikasi live (24 Des): run agen dengan `get_farmer_profile` dan validasi opsi; impor CSV. Belum terverifikasi: alur daftar sampai dasbor di browser, pengaturan SMTP dan Confirm email Supabase, `next build`, uji lintas akun dan CSRF (T-032b).

### Diubah (dokumentasi saja)

- DEC-039 (petani asli, komoditas bebas, identitas `farmers.id`) dan DEC-040 (email nyata terbatas lewat SMTP Gmail, domain dan Resend menyusul); O-18 sebagian diputuskan (email), O-24 dan O-27 diperbarui; `nodemailer` dicatat di `TECH_STACK.md`. Tugas baru T-047 sampai T-050; T-044 menjadi P0 dan dipindah ke bagian sedang dikerjakan.

## [Belum dirilis] — 2026-12-23

### Ditambahkan dan diubah (kode)

- T-033: uji cuaca `callTool` tidak lagi bergantung pada jam sistem (`Date` dibekukan ke fixture di `weather.test.ts`); 80 dari 80 uji lolos.
- T-032a dan T-032b (sebagian): sesi login lewat Supabase Auth dengan cookie `zy_session` (`src/lib/auth.ts`, `src/app/session.ts`, `src/app/masuk/`); handler HTTP memakai `deps.farmer(req)`, mengembalikan 401 tanpa sesi dan 404 untuk objek milik akun lain; `createRun` menyimpan `user_id`; migrasi `0003_farmers_user_unique.sql`; variabel `SUPABASE_ANON_KEY`. 88 uji lolos. ... Terverifikasi 23 Des: login di browser (salah dan benar), API tanpa sesi 401, token palsu 401, run dengan Bearer token `completed`. Belum terverifikasi: uji lintas akun di DB nyata, CSRF, refresh token (T-032b). dan di browser.
- T-034: `sendOffer` atomik. Migrasi `0004_send_offer_tx.sql` (fungsi `send_offer_tx`, sudah dijalankan di Supabase), cek ulang hash persetujuan di `src/agent/tools/offers.ts`, dua uji baru (total 90 uji). Terbukti pada run live 23 Des 18:01.

### Diubah (dokumentasi saja)

- Sinkronisasi dengan `RENCANA.md`: `PROJECT.md`, `AGENTS.md`, `DECISIONS.md` (DEC-029 s.d. DEC-037, O-9 s.d. O-20), arsitektur, diagram, database, API, data, tech stack, tugas, roadmap, lomba, dan README. `STARTER.md` ditandai usang.
- Koreksi status usang (agen, cuaca, handler, dependensi, jumlah uji) dan satu galat sintaks Mermaid di `DIAGRAMS.md`.
- Penyesuaian sinkronisasi dokumen atas arahan pemilik: syarat aktivasi email/WhatsApp nyata di `AGENTS.md` (menggantikan larangan permanen); pemisahan Prio Produk dan Prio Lomba di `TASKS.md` dan `ROADMAP.md`; T-032 dipecah menjadi T-032a (autentikasi dasar), T-032b (otorisasi dan kepemilikan), dan T-043 (RBAC multi-peran); alasan, dependensi, dan acceptance criteria T-017 sebagai P0; halaman UI aktual (`/`, `/masuk`, `/dasbor`) dipisahkan dari halaman target; butir OPEN DEC-038 dan butir O-21 sampai O-27 di `DECISIONS.md` (O-21 selesai; O-24 diputuskan sebagian); tugas T-044 (registrasi petani nyata, Product Vision). Koreksi `RENCANA.md` bagian 23.1 (daftar berkas uji) dan 24.1 (konfigurasi model Gemini dan arti timeout 30 detik) disetujui pemilik dan diterapkan hanya pada dua bagian itu (O-22 dan O-23 selesai). Pemetaan ulang tugas (O-26): T-036 buyer lifecycle, T-045 manajemen panen, T-046 demand dan konfirmasi kebutuhan buyer (ketiganya P0 Prio Produk), T-037 dipersempit menjadi matching dan alokasi; dependensi T-040 dan T-044 disesuaikan. Syarat aktivasi email/WhatsApp di `AGENTS.md` dipertegas: `simulation` tetap simulasi dan default; mode `live` gagal tertutup dengan validasi pengiriman keluar dan validasi webhook masuk yang terpisah.

### Ditambahkan

- `RENCANA.md`: konsolidasi audit status aktual, gap analysis 20 domain, keputusan scope, arsitektur target buyer network, usulan migrasi `0003`–`0005`, rencana bertahap, risiko, dan pertanyaan terbuka.
- Catatan verifikasi sesi ini: `npm test` 79/80 lolos (1 uji cuaca gagal karena fixture/tanggal), `npx tsc --noEmit` bersih; uji live Supabase/Gemini/BMKG belum dijalankan ulang.

## [Belum dirilis] — 2026-12-22

### Ditambahkan

- Gerbang persetujuan (T-015): `callTool` meminta persetujuan untuk tool berisiko tinggi dan mengunci isi dengan hash dari database; tool `create_offer_draft` dan `send_offer` (simulasi, tulis `outbox`); `decideApproval` (approve/reject/edit).
- Migrasi `supabase/migrations/0002_outbox_unique_offer.sql`: index unik `outbox.offer_id` (temuan audit #4), sudah dijalankan di Supabase.
- `src/agent/approvals.ts`, `src/agent/tools/offers.ts`, `src/agent/gate.test.ts` (17 uji). Total 45 uji lolos.
- `tsconfig.json` dan `@types/node` (T-030); `npx tsc --noEmit` bersih.
- Runner agen (T-014): `src/agent/runner.ts`, adapter Gemini dengan model cadangan `src/agent/gemini.ts`, instruksi sistem `src/agent/prompt.ts`, skrip `npm run agent`; 13 uji baru. Total 58 uji lolos.
- `GEMINI_FALLBACK_MODEL` di `.env.example`.
- Terbukti di Gemini dan Supabase sungguhan: setuju, edit harga, tolak, dan keputusan ganda pada persetujuan yang sama.
- Tool cuaca (T-011): `get_weather_forecast` di `src/agent/tools/weather.ts`, cache `weather_cache` (TTL 3 jam), cache lama berlabel bila BMKG gagal, atribusi BMKG, dan hari berlabel hari ini/besok/lusa dari server. 10 uji baru. Total 68 uji lolos. Terbukti dengan BMKG sungguhan (22 Des 2026).
- Instruksi sistem memuat tanggal hari ini (`systemPrompt()` di `src/agent/prompt.ts`).
- Handler HTTP (T-016): `src/api/handlers.ts` (`POST /api/runs`, `GET /api/runs/:id`, `POST /api/approvals/:id`), server lokal `scripts/serve_api.ts` (`npm run api`), 9 uji baru. Total 77 uji lolos. Terbukti dengan Gemini dan Supabase sungguhan lewat curl.

### Diubah

- `fakeSupabase` mendukung `insert`, `update`, dan kolom unik; tabel yang ditulis tersimpan selama uji berjalan.
- `ToolContext` memuat `runId` opsional; `ToolResult` memuat `awaitingApprovalId` opsional.
- `SYSTEM` di `prompt.ts` menjadi fungsi `systemPrompt()` agar tanggal hari ini ikut dikirim ke model.
- `scripts/import_prices.ts`: baris baru dimasukkan sebelum baris lama dihapus dan dibatalkan bila gagal (audit #2); tanggal CSV dan `--retrieved` divalidasi sebagai tanggal kalender; logika dipindah ke `src/lib/importPrices.ts` (3 uji baru, total 80 lolos).
- `.gitignore`: tambah `.next/`, `.vercel/`, `coverage/`, `*.log`, `.DS_Store`.

### Diketahui belum ada

API HTTP (T-016), UI, login akun demo (T-032), deployment. dengan UI (T-017), login akun demo (T-032), deployment. Handler HTTP belum terpasang di Next.js.

### Diperbaiki

- Model menyebut 22 Des sebagai "besok" padahal itu hari ini (ditemukan di uji sungguhan 22 Des 2026). Penyebab: instruksi sistem tanpa tanggal dan hasil tool tanpa label relatif. Perbaikan: server memberi label dan prompt memuat tanggal (DEC-027).

## [Belum dirilis] — 2026-12-20

### Ditambahkan

- Set dokumentasi: `AGENTS.md`, `README.md`, `PROJECT.md` (baru), `CHANGELOG.md`, dan `docs/` (arsitektur, tech stack, database, data, API, tugas, roadmap, keputusan, aturan lomba, catatan penggunaan AI).
- Tool baca tahap 1 (`src/agent/tools/prices.ts`, `context.ts`): `getPriceSnapshot`, `getPriceTrend`, `listBuyers`, `getSettings`, `getFarmer`.
- Fungsi hitung murni (`src/lib/pricing.ts`): `roundToNearest`, `detectSpike`, `rankDestinations`.
- `src/lib/supabase.ts` (klien server), `src/test/fakeSupabase.ts` (klien tiruan), `scripts/demo_tools.ts` (demo tanpa LLM).
- 15 uji otomatis (vitest): 9 hitungan + 6 tool pada data `cabai_2024.csv`.
- Skema database 11 tabel dengan RLS (`supabase/migrations/0001_init.sql`), seed data dummy (`supabase/seed.sql`), skrip impor (`scripts/import_prices.ts`), `.env.example`, `STARTER.md`.
- Data: `data/cabai_2024.csv` (3.451 baris), diimpor ke Supabase (3.451 observasi, 219 pasar).
- Fixture respons BMKG nyata `src/test/fixtures/bmkg_32.06.24.2002.json` (commit `c2fbbdb`); `farmers.adm4_code` petani demo diisi `32.06.24.2002` di database dan di `seed.sql` (DEC-020).
- Skrip `scripts/test_gemini.ts` (`npm run gemini`) dan dependensi `@google/genai` 3.12.0: uji function calling Gemini dengan loop kecil dan hasil tool dummy.
- Registri tool src/agent/registry.ts(skema zod,enumwilayah/komoditas,callTool, deklarasi Gemini) dan 9 uji; scripts/test_gemini.tskini memakai registri dan Supabase sungguhan. Dependensi baru:zod 4.6.7 (MIT).
- Tool estimate_net_return (src/agent/tools/ranking.ts) dan ToolContextdicallTool; 4 uji baru. Menutup B-03.

### Diubah

- `PROJECT.md` versi pertama dipindah ke `docs/archive/PROJECT_GUIDE_v1.md`; aturan lomba diekstrak ke `docs/COMPETITION.md`.
- Harga minimal petani demo diubah ke Rp50.000 **langsung di database** (kini juga di `seed.sql`; lihat DEC-011).

### Diperbaiki

- Galat "Node.js 20 detected without native WebSocket support" pada impor: solusi memakai Node 22 (DEC-010).
- Galat `permission denied for table markets` pada impor pertama: teratasi (penyebab pasti **tidak tercatat**; lihat DATABASE.md bagian 5).
- Instruksi sistem agen: model sempat menanyakan konfirmasi lewat chat alih-alih memanggil `send_offer`, sehingga gerbang persetujuan tidak terpicu. Kini model diminta memanggil `send_offer` langsung (persetujuan diminta oleh sistem).

### Diketahui belum ada

Cuaca BMKG (T-011), API HTTP (T-016), UI web, deployment.
