import { beforeEach, expect, it } from "vitest";
import { setSupabaseForTests } from "../lib/supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { createApi } from "../api/handlers";
import { getFarmerProfile } from "./tools/context";
import { drafAgen, setujuiDrafAgen } from "./dariHalaman";
import { setujuiPenawaranProspek, ubahPenawaranProspek } from "../lib/prospek";
import { createRun, runAgent, type Model } from "./runner";

const FID = "00000000-0000-4000-8000-0000000000f1";
let t: Record<string, Record<string, any>[]>;

beforeEach(() => {
  t = {
    buyer_prospects: [
      {
        id: 1,
        farmer_id: FID,
        name: "Pasar A",
        commodity: "Chili (red, curly)",
        status: "aktif",
        phone: "081234567890",
        need_date: "2999-01-01",
      },
    ],
    harvest_lots: [
      {
        id: 1,
        farmer_id: FID,
        commodity: "Chili (red, curly)",
        status: "siap",
        volume_kg: 100000,
      },
    ],
    price_observations: [{ id: 1, commodity: "Chili (red, curly)" }],
    farmers: [
      {
        id: FID,
        name: "Pak Dedi (dummy)",
        admin2: "TASIKMALAYA",
        adm4_code: null,
        min_price_idr: 50000,
      },
    ],
  };
  setSupabaseForTests(fakeSupabase(t));
});

// Model tiruan: draf, lalu send_offer, lalu jawaban teks.
async function sampaiMenunggu() {
  let n = 0;
  const model: Model = async (h) => {
    n++;
    if (n === 3) return { role: "model", parts: [{ text: "ok" }] };
    const functionCall =
      n === 1
        ? {
            name: "create_offer_draft",
            args: {
              prospectId: 1,
              commodity: "Chili (red, curly)",
              volumeKg: 100,
              pricePerKg: 70000,
            },
          }
        : {
            name: "send_offer",
            args: {
              offerId: (h.at(-1)!.parts![0].functionResponse!.response as any)
                .output.offerId,
            },
          };
    return { role: "model", parts: [{ functionCall }] };
  };
  await runAgent(await createRun("buat draf harga 70000"), FID, model);
  return () => model;
}

it("setujui dari halaman: approvals, penawaran, dan run ikut berubah", async () => {
  const model = await sampaiMenunggu();
  const draf = (await drafAgen(FID, { prospect_id: 1 }))!;
  const nilai = { volume_kg: "100", price_per_kg: "72000" };
  expect(
    await setujuiDrafAgen(
      FID,
      draf,
      t.prospect_offers[0].message,
      nilai,
      model,
    ),
  ).toEqual({ ok: true });
  expect(t.approvals[0].status).toBe("edited");
  expect(t.prospect_offers[0]).toMatchObject({
    status: "disetujui",
    price_per_kg: 72000,
  });
  expect(t.prospect_offers[0].message).toContain("72.000");
  expect(t.agent_runs[0].status).toBe("completed");
});

it("volume beda ditolak tanpa memutuskan apa pun", async () => {
  const model = await sampaiMenunggu();
  const draf = (await drafAgen(FID, { id: t.prospect_offers[0].id }))!;
  const nilai = { volume_kg: "200", price_per_kg: "70000" };
  expect((await setujuiDrafAgen(FID, draf, "halo", nilai, model)).ok).toBe(
    false,
  );
  expect(t.approvals[0].status).toBe("pending");
});

it("penawaran sudah diubah di luar jalur persetujuan: menolak dari kartu agen dijawab 409", async () => {
  const model = await sampaiMenunggu();
  const id = "11111111-1111-4111-8111-111111111111";
  t.approvals[0].id = id;
  t.agent_runs[0].user_id = "u1";
  t.prospect_offers[0].status = "disetujui";
  const api = createApi({
    farmer: async () => ({ id: FID, userId: "u1" }) as any,
    model,
  });
  const req = new Request("http://x", {
    method: "POST",
    body: JSON.stringify({ decision: "reject" }),
  });
  expect((await api.postApproval(req, id)).status).toBe(409);
});

it("dua komoditas untuk satu pembeli: menyetujui satu tidak menyentuh yang lain", async () => {
  const draf = (id: number, commodity: string) => ({
    id,
    prospect_id: 1,
    farmer_id: FID,
    commodity,
    status: "persetujuan",
    is_current: true,
    message: commodity,
    need_date: null,
  });
  t.prospect_offers = [draf(1, "Rice"), draf(2, "Maize")];
  expect(await setujuiPenawaranProspek(FID, 1, "halo", undefined, 2)).toEqual({
    ok: true,
  });
  expect(t.prospect_offers.map((o) => o.status)).toEqual([
    "persetujuan",
    "disetujui",
  ]);
});

