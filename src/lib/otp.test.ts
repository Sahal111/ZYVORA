import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ signUp: vi.fn(), verifyOtp: vi.fn(), updateUser: vi.fn() }));
const deleteUser = vi.hoisted(() => vi.fn());
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth }) }));
vi.mock("./supabase", () => ({ getSupabase: () => ({ auth: { admin: { deleteUser } } }) }));

import { signUpHp, verifikasiHp } from "./auth";

const sesi = { access_token: "t", expires_in: 3600 };
beforeEach(() => vi.resetAllMocks());

describe("OTP nomor HP", () => {
  it("Confirm phone mati (sesi langsung) ditolak dan akun dihapus", async () => {
    auth.signUp.mockResolvedValue({ data: { session: sesi, user: { id: "u1" } }, error: null });
    expect((await signUpHp("6281234567890", "rahasia123", {})).ok).toBe(false);
    expect(deleteUser).toHaveBeenCalledWith("u1");
  });
  it("kode salah tidak memberi sesi", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: null }, error: {} });
    expect(await verifikasiHp("6281234567890", "000000", "rahasia123")).toBe("kode_salah");
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it("kode benar memasang sandi pemegang OTP", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: sesi }, error: null });
    auth.updateUser.mockResolvedValue({ error: { code: "same_password" } });
    expect(await verifikasiHp("6281234567890", "123456", "rahasia123")).toEqual({ accessToken: "t", expiresIn: 3600 });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "rahasia123" });
  });
});
