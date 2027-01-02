import { expect, it } from "vitest";
import { fakeSupabase } from "../../test/fakeSupabase";
import { setSupabaseForTests } from "../../lib/supabase";
import { getFarmerMinPrice } from "./context";

it("jenis/mutu memakai harga minimal komoditas induknya", async () => {
  setSupabaseForTests(fakeSupabase({
    farmer_crops: [{ farmer_id: "f", commodity: "Beras", min_price_idr: 12000 }],
    farmers: [{ id: "f", min_price_idr: null }],
  }));
  expect(await getFarmerMinPrice("f", "Beras Kualitas Medium", false)).toBe(12000);
  expect(await getFarmerMinPrice("f", "Bawang Merah", false)).toBeNull();
});
