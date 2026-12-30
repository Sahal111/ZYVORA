import { expect, it } from "vitest";
import { setSupabaseForTests } from "../../lib/supabase";
import { fakeSupabase } from "../../test/fakeSupabase";
import { getOrderStatus } from "./orders";

it("status pesanan: milik petani sendiri, dengan penanda lewat batas", async () => {
  const tawaran = (id: number, farmer_id: string, need_date: string) => ({
    id, farmer_id, commodity: "Beras", volume_kg: 50, need_date, status: "kesepakatan",
  });
  setSupabaseForTests(fakeSupabase({
    prospect_offers: [tawaran(1, "f", "2000-01-01"), tawaran(2, "f", "2999-01-01"), tawaran(3, "lain", "2000-01-01")],
    farmer_schedules: [],
    harvest_lots: [],
  }));
  const { berjalan } = await getOrderStatus("f");
  expect(berjalan.map((o) => [o.kesepakatan, o.posisi, o.lewatBatas])).toEqual([
    ["#OFF-0001", "Barang disiapkan", true],
    ["#OFF-0002", "Barang disiapkan", false],
  ]);
});
