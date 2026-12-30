// Hitungan murni: tahap pembeli, jarak, dan pencocokan volume. Aman diimpor di mana saja.
export type Tahap = "prospect" | "qualified" | "verified" | "active" | "tidak_aktif";
export type Titik = { lat: number; lng: number };

export function tahapPembeli(
  p: { status: string; qualified_at?: string | null; verified_at?: string | null; demand_kg?: number | string | null; demand_until?: string | null },
  hariIni: string,
): Tahap {
  if (p.status === "tidak_berminat") return "tidak_aktif";
  if (p.verified_at) return p.demand_kg && p.demand_until && p.demand_until >= hariIni ? "active" : "verified";
  return p.qualified_at ? "qualified" : "prospect";
}

// Jarak garis lurus (haversine), bukan jarak jalan.
export function jarakKm(a: Titik, b: Titik) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export type Cocok = { cocokKg: number; jarakKm: number | null };

// Dari lahan terdekat (utamakan komoditas yang sama); null = koordinat belum ada.
export function jarakTerdekat(p: { commodity: string; lat?: number | null; lng?: number | null }, lahan: (Titik & { commodity: string })[]) {
  const komoditas = p.commodity.trim().toLowerCase();
  const sejenis = lahan.filter((l) => l.commodity.trim().toLowerCase() === komoditas);
  const { lat, lng } = p;
  const jarak = lat == null || lng == null ? [] : (sejenis.length ? sejenis : lahan).map((l) => jarakKm(l, { lat, lng }));
  return jarak.length ? Math.round(Math.min(...jarak)) : null;
}

// null = bukan pembeli Active, tidak ikut dicocokkan.
export function cocokkan(
  p: { tahap: Tahap; commodity: string; demand_kg?: number | string | null; lat?: number | null; lng?: number | null },
  stok: Map<string, number>,
  lahan: (Titik & { commodity: string })[],
): Cocok | null {
  if (p.tahap !== "active") return null;
  const komoditas = p.commodity.trim().toLowerCase();
  return {
    cocokKg: Math.min(stok.get(komoditas) ?? 0, Number(p.demand_kg)),
    jarakKm: jarakTerdekat(p, lahan),
  };
}

// Volume cocok terbesar dulu, lalu terdekat; yang tidak Active di belakang.
export const urutCocok = (a: { cocok: Cocok | null }, b: { cocok: Cocok | null }) =>
  Number(!a.cocok) - Number(!b.cocok) ||
  (b.cocok?.cocokKg ?? 0) - (a.cocok?.cocokKg ?? 0) ||
  (a.cocok?.jarakKm ?? Infinity) - (b.cocok?.jarakKm ?? Infinity) || 0;

// ASUMSI tarif angkut untuk mengisi awal biaya kirim; petani mengubahnya sesuai ongkos asli.
export const TARIF_PER_KM = 5000;
export const perkiraanOngkir = (jarakKm: number | null) => (jarakKm == null ? null : Math.round((jarakKm * TARIF_PER_KM) / 1000) * 1000);

// Riwayat jual ke satu pembeli: semua penawarannya yang berakhir kesepakatan.
export function riwayatJual(penawaran: { status: string; volume_kg: number | string | null }[]) {
  const sepakat = penawaran.filter((o) => o.status === "kesepakatan");
  return { kali: sepakat.length, kg: sepakat.reduce((n, o) => n + Number(o.volume_kg ?? 0), 0) };
}

// Satu aksi utama per baris. Penawaran yang sedang berjalan didahulukan dari tahap pembeli.
export function langkahBerikut(tahap: Tahap, statusPenawaran: string | null) {
  if (tahap === "tidak_aktif") return "aktifkan";
  if (statusPenawaran === "disetujui") return "kirim";
  if (statusPenawaran === "terkirim" || statusPenawaran === "negosiasi") return "balasan";
  if (statusPenawaran === "persetujuan" || tahap === "active") return "tawarkan";
  return ({ prospect: "kualifikasi", qualified: "verifikasi", verified: "permintaan" } as const)[tahap];
}

export const TAB_PEMBELI = [
  ["all", "Semua"], ["prospect", "1. Prospect"], ["qualified", "2. Qualified"], ["verified", "3. Verified"],
  ["active", "4. Active"], ["riwayat", "Riwayat"], ["tidak_aktif", "Tidak Aktif"],
] as const;
export const masukTab = (p: { tahap: Tahap; riwayat: boolean }, tab: string) =>
  tab === "all" || (tab === "riwayat" ? p.riwayat : p.tahap === tab);

// Perkiraan titik dari nama kab/kota di alamat. Yang disebut paling akhir menang (nama jalan sering memakai nama kota).
export function kotaDariAlamat(alamat: string, kota: string[]) {
  const teks = ` ${alamat.toUpperCase().replace(/[^A-Z]+/g, " ")} `;
  return kota
    .map((k) => ({ k, i: teks.lastIndexOf(` ${k.replace(/^KOTA /, "")} `), kotaDisebut: teks.includes(` ${k} `) }))
    .filter((x) => x.i >= 0 && (!x.k.startsWith("KOTA ") || x.kotaDisebut || !kota.includes(x.k.slice(5))))
    .sort((a, b) => b.i - a.i || b.k.length - a.k.length)[0]?.k ?? null;
}
