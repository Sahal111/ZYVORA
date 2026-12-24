import { beforeEach, describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "./supabase";
import {
  SESSION_COOKIE,
  farmerFromRequest,
  farmerFromToken,
  tokenFromCookieHeader,
  userFromToken,
} from "./auth";

const FID = "00000000-0000-4000-8000-0000000000f1";
const U1 = "11111111-1111-4111-8111-111111111111";
let t: Record<string, Record<string, any>[]>;

beforeEach(() => {
  t = {
    farmers: [
      { id: FID, name: "Pak Dedi (dummy)", admin2: "TASIKMALAYA", user_id: U1 },
      {
        id: 2,
        name: "Tanpa akun (dummy)",
        admin2: "KOTA BOGOR",
        user_id: null,
      },
    ],
  };
  // Token "ok-1" milik U1, "ok-9" milik akun yang tidak tertaut ke petani, lainnya tidak sah.
  setSupabaseForTests({
    ...fakeSupabase(t),
    auth: {
      getUser: async (tok: string) =>
        tok === "ok-1"
          ? { data: { user: { id: U1 } }, error: null }
          : tok === "ok-9"
            ? {
                data: { user: { id: "99999999-9999-4999-8999-999999999999" } },
                error: null,
              }
            : { data: { user: null }, error: { message: "jwt tidak sah" } },
    },
  } as any);
});

describe("userFromToken", () => {
  it("akun sah tanpa profil petani tetap dikenali; token tidak sah null", async () => {
    expect((await userFromToken("ok-9"))?.userId).toBe(
      "99999999-9999-4999-8999-999999999999",
    );
    expect(await userFromToken("palsu")).toBeNull();
    expect(await userFromToken(undefined)).toBeNull();
  });
});

describe("farmerFromToken", () => {
  it("token sah: petani tertaut", async () => {
    expect(await farmerFromToken("ok-1")).toEqual({
      id: FID,
      name: "Pak Dedi (dummy)",
      admin2: "TASIKMALAYA",
      userId: U1,
    });
  });
  it("tanpa token, token tidak sah, atau akun tanpa petani: null", async () => {
    for (const tok of [undefined, null, "", "palsu", "ok-9"])
      expect(await farmerFromToken(tok)).toBeNull();
  });
});

describe("farmerFromRequest", () => {
  const req = (h: Record<string, string>) =>
    new Request("http://x", { headers: h });
  it("membaca cookie sesi atau header Bearer", async () => {
    expect(
      (
        await farmerFromRequest(
          req({ cookie: `a=1; ${SESSION_COOKIE}=ok-1; b=2` }),
        )
      )?.userId,
    ).toBe(U1);
    expect(
      (await farmerFromRequest(req({ authorization: "Bearer ok-1" })))?.userId,
    ).toBe(U1);
  });
  it("tanpa kredensial atau kredensial palsu: null", async () => {
    expect(await farmerFromRequest(req({}))).toBeNull();
    expect(
      await farmerFromRequest(req({ cookie: `${SESSION_COOKIE}=palsu` })),
    ).toBeNull();
  });
  it("cookie bernama mirip tidak dianggap", () => {
    expect(tokenFromCookieHeader(`x${SESSION_COOKIE}=ok-1`)).toBeNull();
    expect(tokenFromCookieHeader(null)).toBeNull();
  });
});
