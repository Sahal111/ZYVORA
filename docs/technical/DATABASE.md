# DATABASE.md

> Terakhir diperbarui: 25 Desember 2026.
> **Sumber kebenaran skema:** `supabase/migrations/` (migrasi `0001` sampai `0041`; status penerapan migrasi terbaru di Supabase pemilik proyek belum diverifikasi).
> Terkait: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) | [DATA.md](DATA.md)

## 1. Engine dan akses

- PostgreSQL (Supabase, paket FREE, proyek "ZYVORA").
- Akses aplikasi: server/skrip dengan **Secret key** (melewati RLS).
- **RLS aktif di semua tabel, tanpa satu pun kebijakan.** Akibatnya kunci publik/anon tidak bisa membaca atau menulis apa pun. Disengaja (DEC-012).
- Migrasi dijalankan manual di SQL Editor.

## 2. Isi data saat ini

| Tabel                                                        | Baris                                                    | Bukti                                                                                                                              |
| ------------------------------------------------------------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `price_observations`                                         | 3.451                                                    | keluaran impor: "3451 observasi"                                                                                                   |
| `markets`                                                    | 219                                                      | keluaran impor: "dari 219 pasar"                                                                                                   |
| `buyers`                                                     | 8 (seed)                                                 | keluaran `npm run demo` memakai pembeli dummy                                                                                      |
| `farmers`                                                    | 1 (seed): "Pak Dedi (dummy)"                             | idem                                                                                                                               |
| `app_settings`                                               | 4 (seed)                                                 | idem                                                                                                                               |
| `agent_runs`, `agent_steps`, `offers`, `approvals`, `outbox` | berisi data uji dummy dari `npm run agent` (21 Des 2026) | ditulis oleh `runner.ts`, `approvals.ts`, `tools/offers.ts`. Bersihkan dengan `delete from agent_runs;` (cascade ke tabel lainnya) |
| `weather_cache`                                              | 1 baris (`32.06.24.2002`, Desa Singaparna)               | ditulis oleh `tools/weather.ts` (upsert per `adm4_code`); TTL 3 jam                                                                |

**Sinkron dengan seed (20 Des 2026):** `farmers.min_price_idr` = 50000 dan `farmers.adm4_code` = `32.06.24.2002` untuk "Pak Dedi (dummy)". Keduanya diisi manual lewat `UPDATE` (terbukti dari kueri `select name, adm4_code, min_price_idr from farmers`), dan `supabase/seed.sql` kini memuat nilai yang sama. Lihat DEC-011 dan DEC-020.

## 3. Tabel

### Data harga

**`markets`**: `id` (bigint identity, PK), `name` (text, not null), `admin1` (text), `admin2` (text), `latitude`, `longitude` (double precision). Unik: `(name, admin2)`.

**`price_observations`**: `id` (bigint identity, PK), `obs_date` (date, not null), `market_id` (FK → `markets.id`), `admin1`, `admin2` (text), `commodity` (text, not null), `level` (text, not null; CHECK in `retail|wholesale|producer`), `price_idr` (numeric, not null; CHECK > 0), `unit` (text, default `KG`), `priceflag` (text: `actual`/`aggregate`), `source` (text, not null: `wfp_hdx` | `bapanas` | `pihps_manual`), `retrieved_on` (date).
Index: `(commodity, admin2, obs_date)`, `(source)`.

### Data sintetis dan pengaturan

**`farmers`**: `id` (uuid PK), `user_id` (uuid), `name`, `admin1`, `admin2` (not null), `village`, `phone`, `adm4_code` (kode wilayah BMKG; `32.06.24.2002` pada petani demo), `min_price_idr` (numeric), `is_real`, `consent_at`. Informasi Usaha Tani (migrasi `0012`): `farm_name`, `farm_type`, `farm_role`, `farm_since` (smallint 1900–2100), `farm_scale`, `main_commodity`, `farm_desc` (semuanya nullable; disimpan lewat `saveFarmProfile`/`simpanUsaha` dan tidak terhapus oleh `save_farmer_profile`). Preferensi halaman Pengaturan (migrasi `0014`): `settings` (jsonb nullable berisi field `notif`, `pref`, `privasi`; OTP tidak disimpan. Kunci `ai` yang mungkin tersisa dari data lama diabaikan aplikasi). `save_farmer_settings` (migrasi `0015`) menggabungkan patch tiap bagian dengan nilai terbaru di bawah row lock, agar dua request bersamaan tidak saling menimpa; dipanggil oleh `saveSettings`/`simpanPengaturan` dan dibaca `getProfile`.

