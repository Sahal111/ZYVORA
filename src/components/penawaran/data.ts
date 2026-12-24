// Data masih CONTOH dari template, belum dari database.
export type Status =
  | "draf" | "persetujuan" | "terkirim" | "negosiasi"
  | "kesepakatan" | "ditolak" | "kedaluwarsa" | "dibatalkan";

export type Tab = "semua" | "draf" | "persetujuan" | "terkirim" | "negosiasi" | "kesepakatan";

export type Offer = {
  id: string; pembeli: string; kontak: string; lokasiPembeli: string; verifikasi: string;
  komoditas: string; kualitas: string; volume: number; harga: number; biayaKirim: number;
  tanggal: string; status: Status; pembuat: string; jalur: string; kanal: string;
  asalPanen: string; syaratKirim: string; syaratBayar: string; catatan: string;
  riwayat: { waktu: string; teks: string }[];
  hargaBalasan?: number; syaratKirimBalasan?: string; saranAI?: string; dasarAI?: string; risikoAI?: string;
  statusKirim?: string; responsPembeli?: string; terakhirUpdate?: string;
  lokasiSerah?: string; jadwalSerah?: string; buktiSepakat?: string; statusPemenuhan?: string;
  pesanNegosiasi?: { pengirim: string; waktu: string; isi: string }[];
};

export const formatRp = (n: number) => "Rp" + Number(n || 0).toLocaleString("id-ID");

export const STATUS_META: Record<Status, { label: string; cls: string; dot: string }> = {
  draf: { label: 'Draf', cls: 'bg-light-surface-variant border border-line text-light-on-surface-variant', dot: 'bg-gray-heading-aa' },
  persetujuan: { label: 'Menunggu Persetujuan', cls: 'bg-green-forest text-white', dot: 'bg-green-primary' },
  terkirim: { label: 'Terkirim', cls: 'bg-white border border-light-primary/45 text-light-primary', dot: 'bg-light-primary' },
  negosiasi: { label: 'Negosiasi', cls: 'bg-green-olive text-white', dot: 'bg-green-primary' },
  kesepakatan: { label: 'Kesepakatan', cls: 'bg-green-primary/10 border border-light-primary/35 text-green-forest', dot: 'bg-light-primary' },
  ditolak: { label: 'Ditolak', cls: 'bg-price-down/10 border border-price-down/30 text-price-down', dot: 'bg-price-down' },
  kedaluwarsa: { label: 'Kedaluwarsa', cls: 'bg-light-surface-variant border border-line text-light-on-surface-variant', dot: 'bg-gray-heading-aa' },
  dibatalkan: { label: 'Dibatalkan', cls: 'bg-light-surface-variant border border-line text-light-on-surface-variant line-through', dot: 'bg-gray-heading-aa' }
};

