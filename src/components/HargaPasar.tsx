"use client";

import Image from "next/image";
import { useState } from "react";

// [nama, wilayah, produsen, grosir, eceran, delta, riwayat]: data contoh dari template
const DATA: [string, string, number, number, number, number, number[]][] = [
  [
    "Cabai Rawit Merah",
    "Jawa Barat",
    41500,
    48000,
    56500,
    4.2,
    [39200, 39600, 40100, 40400, 40900, 41200, 41500],
  ],
  [
    "Cabai Merah Keriting",
    "Jawa Tengah",
    38200,
    44000,
    51800,
    2.9,
    [36800, 37000, 37300, 37600, 37900, 38100, 38200],
  ],
  [
    "Bawang Merah",
    "Jawa Timur",
    28500,
    33400,
    39800,
    -1.4,
    [29200, 29100, 28950, 28800, 28700, 28600, 28500],
  ],
  [
    "Tomat Segar",
    "Jawa Barat",
    9800,
    12500,
    16200,
    1.8,
    [9500, 9550, 9600, 9650, 9700, 9750, 9800],
  ],
];
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const KACA =
  "rounded-[20px] border border-white/60 bg-white/60 p-4 shadow-md backdrop-blur-md";
const PILIH =
  "h-8 rounded-xl border border-[#EFEFEF] bg-white/70 px-2 text-xs font-semibold";

