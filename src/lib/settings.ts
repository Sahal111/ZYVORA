type Objek = Record<string, unknown>;

const objek = (v: unknown): v is Objek =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export function hanyaPerubahan(nilai: object, awal: object): Objek {
  const beda = (a: unknown, b: unknown): unknown => {
    if (Array.isArray(a) && Array.isArray(b))
      return a.length === b.length && a.every((v, i) => v === b[i]) ? undefined : a;
    if (objek(a) && objek(b)) {
      const out: Objek = {};
      for (const k of Object.keys(a)) {
        const v = beda(a[k], b[k]);
        if (v !== undefined) out[k] = v;
      }
      return Object.keys(out).length ? out : undefined;
    }
    return a === b ? undefined : a;
  };
  return (beda(nilai, awal) ?? {}) as Objek;
}

export function gabungPengaturan<T extends object>(
  awal: T,
  tersimpan: object | null,
): T {
  const out: Objek = { ...(awal as Objek) };
  for (const [k, v] of Object.entries((tersimpan as Objek) ?? {})) {
    if (v === undefined) continue;
    out[k] = objek(out[k]) && objek(v) ? { ...out[k], ...v } : v;
  }
  return out as T;
}

// Nilai yang tampil di UI sebelum petani mengubahnya; agen memakai nilai yang sama.
export const DEFAULT_PREF = {
  buyer: "Distributor Terverifikasi & Pasar Induk",
  handover: "Pengambilan atau pengiriman",
  channel: "WhatsApp",
  terms: "DP min. 50% sebelum muat",
};

// minVol dan regions adalah teks bebas dari UI Pengaturan.
export function parseMinVolumeKg(
  text: string | null | undefined,
): number | null {
  if (!text) return null;
  const m = text
    .trim()
    .toLowerCase()
    .replace(/\.(?=\d{3}\b)/g, "")
    .replace(",", ".")
    .match(
      /^(?:(?:minimal|minimum|min\.?|±)\s*)?(\d+(?:\.\d+)?)\s*(kg|kilo|kilogram|kuintal|kwintal|ton)?(?:\s*(?:\/|per\s).*)?$/,
    );
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const kali = m[2] === "ton" ? 1000 : m[2]?.endsWith("intal") ? 100 : 1;
  return n * kali;
}

export function normalNamaWilayah(nama: string): string {
  return nama
    .toLowerCase()
    .replace(/\b(kota|kabupaten|kab)\b\.?/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// ponytail: cocokkan nama kota/kabupaten saja; nama provinsi diabaikan dan bila tak ada yang cocok, batas wilayah tidak diterapkan.
export function wilayahDiizinkan(
  teks: string,
  kandidat: string[],
): string[] | null {
  const token = teks
    .split(/[,;\n]+/)
    .map(normalNamaWilayah)
    .filter(Boolean);
  if (!token.length) return null;
  const cocok = kandidat.filter((k) => {
    const n = normalNamaWilayah(k);
    return n !== "" && token.includes(n);
  });
  return cocok.length ? cocok : null;
}
