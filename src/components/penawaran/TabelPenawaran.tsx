"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { tabKirim } from "@/lib/jadwal";
import { tautanEmail, tautanWa } from "@/lib/kontak";
import {
  formatRp,
  metaPenawaran,
  type FilterKategori,
  type Offer,
} from "./data";
import { KartuPenawaranMobile, type Aksi } from "./KartuPenawaran";
import {
  IkonCari,
  IkonCentangTombol,
  IkonChevronKanan,
  IkonChevronKiri,
  IkonEmail,
  IkonMata,
  IkonSilang,
  IkonTitikTiga,
  IkonTruk,
  IkonWa,
} from "./ikon";
import { DropdownKategori } from "./TabKategori";

const PAGE_SIZE = 10;

const LEGENDA: { label: string; dot: string }[] = [
  { label: "Menunggu Persetujuan", dot: "bg-[#121315]" },
  { label: "Belum Dikirim", dot: "bg-[#858585]" },
  { label: "Menunggu Balasan", dot: "border-[1.5px] border-[#3F7F20] bg-white" },
  { label: "Sepakat", dot: "bg-[#57A530]" },
  { label: "Ditolak", dot: "bg-[#C62828]" },
];

type MenuBaris = {
  offer: Offer;
  triggerRect: DOMRect;
  left: number;
  top: number;
};

