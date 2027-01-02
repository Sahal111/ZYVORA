import { expect, it } from "vitest";
import { fakeSupabase } from "../../test/fakeSupabase";
import { setSupabaseForTests } from "../../lib/supabase";
import { getOfferHistory } from "./dashboard";

it("riwayat memuat yang ditolak, total sepakat memakai tawaran balik, petani lain tidak ikut", async () => {
  const o = { prospect_id: 1, commodity: "Beras", volume_kg: 10, price_per_kg: 100, counter_price: null };
  setSupabaseForTests(fakeSupabase({
    buyer_prospects: [{ id: 1, farmer_id: "f", name: "Toko A" }],
    prospect_offers: [
      { ...o, id: 1, farmer_id: "f", status: "ditolak" },
      { ...o, id: 2, farmer_id: "f", status: "kesepakatan", counter_price: 90 },
      { ...o, id: 3, farmer_id: "lain", status: "kesepakatan" },
    ],
  }));
  const r = await getOfferHistory("f");
  expect(r.jumlahPerStatus).toEqual({ ditolak: 1, kesepakatan: 1 });
  expect(r.totalSepakat).toEqual({ volumeKg: 10, nilaiRp: 900 });
});
