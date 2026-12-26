import type { SelectHTMLAttributes } from "react";

// Nilai tersimpan yang tidak ada di daftar tetap ditampilkan, supaya menyimpan form tidak menghapusnya.
export function PilihKomoditas({ daftar, nilai = "", ...props }: SelectHTMLAttributes<HTMLSelectElement> & { daftar: string[]; nilai?: string }) {
  const opsi = nilai && !daftar.includes(nilai) ? [nilai, ...daftar] : daftar;
  return (
    <select name="commodity" defaultValue={nilai} {...props}>
      <option value="" disabled={props.required}>Pilih komoditas</option>
      {opsi.map((k) => <option key={k}>{k}</option>)}
    </select>
  );
}
