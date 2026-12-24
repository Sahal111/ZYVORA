import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "./supabase";
import {
  SESSION_COOKIE,
  farmerFromRequest,
  farmerFromToken,
  gantiSandiAkun,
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
  // Token "ok-1" milik U1 (email/sandi), "ok-9" milik akun Google tanpa petani, lainnya tidak sah.
  setSupabaseForTests({
    ...fakeSupabase(t),
    auth: {
      getUser: async (tok: string) =>
        tok === "ok-1"
          ? {
              data: {
                user: {
                  id: U1,
                  identities: [{ provider: "email" }],
                  app_metadata: { providers: ["email"] },
                },
              },
              error: null,
            }
          : tok === "ok-9"
            ? {
                data: {
                  user: {
                    id: "99999999-9999-4999-8999-999999999999",
                    identities: [{ provider: "google" }],
                    app_metadata: { providers: ["google"] },
                  },
                },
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
    expect((await userFromToken("ok-9"))?.hasPassword).toBe(false);
    expect((await userFromToken("ok-1"))?.hasPassword).toBe(true);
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

describe("gantiSandiAkun", () => {
  const akunHp = {
    id: U1,
    email: "6281234567890@hp.zyvora.invalid",
    identities: [{ provider: "email" }],
    app_metadata: { providers: ["email"] },
  };
  const akunGoogle = {
    id: U1,
    email: "petani@gmail.com",
    identities: [{ provider: "google" }],
    app_metadata: { providers: ["google"] },
  };

  function pasang(user: any, errorUpdate: any = null) {
    const getUserById = vi.fn(async () => ({
      data: { user },
      error: null,
    }));
    const updateUserById = vi.fn(async () =>
      errorUpdate ? { data: null, error: errorUpdate } : { data: { user }, error: null },
    );
    setSupabaseForTests({
      auth: { admin: { getUserById, updateUserById } },
    } as any);
    return { getUserById, updateUserById };
  }

  function klien(masuk: any = { data: { session: { access_token: "sementara" } }, error: null }) {
    const auth = {
      signInWithPassword: vi.fn(async () => masuk),
      signOut: vi.fn(async () => ({ error: null })),
    };
    return { auth } as any;
  }

  it("akun HP memakai surel internal: sandi lama dicek lalu sandi baru disimpan, sesi sementara dicabut", async () => {
    const { updateUserById } = pasang(akunHp);
    const k = klien();
    expect(await gantiSandiAkun(U1, "lama1234", "baru1234", k)).toBe("ok");
    expect(k.auth.signInWithPassword).toHaveBeenCalledWith({
      email: akunHp.email,
      password: "lama1234",
    });
    expect(updateUserById).toHaveBeenCalledWith(U1, { password: "baru1234" });
    expect(k.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("sandi lama salah: sandi tidak diperbarui", async () => {
    const { updateUserById } = pasang(akunHp);
    const k = klien({ data: { session: null }, error: { message: "Invalid login credentials" } });
    expect(await gantiSandiAkun(U1, "salah123", "baru1234", k)).toBe("sandi_lama_salah");
    expect(updateUserById).not.toHaveBeenCalled();
    expect(k.auth.signOut).not.toHaveBeenCalled();
  });

  it("akun Google saja ditolak terpisah tanpa mencoba sandi lama", async () => {
    const { updateUserById } = pasang(akunGoogle);
    const k = klien();
    expect(await gantiSandiAkun(U1, "apa saja", "baru1234", k)).toBe("akun_google");
    expect(k.auth.signInWithPassword).not.toHaveBeenCalled();
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it("sandi baru ditolak Supabase tetap mencabut sesi sementara", async () => {
    pasang(akunHp, { code: "same_password", message: "New password should be different" });
    const k = klien();
    expect(await gantiSandiAkun(U1, "lama1234", "lama1234", k)).toBe("sandi_ditolak");
    expect(k.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("akun tidak ditemukan mengembalikan galat", async () => {
    setSupabaseForTests({
      auth: { admin: { getUserById: vi.fn(async () => ({ data: { user: null }, error: { message: "tidak ada" } })) } },
    } as any);
    expect(await gantiSandiAkun(U1, "lama1234", "baru1234", klien())).toBe("galat");
  });
});
