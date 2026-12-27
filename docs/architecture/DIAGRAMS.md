# DIAGRAMS.md

> Terakhir diperbarui: 23 Desember 2026. Disusun dari kode di commit `b92a6d9` dan diperbarui untuk T-011 (`src/agent/*`, `scripts/run_agent.ts`, `supabase/migrations/*`).
> Berisi: **Use Case Diagram**, **Activity Diagram**, dan **Sequence Diagram** AgriTrade Agent.
> Terkait: [ARCHITECTURE.md](ARCHITECTURE.md) | [DATABASE.md](../technical/DATABASE.md) | [API.md](../technical/API.md) | [TASKS.md](../development/TASKS.md)

## 0. Cara membaca dokumen ini

Setiap diagram memakai penanda status agar tidak menggambarkan fitur yang belum ada sebagai fitur jadi:

| Penanda | Arti |
|---|---|
| **AKTUAL** | Sudah ada di kode dan teruji. Hari ini dijalankan lewat terminal (`npm run agent`). |
| **RENCANA / PROPOSED** | Belum ada di kode. Lihat [TASKS.md](../development/TASKS.md) dan [RENCANA.md](../../RENCANA.md). |

Perbedaan penting hari ini: handler HTTP sudah ada (server lokal `npm run api`) dan halaman UI masih **mock**; **belum ada route Next.js, deployment, dan login**. Keputusan: web app memakai **akun demo** (Supabase Auth, email dan sandi), sebagai rencana; lihat DEC-026 di [DECISIONS.md](../decisions/DECISIONS.md).

Hari ini **belum ada** login: skrip memakai Secret key Supabase dan nama petani dari `FARMER_NAME`. Petani berinteraksi lewat perintah `npm run agent -- ask "..."` dan `npm run agent -- decide <approvalId> approve|reject|edit <harga>`. Di diagram, langkah "membuka halaman" atau "menekan tombol" adalah rencana (T-017); logika di belakangnya sudah ada.

Diagram memakai Mermaid. Use case digambar dengan `flowchart` karena Mermaid tidak punya diagram use case bawaan: aktor berbentuk lingkaran ganda, use case berbentuk oval.

---

## 1. Use Case Diagram

### 1.1 Aktor

| Aktor | Peran | Status |
|---|---|---|
| Petani | Masuk dengan akun demo, bertanya, meminta draft penawaran, memutuskan persetujuan. Data petani dummy ("Pak Dedi (dummy)"). | Agen AKTUAL (terminal); masuk dan web RENCANA |
| Pengelola/Tim | Mengimpor data harga, menjalankan migrasi dan seed, menjalankan uji. | AKTUAL |
| Gemini API | Sistem eksternal: menalar dan memilih tool. | AKTUAL |
| Supabase (Postgres) | Sistem eksternal: menyimpan data, state run, persetujuan, outbox. | AKTUAL |
| Supabase Auth | Sistem eksternal: memverifikasi email dan sandi akun demo, menerbitkan sesi. | RENCANA |
| BMKG | Sistem eksternal: prakiraan cuaca (Prakiraan Cuaca Terbuka). | AKTUAL |
| Pembeli | Penerima penawaran. Pengiriman **disimulasikan** lewat tabel `outbox`; pembeli tidak berinteraksi dengan sistem. | SIMULASI |

### 1.2 Diagram

