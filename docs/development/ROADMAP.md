# ROADMAP.md

> Terakhir diperbarui: 23 Desember 2026.
> Label: **FAKTA** (tanggal resmi lomba), **USULAN** (jadwal internal yang diusulkan; secara umum diterima pemilik proyek, tetapi belum dikonfirmasi per tahap), **IDE** (belum disepakati, di luar komitmen lomba).
> Terkait: [TASKS.md](TASKS.md) | [COMPETITION.md](../COMPETITION.md) | [PROJECT.md](../../PROJECT.md)

## 1. Batas waktu resmi (FAKTA)

| Peristiwa | Tanggal (WIB) |
|---|---|
| Penutupan pendaftaran reguler | 4 Januari 2027 |
| **Deadline unggah karya** (kode dikunci) | **6 Januari 2027, 23.59** |
| Seleksi Preliminary / pengumuman 5 finalis | 7-10 Jan / 11 Jan 2027 |
| Deadline pitch deck Final | 16 Januari 2027 |
| Presentasi Final (Zoom) | 17 Januari 2027 |
| Pengumuman juara / Awarding offline | 20 Jan / 30 Jan 2027 |

Rincian: [COMPETITION.md](../COMPETITION.md).

## 2. Tahapan (USULAN)

| Fase | Tanggal | Isi | Status |
|---|---|---|---|
| 0. Fondasi | 20 Des | Skema, seed, impor, hitungan murni, tool baca, dokumentasi | **Selesai** (lebih cepat dari usulan awal, yang menjadwalkan 22-23 Des) |
| 1. Inti agen | 21-27 Des | Registri, cuaca, runner, gerbang, simulasi, audit, handler API | **Sebagian besar selesai**; route Next.js belum |
| 2. Antarmuka dan keamanan | 23-30 Des | Autentikasi dasar dan otorisasi/kepemilikan (T-032a, T-032b), `sendOffer` transaksional (T-034), registrasi petani nyata dan profil (T-044), data multi-komoditas (T-047), batas run harian (T-048), route API dan UI tersambung (T-017), email nyata terbatas (T-049). RBAC multi-peran (T-043) tidak termasuk | T-032a, T-034, T-047, T-048 selesai. Registrasi dan profil sudah di kode, menunggu uji browser. Dasbor masih data contoh; belum ada route API; email nyata belum dibuat |
| 3. Stabilisasi | 31 Des-3 Jan | Deploy, uji berulang, skenario gagal, README, dokumen lomba | Belum |
| 4. Freeze dan rekam | 4 Jan | Kode dibekukan; video satu take | Belum |
| 5. Unggah | 5 Jan (cadangan 6 Jan) | Unggah semua berkas | Belum |
| 6. Final (jika lolos) | 11-17 Jan | Pitch deck (15 slide), video cadangan, latihan demo 10 menit + tanya jawab | Bersyarat |

**Aturan pemangkasan:** jika tertinggal pada 27 Des, pangkas UI dan fitur tambahan, **bukan alur agen**.

## 3. Target

### Jangka pendek (Competition MVP)
Alur agen + persetujuan + audit dari browser, login demo, outbox simulasi, deploy, dokumen lomba.

### Jangka panjang (Product Vision, PROPOSED; bukan komitmen lomba)

| Fase | Isi | Syarat lanjut |
|---|---|---|
| 0. Stabilisasi, keamanan, kontrak domain | Autentikasi dasar, otorisasi dan kepemilikan, route, transaksi kirim, baseline hijau, desain approval dan skema | Fondasi wajib sebelum API dibuka |
| 1. Buyer Network dan supply/demand | Lifecycle buyer, prospect, evidence (T-036); manajemen panen (T-045); demand dan konfirmasi (T-046); matching dan alokasi atomik (T-037) | Fase 0 |
| 2. Discovery dan Hybrid Outreach (**simulasi**) | Discovery, Buyer Intelligence, Direct Outreach, Invitation, riwayat | Fase 1 |
| 3. Buyer Portal | RBAC multi-peran (T-043), undangan, akun, konfirmasi demand, respons penawaran, agreement awal | Fase 1 dan fondasi keamanan |
| 4. Live dan hardening | Email/WhatsApp live, webhook, consent/opt-out, negosiasi penuh, fulfillment, CI, observability | Fase 2 dan 3, plus izin eksplisit (O-18) |

