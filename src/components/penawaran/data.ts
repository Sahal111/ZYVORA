export type Status =
  | "persetujuan"
  | "disetujui"
  | "terkirim"
  | "kesepakatan"
  | "ditolak";

export type Tab = "semua" | Exclude<Status, "ditolak">;

export type FilterKategori = "semua" | Status;

export type Offer = {
  id: string;
  nomor: number;
  prospek: number;
  pembeli: string;
  phone: string | null;
  email: string | null;
  lokasiPembeli: string;
  komoditas: string;
  volume: number;
  harga: number;
  tanggalButuh: string;
  disetujui: string | null;
  dikirim: string | null;
  pengiriman: string | null;
  pesan: string;
  status: Status;
  hargaTawar: number | null;
  diterima: string | null;
};

export const formatRp = (n: number) =>
  "Rp" + Number(n || 0).toLocaleString("id-ID");

export const STATUS_META: Record<
  Status,
  { label: string; cls: string; dot: string }
> = {
  persetujuan: {
    label: "Menunggu Persetujuan",
    cls: "bg-[#121315] text-white border border-[#121315] shadow-[0_2px_6px_rgba(18,19,21,0.14)]",
    dot: "bg-[#57A530] ring-2 ring-[#57A530]/30",
  },
  disetujui: {
    label: "Belum Dikirim",
    cls: "bg-white border border-[#121315]/15 text-[#121315] shadow-[0_1px_3px_rgba(18,19,21,0.06)]",
    dot: "bg-[#3F7F20] ring-2 ring-[#57A530]/20",
  },
  terkirim: {
    label: "Menunggu Balasan",
    cls: "bg-[#57A530]/5 border border-[#57A530]/30 text-[#3F7F20] shadow-[0_1px_2px_rgba(63,127,32,0.06)]",
    dot: "bg-[#57A530] ring-2 ring-[#57A530]/20",
  },
  kesepakatan: {
    label: "Sepakat",
    cls: "bg-[#3F7F20] text-white border border-[#3F7F20] shadow-[0_2px_6px_rgba(63,127,32,0.22)]",
    dot: "bg-white ring-2 ring-white/25",
  },
  ditolak: {
    label: "Ditolak",
    cls: "bg-[#C62828]/10 border border-[#C62828]/25 text-[#C62828]",
    dot: "bg-[#C62828]",
  },
};

export const OPSI_KATEGORI: {
  value: FilterKategori;
  label: string;
  judul: string;
  dot: string;
}[] = [
  {
    value: "persetujuan",
    label: "Menunggu Persetujuan",
    judul: "Periksa draf, lalu setujui atau tolak",
    dot: "bg-[#121315]",
  },
  {
    value: "disetujui",
    label: "Belum Dikirim",
    judul: "Kirim pesan, lalu tandai sudah dikirim",
    dot: "bg-[#858585]",
  },
  {
    value: "terkirim",
    label: "Menunggu Balasan",
    judul: "Sepakat atau tolak",
    dot: "bg-[#3F7F20]",
  },
  {
    value: "kesepakatan",
    label: "Sepakat",
    judul: "Lanjut ke Jadwal & Pengiriman",
    dot: "bg-[#57A530]",
  },
  {
    value: "ditolak",
    label: "Ditolak",
    judul: "Penawaran yang ditolak atau dibatalkan",
    dot: "bg-[#C62828]",
  },
  {
    value: "semua",
    label: "Semua",
    judul: "Semua penawaran, termasuk yang ditolak",
    dot: "bg-[#121315]",
  },
];

export const TAHAP_NOMOR: Record<Status, number> = {
  persetujuan: 1,
  disetujui: 2,
  terkirim: 3,
  kesepakatan: 4,
  ditolak: 0,
};

// Tampilan status: setelah sepakat, label menunjukkan posisi barang.
export const metaPenawaran = (o: Offer) =>
  o.status !== "kesepakatan" || !o.pengiriman
    ? STATUS_META[o.status]
    : {
        ...STATUS_META.kesepakatan,
        label:
          o.pengiriman === "Selesai"
            ? "Selesai, Diterima Pembeli"
            : `Sepakat · ${o.pengiriman}`,
      };