```mermaid
flowchart LR
    Petani(("Petani"))
    Tim(("Pengelola / Tim"))
    Gemini(("Gemini API"))
    DB(("Supabase<br/>Postgres"))
    BMKG(("BMKG"))
    Auth(("Supabase Auth"))

    subgraph SISTEM["Sistem AgriTrade Agent (ZYVORA)"]
        direction TB
        UC1(["UC-01 Bertanya ke agen<br/>(AKTUAL)"])
        UC2(["UC-02 Lihat harga dan tren<br/>serta deteksi lonjakan<br/>(AKTUAL)"])
        UC3(["UC-03 Bandingkan kota tujuan<br/>dan estimasi pendapatan bersih<br/>(AKTUAL)"])
        UC4(["UC-04 Lihat pembeli yang<br/>muat volume panen<br/>(AKTUAL)"])
        UC5(["UC-05 Minta draft penawaran<br/>(AKTUAL)"])
        UC6(["UC-06 Kirim penawaran<br/>simulasi (AKTUAL)"])
        UC7(["UC-07 Putuskan persetujuan:<br/>setujui / ubah harga / tolak<br/>(AKTUAL)"])
        UC8(["UC-08 Lihat jejak audit<br/>langkah agen<br/>(AKTUAL di DB,<br/>tampilan RENCANA)"])
        UC9(["UC-09 Lihat prakiraan cuaca<br/>(AKTUAL)"])
        UC10(["UC-10 Impor data harga<br/>(AKTUAL)"])
        UC11(["UC-11 Migrasi, seed,<br/>dan uji (AKTUAL)"])
        UC12(["UC-12 Masuk dengan akun demo<br/>dan keluar (RENCANA)"])
    end

    Petani --- UC12
    Petani --- UC1
    Petani --- UC7
    Petani --- UC8

    UC1 -. "include" .-> UC2
    UC1 -. "include" .-> UC3
    UC3 -. "include" .-> UC4
    UC5 -. "extend UC-01" .-> UC1
    UC6 -. "extend UC-05" .-> UC5
    UC6 -. "include (wajib)" .-> UC7
    UC1 -. "extend" .-> UC9
    UC1 -. "prasyarat: sesi" .-> UC12
    UC7 -. "prasyarat: sesi" .-> UC12
    UC8 -. "prasyarat: sesi" .-> UC12

    Tim --- UC10
    Tim --- UC11

    UC1 --- Gemini
    UC1 --- DB
    UC7 --- DB
    UC10 --- DB
    UC9 --- BMKG
    UC12 --- Auth
```

### 1.3 Deskripsi use case

| ID | Nama | Aktor | Prasyarat | Hasil | Rujukan kode |
|---|---|---|---|---|---|
| UC-01 | Bertanya ke agen | Petani | Petani dummy ada di `farmers`; `GEMINI_API_KEY` dan `GEMINI_MODEL` terisi | Run dibuat (`agent_runs`), agen memilih tool sampai jawaban akhir atau menunggu persetujuan | `createRun`, `runAgent` di `runner.ts` |
| UC-02 | Lihat harga dan tren, deteksi lonjakan | Petani (lewat agen) | Data harga sudah diimpor | Harga eceran terbaru per kota, rata-rata bulanan, tanda lonjakan (ambang 20%) | `get_price_snapshot`, `get_price_trend` |
| UC-03 | Bandingkan kota tujuan | Petani (lewat agen) | Volume panen disebut petani | Peringkat kota menurut pendapatan bersih per kg dan harga usulan, bertanda INDIKATIF | `estimate_net_return` (`ranking.ts`) |
| UC-04 | Lihat pembeli yang muat volume | Petani (lewat agen) | Tabel `buyers` terisi | Daftar pembeli dengan tanda `fitsVolume` | `list_buyers` |
| UC-05 | Minta draft penawaran | Petani | Petani memintanya secara eksplisit | Baris `offers` berstatus `draft` (belum keluar); tanda `belowFarmerMin` bila harga di bawah harga minimal petani | `create_offer_draft` (risiko SEDANG) |
| UC-06 | Kirim penawaran (simulasi) | Petani | Draft ada; persetujuan petani | Baris `outbox` (saluran `whatsapp_simulasi`), `offers.status = sent` | `send_offer` (risiko TINGGI) |
| UC-07 | Putuskan persetujuan | Petani | Ada `approvals` berstatus `pending` | `approved`, `edited` (harga diubah, hash dihitung ulang), atau `rejected` (run berstatus `rejected`) | `decideApproval` di `approvals.ts` |
| UC-08 | Lihat jejak audit | Petani/penguji | Run sudah berjalan | Urutan langkah `message`, `tool_result`, `approval` dengan latensi | tabel `agent_steps`; skrip mencetak ringkasannya |
| UC-09 | Lihat prakiraan cuaca | Petani (lewat agen) | `farmers.adm4_code` terisi (`32.06.24.2002`) | Prakiraan BMKG 1 sampai 3 hari. Tiap hari berlabel `hari ini`/`besok`/`lusa` yang dihitung server (WIB), dilengkapi jumlah slot hujan, label cache bila data berasal dari cache, dan atribusi BMKG | `get_weather_forecast` (`tools/weather.ts`) |
| UC-10 | Impor data harga | Tim | File `data/wfp_food_prices_idn.csv` | 345.339 observasi dan 222 pasar masuk database | `scripts/import_prices.ts` |
| UC-11 | Migrasi, seed, uji | Tim | Akses Supabase | 11 tabel, indeks unik outbox, data dummy; `npm test` | `supabase/*`, `*.test.ts` |
| UC-12 | Masuk dengan akun demo dan keluar | Petani, Supabase Auth | Akun demo dibuat tim di Supabase dan ditautkan ke `farmers.user_id`; kredensial demo dicantumkan di README | Sesi aktif; server mengenali petani dari sesi, bukan dari input pengguna atau model. Keluar menghapus sesi | **belum ada** (RENCANA, T-032); kolom `user_id` sudah disiapkan di `farmers` dan `agent_runs` |