export const PENAWARAN_AWAL: Offer[] = [
  {
    id: '#OFF-0014',
    pembeli: 'Distributor C · CV Tani Makmur',
    kontak: '+62 812-2340-8810',
    lokasiPembeli: 'Bandung, Jawa Barat',
    verifikasi: 'Terverifikasi Platform',
    komoditas: 'Tomat Sayur',
    kualitas: 'Grade A · Segar',
    volume: 200,
    harga: 12000,
    biayaKirim: 280000,
    tanggal: '23 Des 2026',
    status: 'persetujuan',
    pembuat: 'AI Agent',
    jalur: 'Buyer Network',
    kanal: 'Platform AgriTrade',
    asalPanen: 'Garut Blok B · Siap 25 Des 2026',
    syaratKirim: 'Pengiriman pagi hari, peti kayu ventilasi',
    syaratBayar: 'Lunas H+1 serah terima',
    dasarAI: 'Permintaan pasar Bandung naik +11% menjelang akhir pekan; CV Tani Makmur memiliki riwayat pembayaran tepat waktu 98%.',
    risikoAI: 'Harga solar naik tipis sehingga estimasi ongkos kirim Rp280rb dapat bergeser ±Rp35rb.',
    catatan: 'Menunggu persetujuan petani sebelum dikirim ke pembeli.',
    riwayat: [
      { waktu: '23 Des 2026 · 08:40', teks: 'AI Agent menyusun rekomendasi penawaran dari data panen Garut Blok B.' },
      { waktu: '23 Des 2026 · 08:45', teks: 'Masuk antrean Menunggu Persetujuan petani.' }
    ]
  },
  {
    id: '#OFF-0013',
    pembeli: 'Distributor A · PD Sumber Segar',
    kontak: '+62 811-9982-4412',
    lokasiPembeli: 'Tasikmalaya, Jawa Barat',
    verifikasi: 'Direct Outreach (Non-Platform)',
    komoditas: 'Cabai Rawit',
    kualitas: 'Grade A · Pedas Tinggi',
    volume: 500,
    harga: 40000,
    biayaKirim: 450000,
    tanggal: '22 Des 2026',
    status: 'terkirim',
    pembuat: 'AI Agent',
    jalur: 'Direct Outreach',
    kanal: 'WhatsApp Bisnis',
    statusKirim: 'Terkirim ke WhatsApp (+62 811-9982-4412)',
    responsPembeli: 'Belum ada balasan · Dibaca 09:02 WIB',
    terakhirUpdate: '23 Des 2026 · 09:02',
    asalPanen: 'Garut Blok A · Siap 24 Des 2026',
    syaratKirim: 'Karung jaring 25 kg, armada pickup',
    syaratBayar: 'DP 30% saat muat, 70% saat tiba',
    catatan: 'Penawaran disetujui petani Budi Santoso pada 22 Des 2026 pukul 16:10.',
    riwayat: [
      { waktu: '22 Des 2026 · 16:10', teks: 'Petani menyetujui penawaran #OFF-0013.' },
      { waktu: '22 Des 2026 · 16:12', teks: 'Penawaran dikirim via WhatsApp (Direct Outreach).' },
      { waktu: '23 Des 2026 · 09:02', teks: 'Pesan terbaca oleh penerima; menunggu respons harga/jadwal.' }
    ]
  },
  {
    id: '#OFF-0012',
    pembeli: 'Distributor A · Pasar Induk Caringin',
    kontak: '+62 813-2201-7745',
    lokasiPembeli: 'Bandung, Jawa Barat',
    verifikasi: 'Terverifikasi Platform',
    komoditas: 'Cabai Rawit Merah',
    kualitas: 'Grade A · Petik Pagi',
    volume: 500,
    harga: 40000,
    hargaBalasan: 38000,
    biayaKirim: 520000,
    tanggal: '21 Des 2026',
    status: 'negosiasi',
    pembuat: 'Manual Petani',
    jalur: 'Buyer Network',
    kanal: 'Platform AgriTrade',
    asalPanen: 'Garut Blok A · Siap 24 Des 2026',
    syaratKirim: 'Tiba sebelum 04:00 WIB di Lapak B-14',
    syaratKirimBalasan: 'Pembeli minta tiba pukul 03:00 WIB & DP 25%',
    syaratBayar: 'Transfer tunai saat bongkar muat',
    saranAI: 'Harga Rp38.000/kg masih memberi margin bersih +18% di atas HPP Garut. Anda dapat menerima Rp38.000/kg atau mengajukan titik tengah Rp39.000/kg.',
    catatan: 'Pembeli mengajukan counter-offer Rp38.000/kg untuk 500 kg.',
    pesanNegosiasi: [
      { pengirim: 'Petani (Budi)', waktu: '21 Des · 10:15', isi: 'Penawaran awal 500 kg Cabai Rawit Merah di Rp40.000/kg, kualitas petik pagi.' },
      { pengirim: 'Distributor A', waktu: '22 Des · 14:20', isi: 'Kami siap ambil penuh 500 kg jika harga bisa Rp38.000/kg dan tiba pukul 03:00 WIB.' }
    ],
    riwayat: [
      { waktu: '21 Des 2026 · 10:15', teks: 'Penawaran awal Rp40.000/kg dikirim oleh petani.' },
      { waktu: '22 Des 2026 · 14:20', teks: 'Pembeli mengirim balasan negosiasi Rp38.000/kg.' }
    ]
  },
  {
    id: '#OFF-0011',
    pembeli: 'Distributor B · UD Berkah Bumi',
    kontak: '+62 818-0921-3340',
    lokasiPembeli: 'Cirebon, Jawa Barat',
    verifikasi: 'Direct Outreach (Non-Platform)',
    komoditas: 'Bawang Merah',
    kualitas: 'Grade B · Kering Askip',
    volume: 300,
    harga: 30000,
    hargaBalasan: 28500,
    biayaKirim: 420000,
    tanggal: '20 Des 2026',
    status: 'negosiasi',
    pembuat: 'AI Agent',
    jalur: 'Direct Outreach',
    kanal: 'WhatsApp Bisnis',
    asalPanen: 'Garut Blok C · Siap 25 Des 2026',
    syaratKirim: 'Waring 30 kg, pengiriman darat',
    syaratKirimBalasan: 'Jadwal mundur 1 hari ke 26 Des 2026',
    syaratBayar: 'DP 40% sebelum kirim',
    saranAI: 'Harga Rp28.500/kg masih berada di atas rata-rata lelang lokal (Rp27.200/kg).',
    catatan: 'Sedang negosiasi penyesuaian jadwal kirim dan harga Rp28.500/kg.',
    pesanNegosiasi: [
      { pengirim: 'AI Agent (atas persetujuan)', waktu: '20 Des · 11:00', isi: 'Penawaran 300 kg Bawang Merah Rp30.000/kg.' },
      { pengirim: 'UD Berkah Bumi', waktu: '21 Des · 17:45', isi: 'Bisa di Rp28.500/kg untuk kirim tanggal 26 Des?' }
    ],
    riwayat: [
      { waktu: '20 Des 2026 · 11:00', teks: 'Penawaran dikirim melalui WhatsApp.' },
      { waktu: '21 Des 2026 · 17:45', teks: 'Pembeli membalas dengan harga Rp28.500/kg.' }
    ]
  },
  {
    id: '#OFF-0010',
    pembeli: 'PT Segar Nusantara',
    kontak: '+62 21-5590-2211',
    lokasiPembeli: 'Jakarta Selatan',
    verifikasi: 'Terverifikasi Platform',
    komoditas: 'Kentang Granola',
    kualitas: 'Grade A · Ukuran Super',
    volume: 1000,
    harga: 16000,
    biayaKirim: 1100000,
    tanggal: '18 Des 2026',
    status: 'kesepakatan',
    pembuat: 'AI Agent',
    jalur: 'Buyer Network',
    kanal: 'Platform AgriTrade',
    asalPanen: 'Garut Blok A · Gudang Cikajang',
    lokasiSerah: 'Gudang PT Segar Nusantara, Pasar Minggu, Jakarta',
    jadwalSerah: '25 Des 2026 · 07:00 WIB',
    syaratKirim: 'Karung 50 kg berlabel grade',
    syaratBayar: 'DP 50% terbayar · Pelunasan H+2',
    buktiSepakat: 'Berita Acara Kesepakatan #BA-0010 disetujui kedua pihak (19 Des 2026)',
    statusPemenuhan: 'Menunggu penjadwalan armada di Jadwal & Pengiriman',
    catatan: 'Kesepakatan final Rp16.000/kg untuk 1.000 kg.',
    riwayat: [
      { waktu: '18 Des 2026 · 09:30', teks: 'Penawaran disetujui & dikirim.' },
      { waktu: '19 Des 2026 · 13:15', teks: 'Kedua pihak menyetujui harga akhir Rp16.000/kg.' }
    ]
  },
  {
    id: '#OFF-0009',
    pembeli: 'Koperasi Agro Priangan',
    kontak: '+62 821-1145-9080',
    lokasiPembeli: 'Sumedang, Jawa Barat',
    verifikasi: 'Direct Outreach (Non-Platform)',
    komoditas: 'Cabai Merah Keriting',
    kualitas: 'Grade A',
    volume: 400,
    harga: 36000,
    biayaKirim: 350000,
    tanggal: '23 Des 2026',
    status: 'draf',
    pembuat: 'Manual Petani',
    jalur: 'Direct Outreach',
    kanal: 'WhatsApp Bisnis',
    asalPanen: 'Garut Blok A · Siap 27 Des 2026',
    syaratKirim: 'Kirim pagi dari kebun Garut',
    syaratBayar: 'Tunai saat serah terima',
    catatan: 'Draf masih disusun petani; belum diajukan ke persetujuan atau dikirim.',
    riwayat: [
      { waktu: '23 Des 2026 · 07:50', teks: 'Draf dibuat oleh Budi Santoso.' }
    ]
  },
  {
    id: '#OFF-0008',
    pembeli: 'CV Pangan Mandiri',
    kontak: '+62 812-8871-0023',
    lokasiPembeli: 'Bekasi, Jawa Barat',
    verifikasi: 'Terverifikasi Platform',
    komoditas: 'Bawang Daun',
    kualitas: 'Grade A',
    volume: 150,
    harga: 14000,
    biayaKirim: 260000,
    tanggal: '15 Des 2026',
    status: 'ditolak',
    pembuat: 'Manual Petani',
    jalur: 'Buyer Network',
    kanal: 'Platform AgriTrade',
    asalPanen: 'Garut Blok B',
    syaratKirim: 'Keranjang plastik',
    syaratBayar: 'Transfer H+1',
    catatan: 'Ditolak pembeli karena kuota mingguan gudang Bekasi sudah penuh.',
    riwayat: [
      { waktu: '15 Des 2026 · 10:00', teks: 'Penawaran dikirim.' },
      { waktu: '16 Des 2026 · 09:10', teks: 'Ditolak pembeli (stok gudang penuh).' }
    ]
  },
  {
    id: '#OFF-0007',
    pembeli: 'UD Sentosa Jaya',
    kontak: '+62 857-2231-9011',
    lokasiPembeli: 'Purwakarta, Jawa Barat',
    verifikasi: 'Direct Outreach (Non-Platform)',
    komoditas: 'Tomat Sayur',
    kualitas: 'Grade B',
    volume: 250,
    harga: 11000,
    biayaKirim: 310000,
    tanggal: '12 Des 2026',
    status: 'kedaluwarsa',
    pembuat: 'AI Agent',
    jalur: 'Direct Outreach',
    kanal: 'Email',
    asalPanen: 'Garut Blok C',
    syaratKirim: 'Peti kayu',
    syaratBayar: 'Tunai saat muat',
    catatan: 'Masa berlaku penawaran 72 jam telah berakhir tanpa respons pembeli.',
    riwayat: [
      { waktu: '12 Des 2026 · 08:00', teks: 'Penawaran dikirim via Email.' },
      { waktu: '15 Des 2026 · 08:00', teks: 'Status otomatis menjadi Kedaluwarsa.' }
    ]
  },
  {
    id: '#OFF-0006',
    pembeli: 'Pasar Tradisional Cikajang',
    kontak: '+62 852-9910-1200',
    lokasiPembeli: 'Garut, Jawa Barat',
    verifikasi: 'Direct Outreach (Non-Platform)',
    komoditas: 'Kentang Granola',
    kualitas: 'Grade B',
    volume: 300,
    harga: 15000,
    biayaKirim: 120000,
    tanggal: '10 Des 2026',
    status: 'dibatalkan',
    pembuat: 'Manual Petani',
    jalur: 'Direct Outreach',
    kanal: 'WhatsApp Bisnis',
    asalPanen: 'Garut Blok A',
    syaratKirim: 'Diambil pembeli di lahan',
    syaratBayar: 'Tunai di tempat',
    catatan: 'Dibatalkan oleh petani karena stok dialihkan ke kontrak PT Segar Nusantara.',
    riwayat: [
      { waktu: '10 Des 2026 · 14:00', teks: 'Penawaran dibuat.' },
      { waktu: '11 Des 2026 · 08:30', teks: 'Dibatalkan oleh petani.' }
    ]
  }
];