**`farmer_lands`** (migrasi `0013`): `id` (uuid PK), `farmer_id` (FK → `farmers.id`, ON DELETE CASCADE), `name`, `location`, `area_ha` (numeric > 0), `commodity`, `ownership`, `coords`, `notes`, `created_at`. Index `(farmer_id, created_at)`; RLS aktif tanpa kebijakan. Disimpan lewat `saveLand`/`simpanLahan` (memeriksa `farmer_id` milik sesi) dan dibaca `getProfile`/`getFarmerProfile`.

**`farmer_plantings`** (migrasi `0037`): komoditas per lahan. `id`, `farmer_id`, `land_id` (FK → `farmer_lands.id`, cascade), `commodity`, `variety`, `planted_on` (migrasi `0038`), `cycle` (tidak dipakai lagi), `est_volume_kg`, unik `(land_id, commodity)`. Harga minimal tetap di `farmer_crops`, yang `est_volume_kg`-nya dihitung dari jumlah baris ini. `farmer_lands.commodity` tidak dipakai lagi.

**`buyers`**: `id` (bigint identity PK), `name` (unik), `type` (`pasar_induk`|`katering`|`restoran`), `admin2` (not null), `min_volume_kg`, `max_volume_kg`, `transport_cost_per_kg` (ASUMSI).

**`app_settings`**: `key` (PK), `value` (jsonb), `note`. Isi seed: `shrinkage_pct` 0.05, `wholesale_factor` 0.8, `spike_threshold` 0.2, `price_round_to` 500 (semuanya ASUMSI kecuali pembulatan).

**`weather_cache`**: `adm4_code` (PK), `fetched_at`, `payload` (jsonb).Dipakai oleh \tools/weather.ts`(T-011): satu baris per`adm4_code`, `payload` berisi hasil parse zod, TTL 3 jam.`.

### Agen (belum ditulis oleh kode)

**`prospect_searches`** (migrasi `0028`): `id`, `farmer_id`, `created_at`; RLS aktif. RPC `claim_prospect_search(p_farmer_id, p_limit)` (hanya `service_role`) mencatat satu pencarian Apify jika jatah hari WIB itu masih ada, lalu mengembalikan `true`; selain itu `false`.

**`offer_draft_calls`** (migrasi `0033`): `id`, `farmer_id`, `created_at`; RLS aktif. RPC `claim_offer_draft(p_farmer_id, p_limit)` (hanya `service_role`) membatasi panggilan Gemini untuk "Susun Pesan" per hari WIB.

**`agent_runs`**: `id` (uuid PK), `user_id`, `input_text` (not null), `parsed` (jsonb), `status` (CHECK in `running|awaiting_approval|completed|rejected|failed`), `error`, `created_at`, `updated_at`. Index `(user_id, created_at desc)` (migrasi `0027`). RPC `create_run_daily_limit(p_user_id, p_input_text, p_limit)` (migrasi `0027`, hanya `service_role`) mengunci per akun + hari WIB dengan advisory lock, menghitung run hari itu, lalu membuat run hanya jika masih di bawah batas; mengembalikan `NULL` bila batas tercapai.

**`agent_steps`** (audit log): `id` (bigint identity PK), `run_id` (FK → `agent_runs`, ON DELETE CASCADE), `seq` (int), `kind` (CHECK in `plan|tool_call|tool_result|message|approval`), `tool_name`, `args`, `result` (jsonb), `latency_ms`, `created_at`. Unik: `(run_id, seq)`.

**`offers`**: `id` (uuid PK), `run_id` (FK, cascade), `buyer_id` (FK → `buyers.id`), `commodity`, `volume_kg`, `price_per_kg`, `status` (CHECK in `draft|pending_approval|sent|cancelled`), `created_at`, `sent_at`. Index: `(run_id)`.

**`approvals`**: `id` (uuid PK), `run_id` (FK, cascade), `action`, `risk`, `params` (jsonb), `params_hash`, `status` (CHECK in `pending|approved|edited|rejected`), `decided_params`, `decided_at`, `created_at`. Index: `(run_id, status)`. Migrasi `0025` menambah RPC `decide_approval_tx`, yang mengubah approval, penawaran terkait, dan status run dalam satu transaksi; hanya `service_role` boleh memanggilnya. Migrasi `0039`: penolakan tetap berhasil walau penawaran sudah `ditolak` oleh trigger.

**`outbox`** (pengiriman SIMULASI): `id` (bigint identity PK), `offer_id` (FK → `offers`, cascade), `channel`, `payload` (jsonb), `sent_at`. Kolom offer_id unik (index outbox_offer_id_uniq, migrasi 0002): satu penawaran, satu pengiriman.