Catatan hubungan: UC-01, UC-07, dan UC-08 di web app mensyaratkan sesi dari UC-12 (RENCANA). UC-06 **wajib** melewati UC-07. Ini bukan konvensi, tetapi aturan yang ditegakkan di `callTool` (lihat bagian 3.1).

---

## 2. Activity Diagram

### 2.1 Alur utama: dari pertanyaan sampai penawaran terkirim (AKTUAL)

Tiga langkah pertama (masuk dan sesi) adalah RENCANA (T-032, lihat 2.1a); hari ini skrip terminal langsung memakai `FARMER_NAME`. Warna menandai pelaku: biru = Petani, abu-abu = Runner, ungu = Gemini, kuning = Gerbang (`callTool`), hijau = akhir.

```mermaid
flowchart TD
    classDef petani fill:#dbeafe,stroke:#2563eb,color:#111
    classDef runner fill:#f3f4f6,stroke:#6b7280,color:#111
    classDef llm fill:#ede9fe,stroke:#7c3aed,color:#111
    classDef gate fill:#fef9c3,stroke:#ca8a04,color:#111
    classDef end_ fill:#dcfce7,stroke:#16a34a,color:#111

    A([Mulai]):::petani --> L0["Petani masuk dengan akun demo<br/>(RENCANA, web; lewat terminal tanpa login)"]:::petani
    L0 --> L1{"Sesi valid?<br/>(RENCANA)"}:::gate
    L1 -- tidak --> L2["Ditolak: kembali ke halaman masuk"]:::end_
    L1 -- ya --> L3["Server menurunkan nama petani dari sesi"]:::gate
    L3 --> B["Petani mengetik pertanyaan"]:::petani
    B --> C["Runner: buat run (running)"]:::runner
    C --> D["Runner: susun riwayat dari agent_steps"]:::runner
    D --> E{"Ada panggilan tool<br/>yang belum berhasil?"}:::runner

    E -- tidak --> F{"Giliran model terakhir<br/>berisi teks saja?"}:::runner
    F -- ya --> Z1["Run completed<br/>Petani membaca jawaban"]:::end_
    F -- tidak --> G{"Sudah 12 panggilan model?"}:::runner
    G -- ya --> Z2["Run failed"]:::end_
    G -- tidak --> H["Gemini memilih tool atau menulis jawaban<br/>(disimpan sebagai langkah message)"]:::llm
    H --> D

    E -- ya --> I["Gerbang: validasi argumen (zod)"]:::gate
    I --> J{"Argumen valid?"}:::gate
    J -- tidak --> K["Galat dikembalikan sebagai teks<br/>(disimpan sebagai tool_result)"]:::gate
    J -- ya --> L{"Risiko tool TINGGI?<br/>(send_offer)"}:::gate
    L -- tidak --> M["Jalankan tool<br/>(disimpan sebagai tool_result)"]:::gate
    L -- ya --> N{"Persetujuan untuk isi ini<br/>sudah diputuskan?"}:::gate
    N -- "approved / edited" --> M
    N -- rejected --> K
    N -- "belum ada" --> O["Buat approvals pending<br/>run = awaiting_approval"]:::gate
    K --> D
    M --> D

    O --> P["Runner BERHENTI<br/>dan melaporkan approvalId"]:::runner
    P --> Q{"Petani memutuskan"}:::petani
    Q -- setujui --> D
    Q -- "ubah harga" --> D
    Q -- tolak --> Z3["Run rejected<br/>tidak ada pengiriman"]:::end_
```

Penjelasan langkah penting:

