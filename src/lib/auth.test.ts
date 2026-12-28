import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { setSupabaseForTests } from "./supabase";
import {
  SESSION_COOKIE,
  cabutSesi,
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
  const akunSurel = {
    id: U1,
    email: "petani@contoh.id",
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

  it("akun surel: sandi lama dicek lalu sandi baru disimpan, sesi sementara dicabut", async () => {
    const { updateUserById } = pasang(akunSurel);
    const k = klien();
    expect(await gantiSandiAkun(U1, "lama1234", "baru1234", k)).toBe("ok");
    expect(k.auth.signInWithPassword).toHaveBeenCalledWith({
      email: akunSurel.email,
      password: "lama1234",
    });
    expect(updateUserById).toHaveBeenCalledWith(U1, { password: "baru1234" });
    expect(k.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("sandi lama salah: sandi tidak diperbarui", async () => {
    const { updateUserById } = pasang(akunSurel);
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
    pasang(akunSurel, { code: "same_password", message: "New password should be different" });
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

describe("cabutSesi", () => {
  it("token sah: cabut sesi lokal tanpa menyegarkan", async () => {
    const signOut = vi.fn(async () => ({ data: null, error: null }));
    const segarkan = vi.fn(async () => ({ accessToken: "baru", refreshToken: "r2", expiresIn: 3600 }));
    setSupabaseForTests({ auth: { admin: { signOut } } } as any);
    await cabutSesi("tok-1", "r1", segarkan);
    expect(signOut).toHaveBeenCalledWith("tok-1", "local");
    expect(segarkan).not.toHaveBeenCalled();
  });

  it("token kosong atau kedaluwarsa (401/403): segarkan lalu cabut", async () => {
    const signOut = vi.fn(async (jwt: string) =>
      jwt === "basi" ? { data: null, error: { status: 403 } } : { data: null, error: null },
    );
    const segarkan = vi.fn(async () => ({ accessToken: "baru", refreshToken: "r2", expiresIn: 3600 }));
    setSupabaseForTests({ auth: { admin: { signOut } } } as any);
    await cabutSesi(undefined, "r1", segarkan);
    await cabutSesi("basi", "r1", segarkan);
    expect(segarkan).toHaveBeenCalledTimes(2);
    expect(signOut).toHaveBeenLastCalledWith("baru", "local");
  });

  it("tanpa cookie tidak memanggil Supabase; galat jaringan tidak melempar", async () => {
    const signOut = vi.fn(async () => {
      throw new Error("jaringan putus");
    });
    const segarkan = vi.fn(async () => null);
    setSupabaseForTests({ auth: { admin: { signOut } } } as any);
    await cabutSesi(undefined, undefined, segarkan);
    expect(signOut).not.toHaveBeenCalled();
    await expect(cabutSesi("tok-1", "r1", segarkan)).resolves.toBeUndefined();
    expect(segarkan).not.toHaveBeenCalled();
  });

  it("galat selain 401/403 tidak mencoba menyegarkan ulang", async () => {
    const signOut = vi.fn(async () => ({ data: null, error: { status: 500 } }));
    const segarkan = vi.fn(async () => ({ accessToken: "baru", refreshToken: "r2", expiresIn: 3600 }));
    setSupabaseForTests({ auth: { admin: { signOut } } } as any);
    await cabutSesi("tok-1", "r1", segarkan);
    expect(segarkan).not.toHaveBeenCalled();
  });
});
