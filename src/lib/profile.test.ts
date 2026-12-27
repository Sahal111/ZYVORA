import { beforeEach, describe, expect, it } from "vitest";
import { setSupabaseForTests } from "./supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { getFarmerMinPrice, getFarmerProfile } from "../agent/tools/context";
import {
  farmFromForm,
  farmSchema,
  getProfile,
  landFromForm,
  landSchema,
  saveFarmProfile,
  saveLand,
  savePlanting,
  hapusPlanting,
  hapusLand,
  saveProfile,
  saveSettings,
  profileFromForm,
  profileSchema,
  setCropActive,
} from "./profile";

const U1 = "11111111-1111-4111-8111-111111111111";
type Tables = Record<string, Record<string, any>[]>;
let t: Tables;

const ok = {
  name: "Budi Santoso",
  phone: "081234567890",
  admin1: "JAWA BARAT",
  admin2: "TASIKMALAYA",
  village: "Sukamaju",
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
    expect(t.farmers[0]).toMatchObject({
      user_id: U1,
      is_real: true,
      name: "Budi Santoso",
    });
    expect(t.farmers[0].consent_at).toBeTruthy();
  });
  it("tanpa persetujuan pada profil pertama: ditolak, tidak ada yang tersimpan", async () => {
    const r = await saveProfile(U1, { ...ok, consent: false });
    expect(r).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Persetujuan/)],
    });
    expect(t.farmers).toHaveLength(0);
  });
  it("ubah profil: tanpa persetujuan baru, tidak ada baris ganda", async () => {
    await saveProfile(U1, ok);
    expect(
      (await saveProfile(U1, { ...ok, consent: undefined, village: "Baru" }))
        .ok,
    ).toBe(true);
    expect(t.farmers).toHaveLength(1);
    expect(t.farmers[0].village).toBe("Baru");
  });
  it("masukan tidak sah ditolak: lokasi, telepon, kode cuaca, nama", async () => {
    for (const bad of [
      { admin2: "KOTA MEDAN" },
      { phone: "12345" },
      { adm4Code: "abc" },
      { name: "" },
    ]) {
      expect((await saveProfile(U1, { ...ok, ...bad })).ok).toBe(false);
    }
    expect(t.farmers).toHaveLength(0);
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
    expect((await getProfile(U1))?.name).toBe("Budi Santoso");
    expect(await getProfile("22222222-2222-4222-8222-222222222222")).toBeNull();
  });

  it("menghitung penawaran berstatus kesepakatan milik akun itu saja", async () => {
    const U2 = "22222222-2222-4222-8222-222222222222";
    await saveProfile(U1, ok);
    await saveProfile(U2, { ...ok, name: "Siti Aminah" });
    const [a, b] = t.farmers.slice(-2).map((f) => f.id);
    t.prospect_offers = [
      { id: 1, farmer_id: a, status: "kesepakatan" },
      { id: 2, farmer_id: a, status: "disetujui" },
      { id: 3, farmer_id: b, status: "kesepakatan" },
      { id: 4, farmer_id: b, status: "kesepakatan" },
    ];
    expect((await getProfile(U1))?.approvedAgreements).toBe(1);
    expect((await getProfile(U2))?.approvedAgreements).toBe(2);
  });
});

describe("pengaturan", () => {
  it("hanya menyimpan izin lokasi; pengaturan lama diabaikan", async () => {
    const settings = { privasi: { lokasi: false } };
    expect(
      await saveSettings("22222222-2222-4222-8222-222222222222", settings),
    ).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Lengkapi Informasi Pribadi/)],
    });
    await saveProfile(U1, ok);
    expect(
      await saveSettings(U1, { ...settings, pref: { regions: "Bandung" } }),
    ).toEqual({ ok: true });
    expect(t.farmers[0].settings).toEqual(settings);
    expect((await getProfile(U1))?.settings).toEqual(settings);
    expect((await saveSettings(U1, { privasi: { lokasi: "ya" } })).ok).toBe(
      false,
    );
  });
});

