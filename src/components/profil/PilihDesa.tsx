"use client";

import { useEffect, useState } from "react";
import { namaBerkas, saring, type Kecamatan } from "../../lib/wilayah";
import { DropdownProfil } from "./DropdownProfil";

// Kecamatan lalu desa; kode wilayah BMKG (adm4Code) ikut terisi dari pilihan desa.
export function PilihDesa({
  kota,
  desa,
  kode,
  label,
  kolom,
}: {
  kota: string;
  desa: string;
  kode: string;
  label: string;
  kolom: string;
}) {
  // null = sedang dimuat, [] = daftar tidak tersedia.
  const [daftar, setDaftar] = useState<Kecamatan[] | null>(null);
  const [kec, setKec] = useState("");
  const [pilih, setPilih] = useState("");

  useEffect(() => {
    if (!kota) return;
    fetch(`/wilayah/${namaBerkas(kota)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Kecamatan[]>) : []))
      .catch(() => [])
      .then((semua) => {
        const d = saring(kota, semua);
        const lama = d.find((k) => k[2].some(([c]) => c === kode));
        setDaftar(d);
        setKec(lama ? lama[2][0][0].slice(0, 8) : "");
        setPilih(lama ? kode : "");
      });
  }, [kota, kode]);

  // Daftar gagal dimuat tidak boleh menghalangi penyimpanan profil.
  if (daftar?.length === 0)
    return (
      <>
        <label className={label}>
          Desa
          <input
            name="village"
            required
            minLength={2}
            maxLength={80}
            defaultValue={desa}
            className={kolom}
          />
        </label>
        <label className={label}>
          Kode wilayah BMKG (opsional)
          <input
            name="adm4Code"
            placeholder="32.06.24.2002"
            pattern="\d{2}\.\d{2}\.\d{2}\.\d{4}"
            defaultValue={kode}
            className={kolom}
          />
        </label>
      </>
    );

  const isi = daftar?.find((k) => k[2][0][0].startsWith(`${kec}.`))?.[2] ?? [];
  const campur = new Set(daftar?.map((k) => k[1])).size > 1;
  const opsiKec = (daftar ?? []).map(([nama, jenis, d]) => ({
    value: d[0][0].slice(0, 8),
    label: campur
      ? `${nama} (${jenis === "Kab" ? "Kabupaten" : "Kota"})`
      : nama,
  }));
  const opsiDesa = isi.map(([c, n]) => ({ value: c, label: n }));

  return (
    <>
      <DropdownProfil
        label="Kecamatan"
        unit="Kecamatan"
        disabled={!daftar}
        value={kec}
        options={opsiKec}
        placeholder={
          !kota
            ? "Pilih kabupaten/kota dulu"
            : daftar
              ? "Pilih kecamatan"
              : "Memuat…"
        }
        icon={
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
          </svg>
        }
        onChange={(v) => {
          setKec(v);
          setPilih("");
        }}
      />
      <DropdownProfil
        label="Desa/Kelurahan"
        unit="Desa"
        disabled={!kec}
        value={pilih}
        options={opsiDesa}
        placeholder={
          desa && !pilih ? `Pilih desa (sebelumnya: ${desa})` : "Pilih desa"
        }
        icon={
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        }
        onChange={setPilih}
      />
      <input
        type="hidden"
        name="village"
        value={isi.find(([c]) => c === pilih)?.[1] ?? ""}
      />
      <input type="hidden" name="adm4Code" value={pilih} />
    </>
  );
}