export function HargaPasar({ children }: { children: React.ReactNode }) {
  const [aktif, setAktif] = useState(0);
  const [nama, wilayah, produsen, grosir, eceran, delta, riwayat] = DATA[aktif];

  const pad = Math.max(
    (Math.max(...riwayat) - Math.min(...riwayat)) * 0.25,
    200,
  );
  const max = Math.max(...riwayat) + pad;
  const rentang = max - (Math.min(...riwayat) - pad);
  const titik = riwayat.map((v, i) => [
    68 + i * (1024 / 6),
    180 - (1 - (max - v) / rentang) * 160,
  ]);
  const garis = titik.map((p) => p.join(",")).join(" ");
  const bayang = [...titik]
    .reverse()
    .map(([x, y]) => `${x + 44},${y + 44}`)
    .join(" ");
  const warna = delta >= 0 ? "#3F7F20" : "#C62828";
  const [fx, fy] = titik[4];

  return (
    <section
      id="harga-pasar"
      className="relative flex flex-col justify-center overflow-hidden bg-white py-10 font-rubik text-[#252C24] lg:min-h-screen lg:py-12"
    >
      <Image
        src="/landing/harga.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-bottom opacity-90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/80 to-white/15"
      />
      <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1244px] md:w-[calc(100%-48px)]">
        {children}

        <div className={`${KACA} mb-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative pl-12">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 flex size-9 items-center justify-center rounded-full bg-[#3F7F20] text-white"
              >
                ↗
              </span>
              <h3 className="m-0 font-rubik text-base">
                {nama}{" "}
                <span className="text-[10px] uppercase tracking-wider text-[#374631]">
                  Tren 7 hari · Data contoh
                </span>
              </h3>
              <p className="m-0 text-xs">{wilayah} · Bapanas</p>
            </div>
            <div className="flex flex-wrap gap-1">
              <select
                aria-label="Pilih komoditas"
                value={aktif}
                onChange={(e) => setAktif(Number(e.target.value))}
                className={PILIH}
              >
                {DATA.map((d, i) => (
                  <option key={d[0]} value={i}>
                    {d[0]}
                  </option>
                ))}
              </select>
              <select
                aria-label="Pilih wilayah"
                value={wilayah}
                onChange={(e) =>
                  setAktif(DATA.findIndex((d) => d[1] === e.target.value))
                }
                className={PILIH}
              >
                {["Jawa Barat", "Jawa Tengah", "Jawa Timur"].map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
              <span className={`${PILIH} flex items-center`}>Rp / kg</span>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto rounded-xl border border-white/50 bg-white/60 px-3 py-2.5">
            <svg
              viewBox="0 0 1150 215"
              role="img"
              aria-label={`Tren harga ${nama} 7 hari`}
              className="block w-full min-w-[640px]"
              fontSize="12"
              fill="#3F4142"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i}>
                  <path d={`M68 ${20 + i * 40}H1092`} stroke="#E1E4E1" />
                  <text x="56" y={24 + i * 40} textAnchor="end">
                    {((max - (i * rentang) / 4) / 1000)
                      .toFixed(1)
                      .replace(".", ",")}
                    rb
                  </text>
                </g>
              ))}
              {titik.map(([x]) => (
                <path key={x} d={`M${x} 20V180`} stroke="#E1E4E1" />
              ))}
              <polygon
                points={`${garis} ${bayang}`}
                fill="#252C24"
                opacity=".07"
              />
              <polyline
                points={garis}
                fill="none"
                stroke={warna}
                strokeWidth="3.5"
              />
              {titik.map(([x, y], i) => (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r="5.5"
                    fill="#fff"
                    stroke={i === 4 ? "#D84315" : warna}
                    strokeWidth="3"
                  />
                  <text x={x} y="204" textAnchor="middle">
                    {16 + i} Des
                  </text>
                </g>
              ))}
              <rect
                x={fx - 146}
                y={fy - 14}
                width="132"
                height="28"
                rx="4"
                fill="#D84315"
              />
              <text
                x={fx - 80}
                y={fy + 4}
                textAnchor="middle"
                fill="#fff"
                fontWeight="700"
              >
                HARGA: {rp(riwayat[4])}
              </text>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <dl
            className={`${KACA} relative m-0 flex flex-col justify-between divide-y divide-[#EFEFEF] lg:col-span-4`}
          >
            <span
              aria-hidden="true"
              className="absolute bottom-[18%] left-8 top-[18%] border-l-2 border-dashed border-[#57A530]/35"
            />
            {(
              [
                [
                  "Produsen",
                  "Petani",
                  "Bapanas",
                  produsen,
                  "bg-[#3F7F20]",
                  "⚘",
                ],
                ["Grosir", "Pasar Induk", "PIHPS", grosir, "bg-[#252C24]", "◈"],
                ["Eceran", "Konsumen", "Bapanas", eceran, "bg-[#374631]", "⌂"],
              ] as const
            ).map(([t, label, sumber, harga, bulat, ikon]) => (
              <div key={t} className="flex flex-1 items-center gap-3 py-2">
                <span
                  aria-hidden="true"
                  className={`relative flex size-8 shrink-0 items-center justify-center rounded-full text-white ring-4 ring-white ${bulat}`}
                >
                  {ikon}
                </span>
                <dt className="min-w-0 flex-1">
                  <b className="text-sm">Harga {t}</b>{" "}
                  <span className="rounded-full border border-[#EFEFEF] bg-white px-2 text-[10px] font-semibold uppercase">
                    {label}
                  </span>
                  <span className="block text-xs">
                    <b>{sumber}</b> · {wilayah}
                  </span>
                </dt>
                <dd className="m-0 shrink-0 text-right">
                  <b>{rp(harga)}</b> <span className="text-xs">/ kg</span>
                  <span className="block text-xs" style={{ color: warna }}>
                    {delta >= 0 ? "▲ +" : "▼ "}
                    {String(delta).replace(".", ",")}% (7h)
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <div className={`${KACA} overflow-x-auto lg:col-span-8`}>
            <h3 className="m-0 font-rubik text-sm">Ringkasan Komoditas</h3>
            <p className="m-0 mb-2 text-xs">
              Bapanas &amp; PIHPS · Satuan Rp / kg
            </p>
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs">
                <tr>
                  {[
                    "Komoditas",
                    "Wilayah",
                    "Produsen",
                    "Grosir",
                    "Eceran",
                    "Aksi",
                  ].map((h) => (
                    <th key={h} className="p-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DATA.map(([n, w, p, g, e], i) => (
                  <tr
                    key={n}
                    className={`border-t border-[#EFEFEF] ${i === aktif ? "bg-[#EEF6EA]" : ""}`}
                  >
                    <td className="p-2 font-semibold">{n}</td>
                    <td className="p-2">{w}</td>
                    <td className="p-2 font-semibold">{rp(p)}</td>
                    <td className="p-2">{rp(g)}</td>
                    <td className="p-2">{rp(e)}</td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => setAktif(i)}
                        aria-pressed={i === aktif}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${i === aktif ? "bg-[#3F7F20] text-white" : "bg-[#F7F8F7]"}`}
                      >
                        {i === aktif ? "Aktif" : "Pilih"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
