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
    cls: "bg-[#161917] text-white border border-[#161917] shadow-[0_2px_6px_rgba(22,25,23,0.14)]",
    dot: "bg-[#3D8B40] ring-2 ring-[#3D8B40]/30",
  },
  disetujui: {
    label: "Belum Dikirim",
    cls: "bg-white border border-[#161917]/15 text-[#161917] shadow-[0_1px_3px_rgba(22,25,23,0.06)]",
    dot: "bg-[#27642A] ring-2 ring-[#3D8B40]/20",
  },
  terkirim: {
    label: "Menunggu Balasan",
    cls: "bg-[#3D8B40]/5 border border-[#3D8B40]/30 text-[#27642A] shadow-[0_1px_2px_rgba(39,100,42,0.06)]",
    dot: "bg-[#3D8B40] ring-2 ring-[#3D8B40]/20",
  },
  kesepakatan: {
    label: "Sepakat",
    cls: "bg-[#27642A] text-white border border-[#27642A] shadow-[0_2px_6px_rgba(39,100,42,0.22)]",
    dot: "bg-white ring-2 ring-white/25",
  },
  ditolak: {
    label: "Ditolak",
    cls: "bg-[#B3261E]/10 border border-[#B3261E]/25 text-[#B3261E]",
    dot: "bg-[#B3261E]",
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
    dot: "bg-[#161917]",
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
    dot: "bg-[#27642A]",
  },
  {
    value: "kesepakatan",
    label: "Sepakat",
    judul: "Lanjut ke Jadwal & Pengiriman",
    dot: "bg-[#3D8B40]",
  },
  {
    value: "ditolak",
    label: "Ditolak",
    judul: "Penawaran yang ditolak atau dibatalkan",
    dot: "bg-[#B3261E]",
  },
  {
    value: "semua",
    label: "Semua",
    judul: "Semua penawaran, termasuk yang ditolak",
    dot: "bg-[#161917]",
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