// Profil + satu lahan bertanam bawang merah.
async function siapkanTanaman() {
  await saveProfile(U1, ok);
  const l = await saveLand(U1, {
    name: "Lahan A",
    location: "Blok 1",
    areaHa: 1,
    ownership: "Milik Sendiri",
  });
  if (!l.ok) throw new Error("gagal simpan lahan");
  const tanam = {
    landId: l.landId,
    commodity: "Onions (shallot)",
    variety: "Bima",
    plantedOn: "2026-11-01",
    estVolumeKg: 800,
    minPriceIdr: 25000,
  };
  expect(await savePlanting(U1, tanam)).toEqual({ ok: true });
  return { landId: l.landId, tanam };
}

describe("profileFromForm", () => {
  it("memetakan formulir: lokasi dipecah, spasi telepon dibuang", () => {
    const d = new FormData();
    for (const [k, v] of [
      ["name", "Budi"],
      ["phone", "0812-3456 7890"],
      ["lokasi", "JAWA BARAT|GARUT"],
      ["village", "Sukamaju"],
    ])
      d.append(k, v);
    expect(profileFromForm(d)).toMatchObject({
      phone: "081234567890",
      admin1: "JAWA BARAT",
      admin2: "GARUT",
      consent: false,
    });
  });
});

describe("komoditas per lahan", () => {
  it("perkiraan dijumlahkan lintas lahan; harga satu per komoditas; hapus terakhir membuang komoditas", async () => {
    const { tanam } = await siapkanTanaman();
    const id = t.farmers[0].id;
    const b = await saveLand(U1, {
      name: "Lahan B",
      location: "Blok 2",
      areaHa: 1,
      ownership: "Sewa",
    });
    if (!b.ok) throw new Error("gagal");
    await savePlanting(U1, {
      ...tanam,
      landId: b.landId,
      estVolumeKg: 200,
      minPriceIdr: 30000,
    });
    expect(t.farmer_crops).toHaveLength(1);
    expect(t.farmer_crops[0]).toMatchObject({
      est_volume_kg: 1000,
      min_price_idr: 30000,
    });
    expect(
      (await getFarmerProfile(id)).lands.map((l) => l.commodities),
    ).toEqual([["Onions (shallot)"], ["Onions (shallot)"]]);

    const [p1, p2] = (await getProfile(U1))!.plantings;
    expect(await hapusPlanting(U1, tanam.commodity, p1.id)).toBe(true);
    expect(t.farmer_crops[0].est_volume_kg).toBe(200);
    await hapusPlanting(U1, tanam.commodity, p2.id);
    expect(t.farmer_crops).toHaveLength(0);
  });

  it("menolak lahan orang lain, komoditas tak dikenal, dan harga nol", async () => {
    const { tanam } = await siapkanTanaman();
    await saveProfile("22222222-2222-4222-8222-222222222222", ok);
    expect(
      (await savePlanting("22222222-2222-4222-8222-222222222222", tanam)).ok,
    ).toBe(false);
    expect((await savePlanting(U1, { ...tanam, commodity: "Durian" })).ok).toBe(
      false,
    );
    expect((await savePlanting(U1, { ...tanam, minPriceIdr: 0 })).ok).toBe(
      false,
    );
    expect(t.farmer_crops).toHaveLength(1);
  });
});

describe("komoditas nonaktif", () => {
  it("tidak dibaca agen, tetap nonaktif setelah disimpan ulang, dan hanya pemilik yang bisa mengubah", async () => {
    const { tanam } = await siapkanTanaman();
    const id = t.farmers[0].id;
    await expect(
      setCropActive(
        "22222222-2222-4222-8222-222222222222",
        "Onions (shallot)",
        false,
      ),
    ).rejects.toThrow();
    await setCropActive(U1, "Onions (shallot)", false);
    await savePlanting(U1, tanam);
    expect((await getProfile(U1))?.crops[0].active).toBe(false);
    expect((await getFarmerProfile(id)).crops).toEqual([]);
    await expect(getFarmerMinPrice(id, "Onions (shallot)")).rejects.toThrow(
      /dinonaktifkan/,
    );
  });
});

