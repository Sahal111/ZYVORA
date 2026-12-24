# DATABASE.md

> Terakhir diperbarui: 23 Desember 2026.
> **Sumber kebenaran skema:** `supabase/migrations/0001_init.sql` (11 tabel, sudah dijalankan di Supabase pemilik proyek; terbukti dari kueri yang mengembalikan data dan impor sukses). Perubahan sesudahnya: supabase/migrations/0002_outbox_unique_offer.sql (index unik outbox.offer_id, dijalankan 21 Des 2026); supabase/migrations/0003_farmers_user_unique.sql (index unik parsial `farmers(user_id)`, dijalankan 23 Des 2026). ; `0004_send_offer_tx.sql` (fungsi `send_offer_tx`, 23 Des 2026); `0005_real_farmers.sql` (petani nyata, tabel `farmer_crops`, kolom kontak dan consent buyer, 23 Des 2026); `0006_list_price_commodities.sql` (fungsi `list_price_commodities`, 24 Des 2026); `0007_save_farmer_profile.sql` (fungsi `save_farmer_profile`, 24 Des 2026).
> Terkait: [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) | [DATA.md](DATA.md)

## 1. Engine dan akses

- PostgreSQL (Supabase, paket FREE, proyek "ZYVORA").
- Akses aplikasi: server/skrip dengan **Secret key** (melewati RLS).
- **RLS aktif di ke-11 tabel, tanpa satu pun kebijakan.** Akibatnya kunci publik/anon tidak bisa membaca atau menulis apa pun. Disengaja (DEC-012).
- Migrasi dijalankan manual di SQL Editor.

## 2. Isi data saat ini

| Tabel | Baris | Bukti |
|---|---|---|
| `price_observations` | 345.339 (27 komoditas, 2016-07-15 sampai 2026-11-15) | keluaran impor 24 Des 2026 dan `select count(*)`; menggantikan 3.451 baris cabai sebelumnya |
| `markets` | 222 | keluaran impor 24 Des 2026 |
| `buyers` | 8 (seed, sintetis) | keluaran `npm run demo` memakai pembeli dummy |
| `farmers` | 1 (seed): "Pak Dedi (dummy)", ditambah petani nyata yang mendaftar sendiri (`is_real = true`) | seed dan `save_farmer_profile` |
| `farmer_crops` | satu baris per komoditas per petani | ditulis oleh `save_farmer_profile` |
| `app_settings` | 4 (seed) | idem |
| `agent_runs`, `agent_steps`, `offers`, `approvals`, `outbox` | berisi data uji dummy dari `npm run agent` (21 Des 2026) | ditulis oleh `runner.ts`, `approvals.ts`, `tools/offers.ts`. Bersihkan dengan `delete from agent_runs;` (cascade ke tabel lainnya) |
| `weather_cache` | 1 baris (`32.06.24.2002`, Desa Singaparna) | ditulis oleh `tools/weather.ts` (upsert per `adm4_code`); TTL 3 jam |

**Sinkron dengan seed (20 Des 2026):** `farmers.min_price_idr` = 50000 dan `farmers.adm4_code` = `32.06.24.2002` untuk "Pak Dedi (dummy)". Keduanya diisi manual lewat `UPDATE` (terbukti dari kueri `select name, adm4_code, min_price_idr from farmers`), dan `supabase/seed.sql` kini memuat nilai yang sama. Lihat DEC-011 dan DEC-020.

## 3. Tabel

### Data harga
**`markets`**: `id` (bigint identity, PK), `name` (text, not null), `admin1` (text), `admin2` (text), `latitude`, `longitude` (double precision). Unik: `(name, admin2)`.

**`price_observations`**: `id` (bigint identity, PK), `obs_date` (date, not null), `market_id` (FK → `markets.id`), `admin1`, `admin2` (text), `commodity` (text, not null), `level` (text, not null; CHECK in `retail|wholesale|producer`), `price_idr` (numeric, not null; CHECK > 0), `unit` (text, default `KG`), `priceflag` (text: `actual`/`aggregate`), `source` (text, not null: `wfp_hdx` | `bapanas` | `pihps_manual`), `retrieved_on` (date).
Index: `(commodity, admin2, obs_date)`, `(source)`.

### Data sintetis dan pengaturan
**`farmers`**: `id` (uuid PK), `user_id` (uuid; tautan ke akun Supabase Auth, unik bila terisi sejak migrasi 0003), `name` (tidak lagi unik sejak migrasi 0005; identitas adalah `id`), `admin1`, `admin2` (not null), `village` (teks bebas), `phone`, `adm4_code` (kode wilayah BMKG, opsional; `32.06.24.2002` pada petani demo), `min_price_idr` (numeric, kini boleh null; hanya sisa petani demo, harga minimal sebenarnya per komoditas di `farmer_crops`), `is_real` (boolean), `consent_at` (waktu persetujuan penyimpanan data, diisi saat profil pertama dibuat dan tidak diubah oleh pembaruan berikutnya).

