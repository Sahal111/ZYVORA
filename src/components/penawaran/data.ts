export type Status = "persetujuan" | "disetujui" | "terkirim" | "negosiasi" | "kesepakatan" | "ditolak";

export type Tab = "semua" | "persetujuan" | "disetujui" | "negosiasi" | "kesepakatan";

export type Offer = {
  id: string; nomor: number; prospek: number; pembeli: string; phone: string | null; email: string | null; lokasiPembeli: string;
  komoditas: string; volume: number; harga: number; tanggalButuh: string; disetujui: string | null; dikirim: string | null;
  pengiriman: string | null; pesan: string; status: Status; balasan: string | null; hargaTawar: number | null; diterima: string | null;
};

export const formatRp = (n: number) => "Rp" + Number(n || 0).toLocaleString("id-ID");

export const STATUS_META: Record<Status, { label: string; cls: string; dot: string }> = {
  persetujuan: { label: 'Menunggu Persetujuan', cls: 'bg-green-forest text-white', dot: 'bg-green-primary' },
  disetujui: { label: 'Pesan Belum Dikirim', cls: 'bg-white border border-light-primary/45 text-light-primary', dot: 'bg-light-primary' },
  terkirim: { label: 'Menunggu Balasan Pembeli', cls: 'bg-green-primary/10 border border-light-primary/35 text-green-forest', dot: 'bg-light-primary' },
  negosiasi: { label: 'Negosiasi Harga', cls: 'bg-green-olive text-white', dot: 'bg-green-primary' },
  kesepakatan: { label: 'Sepakat', cls: 'bg-green-primary/10 border border-light-primary/35 text-green-forest', dot: 'bg-light-primary' },
  ditolak: { label: 'Ditolak', cls: 'bg-price-down/10 border border-price-down/30 text-price-down', dot: 'bg-price-down' }
};


// Tampilan status: setelah sepakat, label menunjukkan posisi barang.
export const metaPenawaran = (o: Offer) =>
  o.status !== "kesepakatan" || !o.pengiriman
    ? STATUS_META[o.status]
    : { ...STATUS_META.kesepakatan, label: o.pengiriman === "Selesai" ? "Selesai, Diterima Pembeli" : `Sepakat · ${o.pengiriman}` };
