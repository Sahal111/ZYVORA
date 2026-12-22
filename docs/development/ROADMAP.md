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
| 2. Antarmuka dan keamanan | 23-30 Des | Login/ownership, route API, UI tersambung, `sendOffer` transaksional. Proposal paralel | UI mock saja |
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
| 0. Stabilisasi, keamanan, kontrak domain | Auth, ownership, route, transaksi kirim, baseline hijau, desain approval dan skema | Fondasi wajib sebelum API dibuka |
| 1. Buyer Network dan supply/demand | Lifecycle, evidence, panen, demand, matching, alokasi atomik | Fase 0 |
| 2. Discovery dan Hybrid Outreach (**simulasi**) | Discovery, Buyer Intelligence, Direct Outreach, Invitation, riwayat | Fase 1 |
| 3. Buyer Portal | Undangan, akun, konfirmasi demand, respons penawaran, agreement awal | Fase 1 dan fondasi keamanan |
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

1. **Alur agen + gerbang persetujuan** (bobot 25% Preliminary, 30% demo Final).
2. **Stabilitas dan deployment** (20% fungsionalitas; juri menguji tautan sendiri).
3. **Dokumen dan video** (proposal, README, video; format salah bisa dikenai pengurangan poin).
4. UI/UX dan poster (10%).
5. Fitur tambahan (BAPANAS, `confirm_deal`): hanya jika semuanya selesai.
