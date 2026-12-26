import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchUlangBaca } from "./supabase";

afterEach(() => vi.unstubAllGlobals());

const gagalSekali = () => {
  const f = vi.fn().mockRejectedValueOnce(new TypeError("fetch failed")).mockResolvedValue(new Response("ok"));
  vi.stubGlobal("fetch", f);
  return f;
};

describe("fetchUlangBaca", () => {
  it("GET yang gagal diulang sekali", async () => {
    const f = gagalSekali();
    expect((await fetchUlangBaca("http://x")).status).toBe(200);
    expect(f).toHaveBeenCalledTimes(2);
  });
  it("POST tidak diulang", async () => {
    const f = gagalSekali();
    await expect(fetchUlangBaca("http://x", { method: "POST" })).rejects.toThrow("fetch failed");
    expect(f).toHaveBeenCalledTimes(1);
  });
});