Migrasi `0041`: trigger `prospect_offers_cek_stok` menolak status `kesepakatan` yang melampaui stok (kunci per petani).

Keunikan `buyer_prospects`: `(farmer_id, name, location, commodity)` (migrasi `0036`, menggantikan kunci tanpa komoditas dari `0016`).

**`prospect_offers`** (migrasi `0020`, `0023`, `0026`; dipakai jalur prospek/agen): `id` (bigint identity PK), `farmer_id` (FK → `farmers`), `prospect_id` (FK → `buyer_prospects`), `commodity`, `volume_kg`, `price_per_kg`, `need_date`, `message`, `reply_message`, `counter_price`, `status` (CHECK in `persetujuan|disetujui|terkirim|negosiasi|kesepakatan|ditolak`), `approved_at`, `sent_at`, `is_current` (default true), `created_at`. Index unik parsial `(prospect_id, commodity) where is_current and status not in ('ditolak','kesepakatan')` (migrasi `0035`). `disetujui` + `approved_at` mencatat persetujuan; `terkirim` + `sent_at` hanya diisi lewat aksi manual petani (`tandaiTerkirimProspek`). Migrasi `0026` mengembalikan baris `terkirim` lama (yang belum pernah dikirim) menjadi `disetujui`.

## 4. ERD

```mermaid
erDiagram
  markets ||--o{ price_observations : "market_id"
  agent_runs ||--o{ agent_steps : "run_id (cascade)"
  agent_runs ||--o{ offers : "run_id (cascade)"
  agent_runs ||--o{ approvals : "run_id (cascade)"
  buyers ||--o{ offers : "buyer_id"
  offers ||--o{ outbox : "offer_id (cascade)"
  farmers ||--o{ farmer_lands : "farmer_id (cascade)"

  markets {
    bigint id PK
    text name
    text admin1
    text admin2
  }
  price_observations {
    bigint id PK
    date obs_date
    bigint market_id FK
    text admin2
    text commodity
    text level
    numeric price_idr
    text source
    date retrieved_on
  }
  farmers {
    uuid id PK
    text name
    text admin2
    text adm4_code
    numeric min_price_idr
  }
  farmer_lands {
    uuid id PK
    uuid farmer_id FK
    text name
    numeric area_ha
    text commodity
  }
  buyers {
    bigint id PK
    text name
    text admin2
    numeric min_volume_kg
    numeric max_volume_kg
    numeric transport_cost_per_kg
  }
  app_settings {
    text key PK
    jsonb value
  }
  weather_cache {
    text adm4_code PK
    jsonb payload
  }
  agent_runs {
    uuid id PK
    text status
    text input_text
  }
  agent_steps {
    bigint id PK
    uuid run_id FK
    int seq
    text kind
  }
  offers {
    uuid id PK
    uuid run_id FK
    bigint buyer_id FK
    text status
  }
  approvals {
    uuid id PK
    uuid run_id FK
    text action
    text params_hash
    text status
  }
  outbox {
    bigint id PK
    uuid offer_id FK
  }
```

`farmers`, `app_settings`, dan `weather_cache` tidak memiliki foreign key: hubungan dengan `price_observations`/`buyers` hanya lewat nilai teks `admin2` yang harus **sama persis** (huruf kapital, contoh `KOTA BANDUNG`, `TASIKMALAYA`). Pengecualian: `farmer_crops` dan `farmer_lands` memakai `farmer_id` (FK → `farmers.id`).

## 5. Izin (catatan penting)

Saat impor pertama, pemilik proyek menerima galat `permission denied for table markets`. Dua penyebab yang diusulkan: kunci salah jenis, atau peran `service_role` belum punya hak akses. **Tidak tercatat mana yang akhirnya memperbaiki** (impor berikutnya sukses). Jika perbaikannya berupa `GRANT`, pernyataan itu dijalankan manual dan **belum ada di migrasi**. Pernyataan yang diusulkan saat itu:

```sql
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
```

**NEEDS VERIFICATION:** apakah pernyataan ini dijalankan. Agar skema bisa dibuat ulang dari nol, simpan sebagai `supabase/migrations/0003_grants.sql` (aman dijalankan ulang). Lihat [TASKS.md](../development/TASKS.md).

## 6. Catatan operasional

- Seed (`seed.sql`) idempotent untuk `buyers`/`farmers` (`on conflict do nothing`), sehingga **tidak memperbarui** nilai yang sudah ada. `app_settings` memakai `on conflict do update`.
- Impor ulang harga menghapus semua baris `source = 'wfp_hdx'` lalu memasukkan ulang; sumber lain tidak tersentuh.
- Perubahan skema: **migrasi baru**, jangan edit `0001_init.sql`.
