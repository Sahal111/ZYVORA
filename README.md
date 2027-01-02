<div align="center">

<a href="https://zyvoplan.vercel.app">
  <img src="public/readme/hero-banner.svg" alt="Zyvoplan — AI Perencana Penjualan Hasil Panen · by ZYVORA. Dari informasi panen menjadi rencana jual, dengan keputusan akhir tetap di tangan petani." width="100%" />
</a>

<br/>

[![Buka Aplikasi](https://img.shields.io/badge/Buka_Aplikasi_%E2%86%92-zyvoplan.vercel.app-3D8B40?style=for-the-badge&labelColor=161917)](https://zyvoplan.vercel.app)
[![Akun Demo](https://img.shields.io/badge/Akun_Demo-Coba_Sekarang-1F2E21?style=for-the-badge&labelColor=161917)](#akun-demo)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-16-3D8B40?style=flat-square&labelColor=161917&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-3D8B40?style=flat-square&labelColor=161917&logo=react&logoColor=9BE08A)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-27642A?style=flat-square&labelColor=161917&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?style=flat-square&labelColor=161917&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-27642A?style=flat-square&labelColor=161917&logo=googlegemini&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-peta_3D-1F2E21?style=flat-square&labelColor=161917&logo=threedotjs&logoColor=white)
[![Tes](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml/badge.svg)](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml)

<br/>

<table>
  <tr>
    <td align="center"><a href="#tentang-zyvoplan"><b>Tentang</b></a></td>
    <td align="center"><a href="#fitur-utama"><b>Fitur</b></a></td>
    <td align="center"><a href="#tampilan-aplikasi"><b>Tampilan</b></a></td>
    <td align="center"><a href="#arsitektur-sistem"><b>Arsitektur</b></a></td>
    <td align="center"><a href="#perjalanan-pengguna"><b>Perjalanan</b></a></td>
    <td align="center"><a href="#cara-kerja-ai-agent"><b>AI Agent</b></a></td>
    <td align="center"><a href="#basis-data"><b>Basis Data</b></a></td>
    <td align="center"><a href="#teknologi"><b>Teknologi</b></a></td>
    <td align="center"><a href="#instalasi"><b>Instalasi</b></a></td>
  </tr>
</table>

<img src="public/landing/hero.jpg" alt="Lahan pertanian dataran tinggi" width="100%" />

</div>

<br/>

Zyvoplan adalah AI Agent yang membantu petani merencanakan penjualan hasil panen melalui analisis referensi harga pasar, pencarian calon pembeli, serta perbandingan estimasi biaya dan peluang penjualan.

> [!NOTE]
> Karya **Tech League 2026, cabang Software Development** (GDGoC IPB University).

<img src="public/readme/divider.svg" alt="" width="100%" />

## Tentang Zyvoplan

Aplikasi pencatatan pertanian menyimpan apa yang sudah terjadi. Zyvoplan membantu menjawab pertanyaan berikutnya: **ke mana panen ini sebaiknya dijual, kepada siapa, dan dengan harga berapa?**

Petani menulis perintah dalam bahasa Indonesia. Agen memilih *tool* yang diperlukan, mengambil data, menghitung perbandingan, lalu menyiapkan draf penawaran. Sebelum penawaran disetujui, sistem **berhenti di server** dan menunggu petani.

### Masalah yang diangkat

| Permasalahan petani | Jawaban Zyvoplan |
|---|---|
| Sulit mendapat informasi harga | Harga acuan per kota dan tren bulanan |
| Pembeli alternatif terbatas | Pencarian usaha lewat Google Maps dan daftar prospek sendiri |
| Informasi tersebar | Panen, harga, cuaca, pembeli, dan penawaran dalam satu akun |
| Sulit membandingkan peluang dan biaya | Peringkat kota berdasarkan estimasi hasil bersih |
| Menawarkan panen memakan waktu | Draf pesan siap kirim lewat WhatsApp atau email |

### Akun demo

> [!TIP]
> Masuk lewat [halaman masuk](https://zyvoplan.vercel.app/masuk). Akun ini dipakai bersama: mohon jangan mengubah kata sandi dan jangan memasukkan data pribadi.

| Email | Kata sandi |
|---|---|
| `awrhel25@gmail.com` | `admin123` |

<img src="public/readme/divider.svg" alt="" width="100%" />

## Fitur utama

### Data petani

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
|---|---|---|---|---|
| **Akun** | Memisahkan data tiap petani | Daftar, masuk (email atau Google), atur ulang sandi | Supabase Auth | Semua penawaran terikat ke satu akun |
| **Profil dan lahan** | Mengenali usaha tani | Petani mengisi lokasi, lahan, komoditas, harga minimal | `farmers`, `farmer_lands`, `farmer_crops` | Lokasi dan harga minimal dipakai analisis |
| **Data panen** | Mencatat stok nyata | Lot panen dengan status, tanggal tanam per lahan | `harvest_lots`, `farmer_plantings` | Penawaran tidak boleh melebihi stok siap |

### Pasar dan AI

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
|---|---|---|---|---|
| **Beranda dasbor** | Ringkasan harian | Merangkum stok, harga, dan tindakan | Panen, harga, penawaran | Menunjukkan langkah berikutnya |
| **Analisis pasar** | Memilih tujuan jual | Perbandingan kota, tren, lonjakan, estimasi bersih | `price_observations`, `app_settings` | Dasar menentukan harga |
| **AI Agent** | Satu perintah, beberapa pekerjaan | Memanggil 10 *tool*, langkahnya tampil langsung | Profil, harga, cuaca, pembeli | Menyiapkan draf penawaran |
| **Peta 3D** | Gambaran geografis | Lahan, calon pembeli, dan aktivitas *tool* | Koordinat lahan dan prospek | Melihat jarak ke pembeli |

### Pembeli dan transaksi

| Fitur | Tujuan | Cara kerja | Data | Kaitan dengan penjualan |
|---|---|---|---|---|
| **Jaringan pembeli** | Memperluas pilihan pembeli | Prospek manual atau Apify; tahap Prospect → Qualified → Verified → Active dicatat petani | `buyer_prospects` | Pembeli Active dicocokkan dengan stok dan jarak |
| **Penawaran** | Melacak proses jual | Draf (agen atau manual), persetujuan, kirim sendiri, catat kesepakatan | `prospect_offers` | Inti proses penjualan |
| **Jadwal pengiriman** | Melacak barang | Disiapkan, diantar, tiba, diterima | `farmer_schedules` | Tindak lanjut kesepakatan |
| **Laporan** | Rekap | Ekspor PDF dan Excel | Penawaran dan jadwal | Arsip hasil penjualan |
| **Agen proaktif** (perlu dikonfigurasi) | Petani tidak harus memulai | GitHub Actions harian menyiapkan draf bila stok siap, email opsional; aktif untuk semua petani dan bisa dimatikan di Profil | Stok dan pembeli berkontak | Draf tetap menunggu persetujuan |

<img src="public/readme/divider.svg" alt="" width="100%" />

## Tampilan aplikasi

<table>
  <tr>
    <td colspan="2">
      <b>AI Agent</b><br/>
      <img src="screenshots/ai-agent.png" alt="Halaman AI Agent" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Dasbor</b><br/>
      <img src="screenshots/dasbor.png" alt="Dasbor" width="100%" />
    </td>
    <td width="50%" valign="top">
      <b>Analisis pasar</b><br/>
      <img src="screenshots/analisis-pasar.png" alt="Analisis pasar" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <b>Jaringan pembeli</b><br/>
      <img src="screenshots/jaringan-pembeli.png" alt="Jaringan pembeli" width="100%" />
    </td>
    <td width="50%" valign="top">
      <b>Penawaran</b><br/>
      <img src="screenshots/penawaran.png" alt="Penawaran" width="100%" />
    </td>
  </tr>
</table>

<img src="public/readme/divider.svg" alt="" width="100%" />

## Arsitektur sistem

<p align="center">
  <img src="https://img.shields.io/badge/Antarmuka-EBF5E9?style=flat-square&labelColor=3D8B40" alt="Antarmuka" />
  <img src="https://img.shields.io/badge/Server-FFFFFF?style=flat-square&labelColor=161917" alt="Server" />
  <img src="https://img.shields.io/badge/AI_Agent-FCEBC2?style=flat-square&labelColor=F2A413" alt="AI Agent" />
  <img src="https://img.shields.io/badge/Database-161917?style=flat-square&labelColor=3D8B40" alt="Database" />
  <img src="https://img.shields.io/badge/Eksternal-F6F8F5?style=flat-square&labelColor=8A8F86" alt="Eksternal" />
</p>

```mermaid
%%{init: {"theme": "base", "flowchart": {"htmlLabels": false, "curve": "basis"}, "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "edgeLabelBackground": "#FFFFFF", "clusterBkg": "#F6F8F5", "clusterBorder": "#5E9E4E", "titleColor": "#161917"}}}%%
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
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917,stroke-width:1.5px
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917,stroke-width:1.5px
  classDef ai fill:#FCEBC2,stroke:#F2A413,color:#161917,stroke-width:1.5px
  classDef db fill:#161917,stroke:#3D8B40,color:#FFFFFF,stroke-width:1.5px
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#525652,stroke-width:1.5px
```

| Komponen | Fungsi dan komunikasi |
|---|---|
| Antarmuka web | Halaman dasbor. Formulir memanggil Server Actions, obrolan agen memanggil API |
| Server Next.js | Memeriksa sesi, memvalidasi isian, menjalankan logika bisnis. `proxy.ts` menyegarkan sesi |
| AI Agent | Orkestrator bertanya ke Gemini, menjalankan *tool* lewat registry, berhenti di gerbang persetujuan |
| Supabase | Akun, data, dan foto profil |
| Layanan eksternal | BMKG untuk cuaca, Apify untuk mencari usaha, Gemini juga memperhalus pesan penawaran |
| GitHub Actions | Impor harga terjadwal dan agen proaktif (email lewat Gmail SMTP bila diisi) |

<img src="public/readme/divider.svg" alt="" width="100%" />

## Perjalanan pengguna

```mermaid
%%{init: {"theme": "base", "flowchart": {"htmlLabels": false, "curve": "basis"}, "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "edgeLabelBackground": "#FFFFFF", "clusterBkg": "#F6F8F5", "clusterBorder": "#5E9E4E", "titleColor": "#161917"}}}%%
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
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917,stroke-width:1.5px
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917,stroke-width:1.5px
  classDef ai fill:#FCEBC2,stroke:#F2A413,color:#161917,stroke-width:1.5px
  classDef db fill:#161917,stroke:#3D8B40,color:#FFFFFF,stroke-width:1.5px
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#525652,stroke-width:1.5px
```

1. **Daftar atau masuk** dengan email atau Google. Akun tanpa profil petani diarahkan ke halaman profil.
2. **Lengkapi profil** berisi lokasi, lahan, komoditas, dan harga minimal.
3. **Catat panen.** Hanya lot berstatus siap yang bisa ditawarkan.
4. **Lihat harga pasar**, lalu pilih: meminta AI Agent atau mengelola pembeli sendiri.
5. **Tinjau draf.** Petani menyetujui, mengubah harga, atau menolak.
6. **Kirim sendiri** lewat tautan WhatsApp atau email, lalu tandai terkirim.
7. **Catat hasil.** Balasan pembeli terjadi di luar aplikasi; kesepakatan dicatat petani, lalu dijadwalkan dan dilaporkan.

<img src="public/readme/divider.svg" alt="" width="100%" />

## Use case

Aktor manusia yang punya akun hanya **petani**. Pembeli berada di luar sistem: ia menerima pesan dari petani, dan balasannya dicatat oleh petani.

```mermaid
%%{init: {"theme": "base", "flowchart": {"htmlLabels": false, "curve": "basis"}, "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "edgeLabelBackground": "#FFFFFF", "clusterBkg": "#F6F8F5", "clusterBorder": "#5E9E4E", "titleColor": "#161917"}}}%%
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
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917,stroke-width:1.5px
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917,stroke-width:1.5px
  classDef ai fill:#FCEBC2,stroke:#F2A413,color:#161917,stroke-width:1.5px
  classDef db fill:#161917,stroke:#3D8B40,color:#FFFFFF,stroke-width:1.5px
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#525652,stroke-width:1.5px
```

<img src="public/readme/divider.svg" alt="" width="100%" />

## Flowchart sistem

```mermaid
%%{init: {"theme": "base", "flowchart": {"htmlLabels": false, "curve": "basis"}, "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "edgeLabelBackground": "#FFFFFF", "clusterBkg": "#F6F8F5", "clusterBorder": "#5E9E4E", "titleColor": "#161917"}}}%%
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
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917,stroke-width:1.5px
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917,stroke-width:1.5px
  classDef ai fill:#FCEBC2,stroke:#F2A413,color:#161917,stroke-width:1.5px
  classDef db fill:#161917,stroke:#3D8B40,color:#FFFFFF,stroke-width:1.5px
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#525652,stroke-width:1.5px
```

> [!NOTE]
> Setiap permintaan diperiksa sebelum kuota terpakai. Data yang kurang tidak menghentikan server: model menjelaskannya dalam jawaban, dan galat *tool* dikembalikan ke model. Bila masih ada persetujuan lain yang menunggu di run yang sama, penolakan satu aksi tidak mengakhiri run. Penawaran manual dari halaman Jaringan Pembeli tidak melewati loop agen, tetapi tetap diperiksa stoknya.

<img src="public/readme/divider.svg" alt="" width="100%" />

## Diagram sekuens

### Registrasi dan login

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "actorBkg": "#161917", "actorBorder": "#3D8B40", "actorTextColor": "#FFFFFF", "actorLineColor": "#5E9E4E", "signalColor": "#3D8B40", "signalTextColor": "#3D8B40", "labelBoxBkgColor": "#EBF5E9", "labelBoxBorderColor": "#3D8B40", "labelTextColor": "#161917", "loopTextColor": "#3D8B40", "activationBorderColor": "#3D8B40", "activationBkgColor": "#EBF5E9", "sequenceNumberColor": "#FFFFFF", "noteBkgColor": "#FCEBC2", "noteBorderColor": "#F2A413", "noteTextColor": "#161917"}}}%%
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
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "actorBkg": "#161917", "actorBorder": "#3D8B40", "actorTextColor": "#FFFFFF", "actorLineColor": "#5E9E4E", "signalColor": "#3D8B40", "signalTextColor": "#3D8B40", "labelBoxBkgColor": "#EBF5E9", "labelBoxBorderColor": "#3D8B40", "labelTextColor": "#161917", "loopTextColor": "#3D8B40", "activationBorderColor": "#3D8B40", "activationBkgColor": "#EBF5E9", "sequenceNumberColor": "#FFFFFF", "noteBkgColor": "#FCEBC2", "noteBorderColor": "#F2A413", "noteTextColor": "#161917"}}}%%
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
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "actorBkg": "#161917", "actorBorder": "#3D8B40", "actorTextColor": "#FFFFFF", "actorLineColor": "#5E9E4E", "signalColor": "#3D8B40", "signalTextColor": "#3D8B40", "labelBoxBkgColor": "#EBF5E9", "labelBoxBorderColor": "#3D8B40", "labelTextColor": "#161917", "loopTextColor": "#3D8B40", "activationBorderColor": "#3D8B40", "activationBkgColor": "#EBF5E9", "sequenceNumberColor": "#FFFFFF", "noteBkgColor": "#FCEBC2", "noteBorderColor": "#F2A413", "noteTextColor": "#161917"}}}%%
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
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "actorBkg": "#161917", "actorBorder": "#3D8B40", "actorTextColor": "#FFFFFF", "actorLineColor": "#5E9E4E", "signalColor": "#3D8B40", "signalTextColor": "#3D8B40", "labelBoxBkgColor": "#EBF5E9", "labelBoxBorderColor": "#3D8B40", "labelTextColor": "#161917", "loopTextColor": "#3D8B40", "activationBorderColor": "#3D8B40", "activationBkgColor": "#EBF5E9", "sequenceNumberColor": "#FFFFFF", "noteBkgColor": "#FCEBC2", "noteBorderColor": "#F2A413", "noteTextColor": "#161917"}}}%%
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

