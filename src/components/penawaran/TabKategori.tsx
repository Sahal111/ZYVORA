import Link from "next/link";
import type { Offer, Tab } from "./data";
import { IkonTambah } from "./ikon";

// Urutan tab = urutan alur penawaran. Yang ditolak hanya ada di "Semua".
const TAB: [Tab, string, string][] = [
  ["persetujuan", "1. Menunggu Persetujuan", "Periksa draf, lalu setujui atau tolak"],
  ["disetujui", "2. Belum Dikirim", "Kirim pesan, lalu tandai sudah dikirim"],
  ["terkirim", "3. Menunggu Balasan", "Sepakat atau tolak"],
  ["kesepakatan", "4. Sepakat", "Lanjut ke Jadwal & Pengiriman"],
  ["semua", "Semua", "Semua penawaran, termasuk yang ditolak"],
];

export function TabKategori({ aktif, daftar, onPilih }: {
  aktif: Tab; daftar: Offer[]; onPilih: (t: Tab) => void;
}) {
  return (
    <section aria-label="Kategori Penawaran" className="rounded-card xl:rounded-full bg-light-surface-variant/90 border border-line p-1 shadow-[0_8px_24px_-10px_rgba(37,44,36,0.10)] flex flex-col xl:flex-row xl:items-center justify-between gap-xs">
      <div role="tablist" aria-label="Submenu Penawaran" className="flex flex-wrap items-center gap-xs flex-1 min-w-0">
        {TAB.map(([kunci, label, judul]) => (
          <button
            key={kunci}
            type="button"
            role="tab"
            aria-selected={aktif === kunci}
            data-tab={kunci}
            title={judul}
            onClick={() => onPilih(kunci)}
            className={`offer-tab-btn${aktif === kunci ? " is-active" : ""} rounded-full border border-transparent px-3 py-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold ${aktif === kunci ? "" : "text-light-on-surface-variant hover:text-light-on-surface hover:bg-white hover:shadow-[0_2px_8px_rgba(18,19,21,0.05)] "}transition-all`}
          >
            <span>{label}</span>
            <span className="offer-tab-count rounded-full bg-white border border-line px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none">
              {kunci === "semua" ? daftar.length : daftar.filter((o) => o.status === kunci).length}
            </span>
          </button>
        ))}
      </div>
      <Link href="/dasbor/jaringan-pembeli" id="btn-new-draft" className="group inline-flex items-center justify-center gap-sm rounded-full bg-light-on-surface hover:bg-green-forest text-light-on-primary font-body text-[11px] font-semibold pl-md pr-1 py-1 shadow-[0_4px_12px_rgba(18,19,21,0.14)] transition-colors shrink-0">
        <span>Buat Penawaran</span>
        <span className="w-6 h-6 rounded-full bg-green-primary text-white inline-flex items-center justify-center shrink-0 transition-transform group-hover:scale-105" aria-hidden="true">
          <IkonTambah />
        </span>
      </Link>
    </section>
  );
}
