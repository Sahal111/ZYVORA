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
