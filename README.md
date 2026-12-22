# ZYVORA · AgriTrade Agent

Agen AI yang membantu petani cabai memutuskan **jual ke mana dan di harga berapa**, dengan **persetujuan manusia** sebelum aksi berisiko.

> **Status: dalam pengembangan.** Agen berjalan penuh lewat terminal (`npm run agent`): tool harga, peringkat kota, cuaca BMKG, draf penawaran, dan gerbang persetujuan di server, terbukti dengan Gemini dan Supabase sungguhan. Handler HTTP sudah ada (uji lokal dengan `npm run api`); antarmuka web belum dibuat. Lihat [status per fitur](docs/development/TASKS.md).
>
> Karya lomba **Tech League 2026, cabang Software Development** (GDGoC IPB University). Tema: *Agentic Era: Human-AI Collaboration in the Digital Economy*.

## 1. Latar belakang singkat

Petani cabai kecil sering menjual ke tengkulak tanpa gambaran harga pasar antar kota, tanpa tahu apakah harga sedang melonjak, dan tanpa pembeli alternatif. AgriTrade Agent memecah masalah itu menjadi langkah-langkah yang dikerjakan agen dan diperiksa petani. Selengkapnya: [PROJECT.md](PROJECT.md).

## 2. Fitur utama

**Sudah diimplementasikan (dengan bukti uji/jalan):**
- Penyimpanan data harga pangan per pasar di PostgreSQL (Supabase): 3.451 observasi cabai, 219 pasar.
- Skrip impor data CSV format WFP/HDX, dengan mode `--dry-run` dan cek kewajaran.
- Tool baca: harga terbaru per kota, tren bulanan dengan deteksi lonjakan, daftar pembeli yang muat volume, pengaturan asumsi, data petani.
- Peringkat kota tujuan berdasarkan estimasi bersih per kg (memakai ASUMSI), dengan peringatan jika di bawah harga minimal petani.
- Demo "agen mini" tanpa LLM (`npm run demo`).
- Uji otomatis (`\npm test`).

**Direncanakan (belum ada):** API HTTP, antarmuka web dengan kartu persetujuan dan audit log, login akun demo, deployment.

## 3. Teknologi

TypeScript (Node.js 22), Supabase (PostgreSQL), `@supabase/supabase-js`, `csv-parse`, `dotenv`, `tsx`, `vitest`. Rencana: Next.js, Gemini API, Vercel. Rincian dan lisensi: [TECH_STACK.md](docs/technical/TECH_STACK.md).

## 4. Prasyarat sistem

- **Node.js 22** (Node 20 gagal; lihat [DECISIONS.md](docs/decisions/DECISIONS.md) DEC-010). Contoh: `nvm install 22 && nvm use 22`.
- npm (terbawa Node).
- Akun Supabase (paket gratis cukup) dengan proyek berisi skema di `supabase/migrations/`.
- Git.

## 5. Variabel lingkungan

Salin `.env.example` menjadi `.env`, lalu isi:

| Variabel | Isi | Dipakai sekarang? |
|---|---|---|
| `SUPABASE_URL` | URL proyek Supabase | Ya |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret key** Supabase (`sb_secret_...`). Nama variabel dipertahankan walau kuncinya kini bernama Secret key | Ya |
| `GEMINI_API_KEY` | Kunci Gemini API | Ya (`npm run gemini`, `npm run agent`) |
| `GEMINI_MODEL` | Nama model. Hasil uji: `gemini-3.1-flash-lite` | Ya |
| `GEMINI_FALLBACK_MODEL` | Opsional: model cadangan bila model utama kelebihan beban. Bawaan di `.env.example`: `gemini-3.5-flash-lite` | Ya (`npm run agent`) |
| `GEMINI_THINKING` | Opsional: `MINIMAL`, `LOW`, `MEDIUM`, `HIGH`. `MINIMAL` dikenali model lite | Ya |

**Jangan commit `.env`.** Secret key melewati semua pengamanan database dan hanya boleh dipakai di server atau skrip.