<img src="public/readme/divider.svg" alt="" width="100%" />

## Basis data

21 tabel dengan *Row Level Security* aktif, didefinisikan di [`supabase/migrations`](supabase/migrations). Diagram hanya memuat kolom penting. `user_id` menunjuk akun Supabase Auth tanpa *foreign key* di skema.

### Petani, panen, pasar, dan pembeli

```mermaid
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "attributeBackgroundColorOdd": "#F6F8F5", "attributeBackgroundColorEven": "#FFFFFF", "tertiaryColor": "#EBF5E9", "textColor": "#161917"}}}%%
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
%%{init: {"theme": "base", "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "attributeBackgroundColorOdd": "#F6F8F5", "attributeBackgroundColorEven": "#FFFFFF", "tertiaryColor": "#EBF5E9", "textColor": "#161917"}}}%%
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

> [!NOTE]
> Tabel tanpa relasi: `app_settings` (parameter asumsi) dan `weather_cache` (cache BMKG). `buyers`, `offers`, dan `outbox` adalah tabel warisan versi awal.

<img src="public/readme/divider.svg" alt="" width="100%" />

## Cara kerja AI Agent

Chatbot menjawab lalu selesai. Agen Zyvoplan **bekerja berulang**: memilih *tool*, membaca hasilnya, menentukan langkah berikutnya, dan berhenti saat butuh izin.

```mermaid
%%{init: {"theme": "base", "flowchart": {"htmlLabels": false, "curve": "basis"}, "themeVariables": {"fontFamily": "ui-sans-serif, system-ui, sans-serif", "primaryColor": "#EBF5E9", "primaryTextColor": "#161917", "primaryBorderColor": "#3D8B40", "lineColor": "#5E9E4E", "edgeLabelBackground": "#FFFFFF", "clusterBkg": "#F6F8F5", "clusterBorder": "#5E9E4E", "titleColor": "#161917"}}}%%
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
  classDef ui fill:#EBF5E9,stroke:#3D8B40,color:#161917,stroke-width:1.5px
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917,stroke-width:1.5px
  classDef ai fill:#FCEBC2,stroke:#F2A413,color:#161917,stroke-width:1.5px
  classDef db fill:#161917,stroke:#3D8B40,color:#FFFFFF,stroke-width:1.5px
  classDef ext fill:#F6F8F5,stroke:#8A8F86,color:#525652,stroke-width:1.5px