1. **Pemulihan state.** Runner tidak menyimpan percakapan di memori. Setiap putaran ia menyusun ulang riwayat dari `agent_steps` (`replay`). Karena itu run bisa berhenti menunggu petani dan dilanjutkan nanti oleh proses lain.
2. **Pagar kode.** Model tidak mengeksekusi apa pun. Semua tool lewat `callTool`: validasi zod, lalu untuk risiko TINGGI cek persetujuan. Model hanya "meminta".
3. **Tool yang menunggu tidak diberi `tool_result`.** Panggilan `send_offer` dijalankan ulang saat run dilanjutkan; kali ini gerbang menemukan persetujuan yang cocok dan meloloskannya.
4. **Batas.** Maksimal 12 panggilan model per run (`MAX_MODEL_CALLS`); lebih dari itu run `failed`.
5. **Menolak.** Status run menjadi `rejected` dan tidak dilanjutkan; tidak ada baris `outbox`.

### 2.1a Alur masuk dengan akun demo (RENCANA, T-032)

```mermaid
flowchart TD
    A([Petani membuka aplikasi]) --> B{"Sesi aktif?"}
    B -- ya --> H
    B -- tidak --> C["Halaman masuk:<br/>email dan sandi akun demo<br/>(tertera di README)"]
    C --> D["Supabase Auth memverifikasi"]
    D --> E{"Berhasil?"}
    E -- tidak --> F["Tampilkan pesan galat umum<br/>(tanpa membocorkan penyebab)"] --> C
    E -- ya --> G["Sesi dibuat (cookie)"]
    G --> H["Server mencari petani dengan<br/>farmers.user_id = id pengguna"]
    H --> I{"Petani ditemukan?"}
    I -- tidak --> J["Tolak: akun belum ditautkan ke petani"]
    I -- ya --> K["Dasbor: tanya agen, persetujuan,<br/>riwayat run milik petani ini"]
    K --> L{"Keluar?"}
    L -- ya --> M["Hapus sesi"] --> C
    L -- tidak --> K
```

### 2.2 Alur keputusan persetujuan (AKTUAL)

Memperlihatkan mengapa "yang disetujui = yang dikirim".

```mermaid
flowchart TD
    A([Petani memutuskan]) --> B["decideApproval(id, keputusan)"]
    B --> C{"Status persetujuan<br/>masih pending?"}
    C -- tidak --> X1["Galat: sudah diputuskan"]
    C -- ya --> D{"Jenis keputusan"}
    D -- reject --> E["patch: status rejected<br/>run -> rejected"]
    D -- approve --> F["patch: status approved<br/>decided_params = params"]
    D -- edit --> G{"Harga angka positif?"}
    G -- tidak --> X2["Galat: pricePerKg harus positif"]
    G -- ya --> H["patch: status edited<br/>params.pricePerKg = harga baru<br/>params_hash dihitung ulang"]
    E --> I
    F --> I
    H --> I["UPDATE ... WHERE status = 'pending'<br/>(klaim atomik)"]
    I --> J{"Ada baris terklaim?"}
    J -- tidak --> X3["Galat: sudah diputuskan<br/>proses lain"]
    J -- ya --> K{"Keputusan = edit?"}
    K -- ya --> L["UPDATE offers.price_per_kg<br/>= harga baru"]
    K -- tidak --> M
    L --> M["Status run: running<br/>(reject: rejected)"]
    M --> N([Selesai. Untuk approve/edit,<br/>runAgent dipanggil lagi])
```

Jaminan yang dihasilkan: (a) dua keputusan bersamaan pada persetujuan yang sama, hanya satu yang menang; (b) setelah `edit`, hash berubah, jadi persetujuan lama tidak bisa dipakai untuk isi lain; (c) `send_offer` membaca harga dari tabel `offers`, bukan dari model.

### 2.3 Alur penyiapan data oleh tim (AKTUAL)

```mermaid
flowchart TD
    A([Mulai]) --> B["Jalankan 0001_init.sql<br/>dan 0002_outbox_unique_offer.sql<br/>di Supabase"]
    B --> C["Jalankan seed.sql<br/>(1 petani, 8 pembeli, 4 pengaturan)"]
    C --> D["npm run import -- --dry-run"]
    D --> E{"Ringkasan benar?<br/>(3.451 baris, 219 pasar)"}
    E -- tidak --> F["Periksa file CSV"] --> D
    E -- ya --> G["npm run import"]
    G --> H["Upsert markets, hapus lalu<br/>masukkan price_observations<br/>(batch 1000)"]
    H --> I["npm run demo<br/>(uji sambungan dan tool baca)"]
    I --> J["npm test<br/>(105 uji)"]
    J --> K([Siap menjalankan agen])
```

