import { describe, expect, it } from "vitest";
import { ApiError } from "@google/genai";
import { withFallback } from "./gemini";

const apiError = (status: number) =>
  new ApiError({ message: `status ${status}`, status });

describe("withFallback", () => {
  it("model utama berhasil: cadangan tidak disentuh", async () => {
    const used: string[] = [];
    const r = await withFallback(
      ["utama", "cadangan"],
      async (m) => (used.push(m), "ok"),
    );
    expect(r).toBe("ok");
    expect(used).toEqual(["utama"]);
  });
  it("galat sementara (503, 429): beralih ke cadangan", async () => {
    for (const status of [503, 429]) {
      const used: string[] = [];
      const r = await withFallback(["utama", "cadangan"], async (m) => {
        used.push(m);
        if (m === "utama") throw apiError(status);
        return "dari cadangan";
      });
      expect(r).toBe("dari cadangan");
      expect(used).toEqual(["utama", "cadangan"]);
    }
  });
  it("galat bukan sementara (400, kunci salah): langsung dilempar, tanpa cadangan", async () => {
    const used: string[] = [];
    await expect(
      withFallback(["utama", "cadangan"], async (m) => {
        used.push(m);
        throw apiError(400);
      }),
    ).rejects.toThrow("status 400");
    expect(used).toEqual(["utama"]);
  });
  it("semua model gagal sementara: galat terakhir dilempar", async () => {
    await expect(
      withFallback(["a", "b"], async (m) => {
        throw apiError(m === "a" ? 503 : 429);
      }),
    ).rejects.toThrow("status 429");
  });
  it("waktu habis dianggap sementara", async () => {
    const r = await withFallback(["a", "b"], async (m) => {
      if (m === "a")
        throw Object.assign(new Error("timeout"), { name: "TimeoutError" });
      return "ok";
    });
    expect(r).toBe("ok");
  });
});