**`farmer_crops`** (migrasi 0005): `id`, `farmer_id` (FK → `farmers`, cascade), `commodity`, `est_volume_kg`, `min_price_idr` (> 0), unik `(farmer_id, commodity)`. RLS aktif.

**`buyers`**: `id` (bigint identity PK), `name` (unik), `type` (`pasar_induk`|`katering`|`restoran`), `admin2` (not null), `min_volume_kg`, `max_volume_kg`, `transport_cost_per_kg` (ASUMSI). Sejak migrasi 0005 ditambah `email`, `whatsapp`, `is_real`, `consent_at`, `consent_note` (belum terisi untuk buyer mana pun; lihat T-050).

**Fungsi `list_price_commodities()`** (migrasi 0006): mengembalikan komoditas berbeda dari `price_observations`, dipakai validasi opsi tool dan formulir profil. Hanya `service_role`.

**Fungsi `save_farmer_profile(p_user_id, p_profile, p_crops)`** (migrasi 0007): membuat petani (`is_real = true`, `consent_at = now()`) atau memperbarui profilnya, lalu mengganti seluruh baris `farmer_crops`, semuanya dalam satu transaksi. Hanya `service_role`.

**`app_settings`**: `key` (PK), `value` (jsonb), `note`. Isi seed: `shrinkage_pct` 0.05, `wholesale_factor` 0.8, `spike_threshold` 0.2, `price_round_to` 500 (semuanya ASUMSI kecuali pembulatan).

**`weather_cache`**: `adm4_code` (PK), `fetched_at`, `payload` (jsonb).Dipakai oleh \tools/weather.ts` (T-011): satu baris per `adm4_code`, `payload` berisi hasil parse zod, TTL 3 jam.`.

### Agen (ditulis oleh runner, approvals, offers)
**`agent_runs`**: `id` (uuid PK), `user_id`, `input_text` (not null), `parsed` (jsonb), `status` (CHECK in `running|awaiting_approval|completed|rejected|failed`), `error`, `created_at`, `updated_at`.

**`agent_steps`** (audit log): `id` (bigint identity PK), `run_id` (FK → `agent_runs`, ON DELETE CASCADE), `seq` (int), `kind` (CHECK in `plan|tool_call|tool_result|message|approval`), `tool_name`, `args`, `result` (jsonb), `latency_ms`, `created_at`. Unik: `(run_id, seq)`.

**`offers`**: `id` (uuid PK), `run_id` (FK, cascade), `buyer_id` (FK → `buyers.id`), `commodity`, `volume_kg`, `price_per_kg`, `status` (CHECK in `draft|pending_approval|sent|cancelled`), `created_at`, `sent_at`. Index: `(run_id)`.

**`approvals`**: `id` (uuid PK), `run_id` (FK, cascade), `action`, `risk`, `params` (jsonb), `params_hash`, `status` (CHECK in `pending|approved|edited|rejected`), `decided_params`, `decided_at`, `created_at`. Index: `(run_id, status)`.

**`outbox`** (pengiriman SIMULASI): `id` (bigint identity PK), `offer_id` (FK → `offers`, cascade), `channel`, `payload` (jsonb), `sent_at`. Kolom offer_id unik (index outbox_offer_id_uniq, migrasi 0002): satu penawaran, satu pengiriman.

**Fungsi `send_offer_tx`** (migrasi `0004_send_offer_tx.sql`): mengubah `offers.status` dari `draft` ke `sent` dan menulis `outbox` dalam satu transaksi. Update hanya berhasil bila penawaran masih `draft` dan pembeli, komoditas, volume, serta harganya sama dengan argumen; selain itu galat `offer_changed_or_not_draft` dan seluruhnya batal. Hak eksekusi hanya untuk `service_role`.

## 4. ERD