---

## 3. Sequence Diagram

### 3.1 Pertanyaan sampai berhenti di gerbang persetujuan (AKTUAL)

Skenario: petani meminta analisis, draft penawaran, lalu kirim. Urutan tool bisa berbeda antar run karena dipilih model; yang tetap adalah aturan gerbang.

```mermaid
sequenceDiagram
    autonumber
    actor Petani
    participant CLI as run_agent.ts<br/>(UI: RENCANA)
    participant Run as runner.ts
    participant LLM as Gemini
    participant Reg as registry.ts<br/>callTool
    participant DB as Supabase

    Petani->>CLI: ask "jual 2000 kg cabai, ke mana?"
    CLI->>Run: createRun(input)
    Run->>DB: INSERT agent_runs (running)
    CLI->>Run: runAgent(runId, farmer, model)

    loop sampai jawaban akhir, menunggu persetujuan, atau 12 panggilan
        Run->>DB: SELECT agent_steps (susun ulang riwayat)
        Run->>LLM: generateContent(riwayat, deklarasi tool dari zod)
        LLM-->>Run: giliran model (functionCall atau teks)
        Run->>DB: INSERT agent_steps (message)
        opt ada functionCall
            Run->>Reg: callTool(nama, args, {farmerName, runId})
            Reg->>Reg: validasi zod
            Reg->>DB: baca harga, pembeli, pengaturan
            DB-->>Reg: data
            Reg-->>Run: ok + hasil
            Run->>DB: INSERT agent_steps (tool_result)
        end
    end

    Note over LLM,Reg: Petani meminta kirim penawaran
    LLM-->>Run: functionCall send_offer(offerId)
    Run->>Reg: callTool("send_offer")
    Reg->>Reg: risiko TINGGI, perlu gerbang
    Reg->>DB: baca penawaran milik run ini (loadOffer)
    Reg->>Reg: params_hash = sha256(isi penawaran)
    Reg->>DB: cari approvals (run, aksi, hash)
    DB-->>Reg: tidak ada
    Reg->>DB: INSERT approvals (pending)
    Reg->>DB: UPDATE agent_runs = awaiting_approval
    Reg-->>Run: galat + awaitingApprovalId
    Run->>DB: INSERT agent_steps (approval)
    Run-->>CLI: status awaiting_approval + approvalId
    CLI-->>Petani: "Menunggu persetujuan. Lanjutkan dengan decide ..."
```

### 3.2 Keputusan petani dan run dilanjutkan (AKTUAL)

```mermaid
sequenceDiagram
    autonumber
    actor Petani
    participant CLI as run_agent.ts<br/>(UI: RENCANA)
    participant Appr as approvals.ts
    participant Run as runner.ts
    participant Reg as registry.ts<br/>callTool
    participant LLM as Gemini
    participant DB as Supabase

    Petani->>CLI: decide <approvalId> approve
    CLI->>DB: SELECT approvals (tampilkan isi yang diputuskan)
    CLI->>Appr: decideApproval(id, approve)
    Appr->>DB: UPDATE approvals SET approved<br/>WHERE id AND status = 'pending'
    DB-->>Appr: 1 baris terklaim
    Appr->>DB: UPDATE agent_runs = running
    CLI->>Run: runAgent(runId)

    Run->>DB: SELECT agent_steps
    Note over Run: langkah 'approval' tidak punya tool_result,<br/>jadi send_offer dijalankan ulang
    Run->>Reg: callTool("send_offer", offerId)
    Reg->>DB: baca penawaran, hitung params_hash
    Reg->>DB: cari approvals (run, aksi, hash)
    DB-->>Reg: status approved, hash cocok
    Reg->>DB: INSERT outbox (whatsapp_simulasi)
    Reg->>DB: UPDATE offers = sent
    Reg-->>Run: ok {sent: true, simulated: true}
    Run->>DB: INSERT agent_steps (tool_result)
    Run->>LLM: riwayat + hasil send_offer
    LLM-->>Run: jawaban akhir (teks)
    Run->>DB: INSERT agent_steps (message)
    Run->>DB: UPDATE agent_runs = completed
    Run-->>CLI: status completed + teks
    CLI-->>Petani: jawaban akhir
```