it("G2: volume melebihi stok bebas ditolak saat menyetujui dan saat sepakat", async () => {
  t.buyer_prospects[0].commodity = "Chili (red, curly)";
  const model = await sampaiMenunggu();
  t.harvest_lots[0].volume_kg = 50;
  const draf = (await drafAgen(FID, { prospect_id: 1 }))!;
  expect(
    await setujuiDrafAgen(FID, draf, "halo", undefined, model),
  ).toMatchObject({ ok: false, galat: expect.stringContaining("hanya 50 kg") });
  expect(t.approvals[0].status).toBe("pending");
  expect(
    (
      await setujuiPenawaranProspek(FID, 1, "halo", {
        volume_kg: "51",
        price_per_kg: "70000",
      })
    ).ok,
  ).toBe(false);
  expect(t.prospect_offers[0].status).toBe("persetujuan");
  t.prospect_offers[0].status = "terkirim";
  const id = t.prospect_offers[0].id;
  expect(
    (
      await ubahPenawaranProspek(FID, id, "kesepakatan", {
        need_date: "2999-01-01",
      })
    ).ok,
  ).toBe(false);
  expect(t.prospect_offers[0].status).toBe("terkirim");
  t.harvest_lots[0].volume_kg = 100;
  expect(
    (
      await ubahPenawaranProspek(FID, id, "kesepakatan", {
        need_date: "2999-01-01",
      })
    ).ok,
  ).toBe(true);
});

it("G3: agen menerima stok nyata beserta perkiraan profil", async () => {
  t.farmer_crops = [
    {
      farmer_id: FID,
      commodity: "Chili (red, curly)",
      est_volume_kg: 1800,
      min_price_idr: 50000,
      active: true,
    },
  ];
  t.harvest_lots[0].status = "menunggu";
  expect((await getFarmerProfile(FID)).crops[0]).toMatchObject({
    stokSiapJualKg: 0,
    perkiraanProfilKg: 1800,
  });
});

it("jadwal panen yang belum dipetik terbaca agen beserta selisih harinya", async () => {
  t.harvest_lots = [
    {
      id: 1,
      farmer_id: FID,
      commodity: "Cabai",
      location: "A",
      status: "menunggu",
      grade: "Grade A",
      volume_kg: 100,
      harvest_date: "2000-01-01",
      actual_date: null,
    },
  ];
  const { jadwalPanen } = await getFarmerProfile(FID);
  expect(jadwalPanen).toEqual([
    expect.objectContaining({ tanggalPanen: "2000-01-01", status: "menunggu" }),
  ]);
  expect(jadwalPanen[0].hariLagi).toBeLessThan(0);
});

it("panen yang sudah dipetik terbaca agen walau tak ada jadwal", async () => {
  t.harvest_lots = [
    {
      id: 1,
      farmer_id: FID,
      commodity: "Cabai",
      location: "A",
      status: "siap",
      grade: "Grade A",
      volume_kg: 50,
      harvest_date: "2000-01-01",
      actual_date: "2000-01-02",
    },
  ];
  const profil = await getFarmerProfile(FID);
  expect(profil.jadwalPanen).toEqual([]);
  expect(profil.riwayatPanen).toEqual([
    { commodity: "Cabai", tanggalDipetik: "2000-01-02", volumeKg: 50, hariSetelahTanam: null },
  ]);
});

it("hitung hari sejak tanam dan sisa yang belum dipanen", async () => {
  t.farmer_crops = [
    { farmer_id: FID, commodity: "Cabai", est_volume_kg: 250, min_price_idr: 1, active: true },
  ];
  t.farmer_plantings = [
    { farmer_id: FID, land_id: "x", commodity: "Cabai", planted_on: "2000-12-01" },
  ];
  t.harvest_lots = [
    { id: 1, farmer_id: FID, commodity: "Cabai", location: "A", status: "siap", grade: "Grade A", volume_kg: 50, harvest_date: "2000-12-15", actual_date: "2000-12-15" },
  ];
  const profil = await getFarmerProfile(FID);
  expect(profil.crops[0]).toMatchObject({ sudahDipanenKg: 50, belumDipanenKg: 200 });
  expect(profil.riwayatPanen[0].hariSetelahTanam).toBe(14);
});
