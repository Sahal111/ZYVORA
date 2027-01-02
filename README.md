<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="84" />

<br />

<sub><b>ZYVORA</b> &nbsp;·&nbsp; AI PERENCANA PENJUALAN HASIL PANEN</sub>

# Zyvoplan

**Dari informasi panen menjadi rencana jual, dengan keputusan akhir tetap di tangan petani.**

<br />

![Next.js](https://img.shields.io/badge/Next.js-16-161917?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-161917?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-161917?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-27642A?style=flat-square&logo=googlegemini&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-peta_3D-161917?style=flat-square&logo=threedotjs&logoColor=white)
[![Tes](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml/badge.svg)](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml)

<br />

**[Buka Aplikasi →](https://zyvoplan.vercel.app)** &nbsp;&nbsp;·&nbsp;&nbsp; [Akun Demo](#akun-demo) &nbsp;&nbsp;·&nbsp;&nbsp; [Tampilan Aplikasi](#tampilan-aplikasi) &nbsp;&nbsp;·&nbsp;&nbsp; [Cara Kerja AI Agent](#cara-kerja-ai-agent) &nbsp;&nbsp;·&nbsp;&nbsp; [Instalasi](#instalasi)

<br />

<img src="public/landing/hero.jpg" alt="Lahan pertanian dataran tinggi" width="100%" />

<sub><i>Lahan pertanian dataran tinggi — Zyvoplan by ZYVORA</i></sub>

</div>

<br />

> **Zyvoplan** adalah AI Agent yang membantu petani merencanakan penjualan hasil panen melalui analisis referensi harga pasar, pencarian calon pembeli, serta perbandingan estimasi biaya dan peluang penjualan.
>
> Karya **Tech League 2026, cabang Software Development** (GDGoC IPB University).

<br />

<table>
  <tr>
    <td align="center" width="25%"><b>10 Tool</b><br /><sub>Tervalidasi <code>zod</code> dalam satu registry</sub></td>
    <td align="center" width="25%"><b>21 Tabel</b><br /><sub>PostgreSQL dengan RLS aktif</sub></td>
    <td align="center" width="25%"><b>3 Tingkat Risiko</b><br /><sub>Persetujuan wajib untuk aksi <code>high</code></sub></td>
    <td align="center" width="25%"><b>Maks. 12 Langkah</b><br /><sub>Panggilan model per run agen</sub></td>
  </tr>
</table>

<details>
<summary><b>Daftar Isi</b></summary>

<br />

| Produk & Alur | Teknis & Pengembangan |
| :--- | :--- |
| [Tentang Zyvoplan](#tentang-zyvoplan) | [Cara Kerja AI Agent](#cara-kerja-ai-agent) |
| [Masalah & Solusi](#masalah-yang-diangkat) | [Arsitektur Sistem](#arsitektur-sistem) |
| [Akun Demo](#akun-demo) | [Perjalanan Pengguna](#perjalanan-pengguna) |
| [Tampilan Aplikasi](#tampilan-aplikasi) | [Use Case](#use-case) |
| [Fitur Utama](#fitur-utama) | [Flowchart Sistem](#flowchart-sistem) |
| [Keterbatasan Sistem](#keterbatasan-sistem) | [Diagram Sekuens](#diagram-sekuens) |
| [Penutup & Lisensi](#penutup) | [Basis Data](#basis-data) |
| | [Teknologi & Integrasi](#teknologi) |
| | [Struktur Repository](#struktur-repository) |
| | [Instalasi & Konfigurasi](#instalasi) |

</details>

---

## Tentang Zyvoplan

Aplikasi pencatatan pertanian menyimpan apa yang sudah terjadi. Zyvoplan membantu menjawab pertanyaan berikutnya: **ke mana panen ini sebaiknya dijual, kepada siapa, dan dengan harga berapa?**

Petani menulis perintah dalam bahasa Indonesia. Agen memilih *tool* yang diperlukan, mengambil data, menghitung perbandingan, lalu menyiapkan draf penawaran. Sebelum penawaran disetujui, sistem **berhenti di server** dan menunggu petani.

### Masalah yang diangkat

| Permasalahan petani | Jawaban Zyvoplan |
| :--- | :--- |
| **Sulit mendapat informasi harga** | Harga acuan per kota dan tren bulanan |
| **Pembeli alternatif terbatas** | Pencarian usaha lewat Google Maps dan daftar prospek sendiri |
| **Informasi tersebar** | Panen, harga, cuaca, pembeli, dan penawaran dalam satu akun |
| **Sulit membandingkan peluang dan biaya** | Peringkat kota berdasarkan estimasi hasil bersih |
| **Menawarkan panen memakan waktu** | Draf pesan siap kirim lewat WhatsApp atau email |

### Akun demo

Masuk lewat [halaman masuk](https://zyvoplan.vercel.app/masuk) menggunakan kredensial berikut:

| Email | Kata sandi |
| :--- | :--- |
| `awrhel25@gmail.com` | `admin123` |

> [!NOTE]
> Akun ini dipakai bersama: mohon jangan mengubah kata sandi dan jangan memasukkan data pribadi.

---

## Tampilan aplikasi

<table>
  <tr>
    <td colspan="2" align="center">
      <img src="screenshots/ai-agent.png" alt="Halaman AI Agent" width="100%" />
      <br />
      <sub><b>AI Agent</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/dasbor.png" alt="Dasbor" width="100%" />
      <br />
      <sub><b>Dasbor</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/analisis-pasar.png" alt="Analisis pasar" width="100%" />
      <br />
      <sub><b>Analisis pasar</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/jaringan-pembeli.png" alt="Jaringan pembeli" width="100%" />
      <br />
      <sub><b>Jaringan pembeli</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/penawaran.png" alt="Penawaran" width="100%" />
      <br />
      <sub><b>Penawaran</b></sub>
    </td>
  </tr>
</table>

---

## Fitur utama

### Data petani

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
| :--- | :--- | :--- | :--- | :--- |
| **Akun** | Memisahkan data tiap petani | Daftar, masuk (email atau Google), atur ulang sandi | Supabase Auth | Semua penawaran terikat ke satu akun |
| **Profil dan lahan** | Mengenali usaha tani | Petani mengisi lokasi, lahan, komoditas, harga minimal | `farmers`, `farmer_lands`, `farmer_crops` | Lokasi dan harga minimal dipakai analisis |
| **Data panen** | Mencatat stok nyata | Lot panen dengan status, tanggal tanam per lahan | `harvest_lots`, `farmer_plantings` | Penawaran tidak boleh melebihi stok siap |

### Pasar dan AI

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
| :--- | :--- | :--- | :--- | :--- |
| **Beranda dasbor** | Ringkasan harian | Merangkum stok, harga, dan tindakan | Panen, harga, penawaran | Menunjukkan langkah berikutnya |
| **Analisis pasar** | Memilih tujuan jual | Perbandingan kota, tren, lonjakan, estimasi bersih | `price_observations`, `app_settings` | Dasar menentukan harga |
| **AI Agent** | Satu perintah, beberapa pekerjaan | Memanggil 10 *tool*, langkahnya tampil langsung | Profil, harga, cuaca, pembeli | Menyiapkan draf penawaran |
| **Peta 3D** | Gambaran geografis | Lahan, calon pembeli, dan aktivitas *tool* | Koordinat lahan dan prospek | Melihat jarak ke pembeli |

### Pembeli dan transaksi

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
| :--- | :--- | :--- | :--- | :--- |
| **Jaringan pembeli** | Memperluas pilihan pembeli | Prospek manual atau Apify; tahap Prospect → Qualified → Verified → Active dicatat petani | `buyer_prospects` | Pembeli Active dicocokkan dengan stok dan jarak |
| **Penawaran** | Melacak proses jual | Draf (agen atau manual), persetujuan, kirim sendiri, catat kesepakatan | `prospect_offers` | Inti proses penjualan |
| **Jadwal pengiriman** | Melacak barang | Disiapkan, diantar, tiba, diterima | `farmer_schedules` | Tindak lanjut kesepakatan |
| **Laporan** | Rekap | Ekspor PDF dan Excel | Penawaran dan jadwal | Arsip hasil penjualan |
| **Agen proaktif** *(perlu dikonfigurasi)* | Petani tidak harus memulai | GitHub Actions harian menyiapkan draf bila stok siap, email opsional; aktif untuk semua petani dan bisa dimatikan di Profil | Stok dan pembeli berkontak | Draf tetap menunggu persetujuan |

---

## Cara kerja AI Agent

> Chatbot menjawab lalu selesai. Agen Zyvoplan **bekerja berulang**: memilih *tool*, membaca hasilnya, menentukan langkah berikutnya, dan berhenti saat butuh izin.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
  I["Instruksi petani"]:::ui --> V{"Sesi, kepemilikan, kuota"}
  V -- "Gagal" --> E["Ditolak"]:::ext
  V -- "Lolos" --> M["Gemini: pahami tujuan, pilih langkah"]:::ai
  M --> F{"Perlu tool?"}
  F -- "Tidak" --> R["Rekomendasi akhir"]:::ui
  F -- "Ya" --> Z{"Argumen sah?"}
  Z -- "Tidak" --> ER["Galat dikembalikan ke model"]:::ai
  Z -- "Ya" --> K{"Tingkat risiko"}
  K -- "low / medium" --> X["Jalankan tool"]:::srv
  K -- "high" --> A{"Disetujui dan hash cocok?"}
  A -- "Belum" --> W["Berhenti menunggu persetujuan"]:::ext
  W --> H{"Keputusan petani"}
  H -- "Tolak" --> T["Run ditolak"]:::ext
  H -- "Setujui / ubah" --> X
  A -- "Ya" --> X
  X --> L[("Catat ke agent_steps")]:::db
  ER --> L
  L --> N{"Sudah 12 panggilan model?"}
  N -- "Belum" --> M
  N -- "Sudah" --> E2["Run gagal"]:::ext
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#161917
```

### Orkestrasi langkah

1. Server membuat run, lalu mengirim riwayat dan daftar *tool* ke Gemini. Percakapan singkat sebelumnya ikut dibawa.
2. Gemini memilih satu atau beberapa *tool*. Panggilan dalam satu giliran dijalankan paralel.
3. Argumen divalidasi `zod`, nama komoditas dan wilayah dicocokkan dengan isi database.
4. Hasil atau galat dicatat di `agent_steps` dan dikirim balik ke model.
5. Loop berhenti saat ada jawaban akhir, butuh persetujuan, atau gagal. Status run disimpan di database, sehingga bisa dilanjutkan setelah petani memutuskan.

### Komponen utama

| Komponen | Peran | Berkas |
| :--- | :--- | :--- |
| **Orkestrator** | Loop maksimal 12 panggilan model, dilanjutkan dari catatan database | `src/agent/runner.ts` |
| **LLM** | Gemini, dengan model cadangan saat galat sementara | `src/agent/gemini.ts` |
| **Tool Registry** | Satu pintu eksekusi, validasi `zod`, tingkat risiko | `src/agent/registry.ts` |
| **Persetujuan** | Hash SHA-256 atas isi penawaran | `src/agent/approvals.ts` |
| **Log eksekusi** | Setiap langkah beserta durasinya | tabel `agent_steps` |

### Daftar tool

| Tool | Fungsi | Risiko |
| :--- | :--- | :---: |
| `get_farmer_profile` | Profil, lahan, stok, jadwal panen | `low` |
| `get_price_snapshot` | Harga eceran terbaru per kota | `low` |
| `get_price_trend` | Tren bulanan dan lonjakan | `low` |
| `list_buyers` | Calon pembeli berkontak | `low` |
| `estimate_net_return` | Peringkat kota menurut estimasi bersih | `low` |
| `get_weather_forecast` | Prakiraan BMKG 1 sampai 3 hari | `low` |
| `get_order_status` | Status pesanan yang sudah sepakat | `low` |
| `search_buyers` | Cari pembeli baru lewat Apify | `medium` |
| `create_offer_draft` | Simpan draf penawaran | `medium` |
| `send_offer` | Setujui penawaran untuk dikirim | **`high`** |

> [!IMPORTANT]
> Meski bernama `send_offer`, tool ini **tidak mengirim pesan**. Ia menandai penawaran disetujui; petani yang mengirimnya.

### Keamanan, validasi, dan transparansi

| Aspek | Mekanisme |
| :--- | :--- |
| **Autentikasi** | Supabase Auth, token di cookie `httpOnly`, diverifikasi pada setiap permintaan |
| **Otorisasi** | Identitas petani diambil dari sesi, bukan dari input atau model. Run milik orang lain dijawab `404` |
| **RLS** | Aktif di semua tabel tanpa *policy* publik. Server memakai *service role* yang melewati RLS, sehingga cek kepemilikan di kode adalah penjaga utama |
| **Validasi** | `zod` untuk argumen tool dan isi API |
| **Risiko dan persetujuan** | Tiga tingkat risiko; `send_offer` wajib disetujui |
| **Harga tidak boleh dikarang** | Draf ditolak bila harga tidak berasal dari pesan petani, estimasi terbaru, catatan harga pembeli, atau harga minimal |
| **Batas harian** | Run agen (bawaan `20`), pencarian pembeli (`5`), penyusunan pesan dengan AI (`20`) |
| **Transparansi** | Langkah agen tampil langsung di layar dan tersimpan di `agent_runs`, `agent_steps` (nama *tool*, argumen, hasil, durasi), dan `approvals` |
| **Lainnya** | Cek asal permintaan pada route POST, *Content Security Policy*, dan log `agent_steps` |
| **Rahasia** | Disimpan di `.env` atau *secrets* hosting |

Ringkasan batas kemampuan agen dan keamanan tersedia di bagian [Keterbatasan sistem](#keterbatasan-sistem).

### Contoh skenario

| | Detail |
| :--- | :--- |
| **Situasi** | Petani di Garut memperkirakan 2 ton cabai rawit siap panen minggu depan |
| **Tujuan** | Mencari peluang jual yang lebih baik |

> "Saya punya sekitar 2 ton cabai rawit merah di Garut, siap panen minggu depan. Bandingkan peluang jualnya dan cari pembeli."

1. Agen membaca profil dan data panen.
2. Agen mengambil harga di kota-kota yang tersedia. Data Garut bergantung pada impor Bapanas.
3. Agen memperkirakan hasil bersih per kota memakai asumsi susut, faktor grosir, dan ongkos angkut.
4. Agen dapat memeriksa cuaca. Prakiraan hanya 3 hari, jadi belum menjangkau panen minggu depan.
5. Agen melihat daftar pembeli, dan mencari yang baru bila diminta atau daftar kosong.
6. Draf penawaran **baru bisa dibuat setelah lot berstatus siap**. Sebelum itu sistem menolaknya karena stok belum ada.
7. Setelah lot siap, agen menyusun draf dan menunggu persetujuan.

**Hasil:** perbandingan kota beserta estimasi, daftar calon pembeli yang perlu diperiksa, dan (bila stok siap) draf penawaran. Semua angka adalah estimasi, bukan jaminan harga atau transaksi.

---

## Arsitektur sistem

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
  U(["Petani"]):::ui --> UI["Antarmuka web"]:::ui
  subgraph BE["Server Next.js"]
    SA["Halaman dan Server Actions"]:::srv
    API["API /api/runs dan /api/approvals"]:::srv
    BL["Logika bisnis: src/lib"]:::srv
  end
  subgraph AG["AI Agent"]
    ORC["Orkestrator"]:::ai
    REG["Tool Registry"]:::ai
    GATE["Gerbang persetujuan"]:::ai
  end
  GHA["GitHub Actions: agen proaktif dan impor harga"]:::srv
  SB[("Supabase: Auth, PostgreSQL, Storage")]:::db
  GEM["Gemini"]:::ext
  EXT["BMKG dan Apify"]:::ext
  SRC["WFP via HDX"]:::ext
  MAIL["Gmail SMTP"]:::ext
  UI --> SA
  UI --> API
  SA --> BL
  SA --> SB
  API --> ORC
  ORC <--> GEM
  ORC --> REG
  REG --> GATE
  REG --> BL
  BL --> SB
  BL --> EXT
  BL --> GEM
  GATE --> SB
  API -. "langkah agen (NDJSON)" .-> UI
  GHA --> ORC
  GHA --> SB
  GHA --> SRC
  GHA --> EXT
  GHA --> MAIL
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#161917
```

| Komponen | Fungsi dan komunikasi |
| :--- | :--- |
| **Antarmuka web** | Halaman dasbor. Formulir memanggil Server Actions, obrolan agen memanggil API |
| **Server Next.js** | Memeriksa sesi, memvalidasi isian, menjalankan logika bisnis. `proxy.ts` menyegarkan sesi |
| **AI Agent** | Orkestrator bertanya ke Gemini, menjalankan *tool* lewat registry, berhenti di gerbang persetujuan |
| **Supabase** | Akun, data, dan foto profil |
| **Layanan eksternal** | BMKG untuk cuaca, Apify untuk mencari usaha, Gemini juga memperhalus pesan penawaran |
| **GitHub Actions** | Impor harga terjadwal dan agen proaktif (email lewat Gmail SMTP bila diisi) |

---

## Perjalanan pengguna

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
  A["Buka Zyvoplan"]:::ui --> B["Daftar atau masuk"]:::ui
  B --> C["Lengkapi profil, lahan, komoditas"]:::ui
  C --> D["Dasbor"]:::ui
  D --> E["Catat data panen"]:::ui
  E --> F["Lihat harga pasar"]:::ui
  F --> G["Minta AI Agent menganalisis"]:::ai
  G --> H["Cari dan cocokkan calon pembeli"]:::ai
  F --> MB["Kelola pembeli di Jaringan Pembeli"]:::ui
  MB --> MD["Susun penawaran manual"]:::ui
  MD --> J
  H --> I["Tinjau rekomendasi dan draf"]:::ui
  I --> J{"Disetujui?"}
  J -- "Tidak" --> G
  J -- "Ya" --> K["Petani mengirim lewat WhatsApp atau email"]:::ui
  K --> L["Petani mencatat balasan pembeli"]:::ui
  L --> M{"Sepakat?"}
  M -- "Ya" --> N["Jadwal, pengiriman, laporan"]:::ui
  M -- "Belum" --> L
  M -- "Batal" --> X["Penawaran ditolak"]:::ext
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#161917
```

1. **Daftar atau masuk** dengan email atau Google. Akun tanpa profil petani diarahkan ke halaman profil.
2. **Lengkapi profil** berisi lokasi, lahan, komoditas, dan harga minimal.
3. **Catat panen.** Hanya lot berstatus siap yang bisa ditawarkan.
4. **Lihat harga pasar**, lalu pilih: meminta AI Agent atau mengelola pembeli sendiri.
5. **Tinjau draf.** Petani menyetujui, mengubah harga, atau menolak.
6. **Kirim sendiri** lewat tautan WhatsApp atau email, lalu tandai terkirim.
7. **Catat hasil.** Balasan pembeli terjadi di luar aplikasi; kesepakatan dicatat petani, lalu dijadwalkan dan dilaporkan.

---

## Use case

Aktor manusia yang punya akun hanya **petani**. Pembeli berada di luar sistem: ia menerima pesan dari petani, dan balasannya dicatat oleh petani.

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart LR
  PT(["Petani"]):::ui
  AI(["AI Agent"]):::ai
  PB(["Pembeli, tanpa akun"]):::ext
  subgraph Z["Zyvoplan"]
    U1(["Daftar, masuk, atur ulang sandi"])
    U2(["Kelola profil dan panen"])
    U3(["Lihat harga pasar"])
    U4(["Minta analisis"])
    U5(["Cari calon pembeli"])
    U6(["Susun draf penawaran"])
    U7(["Setujui atau tolak"])
    U8(["Catat balasan dan kesepakatan"])
    U9(["Jadwal dan laporan"])
  end
  PT --- U1
  PT --- U2
  PT --- U3
  PT --- U4
  PT --- U5
  PT --- U6
  PT --- U7
  PT --- U8
  PT --- U9
  AI --- U3
  AI --- U4
  AI --- U5
  AI --- U6
  U7 -. "pesan dikirim petani" .- PB
  PB -. "balasan di luar aplikasi" .- U8
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#161917
```

---

## Flowchart sistem

```mermaid
%%{init: {"flowchart": {"htmlLabels": false}}}%%
flowchart TD
  S(["Perintah ke AI Agent"]):::ui --> O{"Asal permintaan dan sesi sah?"}
  O -- "Tidak" --> X1["Ditolak: 403 atau 401"]:::ext
  O -- "Ya" --> V{"Isian 1 sampai 1000 karakter dan obrolan milik sendiri?"}
  V -- "Tidak" --> X2["Ditolak: 400 atau 404"]:::ext
  V -- "Ya" --> Q{"Kuota harian tersisa?"}
  Q -- "Tidak" --> X3["Ditolak: 429"]:::ext
  Q -- "Ya" --> R["Buat run di agent_runs"]:::db
  R --> M["Loop agen: Gemini dan tool"]:::ai
  M --> H{"Hasil"}
  H -- "Galat atau lebih dari 12 panggilan" --> F1["Run failed"]:::ext
  H -- "Jawaban akhir" --> C["Run completed"]:::db
  H -- "Aksi berisiko tinggi" --> W["Run awaiting_approval"]:::db
  W --> D{"Keputusan petani"}
  D -- "Tolak" --> T["Penawaran ditolak"]:::ext
  D -- "Setujui atau ubah harga" --> K{"Stok siap cukup?"}
  K -- "Tidak" --> X4["Ditolak: 409"]:::ext
  K -- "Ya" --> M
  C --> OUT(["Hasil ditampilkan"]):::ui
  F1 --> OUT
  T --> OUT
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#161917
```

Setiap permintaan diperiksa sebelum kuota terpakai. Data yang kurang tidak menghentikan server: model menjelaskannya dalam jawaban, dan galat *tool* dikembalikan ke model. Bila masih ada persetujuan lain yang menunggu di run yang sama, penolakan satu aksi tidak mengakhiri run. Penawaran manual dari halaman Jaringan Pembeli tidak melewati loop agen, tetapi tetap diperiksa stoknya.

---

## Diagram sekuens

### Registrasi dan login

```mermaid
sequenceDiagram
  actor U as Petani
  participant F as Halaman /masuk
  participant S as Server Action
  participant A as Supabase Auth
  participant D as Database
  U->>F: Isi formulir
  F->>S: daftar atau masuk
  S->>S: Validasi isian
  S->>A: signUp atau signInWithPassword
  alt Berhasil dan ada sesi
    A-->>S: Token akses dan penyegar
    S-->>F: Cookie httpOnly, ke /dasbor
    F->>D: Muat data petani lewat server
  else Perlu konfirmasi email
    S-->>F: Minta cek email
  else Gagal
    S-->>F: Pesan galat umum
  end
```

### Proses AI Agent

```mermaid
sequenceDiagram
  actor U as Petani
  participant F as Frontend
  participant API as API /api/runs
  participant O as Orkestrator
  participant L as Gemini
  participant T as Tools
  participant D as Database / BMKG / Apify
  U->>F: Tulis perintah
  F->>API: POST
  API->>D: Cek sesi dan kuota
  API->>O: Jalankan run
  loop Maksimal 12 panggilan model
    O->>L: Riwayat dan daftar tool
    L-->>O: Panggilan tool atau jawaban
    O->>T: Validasi lalu jalankan
    T->>D: Ambil atau simpan data
    D-->>T: Data
    T-->>O: Hasil atau galat
    O-->>F: Langkah ditampilkan
  end
  O-->>F: Jawaban atau menunggu persetujuan
```

### Pencarian dan evaluasi pembeli

```mermaid
sequenceDiagram
  actor U as Petani
  participant F as Frontend
  participant S as Server / Agen
  participant D as Database
  participant A as Apify
  U->>F: Cari pembeli untuk satu komoditas
  F->>S: Permintaan
  S->>D: Klaim kuota pencarian harian
  alt Kuota tersedia dan pencarian berhasil
    S->>A: Cari usaha di Google Maps
    A-->>S: Nama, alamat, kontak
    S->>D: Simpan prospek, status perlu ditinjau
    S-->>F: Daftar calon pembeli
    U->>F: Periksa lalu naikkan tahap
    F->>S: Qualified, Verified, permintaan aktif
    S->>D: Simpan tahap dan catatan bukti
    S->>D: Baca stok dan lahan
    S-->>F: Pembeli aktif diurutkan menurut kecocokan
  else Kuota habis atau Apify gagal
    S-->>F: Pesan galat
  end
```

### Persetujuan dan eksekusi penawaran

```mermaid
sequenceDiagram
  actor U as Petani
  participant F as Frontend
  participant B as Backend
  participant G as Gerbang persetujuan
  participant D as Database
  B->>G: Agen memanggil send_offer
  G->>D: Buat approval pending dengan hash isi
  G-->>F: Run menunggu persetujuan
  U->>F: Setujui, ubah harga, atau tolak
  F->>B: POST /api/approvals
  B->>B: Cek pemilik dan stok
  B->>D: Simpan keputusan secara atomik
  alt Disetujui atau diubah
    B->>G: Lanjutkan run, cocokkan hash
    G->>D: Status penawaran disetujui
    B-->>F: Tautan kirim WhatsApp atau email
    U->>F: Kirim sendiri lalu tandai terkirim
  else Ditolak
    B-->>F: Penawaran ditolak
  end
```

---

## Basis data

21 tabel dengan *Row Level Security* aktif, didefinisikan di [`supabase/migrations`](supabase/migrations). Diagram hanya memuat kolom penting. `user_id` menunjuk akun Supabase Auth tanpa *foreign key* di skema.

### Petani, panen, pasar, dan pembeli

```mermaid
erDiagram
  farmers ||--o{ farmer_crops : punya
  farmers ||--o{ farmer_lands : punya
  farmers ||--o{ farmer_plantings : punya
  farmer_lands ||--o{ farmer_plantings : ditanami
  farmers ||--o{ harvest_lots : mencatat
  farmers ||--o{ market_analyses : menyimpan
  farmers ||--o| farmer_schedules : memiliki
  farmers ||--o{ buyer_prospects : mengelola
  farmers ||--o{ prospect_searches : mencari
  farmers ||--o{ offer_draft_calls : menyusun
  farmers ||--o{ prospect_offers : membuat
  buyer_prospects ||--o{ prospect_offers : menerima
  markets |o--o{ price_observations : mencatat

  farmers {
    uuid id PK
    uuid user_id
    text name
    text admin2
    jsonb settings
    timestamptz consent_at
  }
  farmer_crops {
    uuid id PK
    uuid farmer_id FK
    text commodity
    numeric min_price_idr
  }
  farmer_lands {
    uuid id PK
    uuid farmer_id FK
    text name
    numeric area_ha
  }
  farmer_plantings {
    uuid id PK
    uuid farmer_id FK
    uuid land_id FK
    text commodity
    date planted_on
  }
  harvest_lots {
    bigint id PK
    uuid farmer_id FK
    text commodity
    text status
    numeric volume_kg
    date harvest_date
  }
  market_analyses {
    uuid id PK
    uuid farmer_id FK
    text commodity
    numeric retail_price
  }
  farmer_schedules {
    uuid farmer_id PK, FK
    jsonb data
  }
  prospect_searches {
    bigint id PK
    uuid farmer_id FK
  }
  offer_draft_calls {
    bigint id PK
    uuid farmer_id FK
  }
  buyer_prospects {
    bigint id PK
    uuid farmer_id FK
    text name
    text commodity
    timestamptz verified_at
    numeric demand_kg
  }
  prospect_offers {
    bigint id PK
    uuid farmer_id FK
    bigint prospect_id FK
    uuid run_id FK
    numeric volume_kg
    numeric price_per_kg
    text status
  }
  markets {
    bigint id PK
    text name
    text admin2
  }
  price_observations {
    bigint id PK
    bigint market_id FK
    date obs_date
    text commodity
    numeric price_idr
    text source
  }
```

### Agen dan persetujuan

```mermaid
erDiagram
  agent_runs ||--o{ agent_steps : mencatat
  agent_runs ||--o{ approvals : meminta
  agent_runs |o--o{ prospect_offers : menghasilkan
  agent_runs |o--o{ offers : warisan
  buyers |o--o{ offers : warisan
  offers |o--o{ outbox : warisan

  agent_runs {
    uuid id PK
    uuid user_id
    text input_text
    text status
  }
  agent_steps {
    bigint id PK
    uuid run_id FK
    int seq
    text kind
    text tool_name
    jsonb result
  }
  approvals {
    uuid id PK
    uuid run_id FK
    text action
    text params_hash
    text status
  }
  prospect_offers {
    bigint id PK
    uuid run_id FK
    text status
  }
  offers {
    uuid id PK
    uuid run_id FK
    bigint buyer_id FK
  }
  buyers {
    bigint id PK
    text name
  }
  outbox {
    bigint id PK
    uuid offer_id FK
  }
```

<sub>Tabel tanpa relasi: <code>app_settings</code> (parameter asumsi) dan <code>weather_cache</code> (cache BMKG). <code>buyers</code>, <code>offers</code>, dan <code>outbox</code> adalah tabel warisan versi awal.</sub>

---

## Teknologi

| Kelompok | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS 4, Three.js |
| **Backend** | Server Actions dan Route Handlers, TypeScript, `zod`, jsPDF, generator `.xlsx` internal, Nodemailer |
| **AI / LLM** | Google Gemini (`@google/genai`), loop agen buatan sendiri |
| **Database** | Supabase: PostgreSQL, Auth, Storage |
| **Development** | Vitest, `tsx`, GitHub Actions, Vercel (region `fra1`) |

### Integrasi eksternal

| Layanan | Tujuan | Dikirim → diterima | Dipakai di | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase** | Data, akun, foto | Data pengguna ↔ data pengguna | Seluruh server | Wajib |
| **Google Gemini** | Otak agen dan penyempurnaan pesan | Perintah dan hasil tool → langkah dan teks | `src/agent`, `src/lib/prospek.ts` | Butuh API key |
| **BMKG** | Cuaca lahan | Kode wilayah → prakiraan (cache 3 jam) | `weather.ts` | Tanpa key |
| **Apify** | Cari pembeli; impor Bapanas | Komoditas dan wilayah → usaha atau harga | `prospek.ts`, `import_bapanas.ts` | Opsional, berbayar |
| **WFP via HDX** | Harga eceran bulanan | Unduhan CSV | Skrip impor, GitHub Actions | Terjadwal |
| **Gmail SMTP** | Pemberitahuan agen proaktif | Email → petani | `scripts/proaktif.ts` | Opsional |
| **WhatsApp / Gmail web** | Petani mengirim penawaran | Tautan berisi pesan | `src/lib/kontak.ts` | Tautan saja, bukan API |

<sub>Keaktifan integrasi di produksi bergantung pada konfigurasi.</sub>

---

## Batasan dan pengembangan lanjutan

**Keputusan desain**
- **Kendali di tangan petani.** AI Agent menyiapkan draf, petani yang menyetujui dan mengirim lewat WhatsApp atau email. Balasan pembeli dicatat petani.
- **Estimasi transparan.** Perhitungan memakai asumsi susut, faktor grosir, dan ongkos angkut, sehingga bersifat indikatif.
- **Pembeli diverifikasi dulu.** Hasil pencarian Apify berstatus perlu ditinjau sebelum dipakai.
- **Otomasi terbatas.** Agen proaktif tidak boleh mencari pembeli baru.
- **Cuaca jangka pendek.** Prakiraan BMKG dipakai untuk 3 hari ke depan.

**Pengembangan lanjutan**
- Memperketat CSP dengan *nonce* agar skrip *inline* tidak lagi diizinkan.
- Mendokumentasikan uji lintas akun pada database nyata.
- Melakukan audit keamanan independen.

---

## Struktur repository

```text
src/
  app/          halaman, Server Actions, route API
  components/   antarmuka dasbor, peta 3D
  agent/        orkestrator, registry, tools, persetujuan
  api/          handler HTTP
  test/         Supabase tiruan dan data uji
  lib/          logika bisnis dan akses data
scripts/        impor harga, CLI agen, agen proaktif
supabase/       migrasi SQL dan seed
data/           data harga sumber
public/         logo, gambar, kode wilayah
.github/        tes, impor harga (WFP dan Bapanas), agen proaktif
```

---

## Instalasi

**Prasyarat:** Node.js 22, npm, proyek Supabase, dan API key Gemini.

```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
npm install
cp .env.example .env
```

1. Isi `.env`. Minimal:

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.1-flash-lite
APP_URL=http://localhost:3000
```

2. Di SQL Editor Supabase, jalankan seluruh migrasi berurutan, lalu `supabase/seed.sql`.
3. Impor data harga:

```bash
gunzip -k data/wfp_food_prices_idn.csv.gz
npm run import -- data/wfp_food_prices_idn.csv --retrieved=YYYY-MM-DD
```

4. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

### Pengujian dan build

```bash
npm test
npx tsc --noEmit
npm run build
```

<details>
<summary><b>Variabel lingkungan lengkap</b></summary>

<br />

| Variabel | Kegunaan | Wajib | Contoh Nilai |
| :--- | :--- | :---: | :--- |
| `SUPABASE_URL` | URL proyek Supabase | Ya | `https://xxxxxxxxxxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key Supabase (server & skrip saja) | Ya | `<secret-key-supabase>` |
| `SUPABASE_ANON_KEY` | Kunci publik/anon Supabase untuk login Auth | Ya | `<anon-key-supabase>` |
| `GEMINI_API_KEY` | API key Google Gemini | Ya (untuk agen) | `<gemini-api-key>` |
| `GEMINI_MODEL` | Model Gemini utama | Ya (untuk agen) | `gemini-3.1-flash-lite` |
| `GEMINI_FALLBACK_MODEL` | Model cadangan saat galat sementara | Tidak | `gemini-3.5-flash-lite` |
| `GEMINI_THINKING` | Level *thinking* (`MINIMAL`/`LOW`/`MEDIUM`/`HIGH`) | Tidak | `MINIMAL` |
| `DAILY_RUN_LIMIT` | Batas run agen per akun per hari WIB | Tidak (bawaan `20`) | `20` |
| `APP_URL` | Origin publik untuk OAuth Google & tautan email | Ya di hosting | `http://localhost:3000` |
| `APIFY_TOKEN` | Token Apify (boleh beberapa dipisah koma) | Tidak | `<apify-token>` |
| `BAPANAS_PROVINCES` | Daftar provinsi impor Bapanas (dipisah koma) | Tidak | `Jawa Barat` |
| `SMTP_USER` | Alamat Gmail untuk email agen proaktif | Tidak | `<email-gmail>` |
| `SMTP_PASS` | App Password Gmail untuk SMTP | Tidak | `<app-password>` |
| `PROAKTIF_USER_IDS` | Untuk uji: batasi agen proaktif ke UID ini; kosong berarti semua petani | Tidak | `<uid1>,<uid2>` |
| `API_PORT` | Port lokal untuk `npm run api` | Tidak (bawaan `3001`) | `3001` |
| `FARMER_NAME` | Nama petani untuk CLI `npm run agent` | Tidak | `Pak Dedi (dummy)` |

</details>

---

## Penutup

<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="44" />

**Zyvoplan**, produk dari **ZYVORA**, menempatkan AI sebagai pekerja yang mengumpulkan data dan menyiapkan langkah, sementara petani tetap menjadi pengambil keputusan.

<br />

| Lisensi | Data Wilayah | Data Harga | Data Cuaca |
| :--- | :--- | :--- | :--- |
| Belum ada berkas `LICENSE` | `cahyadsn/wilayah` ([MIT](public/wilayah/LICENSE.txt)) | WFP via HDX (CC BY-IGO) dan Badan Pangan Nasional | BMKG |

</div>
