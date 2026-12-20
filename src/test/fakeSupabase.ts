// Klien Supabase TIRUAN untuk uji: meniru query builder (select/eq/in/gte/order/limit/range/single)
// di atas array di memori, termasuk batas 1000 baris per halaman seperti Supabase asli.
type Row = Record<string, any>;

class Query implements PromiseLike<{ data: any; error: any }> {
  private filters: ((r: Row) => boolean)[] = [];
  private orderBy: { col: string; asc: boolean }[] = [];
  private lim: number | null = null;
  private rng: [number, number] | null = null;
  private one = false;
  constructor(private rows: Row[]) {}
  select(_cols?: string) { return this; }
  eq(c: string, v: any) { this.filters.push((r) => r[c] === v); return this; }
  in(c: string, vs: any[]) { this.filters.push((r) => vs.includes(r[c])); return this; }
  gte(c: string, v: any) { this.filters.push((r) => r[c] >= v); return this; }
  order(c: string, o?: { ascending?: boolean }) { this.orderBy.push({ col: c, asc: o?.ascending ?? true }); return this; }
  limit(n: number) { this.lim = n; return this; }
  range(a: number, b: number) { this.rng = [a, b]; return this; }
  single() { this.one = true; return this; }
  private run() {
    let out = this.rows.filter((r) => this.filters.every((f) => f(r)));
    for (const o of [...this.orderBy].reverse()) {
      out = [...out].sort((x, y) => (x[o.col] < y[o.col] ? -1 : x[o.col] > y[o.col] ? 1 : 0) * (o.asc ? 1 : -1));
    }
    if (this.rng) out = out.slice(this.rng[0], Math.min(this.rng[1] + 1, this.rng[0] + 1000));
    else out = out.slice(0, this.lim ?? 1000);
    if (this.lim !== null && this.rng) out = out.slice(0, this.lim);
    if (this.one) return out.length === 1 ? { data: out[0], error: null } : { data: null, error: { message: "single: " + out.length + " baris" } };
    return { data: out, error: null };
  }
  then<A, B>(ok?: any, bad?: any): Promise<A | B> { return Promise.resolve(this.run()).then(ok, bad); }
}

export function fakeSupabase(tables: Record<string, Row[]>): any {
  return { from: (t: string) => new Query(tables[t] ?? []) };
}