```mermaid
erDiagram
  markets ||--o{ price_observations : "market_id"
  agent_runs ||--o{ agent_steps : "run_id (cascade)"
  agent_runs ||--o{ offers : "run_id (cascade)"
  agent_runs ||--o{ approvals : "run_id (cascade)"
  buyers ||--o{ offers : "buyer_id"
  offers ||--o{ outbox : "offer_id (cascade)"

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

`farmers`, `app_settings`, dan `weather_cache` tidak memiliki foreign key: hubungan dengan `price_observations`/`buyers` hanya lewat nilai teks `admin2` yang harus **sama persis** (huruf kapital, contoh `KOTA BANDUNG`, `TASIKMALAYA`).

## 5. Izin (catatan penting)

Saat impor pertama, pemilik proyek menerima galat `permission denied for table markets`. Dua penyebab yang diusulkan: kunci salah jenis, atau peran `service_role` belum punya hak akses. **Tidak tercatat mana yang akhirnya memperbaiki** (impor berikutnya sukses). Jika perbaikannya berupa `GRANT`, pernyataan itu dijalankan manual dan **belum ada di migrasi**. Pernyataan yang diusulkan saat itu:

```sql
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
```

**NEEDS VERIFICATION:** apakah pernyataan ini dijalankan. Agar skema bisa dibuat ulang dari nol, simpan sebagai migrasi baru bernomor berikutnya (mis. `0003_grants.sql`) (aman dijalankan ulang). Lihat [TASKS.md](../development/TASKS.md).

## 6. Catatan operasional

- Seed (`seed.sql`) idempotent untuk `buyers`/`farmers` (`on conflict do nothing`), sehingga **tidak memperbarui** nilai yang sudah ada. `app_settings` memakai `on conflict do update`.
- Impor ulang harga menghapus semua baris `source = 'wfp_hdx'` lalu memasukkan ulang; sumber lain tidak tersentuh.
- Perubahan skema: **migrasi baru**, jangan edit `0001_init.sql`.

## 7. Keterbatasan skema aktual

| Tabel | Keterbatasan |
|---|---|
| `buyers` | Kolom kontak dan consent ada (0005) tetapi kosong; tanpa status, sumber, evidence; 8 baris dummy, bukan buyer aktif |
| `outbox` (tambahan) | Belum ada kolom status provider, `provider_id`, dan galat; ditambahkan di migrasi `0008` pada T-049 |
| `offers` | Tanpa `harvest_id`/`demand_id`; status `pending_approval` tidak dipakai kode; tanpa negosiasi |
| `approvals` | `run_id NOT NULL`; tanpa aktor atau idempotency key |
| `outbox` | Satu baris per offer; `sent_at NOT NULL` tidak mewakili antrean; tanpa status provider/retry |
| `farmers.user_id`, `agent_runs.user_id` | Dipakai sejak T-032: `farmers.user_id` menautkan akun login ke petani; `agent_runs.user_id` menyimpan pemilik run dari sesi |

RLS tanpa kebijakan **bukan** pengganti otorisasi aplikasi karena server memakai Secret key.

## 8. Rancangan evolusi (PROPOSED, **belum ada di database**)

| Kelompok | Tabel usulan |
|---|---|
| Buyer Network | `buyer_prospects`, `buyer_insights`, `buyer_verifications`, `buyer_members`, `buyer_invitations` (token di-hash), `buyer_relationship_events` |
| Supply-demand | `harvests`, `demands`, `demand_matches`, `allocations` |
| Transaksi | `negotiation_events` (append-only), `agreements`, `fulfillment_events` |
| Komunikasi | `communication_threads`, `messages` (idempotency key unik) |

Kolom rinci: [RENCANA.md](../../RENCANA.md) bagian 27.

**Perubahan tabel lama yang diusulkan:** `buyers` (status, `record_kind`, sumber, kontak); `offers` (relasi panen/demand, status tambahan secara aditif); `approvals` (generalisasi atau tabel baru, O-9); `outbox` (O-10).

**Aturan:** check constraint untuk volume tidak negatif dan status; index FK/status/tanggal; RLS aktif tanpa kebijakan permisif; kepemilikan diperiksa server. RPC/transaksi untuk konfirmasi demand, `allocate_supply` (mengunci baris panen dan demand), pelepasan alokasi, persetujuan agreement, fulfillment, dan antrean pesan. RPC tidak dibuka untuk `anon`.

**Strategi migrasi `0003+`:** (1) verifikasi skema live sama dengan berkas; (2) lifecycle/prospect/evidence + seed sintetis; (3) panen, demand, matching, alokasi + RPC; (4) negosiasi, agreement, fulfillment; (5) approval umum, komunikasi, invitation/member. Jangan mengedit `0001`/`0002`; jangan drop kolom sebelum dependensinya pindah.

## Tabel `market_analyses` (migrasi 0008)

Riwayat analisis pasar per petani: `farmer_id`, `commodity`, `region`, `retail_price`, `price_date` (keduanya diisi server), `note`, `created_at`. RLS aktif tanpa kebijakan.
