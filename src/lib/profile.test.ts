import { beforeEach, describe, expect, it } from "vitest";
import { setSupabaseForTests } from "./supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { getFarmerMinPrice, getFarmerProfile } from "../agent/tools/context";
import { getProfile, saveProfile, profileFromForm, profileSchema, setCropActive } from "./profile";

const U1 = "11111111-1111-4111-8111-111111111111";
type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

const ok = {
  name: "Budi Santoso",
  phone: "081234567890",
  admin1: "JAWA BARAT",
  admin2: "TASIKMALAYA",
  village: "Sukamaju",
  crops: [
    { commodity: "Onions (shallot)", estVolumeKg: 800, minPriceIdr: 25000 },
  ],
  consent: true,
};

beforeEach(() => {
  t = {
    markets: [
      { name: "Pasar A", admin1: "JAWA BARAT", admin2: "TASIKMALAYA" },
      { name: "Pasar B", admin1: "JAWA BARAT", admin2: "KOTA BANDUNG" },
      { name: "Pasar C", admin1: "JAWA BARAT", admin2: "KOTA BANDUNG" },
    ],
    price_observations: [
      { id: 1, commodity: "Onions (shallot)" },
      { id: 2, commodity: "Chili (red, curly)" },
    ],
    farmers: [],
    farmer_crops: [],
  };
  setSupabaseForTests(fakeSupabase(t));
});

describe("saveProfile", () => {
  it("profil baru: petani dan komoditas tersimpan, persetujuan dicatat, tertaut ke akun", async () => {
    const r = await saveProfile(U1, ok);
    expect(r.ok).toBe(true);
    expect(t.farmers).toHaveLength(1);
    expect(t.farmers[0]).toMatchObject({ user_id: U1, is_real: true, name: "Budi Santoso" });
    expect(t.farmers[0].consent_at).toBeTruthy();
    expect(t.farmer_crops).toEqual([
      expect.objectContaining({ commodity: "Onions (shallot)", est_volume_kg: 800, min_price_idr: 25000 }),
    ]);
  });
  it("tanpa persetujuan pada profil pertama: ditolak, tidak ada yang tersimpan", async () => {
    const r = await saveProfile(U1, { ...ok, consent: false });
    expect(r).toEqual({ ok: false, errors: [expect.stringMatching(/Persetujuan/)] });
    expect(t.farmers).toHaveLength(0);
  });
  it("ubah profil: tanpa persetujuan baru, komoditas diganti, tidak ada baris ganda", async () => {
    await saveProfile(U1, ok);
    const r = await saveProfile(U1, {
      ...ok,
      consent: undefined,
      village: "Baru",
      crops: [{ commodity: "Chili (red, curly)", minPriceIdr: 40000 }],
    });
    expect(r.ok).toBe(true);
    expect(t.farmers).toHaveLength(1);
    expect(t.farmers[0].village).toBe("Baru");
    expect(t.farmer_crops.map((c) => c.commodity)).toEqual(["Chili (red, curly)"]);
  });
  it("komoditas tanpa data harga, lokasi di luar daftar, dan komoditas dobel ditolak", async () => {
    for (const bad of [
      { crops: [{ commodity: "Durian", minPriceIdr: 1000 }] },
      { admin2: "KOTA MEDAN" },
      { crops: [ok.crops[0], ok.crops[0]] },
    ]) {
      const r = await saveProfile(U1, { ...ok, ...bad });
      expect(r.ok).toBe(false);
    }
    expect(t.farmers).toHaveLength(0);
  });
  it("masukan tidak sah ditolak: telepon, harga nol, kode cuaca salah", async () => {
    for (const bad of [
      { phone: "12345" },
      { crops: [{ commodity: "Onions (shallot)", minPriceIdr: 0 }] },
      { adm4Code: "abc" },
      { name: "" },
    ]) {
      const r = await saveProfile(U1, { ...ok, ...bad });
      expect(r.ok).toBe(false);
    }
  });
  it("kode cuaca yang sah diterima", async () => {
    const r = await saveProfile(U1, { ...ok, adm4Code: "32.06.24.2002" });
    expect(r.ok).toBe(true);
    expect(t.farmers[0].adm4_code).toBe("32.06.24.2002");
  });
});

describe("getProfile", () => {
  it("mengembalikan profil milik akun itu saja; akun lain null", async () => {
    await saveProfile(U1, ok);
    expect((await getProfile(U1))?.crops[0].commodity).toBe("Onions (shallot)");
    expect(await getProfile("22222222-2222-4222-8222-222222222222")).toBeNull();
  });
});

describe("profileFromForm", () => {
  it("memetakan formulir: lokasi dipecah, spasi telepon dibuang, harga kosong ditolak skema", () => {
    const d = new FormData();
    for (const [k, v] of [["name", "Budi"], ["phone", "0812-3456 7890"], ["lokasi", "JAWA BARAT|GARUT"], ["village", "Sukamaju"],
      ["commodity", "Rice"], ["volume", ""], ["min", ""]]) d.append(k, v);
    const p = profileFromForm(d);
    expect(p).toMatchObject({ phone: "081234567890", admin1: "JAWA BARAT", admin2: "GARUT", consent: false });
    expect(p.crops[0].estVolumeKg).toBeUndefined();
    expect(profileSchema.safeParse(p).success).toBe(false);
  });
});

describe("komoditas nonaktif", () => {
  it("tidak dibaca agen, tetap nonaktif setelah profil disimpan ulang, dan hanya pemilik yang bisa mengubah", async () => {
    await saveProfile(U1, ok);
    const id = t.farmers[0].id;
    await expect(setCropActive("22222222-2222-4222-8222-222222222222", "Onions (shallot)", false)).rejects.toThrow();
    await setCropActive(U1, "Onions (shallot)", false);
    await saveProfile(U1, ok);
    expect((await getProfile(U1))?.crops[0].active).toBe(false);
    expect((await getFarmerProfile(id)).crops).toEqual([]);
    await expect(getFarmerMinPrice(id, "Onions (shallot)")).rejects.toThrow(/dinonaktifkan/);
  });
});

describe("detail komoditas", () => {
  it("varietas, luas, musim, dan grade tersimpan dari formulir dan terbaca lagi", async () => {
    const d = new FormData();
    for (const [k, v] of [["name", "Budi"], ["phone", "081234567890"], ["lokasi", "JAWA BARAT|TASIKMALAYA"], ["village", "Sukamaju"], ["consent", "on"],
      ["commodity", "Onions (shallot)"], ["volume", ""], ["min", "25000"], ["variety", "Bima"], ["area", "0,5 ha"], ["cycle", "Kemarau"], ["grade", ""]]) d.append(k, v);
    expect((await saveProfile(U1, profileFromForm(d))).ok).toBe(true);
    expect((await getProfile(U1))?.crops[0]).toMatchObject({ variety: "Bima", area: "0,5 ha", cycle: "Kemarau", grade: "" });
  });
});
