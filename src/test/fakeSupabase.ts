// Klien Supabase TIRUAN untuk uji: meniru query builder (select/insert/update/upsert/eq/in/gte/order/limit/range/single/maybeSingle)
// di atas array di memori, termasuk batas 1000 baris per halaman seperti Supabase asli.
import { randomUUID } from "node:crypto";

type Row = Record<string, any>;

class Query implements PromiseLike<{ data: any; error: any }> {
  private filters: ((r: Row) => boolean)[] = [];
  private orderBy: { col: string; asc: boolean }[] = [];
  private lim: number | null = null;
  private rng: [number, number] | null = null;
  private one = false;
  private maybe = false;
  private write:
    | { kind: "insert"; rows: Row[] }
    | { kind: "update"; patch: Row }
    | { kind: "delete" }
    | { kind: "upsert"; row: Row }
    | null = null;
  constructor(
    private rows: Row[],
    private unique: string[],
    private numericId = false,
  ) {}
  select(_cols?: string) {
    return this;
  }
  insert(r: Row | Row[]) {
    this.write = { kind: "insert", rows: Array.isArray(r) ? r : [r] };
    return this;
  }
  upsert(row: Row) {
    this.write = { kind: "upsert", row };
    return this;
  }
  delete() {
    this.write = { kind: "delete" };
    return this;
  }
  update(patch: Row) {
    this.write = { kind: "update", patch };
    return this;
  }
  eq(c: string, v: any) {
    this.filters.push((r) => r[c] === v);
    return this;
  }
  neq(c: string, v: any) {
    this.filters.push((r) => r[c] !== v);
    return this;
  }
  in(c: string, vs: any[]) {
    this.filters.push((r) => vs.includes(r[c]));
    return this;
  }
  gte(c: string, v: any) {
    this.filters.push((r) => r[c] >= v);
    return this;
  }
  lt(c: string, v: any) {
    this.filters.push((r) => r[c] < v);
    return this;
  }
  order(c: string, o?: { ascending?: boolean }) {
    this.orderBy.push({ col: c, asc: o?.ascending ?? true });
    return this;
  }
  limit(n: number) {
    this.lim = n;
    return this;
  }
  range(a: number, b: number) {
    this.rng = [a, b];
    return this;
  }
  single() {
    this.one = true;
    return this;
  }
  maybeSingle() {
    this.maybe = true;
    return this;
  }
  private result(out: Row[]) {
    if (this.maybe)
      return out.length <= 1
        ? { data: out[0] ?? null, error: null }
        : {
            data: null,
            error: { message: "maybeSingle: " + out.length + " baris" },
          };
    if (this.one)
      return out.length === 1
        ? { data: out[0], error: null }
        : {
            data: null,
            error: { message: "single: " + out.length + " baris" },
          };
    return { data: out, error: null };
  }
  private run() {
    if (this.write?.kind === "insert") {
      const made: Row[] = [];
      for (const r of this.write.rows) {
        const dup =
          this.unique.length > 0 &&
          this.unique.every((c) => this.rows.some((x) => x[c] === r[c]));
        if (dup)
          return {
            data: null,
            error: {
              code: "23505",
              message: `duplicate key value violates unique constraint on (${this.unique})`,
            },
          };
        const row = {
          id: this.numericId ? this.rows.length + 1 : randomUUID(),
          created_at: new Date().toISOString(),
          ...r,
        };
        this.rows.push(row);
        made.push(row);
      }
      return this.result(made);
    }
    if (this.write?.kind === "upsert") {
      // Kunci konflik = kolom unik tabel (mis. weather_cache.adm4_code).
      const { row } = this.write;
      const hit = this.rows.find(
        (x) => x[this.unique[0]] === row[this.unique[0]],
      );
      if (hit) Object.assign(hit, row);
      else this.rows.push({ ...row });
      return this.result([]);
    }
    if (this.write?.kind === "delete") {
      const hit = this.rows.filter((r) => this.filters.every((f) => f(r)));
      for (const r of hit) this.rows.splice(this.rows.indexOf(r), 1);
      return this.result(hit);
    }
    if (this.write?.kind === "update") {
      const hit = this.rows.filter((r) => this.filters.every((f) => f(r)));
      for (const r of hit) Object.assign(r, this.write.patch);
      return this.result(hit);
    }
    let out = this.rows.filter((r) => this.filters.every((f) => f(r)));
    for (const o of [...this.orderBy].reverse()) {
      out = [...out].sort(
        (x, y) =>
          (x[o.col] < y[o.col] ? -1 : x[o.col] > y[o.col] ? 1 : 0) *
          (o.asc ? 1 : -1),
      );
    }
    if (this.rng)
      out = out.slice(
        this.rng[0],
        Math.min(this.rng[1] + 1, this.rng[0] + 1000),
      );
    else out = out.slice(0, this.lim ?? 1000);
    if (this.lim !== null && this.rng) out = out.slice(0, this.lim);
    return this.result(out);
  }
  then<A, B>(ok?: any, bad?: any): Promise<A | B> {
    return Promise.resolve(this.run()).then(ok, bad);
  }
}