Arah lain yang masih IDE: harga produsen/grosir, komoditas dan wilayah lain, riwayat harga lebih panjang.

## 4. Ketergantungan antar fitur

```mermaid
flowchart LR
  A["Verifikasi BMKG (T-010)"] --> B["Tool cuaca (T-011)"]
  C["Verifikasi Gemini (T-013)"] --> E
  D["Registri tool + zod (T-012)"] --> E["Agent runner (T-014)"]
  D --> B
  E --> F["Gerbang + send_offer (T-015)"]
  F --> G["API (T-016)"]
  G --> H["UI (T-017)"]
  H --> I["Deploy (T-018)"]
  I --> J["Video + dokumen (T-022, T-023)"]
  J --> K["Unggah (T-024)"]
```

Diagram di atas untuk Competition MVP. Product Vision: Fase 0 → 1 → {2, 3} → 4.

## 5. Prioritas

Prioritas dilihat dari dua sudut pandang yang tidak boleh dicampur. Rincian per tugas ada di [TASKS.md](TASKS.md) bagian 3.

### 5.1 Competition Priority (yang diperlukan untuk demonstrasi lomba)

1. **Fondasi keamanan dasar:** autentikasi dasar dan otorisasi/kepemilikan (T-032a, T-032b), `sendOffer` transaksional (T-034), dan baseline uji hijau (T-033). Syarat sebelum route API dibuka.
2. **Alur agen + gerbang persetujuan tersambung ke browser (T-017)** (bobot 25% Preliminary, 30% demo Final). Tanpa T-017 alur itu tidak dapat didemonstrasikan.
3. **Stabilitas dan deployment** (20% fungsionalitas; juri menguji tautan sendiri).
4. **Dokumen dan video** (proposal, README, video; format salah bisa dikenai pengurangan poin).
5. UI/UX dan poster (10%).
6. Fitur tambahan (BAPANAS, `confirm_deal`, irisan Buyer Network, panen, demand, dan matching): hanya jika semuanya selesai. Lingkup final Competition MVP masih OPEN (O-19).

Aturan pemangkasan: jika waktu kurang, pangkas UI dan fitur tambahan, bukan alur agen dan gerbang persetujuan. Panen dan matching tidak wajib untuk demonstrasi lomba, tetapi itu tidak menurunkan kepentingannya bagi produk.

### 5.2 Product Priority (urutan pengembangan menurut visi jangka panjang)

1. **Fondasi identitas dan keamanan** (autentikasi dasar, otorisasi dan kepemilikan). Setiap fitur yang menyimpan data per pengguna bergantung padanya.
2. **Inti alur produk:** Buyer Network dan lifecycle buyer sebagai pusat ekosistem (T-036, DEC-032), lalu manajemen panen (T-045), demand dan konfirmasi kebutuhan buyer (T-046), dan matching dengan alokasi atomik (T-037). Ini jalur utama supply ke demand ke matching, sehingga dinilai berdasarkan kepentingannya bagi alur produk, bukan berdasarkan jadwal lomba. Urutan ketergantungan: T-036 dan T-045 lebih dulu, lalu T-046 (butuh buyer dari T-036), lalu T-037 (butuh T-036, T-045, dan T-046). Prio Produk P0 untuk T-036, T-037, T-045, dan T-046 ditetapkan pemilik pada 23 Des 2026; demand terkonfirmasi adalah prasyarat buyer `active` dan matching.
3. Discovery, Buyer Intelligence, dan Direct Outreach/Invitation dalam mode simulasi (T-038, T-039).
4. RBAC multi-peran (T-043, P1) dan Buyer Portal (T-040); registrasi petani nyata (T-044) setelah fondasi keamanan dan perlindungan data siap.
5. Negosiasi, agreement, fulfillment (T-041).
6. Email/WhatsApp live, webhook, consent/opt-out, CI, dan observability (T-042), hanya setelah syarat aktivasi di AGENTS.md terpenuhi dan pemilik memberi izin (O-18).
