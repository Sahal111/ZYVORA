import { beforeEach, describe, expect, it } from "vitest";
import { setSupabaseForTests } from "./supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { getFarmerMinPrice, getFarmerProfile } from "../agent/tools/context";
import { farmFromForm, farmSchema, getProfile, landFromForm, landSchema, saveFarmProfile, saveLand, saveProfile, saveSettings, profileFromForm, profileSchema, setCropActive } from "./profile";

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

  it("menghitung kesepakatan dari approvals milik pengguna berstatus approved/edited saja", async () => {
    const U2 = "22222222-2222-4222-8222-222222222222";
    await saveProfile(U1, ok);
    await saveProfile(U2, { ...ok, name: "Siti Aminah" });
    t.agent_runs = [
      { id: "run-a", user_id: U1 },
      { id: "run-b", user_id: U1 },
      { id: "run-c", user_id: U2 },
    ];
    t.approvals = [
      { id: "a1", run_id: "run-a", status: "approved" },
      { id: "a2", run_id: "run-a", status: "edited" },
      { id: "a3", run_id: "run-a", status: "pending" },
      { id: "a4", run_id: "run-a", status: "rejected" },
      { id: "a5", run_id: "run-b", status: "approved" },
      { id: "a6", run_id: "run-c", status: "approved" },
    ];
    expect((await getProfile(U1))?.approvedAgreements).toBe(3);
    expect((await getProfile(U2))?.approvedAgreements).toBe(1);
  });
});

describe("pengaturan", () => {
  it("tersimpan di farmers.settings, terbaca getProfile, dan masukan tidak sah ditolak", async () => {
    const settings = {
      notif: {
        push: false,
        email: true,
        wa: false,
        quiet: "22:00 – 05:00 WIB",
        alerts: [true, false, true, false],
      },
      pref: {
        regions: "Garut, Bandung",
        priority: "Onions (shallot)",
        minVol: "250 kg",
        buyer: "Distributor Terverifikasi & Pasar Induk",
        handover: "Pengambilan atau pengiriman",
        channel: "WhatsApp",
        terms: "DP min. 50% sebelum muat",
      },
      privasi: { konfirmasi: true, kontak: false, lokasi: true },
    };
    expect(await saveSettings("22222222-2222-4222-8222-222222222222", settings)).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Lengkapi Informasi Pribadi/)],
    });
    await saveProfile(U1, ok);
    expect(await saveSettings(U1, { ...settings, integrasi: [{ id: "wa", connected: true }] })).toEqual({ ok: true });
    expect(t.farmers[0].settings).toEqual(settings);
    expect((await getProfile(U1))?.settings).toEqual(settings);
    expect((await saveSettings(U1, { ...settings, notif: { ...settings.notif, alerts: [true] } })).ok).toBe(false);
    expect((await saveSettings(U1, { ai: { mode: "Analisis" } })).ok).toBe(true);
    expect(t.farmers[0].settings).toEqual(settings);
  });

  it("menggabungkan perubahan sebagian tanpa menghapus pengaturan lain", async () => {
    await saveProfile(U1, ok);
    const farmer = t.farmers[0];
    farmer.settings = { notif: { push: true, email: true }, ai: { mode: "Asistif" } };
    expect(await saveSettings(U1, { notif: { push: false }, pref: { regions: "Bandung" } })).toEqual({ ok: true });
    expect(t.farmers[0].settings).toEqual({ notif: { push: false, email: true }, ai: { mode: "Asistif" }, pref: { regions: "Bandung" } });
    expect(await saveSettings(U1, { ai: { mode: "Analisis" } })).toEqual({ ok: true });
    expect((await getProfile(U1))?.settings).toEqual({ notif: { push: false, email: true }, pref: { regions: "Bandung" } });
    expect((await saveSettings(U1, { integrasi: [{ id: "bmkg", connected: true }] })).ok).toBe(true);
    expect(t.farmers[0].settings).toEqual({ notif: { push: false, email: true }, ai: { mode: "Asistif" }, pref: { regions: "Bandung" } });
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

describe("data lahan", () => {
  const lahan = {
    name: "Lahan Utama",
    location: "TASIKMALAYA",
    areaHa: 1.5,
    commodity: "Onions (shallot)",
    ownership: "Milik Sendiri",
    coords: "-7.36, 108.12",
    notes: "Irigasi teknis stabil",
  };

  it("tersimpan di farmer_lands dan terbaca profil serta konteks agen", async () => {
    await saveProfile(U1, ok);
    const r = await saveLand(U1, lahan);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const id = t.farmers[0].id;
    expect(t.farmer_lands).toEqual([
      expect.objectContaining({ farmer_id: id, name: "Lahan Utama", area_ha: 1.5, ownership: "Milik Sendiri" }),
    ]);
    expect((await getProfile(U1))?.lands).toEqual([
      {
        id: r.landId,
        name: lahan.name,
        location: lahan.location,
        area: lahan.areaHa,
        commodity: lahan.commodity,
        ownership: lahan.ownership,
        coords: lahan.coords,
        notes: lahan.notes,
      },
    ]);
    expect((await getFarmerProfile(id)).lands).toEqual([
      { name: lahan.name, location: lahan.location, areaHa: lahan.areaHa, commodity: lahan.commodity, ownership: lahan.ownership, coords: lahan.coords, notes: lahan.notes },
    ]);
  });

  it("mengubah lahan sendiri; lahan milik petani lain ditolak dan tidak berubah", async () => {
    await saveProfile(U1, ok);
    const r = await saveLand(U1, lahan);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(await saveLand(U1, { ...lahan, id: r.landId, name: "Lahan Baru", areaHa: 2, coords: "", notes: "" })).toEqual({
      ok: true,
      landId: r.landId,
    });
    expect(t.farmer_lands).toHaveLength(1);
    expect(t.farmer_lands[0]).toMatchObject({ name: "Lahan Baru", area_ha: 2, coords: null, notes: null });

    const U2 = "22222222-2222-4222-8222-222222222222";
    await saveProfile(U2, ok);
    const other = await saveLand(U2, lahan);
    expect(other.ok).toBe(true);
    if (!other.ok) return;
    expect(await saveLand(U1, { ...lahan, id: other.landId, name: "Ambil alih" })).toEqual({
      ok: false,
      errors: [expect.stringMatching(/bukan milik Anda/)],
    });
    expect((await getProfile(U2))?.lands[0].name).toBe("Lahan Utama");
  });

  it("menolak simpan tanpa profil dan isian tidak sah; formulir dipetakan", async () => {
    expect(await saveLand("33333333-3333-4333-8333-333333333333", lahan)).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Lengkapi Informasi Pribadi/)],
    });
    await saveProfile(U1, ok);
    for (const bad of [
      { areaHa: 0 },
      { areaHa: -1 },
      { name: "" },
      { location: "" },
      { commodity: "" },
      { ownership: "" },
      { id: "L1" },
    ]) {
      expect((await saveLand(U1, { ...lahan, ...bad })).ok).toBe(false);
    }
    expect(t.farmer_lands).toBeUndefined();

    const d = new FormData();
    for (const [k, v] of [["name", "Lahan Dua"], ["location", "TASIKMALAYA"], ["area", "0.75"], ["commodity", "Onions (shallot)"], ["ownership", "Sewa Garap"], ["coords", ""], ["notes", ""]]) d.append(k, v);
    const mapped = landFromForm(d);
    expect(mapped).toMatchObject({ id: undefined, areaHa: 0.75, coords: "" });
    expect(landSchema.safeParse(mapped).success).toBe(true);
  });
});