## 6. Memulai

```bash
git clone https://github.com/Sahal111/ZYVORA.git
cd ZYVORA
nvm use 22
npm install
cp .env.example .env              # lalu isi nilainya
```

Siapkan database (sekali saja): di Supabase **SQL Editor**, jalankan isi `supabase/migrations/0001_init.sql`, lalu `supabase/seed.sql`. Panduan langkah demi langkah: [STARTER.md](STARTER.md).

Impor data harga:
```bash
npm run import -- data/cabai_2024.csv --dry-run                 # uji tanpa menulis
npm run import -- data/cabai_2024.csv --retrieved=2026-12-20    # impor sungguhan
```

## 7. Contoh pemakaian

```bash
npm test                 # 80 uji harus lolos
npx tsc --noEmit         # cek tipe, harus tanpa keluaran
npm run demo             # menjalankan tool terhadap database Supabase
npm run agent -- ask "..."                      # agen sungguhan (Gemini + Supabase), menulis data dummy
npm run agent -- decide <approvalId> approve    # atau reject, atau edit <hargaPerKg>
```

Keluaran `npm run demo` (data Nov 2026, harga minimal petani demo Rp50.000, volume 2.000 kg):

```
-> LONJAKAN: 2026-11 Rp79.479 vs rata-rata 2 bulan sebelumnya Rp61.405 (29.4%)
1. KOTA BANDUNG         net Rp70.697/kg | usulan Rp70.500/kg
2. KOTA BOGOR           net Rp53.900/kg | usulan Rp54.000/kg
3. KOTA TASIKMALAYA     net Rp53.850/kg | usulan Rp54.000/kg
4. KOTA JAKARTA TIMUR   net Rp48.717/kg | usulan Rp50.000/kg  [PERINGATAN: di bawah harga minimal petani]
```

Angka "net" dan "usulan" bersifat **indikatif** dan memakai **ASUMSI** (susut 5%, faktor grosir 0,8, ongkos angkut dummy). Harga sumber adalah harga **eceran**, bukan harga yang diterima petani.

## 8. Kredensial demo

Belum ada (antarmuka web belum dibuat). Akan diisi saat deployment.

## 9. Struktur direktori

```
.
├─ AGENTS.md  PROJECT.md  README.md  CHANGELOG.md  STARTER.md
├─ data/cabai_2024.csv           # data harga hasil saringan (±500 KB)
├─ docs/                         # dokumentasi (lihat PROJECT.md bagian 11)
├─ scripts/                      # import_prices.ts, demo_tools.ts
├─ src/
│  ├─ lib/                       # pricing.ts (hitungan murni), supabase.ts
│  ├─ agent/tools/               # prices.ts, context.ts (tool baca)
│  └─ test/                      # fakeSupabase.ts (klien tiruan untuk uji)
└─ supabase/
   ├─ migrations/0001_init.sql
   └─ seed.sql
```

Struktur `src/`, `scripts/`, `supabase/`, dan `data/` terverifikasi dengan `ls -R` pada 20 Desember 2026.

## 10. Kontribusi

Proyek tim dua orang untuk lomba. Aturan kerja (termasuk untuk AI Agent): [AGENTS.md](AGENTS.md). Penggunaan AI wajib dicatat di [docs/AI_USAGE.md](docs/AI_USAGE.md).

## 11. Lisensi dan atribusi

- **Lisensi proyek:** belum ditentukan (**UNKNOWN**). Tambahkan berkas `LICENSE` sebelum repo dipublikasikan.
- **Atribusi data:**
  - Harga pangan: World Food Programme (WFP) melalui HDX, bersumber dari BPS dan PIHPS Bank Indonesia. Lisensi dataset: **NEEDS VERIFICATION** (cek halaman dataset HDX).
  - Prakiraan cuaca: **BMKG** (wajib dicantumkan di aplikasi).
  - Data petani, pembeli, dan transaksi: sintetis buatan tim.
- Lisensi dependensi: [TECH_STACK.md](docs/technical/TECH_STACK.md).