```

### Cara kerja

1. Server membuat run, lalu mengirim riwayat dan daftar *tool* ke Gemini. Percakapan singkat sebelumnya ikut dibawa.
2. Gemini memilih satu atau beberapa *tool*. Panggilan dalam satu giliran dijalankan paralel.
3. Argumen divalidasi `zod`, nama komoditas dan wilayah dicocokkan dengan isi database.
4. Hasil atau galat dicatat di `agent_steps` dan dikirim balik ke model.
5. Loop berhenti saat ada jawaban akhir, butuh persetujuan, atau gagal. Status run disimpan di database, sehingga bisa dilanjutkan setelah petani memutuskan.

### Komponen

| Komponen | Peran | Berkas |
|---|---|---|
| Orkestrator | Loop maksimal 12 panggilan model, dilanjutkan dari catatan database | `src/agent/runner.ts` |
| LLM | Gemini, dengan model cadangan saat galat sementara | `src/agent/gemini.ts` |
| Tool Registry | Satu pintu eksekusi, validasi `zod`, tingkat risiko | `src/agent/registry.ts` |
| Persetujuan | Hash SHA-256 atas isi penawaran | `src/agent/approvals.ts` |
| Log eksekusi | Setiap langkah beserta durasinya | tabel `agent_steps` |

### Daftar tool

| Tool | Fungsi | Risiko |
|---|---|---|
| `get_farmer_profile` | Profil, lahan, stok, jadwal panen | low |
| `get_price_snapshot` | Harga eceran terbaru per kota | low |
| `get_price_trend` | Tren bulanan dan lonjakan | low |
| `list_buyers` | Calon pembeli berkontak | low |
| `estimate_net_return` | Peringkat kota menurut estimasi bersih | low |
| `get_weather_forecast` | Prakiraan BMKG 1 sampai 3 hari | low |
| `get_order_status` | Status pesanan yang sudah sepakat | low |
| `search_buyers` | Cari pembeli baru lewat Apify | medium |
| `create_offer_draft` | Simpan draf penawaran | medium |
| `send_offer` | Setujui penawaran untuk dikirim | **high** |

> [!IMPORTANT]
> Meski bernama `send_offer`, tool ini **tidak mengirim pesan**. Ia menandai penawaran disetujui; petani yang mengirimnya.

### Keamanan dan validasi

- **Autentikasi:** Supabase Auth, token di cookie `httpOnly`, diverifikasi pada setiap permintaan.
- **Otorisasi:** identitas petani diambil dari sesi, bukan dari input atau model. Run milik orang lain dijawab 404.
- **RLS:** aktif di semua tabel tanpa *policy* publik. Server memakai *service role* yang melewati RLS, sehingga cek kepemilikan di kode adalah penjaga utama.
- **Validasi:** `zod` untuk argumen tool dan isi API.
- **Risiko dan persetujuan:** tiga tingkat risiko; `send_offer` wajib disetujui.
- **Harga tidak boleh dikarang:** draf ditolak bila harga tidak berasal dari pesan petani, estimasi terbaru, catatan harga pembeli, atau harga minimal.
- **Batas harian:** run agen (bawaan 20), pencarian pembeli (5), penyusunan pesan dengan AI (20).
- **Lainnya:** cek asal permintaan pada route POST, *Content Security Policy*, dan log `agent_steps`.
- **Rahasia:** disimpan di `.env` atau *secrets* hosting.

> [!WARNING]
> Keterbatasan: CSP masih mengizinkan skrip *inline*, belum ada audit keamanan independen, dan uji lintas akun pada database nyata belum didokumentasikan.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Transparansi</h3>
      <p>Langkah agen tampil langsung di layar dan tersimpan di <code>agent_runs</code>, <code>agent_steps</code> (nama <i>tool</i>, argumen, hasil, durasi), dan <code>approvals</code>.</p>
    </td>
    <td width="50%" valign="top">
      <h3>Batas kemampuan</h3>
      <ul>
        <li>Tidak mengirim pesan dan tidak menerima balasan pembeli.</li>
        <li>Estimasi memakai asumsi susut, faktor grosir, dan ongkos angkut; bukan jaminan harga.</li>
        <li>Prakiraan cuaca hanya sampai 3 hari.</li>
        <li>Hasil Apify belum terverifikasi.</li>
        <li>Agen proaktif tidak boleh mencari pembeli baru.</li>
      </ul>
    </td>
  </tr>
</table>

### Contoh skenario

**Situasi:** petani di Garut memperkirakan 2 ton cabai rawit siap panen minggu depan.

**Tujuan:** mencari peluang jual yang lebih baik.

**Perintah:**

> "Saya punya sekitar 2 ton cabai rawit merah di Garut, siap panen minggu depan. Bandingkan peluang jualnya dan cari pembeli."

**Proses:**

1. Agen membaca profil dan data panen.
2. Agen mengambil harga di kota-kota yang tersedia. Data Garut bergantung pada impor Bapanas.
3. Agen memperkirakan hasil bersih per kota memakai asumsi susut, faktor grosir, dan ongkos angkut.
4. Agen dapat memeriksa cuaca. Prakiraan hanya 3 hari, jadi belum menjangkau panen minggu depan.
5. Agen melihat daftar pembeli, dan mencari yang baru bila diminta atau daftar kosong.
6. Draf penawaran **baru bisa dibuat setelah lot berstatus siap**. Sebelum itu sistem menolaknya karena stok belum ada.
7. Setelah lot siap, agen menyusun draf dan menunggu persetujuan.

**Hasil:** perbandingan kota beserta estimasi, daftar calon pembeli yang perlu diperiksa, dan (bila stok siap) draf penawaran. Semua angka adalah estimasi, bukan jaminan harga atau transaksi.

<img src="public/readme/divider.svg" alt="" width="100%" />

## Teknologi

| Kelompok | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, Three.js |
| Backend | Server Actions dan Route Handlers, TypeScript, `zod`, jsPDF, generator `.xlsx` internal, Nodemailer |
| AI / LLM | Google Gemini (`@google/genai`), loop agen buatan sendiri |
| Database | Supabase: PostgreSQL, Auth, Storage |
| Development | Vitest, `tsx`, GitHub Actions, Vercel (region `fra1`) |

### Integrasi eksternal

| Layanan | Tujuan | Dikirim → diterima | Dipakai di | Status |
|---|---|---|---|---|
| Supabase | Data, akun, foto | Data pengguna ↔ data pengguna | Seluruh server | Wajib |
| Google Gemini | Otak agen dan penyempurnaan pesan | Perintah dan hasil tool → langkah dan teks | `src/agent`, `src/lib/prospek.ts` | Butuh API key |
| BMKG | Cuaca lahan | Kode wilayah → prakiraan (cache 3 jam) | `weather.ts` | Tanpa key |
| Apify | Cari pembeli; impor Bapanas | Komoditas dan wilayah → usaha atau harga | `prospek.ts`, `import_bapanas.ts` | Opsional, berbayar |
| WFP via HDX | Harga eceran bulanan | Unduhan CSV | Skrip impor, GitHub Actions | Terjadwal |
| Gmail SMTP | Pemberitahuan agen proaktif | Email → petani | `scripts/proaktif.ts` | Opsional |
| WhatsApp / Gmail web | Petani mengirim penawaran | Tautan berisi pesan | `src/lib/kontak.ts` | Tautan saja, bukan API |

Keaktifan integrasi di produksi bergantung pada konfigurasi.

<img src="public/readme/divider.svg" alt="" width="100%" />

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

<img src="public/readme/divider.svg" alt="" width="100%" />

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

Pengujian dan build:

```bash
npm test
npx tsc --noEmit
npm run build
```

<details>
<summary><b>Variabel lingkungan</b></summary>

<br/>

| Variabel | Kegunaan | Wajib | Contoh Nilai |
|---|---|---|---|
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

<img src="public/readme/divider.svg" alt="" width="100%" />

## Penutup

<a href="https://zyvoplan.vercel.app">
  <img src="public/readme/footer-banner.svg" alt="Zyvoplan by ZYVORA — AI sebagai pekerja yang mengumpulkan data dan menyiapkan langkah, petani tetap menjadi pengambil keputusan." width="100%" />
</a>

<br/>

Zyvoplan, produk dari **ZYVORA**, menempatkan AI sebagai pekerja yang mengumpulkan data dan menyiapkan langkah, sementara petani tetap menjadi pengambil keputusan.

<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="32" /><br/>

**Lisensi:** belum ada berkas `LICENSE`. Data wilayah dari `cahyadsn/wilayah` ([MIT](public/wilayah/LICENSE.txt)). Harga: WFP via HDX (CC BY-IGO) dan Badan Pangan Nasional. Cuaca: BMKG.

</div>