function MenuAksiMelayang({
  menu,
  onTutup,
  onDetail,
  onPindah,
  sibuk,
}: {
  menu: MenuBaris;
  onTutup: () => void;
} & Aksi) {
  const ref = useRef<HTMLDivElement>(null);
  const [posisi, setPosisi] = useState({ left: menu.left, top: menu.top });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const menuW = el.offsetWidth || 224;
    const menuH = el.offsetHeight || 190;
    const rect = menu.triggerRect;
    const left = Math.max(
      12,
      Math.min(rect.right - menuW, window.innerWidth - menuW - 12),
    );
    const top =
      rect.bottom + menuH + 12 > window.innerHeight
        ? Math.max(12, rect.top - menuH - 6)
        : rect.bottom + 6;
    setPosisi({ left, top });
  }, [menu]);

  const o = menu.offer;
  const st = metaPenawaran(o);
  const wa = tautanWa(o.phone, o.pesan);
  const surel = tautanEmail(o.email, o.pesan);
  const bisaBatalSepakat =
    o.status === "kesepakatan" &&
    (!o.pengiriman || o.pengiriman === "Barang disiapkan");

  const clsPrimer =
    "mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#121315] px-2.5 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-[#252C24] disabled:opacity-50";
  const clsBiasa =
    "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#121315] transition-colors hover:bg-[#F7F8F7]";
  const clsBahaya =
    "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#C62828] transition-colors hover:bg-[#C62828]/5 disabled:opacity-50";

  return createPortal(
    <div
      ref={ref}
      id="row-action-menu"
      role="menu"
      aria-label={`Aksi penawaran ${o.id}`}
      style={{ left: posisi.left, top: posisi.top }}
      className="fixed z-[65] flex w-52 flex-col gap-0.5 rounded-2xl border border-[#EFEFEF] bg-white p-1.5 shadow-[0_12px_32px_rgba(22,25,23,0.14)] sm:w-56"
    >
      <div className="truncate px-2.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
        {st.label} · Aksi
      </div>
      <div className="my-0.5 border-t border-[#EFEFEF]" />

      {o.status === "persetujuan" && (
        <>
          <button
            type="button"
            role="menuitem"
            disabled={sibuk}
            onClick={() => {
              onTutup();
              onPindah(o, "disetujui");
            }}
            className={clsPrimer}
          >
            <IkonCentangTombol />
            <span>{sibuk ? "Memproses…" : "Setujui"}</span>
          </button>
          <div className="my-0.5 border-t border-[#EFEFEF]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTutup();
              onDetail(o.id);
            }}
            className={clsBiasa}
          >
            <IkonMata />
            <span>Lihat Detail</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={sibuk}
            onClick={() => {
              onTutup();
              onPindah(o, "ditolak");
            }}
            className={clsBahaya}
          >
            <IkonSilang />
            <span>Tolak</span>
          </button>
        </>
      )}

      {o.status === "disetujui" && (
        <>
          <button
            type="button"
            role="menuitem"
            disabled={sibuk}
            onClick={() => {
              onTutup();
              onPindah(o, "terkirim");
            }}
            className={clsPrimer}
          >
            <IkonCentangTombol />
            <span>{sibuk ? "Memproses…" : "Tandai Sudah Dikirim"}</span>
          </button>
          <div className="my-0.5 border-t border-[#EFEFEF]" />
          {wa && (
            <a
              role="menuitem"
              href={wa}
              target="_blank"
              rel="noreferrer"
              onClick={onTutup}
              className={clsBiasa}
            >
              <IkonWa />
              <span>WhatsApp</span>
            </a>
          )}
          {surel && (
            <a
              role="menuitem"
              href={surel}
              target="_blank"
              rel="noreferrer"
              onClick={onTutup}
              className={clsBiasa}
            >
              <IkonEmail />
              <span>Email</span>
            </a>
          )}
          {!wa && !surel && (
            <Link
              role="menuitem"
              href="/dasbor/jaringan-pembeli"
              onClick={onTutup}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#3F7F20] transition-colors hover:bg-[#57A530]/5"
            >
              <IkonWa />
              <span>Isi kontak dulu</span>
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTutup();
              onDetail(o.id);
            }}
            className={clsBiasa}
          >
            <IkonMata />
            <span>Lihat Detail</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={sibuk}
            onClick={() => {
              onTutup();
              onPindah(o, "ditolak");
            }}
            className={clsBahaya}
          >
            <IkonSilang />
            <span>Tolak</span>
          </button>
        </>
      )}

      {o.status === "terkirim" && (
        <>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTutup();
              onPindah(o, "kesepakatan");
            }}
            className={clsPrimer}
          >
            <IkonCentangTombol />
            <span>Sepakat</span>
          </button>
          <div className="my-0.5 border-t border-[#EFEFEF]" />
          {wa && (
            <a
              role="menuitem"
              href={wa}
              target="_blank"
              rel="noreferrer"
              onClick={onTutup}
              className={clsBiasa}
            >
              <IkonWa />
              <span>WhatsApp</span>
            </a>
          )}
          {surel && (
            <a
              role="menuitem"
              href={surel}
              target="_blank"
              rel="noreferrer"
              onClick={onTutup}
              className={clsBiasa}
            >
              <IkonEmail />
              <span>Email</span>
            </a>
          )}
          {!wa && !surel && (
            <Link
              role="menuitem"
              href="/dasbor/jaringan-pembeli"
              onClick={onTutup}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-[#3F7F20] transition-colors hover:bg-[#57A530]/5"
            >
              <IkonWa />
              <span>Isi kontak dulu</span>
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTutup();
              onDetail(o.id);
            }}
            className={clsBiasa}
          >
            <IkonMata />
            <span>Lihat Detail</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={sibuk}
            onClick={() => {
              onTutup();
              onPindah(o, "ditolak");
            }}
            className={clsBahaya}
          >
            <IkonSilang />
            <span>Tolak</span>
          </button>
        </>
      )}

      {o.status === "kesepakatan" && (
        <>
          <Link
            role="menuitem"
            href={`/dasbor/jadwal-pengiriman?tab=${tabKirim(o.pengiriman)}`}
            onClick={onTutup}
            className={clsPrimer}
          >
            <IkonTruk />
            <span>Jadwal &amp; Pengiriman</span>
          </Link>
          <div className="my-0.5 border-t border-[#EFEFEF]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onTutup();
              onDetail(o.id);
            }}
            className={clsBiasa}
          >
            <IkonMata />
            <span>Lihat Detail</span>
          </button>
          {bisaBatalSepakat && (
            <button
              type="button"
              role="menuitem"
              disabled={sibuk}
              onClick={() => {
                onTutup();
                onPindah(o, "ditolak");
              }}
              className={clsBahaya}
            >
              <IkonSilang />
              <span>Batalkan Kesepakatan</span>
            </button>
          )}
        </>
      )}

      {o.status === "ditolak" && (
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onTutup();
            onDetail(o.id);
          }}
          className={clsBiasa}
        >
          <IkonMata />
          <span>Lihat Detail</span>
        </button>
      )}
    </div>,
    document.body,
  );
}

