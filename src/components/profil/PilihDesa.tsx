"use client";

import { useEffect, useState } from "react";
import { namaBerkas, saring, type Kecamatan } from "../../lib/wilayah";

// Kecamatan lalu desa; kode wilayah BMKG (adm4Code) ikut terisi dari pilihan desa.
export function PilihDesa({ kota, desa, kode, label, kolom }: { kota: string; desa: string; kode: string; label: string; kolom: string }) {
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
          <input name="village" required minLength={2} maxLength={80} defaultValue={desa} className={kolom} />
        </label>
        <label className={label}>
          Kode wilayah BMKG (opsional)
          <input name="adm4Code" placeholder="32.06.24.2002" pattern="\d{2}\.\d{2}\.\d{2}\.\d{4}" defaultValue={kode} className={kolom} />
        </label>
      </>
    );

  const isi = daftar?.find((k) => k[2][0][0].startsWith(`${kec}.`))?.[2] ?? [];
  const campur = new Set(daftar?.map((k) => k[1])).size > 1;
  return (
    <>
      <label className={label}>
        Kecamatan
        <select required value={kec} disabled={!daftar} className={kolom}
          onChange={(e) => {
            setKec(e.target.value);
            setPilih("");
          }}>
          <option value="" disabled>
            {!kota ? "Pilih kabupaten/kota dulu" : daftar ? "Pilih kecamatan" : "Memuat…"}
          </option>
          {daftar?.map(([nama, jenis, d]) => (
            <option key={d[0][0]} value={d[0][0].slice(0, 8)}>
              {campur ? `${nama} (${jenis === "Kab" ? "Kabupaten" : "Kota"})` : nama}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Desa/Kelurahan
        <select required value={pilih} disabled={!kec} className={kolom} onChange={(e) => setPilih(e.target.value)}>
          <option value="" disabled>
            {desa && !pilih ? `Pilih desa (sebelumnya: ${desa})` : "Pilih desa"}
          </option>
          {isi.map(([c, n]) => (
            <option key={c} value={c}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <input type="hidden" name="village" value={isi.find(([c]) => c === pilih)?.[1] ?? ""} />
      <input type="hidden" name="adm4Code" value={pilih} />
    </>
  );
}
