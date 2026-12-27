// Membuat public/wilayah/*.json dan src/lib/kabupaten.json dari db/wilayah.sql (https://github.com/cahyadsn/wilayah, MIT).
// Jalankan: npx tsx scripts/buat_wilayah.ts path/ke/wilayah.sql
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { namaBerkas, type Kecamatan } from "../src/lib/wilayah";

const nama = new Map<string, string>();
for (const m of readFileSync(process.argv[2], "utf8").matchAll(/\('([\d.]+)',\s*'((?:[^'\\]|\\.|'')*)'\)/g))
  nama.set(m[1], m[2].replace(/''|\\'/g, "'"));

const kecamatan = new Map<string, Kecamatan>();
const berkas = new Map<string, Kecamatan[]>();
for (const [kode, desa] of [...nama].sort()) {
  if (kode.length !== 13) continue;
  const kodeKec = kode.slice(0, 8);
  let kec = kecamatan.get(kodeKec);
  if (!kec) {
    const kab = nama.get(kode.slice(0, 5))!;
    kec = [nama.get(kodeKec)!, kab.startsWith("Kota") ? "Kota" : "Kab", []];
    kecamatan.set(kodeKec, kec);
    const f = namaBerkas(kab);
    berkas.set(f, [...(berkas.get(f) ?? []), kec]);
  }
  kec[2].push([kode, desa]);
}
if (kecamatan.size < 7000) throw new Error(`Hanya ${kecamatan.size} kecamatan; format sumber berubah?`);

mkdirSync("public/wilayah", { recursive: true });
for (const [f, isi] of berkas)
  writeFileSync(`public/wilayah/${f}.json`, JSON.stringify(isi.sort((a, b) => a[0].localeCompare(b[0]))));
// [provinsi, kabupaten/kota] dengan ejaan data harga: "X" kabupaten, "KOTA X" kota.
const kabupaten = [...nama].filter(([k]) => k.length === 5).map(([k, v]) => {
  const provinsi = nama.get(k.slice(0, 2))!.toUpperCase().replace("DAERAH KHUSUS IBUKOTA", "DKI");
  return [provinsi, v.toUpperCase().replace(/^KABUPATEN (ADMINISTRASI )?/, "").replace(/^KOTA ADMINISTRASI /, "KOTA ")];
});
writeFileSync("src/lib/kabupaten.json", JSON.stringify(kabupaten));
console.log(`${kabupaten.length} kabupaten/kota, ${berkas.size} berkas, ${kecamatan.size} kecamatan`);
