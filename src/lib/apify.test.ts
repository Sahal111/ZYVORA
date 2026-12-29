import { afterEach, expect, it, vi } from "vitest";
import { fetchApify } from "./apify";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("pindah ke token berikutnya hanya bila ditolak", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const dipakai: string[] = [];
  let status: Record<string, number> = { a: 402, b: 200 };
  vi.stubGlobal("fetch", async (_u: string, i: any) => {
    const t = i.headers.Authorization.slice(7);
    dipakai.push(t);
    return new Response(null, { status: status[t] });
  });
  expect((await fetchApify("a, b", "x", {})).status).toBe(200);
  expect(dipakai).toEqual(["a", "b"]);
  status = { a: 500, b: 200 };
  expect((await fetchApify("a,b", "x", {})).status).toBe(500);
  status = { a: 402, b: 403 };
  expect((await fetchApify("a,b", "x", {})).status).toBe(403);
});