export function TabelPenawaran({
  daftar,
  kategori,
  onKategori,
  onDetail,
  onPindah,
  sibuk,
}: {
  daftar: Offer[];
  kategori: FilterKategori;
  onKategori: (k: FilterKategori) => void;
} & Aksi) {
  const [cari, setCari] = useState("");
  const [halaman, setHalaman] = useState(1);
  const [menu, setMenu] = useState<MenuBaris | null>(null);

  const tutupMenu = useCallback(() => setMenu(null), []);

  useEffect(() => {
    setHalaman(1);
    setMenu(null);
  }, [kategori]);

  useEffect(() => {
    if (!menu) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest("#row-action-menu") ||
        target.closest("[data-row-menu-btn]")
      ) {
        return;
      }
      tutupMenu();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") tutupMenu();
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", tutupMenu, true);
    window.addEventListener("resize", tutupMenu);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", tutupMenu, true);
      window.removeEventListener("resize", tutupMenu);
    };
  }, [menu, tutupMenu]);

  const bukaMenu = useCallback((trigger: HTMLButtonElement, offer: Offer) => {
    setMenu((prev) => {
      if (prev?.offer.id === offer.id) return null;
      const rect = trigger.getBoundingClientRect();
      return {
        offer,
        triggerRect: rect,
        left: Math.max(12, rect.right - 224),
        top: rect.bottom + 6,
      };
    });
  }, []);

  const q = cari.trim().toLowerCase();
  const tampil = useMemo(
    () =>
      daftar.filter((o) => {
        if (kategori !== "semua" && o.status !== kategori) return false;
        if (q) {
          const hay =
            `${o.id} ${o.pembeli} ${o.komoditas} ${o.lokasiPembeli}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }),
    [daftar, kategori, q],
  );

  const totalVolume = useMemo(
    () => tampil.reduce((acc, o) => acc + (Number(o.volume) || 0), 0),
    [tampil],
  );

  const totalHalaman = Math.max(1, Math.ceil(tampil.length / PAGE_SIZE));
  const halamanAman = Math.min(halaman, totalHalaman);
  const awal = (halamanAman - 1) * PAGE_SIZE;
  const barisHalaman = tampil.slice(awal, awal + PAGE_SIZE);
  const adaFilter = kategori !== "semua" || !!q;

  const rentangTeks =
    tampil.length === 0
      ? "0 dari 0 penawaran"
      : `${awal + 1}–${awal + barisHalaman.length} dari ${tampil.length} penawaran`;

  return (
    <section
      id="penawaran-kesepakatan"
      className="flex flex-col rounded-[20px] border border-[#EFEFEF] bg-white shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
    >
      {/* Header panel: satu mount DropdownKategori untuk mobile/tablet/desktop via CSS grid */}
      <div
        id="offer-panel-header"
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 rounded-t-[20px] border-b border-[#EFEFEF] bg-white p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-y-2 sm:px-5 sm:py-4 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:gap-x-2.5 xl:gap-y-1"
      >
        <div className="col-start-1 row-start-1 flex min-w-0 flex-col gap-0.5 self-center sm:col-span-2 sm:flex-row sm:items-baseline sm:gap-2 xl:col-span-1 xl:col-start-1">
          <h2 className="m-0 whitespace-nowrap font-rubik text-[15px] font-bold leading-tight text-[#121315] sm:text-[16px] sm:leading-[23px]">
            Daftar Penawaran
          </h2>
          <span className="whitespace-nowrap text-[11px] font-medium tabular-nums text-[#858585] sm:text-xs sm:text-[#3F4142]">
            <span className="hidden sm:inline">· </span>
            <span id="table-result-count">{tampil.length} penawaran</span>
          </span>
        </div>

        <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] text-[#3F4142] xl:col-span-1 xl:col-start-1">
          {LEGENDA.map((l) => (
            <span key={l.label} className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${l.dot}`}
                aria-hidden="true"
              />
              <span>{l.label}</span>
            </span>
          ))}
        </div>

        <div className="col-start-2 row-start-1 self-center justify-self-end sm:col-start-1 sm:row-start-3 sm:mt-1 sm:justify-self-start xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:self-center">
          <DropdownKategori
            aktif={kategori}
            daftar={daftar}
            onPilih={(k) => {
              onKategori(k);
              setHalaman(1);
            }}
          />
        </div>

        <div className="relative col-span-2 row-start-3 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-3 sm:mt-1 sm:max-w-xs xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:w-56 xl:self-center">
          <IkonCari />
          <input
            id="offer-search-input"
            type="search"
            value={cari}
            onChange={(e) => {
              setCari(e.target.value);
              setHalaman(1);
            }}
            placeholder="Cari ID, pembeli, atau komoditas..."
            className="w-full rounded-full border border-[#EFEFEF] bg-[#F7F8F7]/70 py-2 pl-9 pr-4 text-xs text-[#121315] transition-colors placeholder:text-[#858585] hover:bg-white focus:border-[#3F7F20] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#57A530]/15 sm:py-1.5"
          />
        </div>
      </div>

      {/* Daftar kartu mobile (< 720px container) */}
      <div className="flex flex-col gap-3 bg-white p-3.5 @[720px]:hidden">
        {barisHalaman.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <p className="m-0 text-xs text-[#3F4142]">
              {daftar.length === 0
                ? "Belum ada penawaran tersimpan. Buat penawaran pertama melalui Jaringan Pembeli."
                : "Tidak ada penawaran yang cocok dengan filter saat ini."}
            </p>
            {adaFilter ? (
              <button
                type="button"
                onClick={() => {
                  setCari("");
                  onKategori("semua");
                }}
                className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35 hover:bg-[#F7F8F7]"
              >
                Reset filter
              </button>
            ) : (
              <Link
                href="/dasbor/jaringan-pembeli"
                className="inline-flex items-center rounded-full bg-[#121315] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#252C24]"
              >
                Buka Jaringan Pembeli
              </Link>
            )}
          </div>
        ) : (
          barisHalaman.map((o) => (
            <KartuPenawaranMobile
              key={o.id}
              o={o}
              onDetail={onDetail}
              onBukaMenu={bukaMenu}
              menuTerbuka={menu?.offer.id === o.id}
            />
          ))
        )}
      </div>

      {/* Tabel 9 kolom desktop/tablet (>= 720px container) */}
      <div id="view-semua" className="hidden overflow-x-auto @[720px]:block">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EFEFEF] bg-[#F7F8F7]/60 text-[11px] font-semibold uppercase tracking-wider text-[#3F4142]">
              <th className="px-4 py-3">ID Penawaran</th>
              <th className="px-3 py-3">Pembeli</th>
              <th className="px-3 py-3">Komoditas</th>
              <th className="px-3 py-3 text-right">Volume</th>
              <th className="px-3 py-3 text-right">Harga/kg</th>
              <th className="px-3 py-3 text-right">Nilai Total</th>
              <th className="px-3 py-3">Dibutuhkan</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3 text-right">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody
            id="all-offers-tbody"
            className="divide-y divide-[#EFEFEF] text-xs"
          >
            {barisHalaman.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <p className="m-0 text-xs text-[#3F4142]">
                      {daftar.length === 0
                        ? "Belum ada penawaran tersimpan. Buat penawaran pertama melalui Jaringan Pembeli."
                        : "Tidak ada penawaran yang cocok dengan filter saat ini."}
                    </p>
                    {adaFilter ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCari("");
                          onKategori("semua");
                        }}
                        className="cursor-pointer rounded-full border border-[#EFEFEF] bg-white px-4 py-1.5 text-xs font-semibold text-[#121315] transition-colors hover:border-[#121315]/35 hover:bg-[#F7F8F7]"
                      >
                        Reset filter
                      </button>
                    ) : (
                      <Link
                        href="/dasbor/jaringan-pembeli"
                        className="inline-flex items-center rounded-full bg-[#121315] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#252C24]"
                      >
                        Buka Jaringan Pembeli
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              barisHalaman.map((o) => {
                const st = metaPenawaran(o);
                const infoKomoditas =
                  o.hargaTawar !== null && o.status !== "kesepakatan"
                    ? `Tawar ${formatRp(o.hargaTawar)}/kg`
                    : o.dikirim
                      ? `Dikirim ${o.dikirim}`
                      : o.disetujui
                        ? `Disetujui ${o.disetujui}`
                        : null;

                return (
                  <tr
                    key={o.id}
                    className="group transition-colors hover:bg-[#F7F8F7]/75"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onDetail(o.id)}
                        className="inline-flex cursor-pointer items-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#121315] transition-colors hover:border-[#57A530]/45 hover:text-[#3F7F20]"
                      >
                        {o.id}
                      </button>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => onDetail(o.id)}
                          className="cursor-pointer text-left font-semibold text-[#121315] transition-colors hover:text-[#3F7F20]"
                        >
                          {o.pembeli}
                        </button>
                        <span
                          className="max-w-[240px] truncate text-[11px] text-[#3F4142]"
                          title={o.lokasiPembeli}
                        >
                          {o.lokasiPembeli}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-[#121315]">
                          {o.komoditas}
                        </span>
                        {infoKomoditas && (
                          <span className="text-[11px] tabular-nums text-[#3F4142]">
                            {infoKomoditas}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-medium tabular-nums text-[#121315]">
                      {`${o.volume.toLocaleString("id-ID")} kg`}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums text-[#3F4142]">
                      {formatRp(o.harga)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-right font-bold tabular-nums text-[#121315]">
                      {formatRp(o.harga * o.volume)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-[#3F4142]">
                      <div className="flex flex-col gap-0.5">
                        <span>{o.tanggalButuh}</span>
                        {o.diterima && (
                          <span className="text-[11px] text-[#3F7F20]">
                            Diterima {o.diterima}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${st.cls}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`}
                          aria-hidden="true"
                        />
                        {st.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        data-row-menu-btn=""
                        aria-haspopup="menu"
                        aria-expanded={menu?.offer.id === o.id}
                        aria-label={`Menu aksi untuk ${o.pembeli}`}
                        title="Pilih aksi"
                        onClick={(e) => {
                          e.stopPropagation();
                          bukaMenu(e.currentTarget, o);
                        }}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EFEFEF] bg-white text-[#121315] shadow-[0_1px_2px_rgba(22,25,23,0.03)] transition-all hover:border-[#121315]/35 hover:bg-[#F7F8F7]"
                      >
                        <IkonTitikTiga />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer ringkasan & paginasi */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-[20px] border-t border-[#EFEFEF] bg-[#F7F8F7]/35 px-3.5 py-3 text-[11px] text-[#3F4142] sm:gap-3 sm:bg-[#F7F8F7]/45 sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span>
            Menampilkan{" "}
            <strong
              id="offer-visible-count"
              className="font-semibold tabular-nums text-[#121315]"
            >
              {rentangTeks}
            </strong>
          </span>
          <span
            className="hidden h-4 w-px bg-[#EFEFEF] sm:block"
            aria-hidden="true"
          />
          <div className="hidden items-center gap-2 tabular-nums sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFEFEF] bg-white px-2.5 py-0.5">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#121315]"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-[#121315]">
                  {totalVolume.toLocaleString("id-ID")} kg
                </strong>{" "}
                volume
              </span>
            </span>
          </div>
        </div>

        {/* Ringkasan volume di HP */}
        <div className="order-last w-full tabular-nums sm:hidden">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-inset ring-[#EFEFEF]">
            <span className="text-[10.5px] font-medium">Total volume</span>
            <strong className="text-xs font-bold text-[#121315]">
              {totalVolume.toLocaleString("id-ID")} kg
            </strong>
          </div>
        </div>

        <nav
          aria-label="Navigasi halaman penawaran"
          className="inline-flex shrink-0 items-center rounded-full border border-[#EFEFEF] bg-white p-0.5 shadow-[0_1px_2px_rgba(22,25,23,0.04)]"
        >
          <button
            type="button"
            id="offer-prev-page"
            aria-label="Halaman sebelumnya"
            disabled={tampil.length === 0 || halamanAman <= 1}
            onClick={() => setHalaman((p) => Math.max(1, p - 1))}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#121315] transition-colors hover:bg-[#F7F8F7] disabled:pointer-events-none disabled:opacity-35"
          >
            <IkonChevronKiri />
          </button>
          <span
            id="offer-page-indicator"
            className="border-x border-[#EFEFEF]/70 px-2.5 py-1 text-[11px] font-semibold leading-none tabular-nums text-[#121315]"
          >
            {halamanAman} / {totalHalaman}
          </span>
          <button
            type="button"
            id="offer-next-page"
            aria-label="Halaman berikutnya"
            disabled={tampil.length === 0 || halamanAman >= totalHalaman}
            onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#121315] transition-colors hover:bg-[#F7F8F7] disabled:pointer-events-none disabled:opacity-35"
          >
            <IkonChevronKanan />
          </button>
        </nav>
      </div>

      {menu && (
        <MenuAksiMelayang
          menu={menu}
          onTutup={tutupMenu}
          onDetail={onDetail}
          onPindah={onPindah}
          sibuk={sibuk}
        />
      )}
    </section>
  );
}