Varian keputusan:

| Keputusan | Perbedaan dari diagram di atas |
|---|---|
| `edit <harga>` | Setelah klaim, `offers.price_per_kg` diperbarui dan `params_hash` dihitung ulang dari harga baru. Saat `send_offer` dijalankan ulang, gerbang menghitung hash dari data terbaru di DB dan menemukan persetujuan yang cocok. `outbox.payload.pricePerKg` berisi harga baru (terbukti pada uji sungguhan 21 Des 2026). |
| `reject` | `agent_runs = rejected`; `runAgent` **tidak** dipanggil lagi; tidak ada baris `outbox`. |
| Keputusan kedua pada id yang sama | Ditolak: "Persetujuan sudah diputuskan". |

### 3.3 Pembangunan jawaban analisis: urutan tool baca (AKTUAL)

Detail satu panggilan `estimate_net_return`, tool yang paling padat. Semua angka uang dihitung di server, bukan oleh model.

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Gemini
    participant Reg as registry.ts<br/>callTool
    participant Rank as ranking.ts<br/>estimateNetReturn
    participant Pr as prices.ts / context.ts
    participant Calc as pricing.ts
    participant DB as Supabase

    LLM-->>Reg: estimate_net_return(commodity, admin2List, volumeKg)
    Reg->>Reg: zod: komoditas dan wilayah harus anggota enum
    alt argumen tidak valid (mis. "KABUPATEN BANDUNG")
        Reg-->>LLM: galat teks "Argumen tidak valid"
    else valid
        Reg->>Rank: estimateNetReturn(args, farmerName)
        par baca paralel
            Rank->>Pr: getSettings()
            Pr->>DB: app_settings
            Rank->>Pr: getFarmer(name)
            Pr->>DB: farmers (harga minimal)
            Rank->>Pr: getPriceSnapshot()
            Pr->>DB: price_observations (halaman 1000 baris)
            Rank->>Pr: listBuyers()
            Pr->>DB: buyers
        end
        Rank->>Rank: ongkos angkut = rata-rata pembeli yang muat volume
        Rank->>Calc: rankDestinations(tujuan, hargaMinimal, pengaturan)
        Calc-->>Rank: peringkat (net, usulan, belowMin)
        Rank-->>Reg: peringkat + noBuyerFitsVolume + noPriceData + asumsi + catatan INDIKATIF
        Reg-->>LLM: functionResponse
    end
```

### 3.4 Prakiraan cuaca BMKG dengan cache (AKTUAL, T-011)

Terbukti di sistem asli (22 Des 2026): panggilan pertama ke BMKG memakan 1.099 ms, panggilan berikutnya dari cache 422 ms. Cache berlaku 3 jam. Lokasi selalu dari `farmers.adm4_code`, bukan dari model. Hari ini dihitung server pada zona waktu lokasi, sehingga model tidak perlu menebak "besok".

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Gemini
    participant Reg as registry.ts<br/>callTool
    participant W as get_weather_forecast<br/>(weather.ts)
    participant DB as Supabase
    participant BMKG as api.bmkg.go.id

    LLM-->>Reg: get_weather_forecast({days})
    Reg->>Reg: zod: days 1 sampai 3
    Reg->>W: jalankan (risiko RENDAH)
    W->>DB: farmers (adm4_code), weather_cache
    alt cache ada dan umur kurang dari 3 jam
        W->>W: pakai cache (source: cache)
    else cache kosong, rusak, atau kedaluwarsa
        W->>BMKG: GET prakiraan-cuaca?adm4=...<br/>(timeout 8 detik, parse zod)
        alt berhasil
            BMKG-->>W: JSON
            W->>DB: upsert weather_cache
        else gagal dan ada cache lama
            W->>W: pakai cache lama (stale: true, catatan DATA CACHE)
        else gagal dan tidak ada cache
            W-->>Reg: galat "tidak tersedia dan belum ada cache"
        end
    end
    W->>W: buang hari yang sudah lewat,<br/>beri label hari ini / besok / lusa
    W-->>Reg: hari, slot, rainSlots, atribusi BMKG
    Reg-->>LLM: functionResponse
```

