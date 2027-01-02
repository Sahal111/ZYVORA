<div align="center">

<img src="public/logo.png" alt="Logo Zyvoplan" width="96" />

# Zyvoplan

**AI Perencana Penjualan Hasil Panen** · by **ZYVORA**

Dari informasi panen menjadi rencana jual, dengan keputusan akhir tetap di tangan petani.

![Next.js](https://img.shields.io/badge/Next.js-16-161917?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-161917?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-161917?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3D8B40?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-27642A?logo=googlegemini&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-peta_3D-161917?logo=threedotjs)
[![Tes](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml/badge.svg)](https://github.com/Sahal111/ZYVORA/actions/workflows/tes.yml)

### [Buka Aplikasi →](https://zyvoplan.vercel.app)

[Tentang](#tentang-zyvoplan) · [Fitur](#solusi-dan-fitur-utama) · [Arsitektur](#arsitektur-sistem) · [AI Agent](#cara-kerja-ai-agent) · [Basis Data](#basis-data) · [Instalasi](#instalasi) · [Akun Demo](#akun-demo) · [Status](#status-pengembangan)

<img src="public/landing/hero.jpg" alt="Lahan pertanian dataran tinggi" width="100%" />

</div>

Zyvoplan adalah AI Agent yang membantu petani merencanakan penjualan hasil panen melalui analisis referensi harga pasar, pencarian calon pembeli, serta perbandingan estimasi biaya dan peluang penjualan.

> Karya **Tech League 2026, cabang Software Development** (GDGoC IPB University).

## Akun demo

| Email | Kata sandi |
|---|---|
| `awrhel25@gmail.com` | `admin123` |

Masuk lewat [halaman masuk](https://zyvoplan.vercel.app/masuk). Akun ini dipakai bersama: mohon jangan mengubah kata sandi dan jangan memasukkan data pribadi.

## Tentang Zyvoplan

Aplikasi pencatatan pertanian menyimpan apa yang sudah terjadi. Zyvoplan membantu menjawab pertanyaan berikutnya: **ke mana panen ini sebaiknya dijual, kepada siapa, dan dengan harga berapa?**

Petani menulis perintah dalam bahasa Indonesia. Agen memilih *tool* yang diperlukan, mengambil data, menghitung perbandingan, lalu menyiapkan draf penawaran. Sebelum penawaran disetujui, sistem **berhenti di server** dan menunggu petani.

## Permasalahan yang diangkat

| Permasalahan petani | Jawaban Zyvoplan |
|---|---|
| Sulit mendapat informasi harga | Harga acuan per kota dan tren bulanan |
| Pembeli alternatif terbatas | Pencarian usaha lewat Google Maps dan daftar prospek sendiri |
| Informasi tersebar | Panen, harga, cuaca, pembeli, dan penawaran dalam satu akun |
| Sulit membandingkan peluang dan biaya | Peringkat kota berdasarkan estimasi hasil bersih |
| Menawarkan panen memakan waktu | Draf pesan siap kirim lewat WhatsApp atau email |

## Solusi dan fitur utama

| Fitur | Cara kerja | Manfaat | Status |
|---|---|---|---|
| **Beranda dasbor** | Meringkas stok, harga, dan tindakan prioritas | Tahu apa yang perlu dikerjakan | Tersedia |
| **Profil dan lahan** | Identitas, banyak lahan, tanaman, harga minimal | Analisis sesuai kondisi petani | Tersedia |
| **Data panen** | Lot berstatus perencanaan, menunggu, siap, selesai | Penawaran tidak melebihi stok siap | Tersedia |
| **Analisis pasar** | Perbandingan kota, tren, deteksi lonjakan, estimasi | Dasar memilih tujuan jual | Tersedia |
| **AI Agent** | Memanggil 10 *tool*, langkahnya tampil langsung | Satu perintah, beberapa pekerjaan | Tersedia |
| **Peta 3D** | Lahan, calon pembeli, dan aktivitas *tool* | Gambaran geografis | Tersedia |
| **Jaringan pembeli** | Prospek manual atau pencarian Apify, tahap pembeli | Memperluas pilihan pembeli | Sebagian: verifikasi dicatat petani |
| **Penawaran** | Draf, persetujuan, kirim sendiri, catat balasan dan kesepakatan | Proses jual terlacak | Tersedia, tanpa kirim otomatis |
| **Jadwal dan laporan** | Agenda pengiriman, ekspor PDF dan Excel | Rekap yang bisa disimpan | Tersedia |
| **Agen proaktif** | Jadwal harian menyiapkan draf bila stok siap | Petani tidak harus memulai | Perlu dikonfigurasi |
| **Notifikasi** | *Toast* dalam aplikasi; email dari agen proaktif | Umpan balik tindakan | Belum ada notifikasi browser |

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4, Three.js |
| Backend | Server Actions dan Route Handlers Next.js, TypeScript, `zod` |
| Database dan auth | Supabase: PostgreSQL, Auth, Storage |
| AI / LLM | Google Gemini melalui `@google/genai`, loop agen buatan sendiri |
| API eksternal | BMKG, Apify, WFP via HDX |
| Dokumen dan email | jsPDF, generator `.xlsx` internal, Nodemailer |
| Deployment | Vercel (region `fra1`), GitHub Actions |
| Pengujian | Vitest dengan Supabase tiruan |

## Arsitektur sistem

```mermaid
flowchart TB
  U(["Petani"]):::ui --> UI["Antarmuka web"]:::ui
  subgraph BE["Server Next.js"]
    PX["proxy.ts: penyegaran sesi"]:::srv
    SA["Server Actions"]:::srv
    API["API: /api/runs dan /api/approvals"]:::srv
    BL["Logika bisnis: src/lib"]:::srv
  end
  subgraph AG["AI Agent"]
    ORC["Orkestrator: runner.ts"]:::ai
    REG["Tool Registry + zod"]:::ai
    GATE["Gerbang persetujuan"]:::ai
  end
  subgraph SB["Supabase"]
    AUTH["Auth"]:::db
    PG[("PostgreSQL")]:::db
    ST["Storage"]:::db
  end
  subgraph EX["Layanan eksternal"]
    GEM["Gemini"]:::ext
    BMKG["BMKG"]:::ext
    APF["Apify"]:::ext
  end
  UI --> PX
  PX --> SA
  PX --> API
  SA --> AUTH
  SA --> BL
  SA --> ST
  API --> ORC
  ORC <--> GEM
  ORC --> REG
  REG --> GATE
  REG --> BL
  BL --> PG
  BL --> BMKG
  BL --> APF
  GATE --> PG
  API -. "langkah agen (NDJSON)" .-> UI
  classDef ui fill:#E8F5E3,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F1F1EF,stroke:#8A8F86,color:#161917
```

## Perjalanan pengguna

```mermaid
flowchart TD
  A["Buka Zyvoplan"]:::ui --> B["Daftar atau masuk"]:::ui
  B --> C["Lengkapi profil, lahan, komoditas"]:::ui
  C --> D["Dasbor"]:::ui
  D --> E["Catat data panen"]:::ui
  E --> F["Lihat harga pasar"]:::ui
  F --> G["Minta AI Agent menganalisis"]:::ai
  G --> H["Cari dan cocokkan calon pembeli"]:::ai
  H --> I["Tinjau rekomendasi dan draf"]:::ui
  I --> J{"Disetujui?"}
  J -- "Tidak" --> G
  J -- "Ya" --> K["Petani mengirim lewat WhatsApp atau email"]:::ui
  K --> L["Petani mencatat balasan pembeli"]:::ui
  L --> M{"Sepakat?"}
  M -- "Ya" --> N["Jadwal, pengiriman, laporan"]:::ui
  M -- "Belum" --> L
  L -. "Belum ada" .-> P["Portal pembeli dan balasan otomatis"]:::ext
  classDef ui fill:#E8F5E3,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F1F1EF,stroke:#8A8F86,color:#161917
```

## Use case

Aktor manusia yang punya akun hanya **petani**. Pembeli berada di luar sistem: ia menerima pesan dari petani, dan balasannya dicatat oleh petani.

```mermaid
flowchart LR
  PT(["Petani"]):::ui
  AI(["AI Agent"]):::ai
  PB(["Pembeli, tanpa akun"]):::ext
  subgraph Z["Zyvoplan"]
    U1(["Daftar dan masuk"])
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
  classDef ui fill:#E8F5E3,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F1F1EF,stroke:#8A8F86,color:#161917
```

## Flowchart sistem

```mermaid
flowchart TD
  S(["Perintah ke AI Agent"]):::ui --> A{"Sesi sah?"}
  A -- "Tidak" --> X1["Minta masuk"]:::ext
  A -- "Ya" --> Q{"Kuota harian tersisa?"}
  Q -- "Tidak" --> X2["Batas tercapai"]:::ext
  Q -- "Ya" --> P["Ambil profil, panen, dan harga"]:::srv
  P --> H{"Data cukup?"}
  H -- "Tidak" --> X3["Agen menjelaskan data yang kurang"]:::ai
  H -- "Ya" --> C["Bandingkan kota dan estimasi"]:::ai
  C --> B{"Ada calon pembeli berkontak?"}
  B -- "Tidak" --> SR["Cari di Apify atau minta input petani"]:::ai
  SR --> B2{"Pembeli ditemukan?"}
  B2 -- "Tidak" --> X3
  B2 -- "Ya" --> ST
  B -- "Ya" --> ST{"Stok siap mencukupi?"}
  ST -- "Tidak" --> X4["Draf ditolak"]:::ext
  ST -- "Ya" --> D["Simpan draf"]:::db
  D --> AP{"Petani menyetujui?"}
  AP -- "Tidak" --> X5["Ditolak dan dicatat"]:::ext
  AP -- "Ya" --> OK{"Eksekusi berhasil?"}
  OK -- "Tidak" --> X6["Pesan galat"]:::ext
  OK -- "Ya" --> HS["Tandai disetujui, simpan riwayat"]:::db
  HS --> F(["Hasil ditampilkan"]):::ui
  X3 --> F
  classDef ui fill:#E8F5E3,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F1F1EF,stroke:#8A8F86,color:#161917
```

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
    F->>D: Qualified, Verified, permintaan aktif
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

Tabel tanpa relasi: `app_settings` (parameter asumsi) dan `weather_cache` (cache BMKG). `buyers`, `offers`, dan `outbox` adalah tabel warisan versi awal.

## Cara kerja AI Agent

Chatbot menjawab lalu selesai. Agen Zyvoplan **bekerja berulang**: memilih *tool*, membaca hasilnya, menentukan langkah berikutnya, dan berhenti saat butuh izin.

```mermaid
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
  ER --> M
  L --> M
  classDef ui fill:#E8F5E3,stroke:#3D8B40,color:#161917
  classDef srv fill:#FFFFFF,stroke:#161917,color:#161917
  classDef ai fill:#FFF4DC,stroke:#F2A413,color:#161917
  classDef db fill:#E3EEF8,stroke:#3B6EA5,color:#161917
  classDef ext fill:#F1F1EF,stroke:#8A8F86,color:#161917
```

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

Meski bernama `send_offer`, tool ini **tidak mengirim pesan**. Ia menandai penawaran disetujui; petani yang mengirimnya.

## Contoh skenario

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

## Integrasi eksternal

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

## Keamanan dan validasi

- **Autentikasi:** Supabase Auth, token di cookie `httpOnly`, diverifikasi pada setiap permintaan.
- **Otorisasi:** identitas petani diambil dari sesi, bukan dari input atau model. Run milik orang lain dijawab 404.
- **RLS:** aktif di semua tabel tanpa *policy* publik. Server memakai *service role* yang melewati RLS, sehingga cek kepemilikan di kode adalah penjaga utama.
- **Validasi:** `zod` untuk argumen tool dan isi API.
- **Risiko dan persetujuan:** tiga tingkat risiko; `send_offer` wajib disetujui.
- **Lainnya:** cek asal permintaan pada route POST, *Content Security Policy*, batas harian, dan log `agent_steps`.
- **Rahasia:** disimpan di `.env` atau *secrets* hosting.

Keterbatasan: CSP masih mengizinkan skrip *inline*, belum ada audit keamanan independen, dan uji lintas akun pada database nyata belum didokumentasikan.

## Struktur direktori

```text
src/
  app/          halaman, Server Actions, route API
  components/   antarmuka dasbor, peta 3D
  agent/        orkestrator, registry, tools, persetujuan
  api/          handler HTTP
  lib/          logika bisnis dan akses data
scripts/        impor harga, CLI agen, agen proaktif
supabase/       migrasi SQL dan seed
data/           data harga sumber
public/         logo, gambar, kode wilayah
docs/           keputusan, data, deklarasi AI, aturan lomba
.github/        tes, impor harga, agen proaktif
```

## Instalasi

**Prasyarat:** Node.js 22, npm, proyek Supabase, dan API key Gemini.

```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
npm install
cp .env.example .env
```

1. Isi `.env`.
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
| `PROAKTIF_USER_IDS` | Daftar User UID peserta agen proaktif | Tidak | `<uid1>,<uid2>` |
| `API_PORT` | Port lokal untuk `npm run api` | Tidak (bawaan `3001`) | `3001` |
| `FARMER_NAME` | Nama petani untuk CLI `npm run agent` | Tidak | `Pak Dedi (dummy)` |

</details>

## Status pengembangan

| Status | Cakupan |
|---|---|
| **Implemented** | Akun, profil, data panen, analisis pasar, AI Agent, persetujuan, penawaran manual, jadwal, laporan, peta 3D |
| **Partially Implemented** | Jaringan pembeli (verifikasi manual), agen proaktif (perlu konfigurasi) |
| **Simulation** | Demonstrasi di landing page; data contoh berlabel `(dummy)` |
| **Planned** | Portal pembeli, pengiriman otomatis, notifikasi browser / Web Push |

*Implemented* berarti ada di kode; pengujian otomatis memakai Supabase tiruan.

## Roadmap

- **Sudah tersedia:** alur dari data panen sampai pencatatan kesepakatan, dengan persetujuan petani.
- **Sedang disiapkan:** pemeriksaan di lingkungan produksi dan berkas lomba.
- **Berikutnya:** verifikasi pembeli, portal pembeli, notifikasi, pengiriman otomatis dengan persetujuan penerima.

## Penutup

Zyvoplan menempatkan AI sebagai pekerja yang mengumpulkan data dan menyiapkan langkah, sementara petani tetap menjadi pengambil keputusan.

Dikembangkan oleh tim **ZYVORA**. Lihat juga [keputusan teknis](docs/decisions/DECISIONS.md), [data dan atribusi](docs/technical/DATA.md), [deklarasi penggunaan AI](docs/AI_USAGE.md), dan [riwayat perubahan](CHANGELOG.md).

**Lisensi:** belum ada berkas `LICENSE`. Data wilayah dari `cahyadsn/wilayah` ([MIT](public/wilayah/LICENSE.txt)). Harga: WFP via HDX (CC BY-IGO) dan Badan Pangan Nasional. Cuaca: BMKG.
