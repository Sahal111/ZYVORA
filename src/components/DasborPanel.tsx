"use client";

import Link from "next/link";
import { useState } from "react";
import type { Analisis } from "@/lib/analisis";
import { bulan, kota, perKg, ribu, sumberData, tgl } from "./format";

export type Stok = { nama: string; kg: number; ket: string };

const KARTU = "rounded-[20px] border border-[#E5E8E3] bg-white shadow-[0_1px_2px_rgba(23,25,24,0.04)]";
const JUDUL = "m-0 [font-family:inherit] text-base font-bold leading-[23px]";
const PIL = "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#161917] py-1 pl-3 pr-1 text-xs font-semibold text-white hover:bg-[#3D8B40]";
const WARNA = ["bg-[#161917]", "bg-[#3D8B40]", "bg-[#5E9E4E]", "bg-[#9BE08A]", "bg-[#EBF5E9]"];
const Panah = () => <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-[#3D8B40]">→</span>;
const Persen = ({ n }: { n: number | null }) =>
  n === null ? <span>-</span> : (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${n < 0 ? "bg-red-500/10 text-[#B3261E]" : "bg-[#EBF5E9] text-[#27642A]"}`}>
      {n > 0 ? "+" : ""}{n.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
    </span>
  );

export function DasborPanel({ data, stok, awal }: { data: Analisis | null; stok: Stok[]; awal?: string }) {
  const daftar = data?.komoditas ?? [];
  const [nama, setNama] = useState(awal);
  const [periode, setPeriode] = useState(6);
  const [cari, setCari] = useState("");
  const d = daftar.find((k) => k.nama === nama) ?? daftar[0];
  const seri = d?.seri.slice(-periode) ?? [];
  const akhir = seri[seri.length - 1];
  const produsen = seri.length > 0 && seri.every((t) => t.produsen !== null);
  const tingkat = [
    ...(produsen ? [["produsen", "Produsen", "#3D8B40"] as const] : []),
    ["grosir", d?.grosirAsumsi ? "Grosir (asumsi)" : "Grosir", "#161917"] as const,
    ["eceran", "Eceran", "#A2A8A1"] as const,
  ];
  const maks = Math.max(1, ...seri.flatMap((t) => [t.eceran, t.grosir])) * 1.1;
  const total = stok.reduce((n, s) => n + s.kg, 0);
  const bagian = (kg: number) => (total ? Math.round((kg / total) * 100) : 0);
  const maksBanding = Math.max(1, ...(d?.banding.map((b) => b.harga) ?? []));

  return (
    <>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className={`${KARTU} flex min-w-0 flex-col gap-4 p-4 sm:p-5 lg:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={JUDUL}>Grafik Harga per Komoditas</h2>
              {akhir && <p className="m-0 text-xs text-[#525652]">{bulan(seri[0].bulan)} – {bulan(akhir.bulan)} · {sumberData(d.sumber)}</p>}
            </div>
            {d && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-full border border-[#E5E8E3] bg-[#F6F8F5] p-0.5">
                  {[3, 6, 12].map((n) => (
                    <button key={n} type="button" aria-pressed={periode === n} onClick={() => setPeriode(n)} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${periode === n ? "bg-[#161917] text-white" : "text-[#525652]"}`}>{n} Bulan</button>
                  ))}
                </div>
                <select aria-label="Pilih komoditas" value={d.nama} onChange={(e) => setNama(e.target.value)} className="max-w-full rounded-full border border-[#E5E8E3] bg-white px-3 py-1.5 text-xs font-semibold">
                  {daftar.map((k) => <option key={k.nama}>{k.nama}</option>)}
                </select>
                <Persen n={d.ubahPct} />
              </div>
            )}
          </div>
          {akhir ? (
            <>
              <div className="flex justify-around gap-2 border-y border-[#E5E8E3] py-2 text-center">
                {tingkat.map(([k, label, warna]) => (
                  <div key={k} className="min-w-0">
                    <span className="flex items-center justify-center gap-1.5 text-[11px] text-[#525652]"><i className="size-2 rounded-full" style={{ background: warna }} />{label}</span>
                    <b className="text-sm tabular-nums sm:text-base">{perKg(akhir[k]!)}</b>
                  </div>
                ))}
              </div>
              <div className="flex h-52 items-end gap-1 sm:gap-2" role="img" aria-label={`Grafik harga bulanan ${d.nama}`}>
                {seri.map((t, i) => (
                  <div key={t.bulan} className={`flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-xl pt-2 ${i === seri.length - 1 ? "bg-[#EBF5E9]" : ""}`}>
                    <div className="flex w-full flex-1 items-end justify-center gap-px sm:gap-1">
                      {tingkat.map(([k, label, warna]) => (
                        <span key={k} title={`${label} ${perKg(t[k]!)}`} className="w-1/4 max-w-[11px] rounded" style={{ height: `${(t[k]! / maks) * 100}%`, background: warna }} />
                      ))}
                    </div>
                    <span className={`whitespace-nowrap text-[10px] text-[#525652] ${seri.length > 6 && i % 2 === 0 ? "max-sm:invisible" : ""}`}>{bulan(t.bulan)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="m-0 text-sm text-[#525652]">Belum ada data harga. Isi komoditas di Profil atau Data Panen.</p>
          )}
        </article>

        <aside className={`${KARTU} flex min-w-0 flex-col gap-3 p-4 lg:col-span-4`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className={`${JUDUL} !text-sm`}>Stok Panen per Komoditas</h2>
              <p className="m-0 text-[11px] text-[#525652]">{stok.length} komoditas</p>
            </div>
            <span className="whitespace-nowrap rounded-full bg-[#F6F8F5] px-2.5 py-0.5 text-[11px] font-bold">{total.toLocaleString("id-ID")} kg</span>
          </div>
          <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-[#F6F8F5]">
            {stok.map((s, i) => <span key={s.nama} className={WARNA[i] ?? "bg-[#A2A8A1]"} style={{ width: `${bagian(s.kg)}%` }} title={s.nama} />)}
          </div>
          <input type="search" aria-label="Cari komoditas stok" placeholder="Cari komoditas…" value={cari} onChange={(e) => setCari(e.target.value)} className="w-full rounded-full border border-[#E5E8E3] bg-[#F6F8F5] px-3 py-1.5 text-xs" />
          <ul className="m-0 flex max-h-64 list-none flex-col gap-1.5 overflow-y-auto p-0 text-xs">
            {stok.map((s, i) => s.nama.toLowerCase().includes(cari.toLowerCase()) && (
              <li key={s.nama}>
                <button type="button" onClick={() => setNama(s.nama)} className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left ${s.nama === d?.nama ? "border-[#3D8B40]/45 bg-[#EBF5E9]" : "border-[#E5E8E3] bg-[#F6F8F5]"}`}>
                  <i className={`size-2 shrink-0 rounded-full ${WARNA[i] ?? "bg-[#A2A8A1]"}`} />
                  <span className="min-w-0 flex-1"><b className="block truncate">{s.nama}</b><span className="block truncate text-[10px] text-[#525652]">{s.ket}</span></span>
                  <b className="whitespace-nowrap tabular-nums">{s.kg.toLocaleString("id-ID")} kg</b>
                  <span className="text-[10px] text-[#525652]">{bagian(s.kg)}%</span>
                </button>
              </li>
            ))}
            {!stok.length && <li className="py-4 text-center text-[#525652]">Belum ada stok.</li>}
          </ul>
          <Link href="/dasbor/data-panen" className={`${PIL} mt-auto justify-between py-1.5`}>Kelola Stok Panen<Panah /></Link>
        </aside>
      </section>

      {d && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <article className={`${KARTU} flex min-w-0 flex-col gap-3 p-4 sm:p-5 lg:col-span-5`}>
            <div>
              <h2 className={JUDUL}>Perbandingan Antarwilayah</h2>
              <p className="m-0 text-xs text-[#525652]">Harga eceran {d.nama} (Rp/kg)</p>
            </div>
            {d.banding.map((b) => (
              <div key={b.wilayah} className="grid grid-cols-[84px_1fr_48px] items-center gap-2 text-xs">
                <b className="truncate" title={kota(b.wilayah)}>{kota(b.wilayah)}</b>
                <span className="h-3.5 rounded-full bg-[#F6F8F5]">
                  <span className={`block h-full rounded-full ${b.wilayah === data!.asal ? "bg-[#3D8B40]" : "bg-[#161917]"}`} style={{ width: `${(b.harga / maksBanding) * 100}%` }} />
                </span>
                <b className="text-right tabular-nums">{ribu(b.harga)}</b>
              </div>
            ))}
            <p className="m-0 mt-auto border-t border-[#E5E8E3] pt-3 text-[11px] text-[#525652]">Hijau: wilayah Anda · {d.sumberBanding.map(sumberData).join(" + ") || "-"} · {tgl(d.tanggalBanding)}</p>
          </article>

          <article className={`${KARTU} flex min-w-0 flex-col gap-3 p-4 sm:p-5 lg:col-span-7`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className={JUDUL}>Ringkasan Analisis Pasar</h2>
                <p className="m-0 text-xs text-[#525652]">{kota(data!.asal)} · harga per kg</p>
              </div>
              <Link href="/dasbor/analisis-pasar" className={PIL}>Analisis Pasar<Panah /></Link>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[#E5E8E3]">
              <table className="w-full min-w-[520px] border-collapse text-center text-[11px]">
                <thead className="bg-[#F6F8F5] text-[10px] uppercase text-[#525652]">
                  <tr>{["Komoditas", "Harga Eceran", "Grosir", "Sumber & Pembaruan", "Biaya Distribusi", "Tren Bulanan"].map((h) => <th key={h} className="px-2 py-2.5 first:text-left">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {daftar.slice(0, 5).map((k) => {
                    const t = k.seri[k.seri.length - 1];
                    return (
                      <tr key={k.nama} className="border-t border-[#E5E8E3]">
                        <td className="px-2 py-2.5 text-left font-semibold">{k.nama}</td>
                        <td className="whitespace-nowrap px-2 font-bold">{perKg(k.kini?.avgPrice ?? t.eceran)}</td>
                        <td className="whitespace-nowrap px-2">{perKg(t.grosir)}{k.grosirAsumsi && <span className="block text-[10px] text-[#525652]">Asumsi</span>}</td>
                        <td className="px-2">{sumberData(k.kini?.sumber ?? k.sumber)}<span className="block text-[10px] text-[#525652]">{tgl(k.kini?.date ?? k.tanggal)}</span></td>
                        <td className="whitespace-nowrap px-2">{perKg(data!.ongkosWilayah[data!.asal])}<span className="block text-[10px] text-[#525652]">Asumsi</span></td>
                        <td className="px-2"><Persen n={k.ubahPct} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}
    </>
  );
}
