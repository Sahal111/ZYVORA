"use client";

import { useState } from "react";
import { formatRp, STATUS_META, type Offer } from "./data";
import { IkonCari, IkonPanahTabel, IkonSaring } from "./ikon";

const PILIHAN = "border-0 bg-transparent py-1 pl-1 pr-6 text-xs font-semibold text-light-on-surface focus:ring-0 cursor-pointer";
const KOTAK = "inline-flex items-center gap-xs rounded-full border border-line bg-light-surface-variant/70 hover:border-light-primary/50 pl-md pr-xs py-1 transition-colors";
const LABEL = "text-[11px] font-semibold text-light-on-surface-variant whitespace-nowrap";

function cocokAsal(o: Offer, asal: string) {
  if (asal === "all") return true;
  if (asal === "Manual" || asal === "AI Agent") return o.pembuat.includes(asal);
  return o.jalur === asal;
}

export function TabelPenawaran({ daftar, onDetail }: { daftar: Offer[]; onDetail: (id: string) => void }) {
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState("all");
  const [asal, setAsal] = useState("all");

  const q = cari.trim().toLowerCase();
  const tampil = daftar.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      cocokAsal(o, asal) &&
      (!q || `${o.id} ${o.pembeli} ${o.komoditas} ${o.jalur}`.toLowerCase().includes(q)),
  );

  return (
    <>
      <div className="rounded-card lg:rounded-full bg-white border border-line p-sm sm:px-lg sm:py-sm shadow-[0_4px_16px_rgba(18,19,21,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-sm">
        <div className="relative flex-1 min-w-0 lg:max-w-md">
          <IkonCari />
          <input id="offer-search-input" type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari ID penawaran, pembeli, atau komoditas..." className="w-full rounded-full border border-line bg-light-surface-variant/70 hover:bg-white focus:bg-white pl-10 pr-lg py-2 text-xs text-light-on-surface placeholder:text-gray-heading-aa focus:border-light-primary focus:ring-light-primary transition-colors" />
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <div className={KOTAK}>
            <span className="w-2 h-2 rounded-full bg-green-primary shrink-0" aria-hidden="true" />
            <label htmlFor="status-filter" className={LABEL}>Status:</label>
            <select id="status-filter" aria-label="Filter Status Penawaran" value={status} onChange={(e) => setStatus(e.target.value)} className={PILIHAN}>
              <option value="all">Semua Status</option>
              {Object.entries(STATUS_META).map(([nilai, m]) => (
                <option key={nilai} value={nilai}>{m.label}</option>
              ))}
            </select>
          </div>
          <div className={KOTAK}>
            <IkonSaring />
            <label htmlFor="origin-filter" className={LABEL}>Asal:</label>
            <select id="origin-filter" aria-label="Filter Asal Penawaran" value={asal} onChange={(e) => setAsal(e.target.value)} className={PILIHAN}>
              <option value="all">Semua Asal &amp; Jalur</option>
              <option value="Manual">Manual Petani</option>
              <option value="AI Agent">Dibuat AI Agent</option>
              <option value="Direct Outreach">Direct Outreach (Luar Platform)</option>
              <option value="Buyer Network">Buyer Network (Terdaftar)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-card bg-white border border-line overflow-hidden shadow-[0_6px_24px_rgba(18,19,21,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-line bg-light-surface-variant/80 text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                <th className="py-3 px-lg">ID Penawaran</th>
                <th className="py-3 px-md">Pembeli &amp; Jalur</th>
                <th className="py-3 px-md">Komoditas</th>
                <th className="py-3 px-md text-right">Volume</th>
                <th className="py-3 px-md text-right">Harga/kg</th>
                <th className="py-3 px-md text-right">Nilai Total</th>
                <th className="py-3 px-md">Tanggal</th>
                <th className="py-3 px-md">Status</th>
                <th className="py-3 px-lg text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody id="all-offers-tbody" className="divide-y divide-line text-xs">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-4xl text-center text-light-on-surface-variant text-xs">Tidak ada penawaran yang cocok dengan filter saat ini.</td>
                </tr>
              )}
              {tampil.map((o) => {
                const st = STATUS_META[o.status];
                const harga = o.hargaBalasan || o.harga;
                return (
                  <tr key={o.id} className="group hover:bg-light-surface-variant/75 transition-colors">
                    <td className="py-3.5 px-lg whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-green-primary/5 border border-green-primary/25 px-2.5 py-1 text-[11px] font-bold text-light-primary tabular-nums">{o.id}</span>
                    </td>
                    <td className="py-3.5 px-md">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-light-on-surface">{o.pembeli}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-light-on-surface-variant">
                          <span className={`w-1.5 h-1.5 rounded-full ${o.pembuat.includes("AI Agent") ? "bg-green-primary" : "bg-light-on-surface"} shrink-0`} aria-hidden="true" />
                          {`${o.pembuat} · ${o.jalur}`}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-md">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-light-on-surface">{o.komoditas}</span>
                        <span className="text-[11px] text-light-on-surface-variant">{o.kualitas || "Grade A"}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-md text-right font-medium text-light-on-surface tabular-nums whitespace-nowrap">{`${o.volume.toLocaleString("id-ID")} kg`}</td>
                    <td className="py-3.5 px-md text-right text-light-on-surface-variant tabular-nums whitespace-nowrap">{formatRp(harga)}</td>
                    <td className="py-3.5 px-md text-right font-bold text-light-on-surface tabular-nums whitespace-nowrap">{formatRp(harga * o.volume)}</td>
                    <td className="py-3.5 px-md text-light-on-surface-variant whitespace-nowrap">{o.tanggal}</td>
                    <td className="py-3.5 px-md whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${st.cls}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot} shrink-0`} aria-hidden="true" />
                        {st.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-lg text-right whitespace-nowrap">
                      <button type="button" onClick={() => onDetail(o.id)} className="inline-flex items-center gap-1 rounded-full border border-line bg-white hover:bg-light-on-surface hover:border-light-on-surface hover:text-white px-3 py-1.5 text-[11px] font-semibold text-light-on-surface transition-all shadow-[0_1px_4px_rgba(18,19,21,0.04)]">
                        <span>Detail</span>
                        <IkonPanahTabel />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