### 3.5 Masuk dengan akun demo (RENCANA, T-032)

```mermaid
sequenceDiagram
    autonumber
    actor Petani
    participant UI as Next.js UI<br/>(RENCANA)
    participant Auth as Supabase Auth
    participant API as Route handler<br/>(RENCANA)
    participant DB as Supabase Postgres

    Petani->>UI: buka aplikasi
    UI->>Auth: cek sesi
    Auth-->>UI: tidak ada sesi
    UI-->>Petani: halaman masuk
    Petani->>UI: email dan sandi akun demo
    UI->>Auth: signInWithPassword
    alt kredensial salah
        Auth-->>UI: galat
        UI-->>Petani: pesan galat umum
    else berhasil
        Auth-->>UI: sesi (token di cookie)
        UI->>API: GET /api/me
        API->>Auth: verifikasi token (getUser)
        Auth-->>API: id pengguna
        API->>DB: SELECT farmers WHERE user_id = id pengguna
        DB-->>API: petani (name, admin2, adm4_code)
        API-->>UI: profil petani
        UI-->>Petani: dasbor
    end
```

### 3.6 Alur web dengan sesi dan otorisasi (RENCANA, T-017 dan T-032)

Rancangan target; route Next.js belum ada (handler di `src/api/handlers.ts` sudah ada). `runner.ts`, `approvals.ts`, dan `registry.ts` sudah ada. Identitas petani selalu diturunkan dari sesi di server (selaras DEC-023); model dan klien tidak pernah menyebut nama petani.

```mermaid
sequenceDiagram
    autonumber
    actor Petani
    participant UI as Next.js UI<br/>(RENCANA)
    participant API as Route handler<br/>/api/runs, /api/approvals/:id<br/>(RENCANA)
    participant Auth as Supabase Auth
    participant Run as runner.ts<br/>(AKTUAL)
    participant Appr as approvals.ts<br/>(AKTUAL)
    participant DB as Supabase Postgres

    Petani->>UI: ketik pertanyaan (sesi aktif)
    UI->>API: POST /api/runs {input} + cookie sesi
    API->>Auth: verifikasi sesi
    alt tanpa sesi atau sesi kedaluwarsa
        Auth-->>API: tidak valid
        API-->>UI: 401
        UI-->>Petani: arahkan ke halaman masuk
    else sesi valid
        API->>DB: farmers WHERE user_id = id pengguna
        DB-->>API: farmerName
        API->>Run: createRun lalu runAgent(runId, farmerName)
        Run->>DB: simpan langkah (agent_runs.user_id = id pengguna)
        Run-->>API: awaiting_approval + approvalId
        API-->>UI: status dan langkah
        UI-->>Petani: linimasa langkah + kartu persetujuan<br/>(peringatan merah bila harga < harga minimal)
    end

    Petani->>UI: Setujui / Ubah harga / Tolak
    UI->>API: POST /api/approvals/:id + cookie sesi
    API->>Auth: verifikasi sesi
    API->>DB: apakah approvals.run_id milik petani ini?
    alt bukan milik petani ini
        DB-->>API: tidak
        API-->>UI: 403
    else milik petani ini
        API->>Appr: decideApproval
        API->>Run: runAgent (lanjutkan)
        Run-->>API: completed
        API-->>UI: jawaban akhir + jejak audit
        UI-->>Petani: tampilkan hasil
    end
```

---

## 4. Ketelusuran ke kode

| Diagram | File sumber |
|---|---|
| 1 (Use case) | `src/agent/registry.ts` (daftar tool), `scripts/*.ts` |
| 2.1, 3.1, 3.2 | `src/agent/runner.ts`, `src/agent/registry.ts` (`callTool`), `src/agent/gemini.ts` |
| 2.2, 3.2 (varian) | `src/agent/approvals.ts` (`decideApproval`, `hashParams`) |
| 2.3 | `scripts/import_prices.ts`, `supabase/migrations/*`, `supabase/seed.sql` |
| 3.3 | `src/agent/tools/ranking.ts`, `prices.ts`, `context.ts`, `src/lib/pricing.ts` |
| 2.1a, 3.5, 3.6 | belum ada; lihat, T-016, T-017, T-032 |
| 3.4 | `\src/agent/tools/weather.ts`, `src/agent/registry.ts` |

## 5. Batasan yang perlu diketahui pembaca

