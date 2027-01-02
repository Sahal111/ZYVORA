import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "./proxy";

const segarkan = vi.fn(async (_: string) => ({ accessToken: "baru", refreshToken: "r2", expiresIn: 3600 }));
vi.mock("./lib/auth", async (asli) => ({ ...(await asli<typeof import("./lib/auth")>()), segarkanSesi: (t: string) => segarkan(t) }));

const req = (cookie: string) => new NextRequest("http://x/dasbor", { headers: { cookie } });

it("menyegarkan sesi hanya saat cookie akses sudah habis", async () => {
  await proxy(req("zy_session=a; zy_refresh=r1"));
  expect(segarkan).not.toHaveBeenCalled();
  const res = await proxy(req("zy_refresh=r1"));
  expect(res.cookies.get("zy_session")?.value).toBe("baru");
  expect(res.cookies.get("zy_refresh")?.value).toBe("r2");
  expect(res.headers.get("x-middleware-request-cookie")).toContain("zy_session=baru");
});

it("ikut menyegarkan sesi untuk foto profil", () => {
  expect(unstable_doesMiddlewareMatch({ config, url: "/profil/foto" })).toBe(true);
});