describe("informasi usaha tani", () => {
  const usaha = {
    name: "Kebun Makmur",
    type: "Kelompok",
    role: "Ketua",
    since: "2018",
    scale: "Hortikultura · 2 ha",
    mainCommodity: "Onions (shallot)",
    desc: "Budidaya hortikultura dengan sortir grade pasar.",
  };

  it("7 kolom usaha tersimpan di farmers, terbaca profil, dan tidak terhapus saat profil disimpan ulang", async () => {
    await saveProfile(U1, ok);
    const r = await saveFarmProfile(U1, usaha);
    expect(r).toEqual({ ok: true, farmerId: t.farmers[0].id });
    expect(t.farmers[0]).toMatchObject({
      farm_name: "Kebun Makmur",
      farm_type: "Kelompok",
      farm_role: "Ketua",
      farm_since: 2018,
      farm_scale: "Hortikultura · 2 ha",
      main_commodity: "Onions (shallot)",
      farm_desc: "Budidaya hortikultura dengan sortir grade pasar.",
    });
    expect((await getProfile(U1))?.farm).toEqual(usaha);
    await saveProfile(U1, ok);
    expect((await getProfile(U1))?.farm).toEqual(usaha);
  });

  it("menolak simpan tanpa profil, tahun tidak sah, dan field wajib kosong", async () => {
    expect(await saveFarmProfile("22222222-2222-4222-8222-222222222222", usaha)).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Lengkapi Informasi Pribadi/)],
    });
    await saveProfile(U1, ok);
    for (const bad of [
      { name: "" },
      { type: "" },
      { since: "1800" },
      { since: "abc" },
      { since: String(new Date().getFullYear() + 1) },
    ]) {
      expect((await saveFarmProfile(U1, { ...usaha, ...bad })).ok).toBe(false);
    }
    expect(t.farmers[0].farm_name).toBeUndefined();
  });

  it("formulir usaha dipetakan dan opsional boleh kosong", () => {
    const d = new FormData();
    for (const [k, v] of [["name", "Kebun Makmur"], ["type", "Individu"], ["role", ""], ["since", ""], ["scale", ""], ["mainCommodity", ""], ["desc", ""]]) d.append(k, v);
    const f = farmFromForm(d);
    expect(f).toMatchObject({ name: "Kebun Makmur", type: "Individu", role: "", since: "" });
    expect(farmSchema.safeParse(f).success).toBe(true);
  });
});