1. Urutan pemanggilan tool pada diagram 3.1 adalah contoh. Gemini memilihnya sendiri tiap run; yang dijamin kode adalah validasi zod, gerbang persetujuan, dan batas 12 panggilan model.
2. Penawaran dikirim secara **simulasi** (tabel `outbox`). Tidak ada pesan nyata ke pembeli.
3. Harga yang dipakai adalah harga **eceran** (WFP/HDX), bukan harga yang diterima petani. Faktor grosir 0,8, susut 5%, dan ongkos angkut pembeli adalah asumsi dummy.
4. Tidak ada kunci antarproses pada `runAgent`; dua pemanggilan bersamaan pada run yang sama ditolak oleh constraint unik `(run_id, seq)` (lihat komentar `shortcut` di `runner.ts`).
5. Data petani dan pembeli adalah dummy; tidak ada data pribadi nyata. Kredensial akun demo yang dicantumkan di README adalah akun khusus demo berdata dummy, bukan akun pribadi tim.
6. Login (UC-12) dan pengecekan kepemilikan run di route handler adalah rancangan; handler yang ada belum memeriksa pengguna.

---

## 6. Diagram target Product Vision (semua PROPOSED, belum ada di kode)

Arsitektur aktual dan target: [ARCHITECTURE.md](ARCHITECTURE.md) bagian 2 dan 3.

### 6.1 Panen sampai fulfillment

```mermaid
flowchart TD
  A["Panen"] --> B["Discovery / registrasi / input operator"]
  B --> C["Buyer Network"]
  C --> D{"Demand terkonfirmasi?"}
  D -->|ya| E["Matching deterministik"]
  D -->|belum| O["Direct Outreach<br/>draf + approval"]
  O --> R{"Tertarik?"}
  R -->|ya| K["Konfirmasi demand"] --> E
  R -->|tidak/belum| C
  E --> F["Penawaran formal + approval"] --> G["Negosiasi"] --> H["Agreement dua pihak"] --> I["Fulfillment berbukti"]
```

### 6.2 Buyer Discovery

```mermaid
sequenceDiagram
  actor P as Petani/Operator
  participant A as Agent Runtime
  participant D as Discovery
  participant X as Grounding + Search API
  participant DB as Database
  P->>A: cari calon pembeli
  A->>D: discover_buyers
  D->>X: kueri terbatas
  X-->>D: hasil (data tidak tepercaya)
  D->>DB: simpan prospect + sumber + confidence, cek duplikat
  A-->>P: alasan relevansi dan yang belum diketahui
```

### 6.3 Lifecycle buyer

```mermaid
stateDiagram-v2
  [*] --> Prospect
  Prospect --> Qualified: cek awal
  Prospect --> Rejected
  Qualified --> Verified: evidence diperiksa manusia
  Qualified --> Rejected
  Verified --> Active: demand terkonfirmasi dan berlaku
  Active --> Verified: tidak ada demand valid
  Verified --> Inactive
  Active --> Inactive
```

### 6.4 Direct Outreach

```mermaid
sequenceDiagram
  actor P as Petani
  participant S as Server
  participant B as Buyer (boleh tanpa akun)
  P->>S: pilih prospect dan draf
  S-->>P: minta persetujuan isi, penerima, kanal
  P->>S: setuju / ubah / tolak
  S->>B: kirim (default simulasi, tidak benar-benar terkirim)
  B-->>S: respons
  S->>S: catat di riwayat hubungan
```

### 6.5 Buyer Invitation

```mermaid
sequenceDiagram
  actor P as Petani
  participant S as Server
  actor B as Buyer
  P->>S: setujui undangan
  S->>B: tautan bertoken
  B->>S: daftar, lengkapi profil dan evidence
  S->>S: verifikasi oleh manusia
  B->>S: isi dan konfirmasi demand
  S->>S: buyer Active, masuk matching
```

### 6.6 Matching, approval, transaksi

```mermaid
flowchart LR
  H["Volume tersedia"] --> F["Hard filter"]
  Q["Demand valid"] --> F
  F --> M["Skor + alasan + peringatan"]
  M --> A{"Disetujui manusia?"}
  A -->|ya| T["RPC atomik: alokasi"]
  T --> N["Negosiasi"] --> G{"Petani DAN buyer setuju?"}
  G -->|ya| Z["Agreement aktif"]
```