// unique: kolom unik per tabel, mis. { outbox: "offer_id" }. Tabel yang tidak ada dibuat kosong dan tetap tersimpan.
export function fakeSupabase(
  tables: Record<string, Row[]>,
  unique: Record<string, string> = {},
): any {
  return {
    from: (t: string) =>
      new Query(
        (tables[t] ??= []),
        unique[t] ? [unique[t]] : [],
        t === "prospect_offers",
      ),
    rpc: async (name: string, a: Row) => {
      if (name === "create_run_daily_limit") {
        if (
          !a.p_user_id ||
          !a.p_input_text ||
          !Number.isInteger(a.p_limit) ||
          a.p_limit < 0
        )
          return { data: null, error: { message: "invalid_run_request" } };
        const wib = 7 * 3600e3;
        const start = new Date(
          Math.floor((Date.now() + wib) / 86400e3) * 86400e3 - wib,
        ).toISOString();
        const runs = (tables.agent_runs ??= []);
        const count = runs.filter(
          (r) => r.user_id === a.p_user_id && String(r.created_at) >= start,
        ).length;
        if (count >= a.p_limit) return { data: null, error: null };
        const now = new Date().toISOString();
        const id = randomUUID();
        runs.push({
          id,
          user_id: a.p_user_id,
          input_text: a.p_input_text,
          status: "running",
          created_at: now,
          updated_at: now,
        });
        return { data: id, error: null };
      }
      if (name === "decide_approval_tx") {
        const approval = (tables.approvals ?? []).find(
          (r) => r.id === a.p_id && r.status === "pending",
        );
        if (!approval)
          return { data: null, error: { message: "approval_already_decided" } };
        const offer = a.p_offer_patch
          ? (tables.prospect_offers ?? []).find(
              (r) => r.id === a.p_offer_id && (r.status === "persetujuan" || (a.p_status === "rejected" && r.status === "ditolak")),
            )
          : null;
        if (a.p_offer_patch && !offer)
          return {
            data: null,
            error: { message: "offer_changed_before_decision" },
          };
        const run = (tables.agent_runs ?? []).find(
          (r) => r.id === approval.run_id,
        );
        if (!run)
          return { data: null, error: { message: "approval_run_not_found" } };
        Object.assign(approval, {
          status: a.p_status,
          ...(a.p_params_hash ? { params_hash: a.p_params_hash } : {}),
          decided_params: a.p_decided_params,
          decided_at: a.p_decided_at,
        });
        if (offer) Object.assign(offer, a.p_offer_patch);
        run.status = a.p_run_status;
        run.updated_at = a.p_decided_at;
        return { data: null, error: null };
      }
      if (name === "list_price_commodities") {
        const all = (tables.price_observations ?? []).map((r) => r.commodity);
        return { data: [...new Set(all)].sort(), error: null };
      }
      if (name === "save_farmer_settings") {
        const farmer = (tables.farmers ?? []).find(
          (x) => x.user_id === a.p_user_id,
        );
        if (!farmer) return { data: null, error: null };
        const settings = { ...(farmer.settings ?? {}) };
        for (const key of ["notif", "ai", "pref", "privasi"]) {
          const patch = a.p_settings[key];
          if (patch) settings[key] = { ...(settings[key] ?? {}), ...patch };
        }
        farmer.settings = settings;
        return { data: farmer.id, error: null };
      }
      if (name === "save_planting") {
        const milik = (r: any) => r.farmer_id === a.p_farmer_id && r.commodity === a.p_commodity;
        const crops = (tables.farmer_crops ??= []);
        let crop = crops.find(milik);
        if (!crop) crops.push((crop = { id: randomUUID(), farmer_id: a.p_farmer_id, commodity: a.p_commodity, active: true }));
        crop.min_price_idr = a.p_min_price;
        const tanam = (tables.farmer_plantings ??= []);
        let row = tanam.find((r) => r.land_id === a.p_land_id && r.commodity === a.p_commodity);
        if (!row) tanam.push((row = { id: randomUUID(), farmer_id: a.p_farmer_id, land_id: a.p_land_id, commodity: a.p_commodity }));
        Object.assign(row, { variety: a.p_variety, planted_on: a.p_planted_on, est_volume_kg: a.p_est_volume });
        const angka = tanam.filter(milik).filter((r) => r.est_volume_kg != null).map((r) => Number(r.est_volume_kg));
        crop.est_volume_kg = angka.length ? angka.reduce((x, y) => x + y, 0) : null;
        return { data: null, error: null };
      }
      return { data: null, error: { message: `rpc tak dikenal: ${name}` } };
    },
  };
}
