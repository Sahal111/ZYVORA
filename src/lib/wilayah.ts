// Nama kota di data harga ("TASIKMALAYA", "KOTA BOGOR") -> nama berkas public/wilayah/*.json.
export function namaBerkas(admin2: string) {
  const n = admin2.toUpperCase();
  // Di data harga "KOTA BARU" adalah Kabupaten Kotabaru.
  if (n === "KOTA BARU") return "KOTABARU";
  return n.replace(/^(KABUPATEN ADMINISTRASI|KABUPATEN|KAB\.|KOTA ADMINISTRASI|KOTA ADM\.|KOTA)\s+/, "").replace(/[^A-Z]/g, "");
}

export type Kecamatan = [nama: string, jenis: "Kab" | "Kota", desa: [kode: string, nama: string][]];

// "Kota X" hanya kota; "X" saja bisa berarti kabupaten atau kota, jadi keduanya ditawarkan.
export const saring = (admin2: string, semua: Kecamatan[]) =>
  /^KOTA /i.test(admin2) && admin2.toUpperCase() !== "KOTA BARU" ? semua.filter((k) => k[1] === "Kota") : semua;
