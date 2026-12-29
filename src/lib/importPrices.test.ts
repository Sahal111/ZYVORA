import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isRealDate, replaceSource, upsertByDate, daftarProvinsi } from "./importPrices";

type Call = { ops: [string, ...unknown[]][] };
// Klien tiruan sekadar mencatat rantai panggilan; respond menentukan hasil tiap panggilan.
function stub(
  respond: (
    c: Call,
    n: number,
  ) => { data?: unknown; error?: { message: string } },
) {
  const calls: Call[] = [];
  const db = {
    from: () => {
      const c: Call = { ops: [] };
      const q: any = new Proxy(() => {}, {
        get: (_t, p) =>
          p === "then"
            ? (res: (v: unknown) => void) => {
                calls.push(c);
                res({ data: null, error: null, ...respond(c, calls.length) });
              }
            : (...a: unknown[]) => (c.ops.push([String(p), ...a]), q),
      });
      return q;
    },
  } as unknown as SupabaseClient;
  return { db, calls };
}
const has = (c: Call, op: string, ...args: unknown[]) =>
  c.ops.some(
    ([o, ...a]) => o === op && JSON.stringify(a) === JSON.stringify(args),
  );
const rows = [{ a: 1 }, { a: 2 }, { a: 3 }];

describe("isRealDate", () => {
  it("menolak tanggal yang tidak ada di kalender", () => {
    expect(isRealDate("2026-11-15")).toBe(true);
    expect(isRealDate("2024-02-29")).toBe(true);
    for (const d of [
      "2026-02-30",
      "2026-13-01",
      "2025-02-29",
      "2026-00-10",
      "abc",
    ])
      expect(isRealDate(d)).toBe(false);
  });
});

describe("replaceSource", () => {
  const respond = (failAt?: number) => (c: Call) => {
    if (has(c, "select", "id")) return { data: { id: 100 } };
    if (c.ops[0][0] === "insert" && failAt) {
      respond.inserts = (respond.inserts ?? 0) + 1;
      if (respond.inserts === failAt) return { error: { message: "boom" } };
    }
    return {};
  };
  respond.inserts = 0 as number | undefined;

  it("sukses: baru dimasukkan dulu, lalu lama (id <= 100) dihapus", async () => {
    respond.inserts = 0;
    const { db, calls } = stub(respond());
    const seen: number[] = [];
    await replaceSource(db, "t", "wfp_hdx", rows, 2, (n) => seen.push(n));
    expect(calls.map((c) => c.ops[0][0])).toEqual([
      "select",
      "insert",
      "insert",
      "delete",
    ]);
    expect(has(calls[3], "lte", "id", 100)).toBe(true);
    expect(has(calls[3], "eq", "source", "wfp_hdx")).toBe(true);
    expect(seen).toEqual([2, 3]);
  });

  it("gagal di batch kedua: baris baru dibatalkan (id > 100), data lama tidak dihapus", async () => {
    respond.inserts = 0;
    const { db, calls } = stub(respond(2));
    await expect(replaceSource(db, "t", "wfp_hdx", rows, 2)).rejects.toThrow(
      /batch 2.*data lama utuh/,
    );
    const last = calls.at(-1)!;
    expect(last.ops[0][0]).toBe("delete");
    expect(has(last, "gt", "id", 100)).toBe(true);
    expect(calls.some((c) => has(c, "lte", "id", 100))).toBe(false);
  });
});

describe("upsertByDate", () => {
  const harian = [{ obs_date: "2026-12-27", admin2: "BOGOR" }, { obs_date: "2026-12-28", admin2: "BANDUNG" }];

  it("hanya menghapus baris lama pada tanggal dan wilayah yang dikirim", async () => {
    const { db, calls } = stub((c) => (c.ops[0][0] === "insert" ? { data: [{ id: 101 }, { id: 102 }] } : {}));
    await upsertByDate(db, "t", "bapanas", harian, 500);
    expect(calls.map((c) => c.ops[0][0])).toEqual(["insert", "delete", "delete"]);
    expect(has(calls[1], "eq", "obs_date", "2026-12-27")).toBe(true);
    expect(has(calls[1], "in", "admin2", ["BOGOR"])).toBe(true);
    expect(has(calls[1], "lt", "id", 101)).toBe(true);
  });

  it("insert gagal: yang sudah masuk dibatalkan, data lama tidak disentuh", async () => {
    const { db, calls } = stub((_c, n) => (n === 1 ? { data: [{ id: 101 }] } : n === 2 ? { error: { message: "boom" } } : {}));
    await expect(upsertByDate(db, "t", "bapanas", harian, 1)).rejects.toThrow(/boom/);
    expect(has(calls[2], "in", "id", [101])).toBe(true);
    expect(calls).toHaveLength(3);
  });
});

it("daftarProvinsi: bawaan Jawa Barat, bisa beberapa provinsi", () => {
  expect(daftarProvinsi("")).toEqual(["Jawa Barat"]);
  expect(daftarProvinsi(" Jawa Barat, Jawa Tengah,")).toEqual(["Jawa Barat", "Jawa Tengah"]);
});
