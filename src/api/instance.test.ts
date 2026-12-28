import { describe, expect, it, vi } from "vitest";
import { route, sameOrigin } from "./instance";

const req = (headers: Record<string, string>, method = "POST") =>
  new Request("http://localhost:3000/api/runs", { method, headers });

describe("sameOrigin", () => {
  it("menerima Origin yang sama dengan Host dan permintaan tanpa Origin", () => {
    expect(sameOrigin(req({ host: "localhost:3000", origin: "http://localhost:3000" }))).toBe(true);
    expect(sameOrigin(req({ host: "localhost:3000" }))).toBe(true);
  });
  it("menolak Origin situs lain, port lain, dan Origin rusak", () => {
    expect(sameOrigin(req({ host: "app.example", origin: "https://evil.example" }))).toBe(false);
    expect(sameOrigin(req({ host: "localhost:3000", origin: "http://localhost:3001" }))).toBe(false);
    expect(sameOrigin(req({ host: "localhost:3000", origin: "bukan-url" }))).toBe(false);
  });
});

describe("route", () => {
  it("POST lintas situs dijawab 403 sebelum menyentuh API", async () => {
    const res = await route(req({ host: "app.example", origin: "https://evil.example" }), async () => {
      throw new Error("tidak boleh dipanggil");
    });
    expect(res.status).toBe(403);
  });

  it("GET tetap merakit API tanpa kunci Gemini", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("GEMINI_MODEL", "");
    vi.resetModules();
    const { route: routeBaru } = await import("./instance");
    const res = await routeBaru(req({ host: "localhost:3000" }, "GET"), async () =>
      Response.json({ ok: true }),
    );
    expect(res.status).toBe(200);
    vi.unstubAllEnvs();
  });
});
