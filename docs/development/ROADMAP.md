# ROADMAP.md

> Terakhir diperbarui: 20 Desember 2026.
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
| 1. Inti agen | 21-27 Des | Verifikasi BMKG/Gemini, registri tool + zod, cuaca, runner, **gerbang persetujuan**, `send_offer` simulasi, audit log; alur lengkap berjalan lewat API | Belum |
| 2. Antarmuka | 28-30 Des | Tiga halaman, kartu persetujuan, linimasa langkah. Mulai proposal paralel | Belum |
| 3. Stabilisasi | 31 Des-3 Jan | Deploy, uji alur berulang, skenario gagal, README final, akun demo; proposal, poster, surat orisinalitas | Belum |
| 4. Freeze dan rekam | 4 Jan | Kode dibekukan; rekam video satu take dari versi ter-deploy | Belum |
| 5. Unggah | 5 Jan (cadangan 6 Jan) | Unggah semua berkas; cek nama, ukuran, tautan | Belum |
| 6. Final (jika lolos) | 11-17 Jan | Pitch deck (15 slide), video cadangan, latihan demo 10 menit + tanya jawab | Bersyarat |

**Aturan pemangkasan:** jika tertinggal pada 27 Des, pangkas UI dan fitur tambahan, **bukan alur agen**.

## 3. Target

### Jangka pendek (sampai 27 Des)
Alur end-to-end berjalan lewat API: perintah → parse → tool (harga, tren, cuaca, pembeli) → peringkat → draf → **berhenti di gerbang** → persetujuan → `send_offer` simulasi → audit log.

### Jangka menengah (28 Des - 6 Jan)
Aplikasi ter-deploy dan stabil, tiga halaman, dokumen lomba lengkap, submit sebelum batas.

### Jangka panjang (setelah lomba; **IDE**, bukan komitmen)
- Harga tingkat produsen/grosir (BAPANAS) bila terverifikasi.
- Komoditas dan wilayah lain; riwayat harga lebih panjang agar prediksi musiman layak.
- Pengiriman nyata (WhatsApp/email) dengan persetujuan tetap di server.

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

## 5. Prioritas

1. **Alur agen + gerbang persetujuan** (bobot 25% Preliminary, 30% demo Final).
2. **Stabilitas dan deployment** (20% fungsionalitas; juri menguji tautan sendiri).
3. **Dokumen dan video** (proposal, README, video; format salah bisa dikenai pengurangan poin).
4. UI/UX dan poster (10%).
5. Fitur tambahan (BAPANAS, `confirm_deal`): hanya jika semuanya selesai.
