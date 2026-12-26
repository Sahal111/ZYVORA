import { beforeEach, expect, it } from "vitest";
import { setSupabaseForTests } from "../lib/supabase";
import { fakeSupabase } from "../test/fakeSupabase";
import { createApi } from "../api/handlers";
import { drafAgen, setujuiDrafAgen } from "./dariHalaman";
import { setujuiPenawaranProspek } from "../lib/prospek";
import { createRun, runAgent, type Model } from "./runner";

const FID = "00000000-0000-4000-8000-0000000000f1";
let t: Record<string, Record<string, any>[]>;

beforeEach(() => {
  t = {
    buyer_prospects: [{ id: 1, farmer_id: FID, name: "Pasar A", status: "aktif", phone: "081234567890", need_date: "2999-01-01" }],
    price_observations: [{ id: 1, commodity: "Chili (red, curly)" }],
    farmers: [{ id: FID, name: "Pak Dedi (dummy)", admin2: "TASIKMALAYA", adm4_code: null, min_price_idr: 50000 }],
  };
  setSupabaseForTests(fakeSupabase(t));
});

// Model tiruan: draf, lalu send_offer, lalu jawaban teks.
async function sampaiMenunggu() {
  let n = 0;
  const model: Model = async (h) => {
    n++;
    if (n === 3) return { role: "model", parts: [{ text: "ok" }] };
    const functionCall = n === 1
      ? { name: "create_offer_draft", args: { prospectId: 1, commodity: "Chili (red, curly)", volumeKg: 100, pricePerKg: 70000 } }
      : { name: "send_offer", args: { offerId: (h.at(-1)!.parts![0].functionResponse!.response as any).output.offerId } };
    return { role: "model", parts: [{ functionCall }] };
  };
  await runAgent(await createRun("x"), FID, model);
  return () => model;
}

it("setujui dari halaman: approvals, penawaran, dan run ikut berubah", async () => {
  const model = await sampaiMenunggu();
  const draf = (await drafAgen(FID, { prospect_id: 1 }))!;
  const nilai = { volume_kg: "100", price_per_kg: "72000" };
  expect(await setujuiDrafAgen(FID, draf, t.prospect_offers[0].message, nilai, model)).toEqual({ ok: true });
  expect(t.approvals[0].status).toBe("edited");
  expect(t.prospect_offers[0]).toMatchObject({ status: "disetujui", price_per_kg: 72000 });
  expect(t.prospect_offers[0].message).toContain("72.000");
  expect(t.agent_runs[0].status).toBe("completed");
});

it("volume beda ditolak tanpa memutuskan apa pun", async () => {
  const model = await sampaiMenunggu();
  const draf = (await drafAgen(FID, { id: t.prospect_offers[0].id }))!;
  const nilai = { volume_kg: "200", price_per_kg: "70000" };
  expect((await setujuiDrafAgen(FID, draf, "halo", nilai, model)).ok).toBe(false);
  expect(t.approvals[0].status).toBe("pending");
});

it("penawaran sudah diubah di luar jalur persetujuan: menolak dari kartu agen dijawab 409", async () => {
  const model = await sampaiMenunggu();
  const id = "11111111-1111-4111-8111-111111111111";
  t.approvals[0].id = id;
  t.agent_runs[0].user_id = "u1";
  t.prospect_offers[0].status = "disetujui";
  const api = createApi({ farmer: async () => ({ id: FID, userId: "u1" }) as any, model });
  const req = new Request("http://x", { method: "POST", body: JSON.stringify({ decision: "reject" }) });
  expect((await api.postApproval(req, id)).status).toBe(409);
});

it("dua komoditas untuk satu pembeli: menyetujui satu tidak menyentuh yang lain", async () => {
  const draf = (id: number, commodity: string) => ({ id, prospect_id: 1, farmer_id: FID, commodity, status: "persetujuan", is_current: true, message: commodity, need_date: null });
  t.prospect_offers = [draf(1, "Rice"), draf(2, "Maize")];
  expect(await setujuiPenawaranProspek(FID, 1, "halo", undefined, 2)).toEqual({ ok: true });
  expect(t.prospect_offers.map((o) => o.status)).toEqual(["persetujuan", "disetujui"]);
});
