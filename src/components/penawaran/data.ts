export type Status = "persetujuan" | "terkirim" | "negosiasi" | "kesepakatan" | "ditolak";

export type Tab = "semua" | Exclude<Status, "ditolak">;

export type Offer = {
  id: string; nomor: number; prospek: number; pembeli: string; phone: string | null; email: string | null; lokasiPembeli: string;
  komoditas: string; volume: number; harga: number; tanggalButuh: string; disetujui: string | null;
  pesan: string; status: Status; balasan: string | null; hargaTawar: number | null;
};

export const formatRp = (n: number) => "Rp" + Number(n || 0).toLocaleString("id-ID");

export const STATUS_META: Record<Status, { label: string; cls: string; dot: string }> = {
  persetujuan: { label: 'Menunggu Persetujuan', cls: 'bg-green-forest text-white', dot: 'bg-green-primary' },
  terkirim: { label: 'Disetujui', cls: 'bg-white border border-light-primary/45 text-light-primary', dot: 'bg-light-primary' },
  negosiasi: { label: 'Negosiasi', cls: 'bg-green-olive text-white', dot: 'bg-green-primary' },
  kesepakatan: { label: 'Kesepakatan', cls: 'bg-green-primary/10 border border-light-primary/35 text-green-forest', dot: 'bg-light-primary' },
  ditolak: { label: 'Ditolak', cls: 'bg-price-down/10 border border-price-down/30 text-price-down', dot: 'bg-price-down' }
};