describe("data lahan", () => {
  const lahan = {
    name: "Lahan Utama",
    location: "TASIKMALAYA",
    areaHa: 1.5,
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
      expect.objectContaining({
        farmer_id: id,
        name: "Lahan Utama",
        area_ha: 1.5,
        ownership: "Milik Sendiri",
      }),
    ]);
    expect((await getProfile(U1))?.lands).toEqual([
      {
        id: r.landId,
        name: lahan.name,
        location: lahan.location,
        area: lahan.areaHa,
        ownership: lahan.ownership,
        coords: lahan.coords,
        notes: lahan.notes,
      },
    ]);
    expect((await getFarmerProfile(id)).lands).toEqual([
      {
        name: lahan.name,
        location: lahan.location,
        areaHa: lahan.areaHa,
        commodities: [],
        ownership: lahan.ownership,
        coords: lahan.coords,
        notes: lahan.notes,
      },
    ]);
  });

  it("mengubah lahan sendiri; lahan milik petani lain ditolak dan tidak berubah", async () => {
    await saveProfile(U1, ok);
    const r = await saveLand(U1, lahan);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(
      await saveLand(U1, {
        ...lahan,
        id: r.landId,
        name: "Lahan Baru",
        areaHa: 2,
        coords: "",
        notes: "",
      }),
    ).toEqual({
      ok: true,
      landId: r.landId,
    });
    expect(t.farmer_lands).toHaveLength(1);
    expect(t.farmer_lands[0]).toMatchObject({
      name: "Lahan Baru",
      area_ha: 2,
      coords: null,
      notes: null,
    });

    const U2 = "22222222-2222-4222-8222-222222222222";
    await saveProfile(U2, ok);
    const other = await saveLand(U2, lahan);
    expect(other.ok).toBe(true);
    if (!other.ok) return;
    expect(
      await saveLand(U1, { ...lahan, id: other.landId, name: "Ambil alih" }),
    ).toEqual({
      ok: false,
      errors: [expect.stringMatching(/bukan milik Anda/)],
    });
    expect((await getProfile(U2))?.lands[0].name).toBe("Lahan Utama");
  });

  it("menghapus lahan sendiri saja", async () => {
    await saveProfile(U1, ok);
    const r = await saveLand(U1, lahan);
    if (!r.ok) throw new Error("gagal simpan");
    const U2 = "22222222-2222-4222-8222-222222222222";
    await saveProfile(U2, ok);
    expect(await hapusLand(U2, r.landId)).toBe(false);
    expect(await hapusLand(U1, r.landId)).toBe(true);
    expect(t.farmer_lands).toHaveLength(0);
  });

  it("menolak simpan tanpa profil dan isian tidak sah; formulir dipetakan", async () => {
    expect(
      await saveLand("33333333-3333-4333-8333-333333333333", lahan),
    ).toEqual({
      ok: false,
      errors: [expect.stringMatching(/Lengkapi Informasi Pribadi/)],
    });
    await saveProfile(U1, ok);
    for (const bad of [
      { areaHa: 0 },
      { areaHa: -1 },
      { name: "" },
      { location: "" },
      { ownership: "" },
      { id: "L1" },
    ]) {
      expect((await saveLand(U1, { ...lahan, ...bad })).ok).toBe(false);
    }
    expect(t.farmer_lands).toBeUndefined();

    const d = new FormData();
    for (const [k, v] of [
      ["name", "Lahan Dua"],
      ["location", "TASIKMALAYA"],
      ["area", "0.75"],
      ["ownership", "Sewa Garap"],
      ["coords", ""],
      ["notes", ""],
    ])
      d.append(k, v);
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
    expect(
      await saveFarmProfile("22222222-2222-4222-8222-222222222222", usaha),
    ).toEqual({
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
    for (const [k, v] of [
      ["name", "Kebun Makmur"],
      ["type", "Individu"],
      ["role", ""],
      ["since", ""],
      ["scale", ""],
      ["mainCommodity", ""],
      ["desc", ""],
    ])
      d.append(k, v);
    const f = farmFromForm(d);
    expect(f).toMatchObject({
      name: "Kebun Makmur",
      type: "Individu",
      role: "",
      since: "",
    });
    expect(farmSchema.safeParse(f).success).toBe(true);
  });
});
