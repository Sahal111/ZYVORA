import { describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import { alokasikan, muatPanen, ringkasPanen, tambahLot, ubahStatusLot, type Lot } from "./panen";
import { setSupabaseForTests } from "./supabase";

const lot = (id: number, status: Lot["status"], volume_kg: number, actual_date: string | null = null): Lot => ({
  id, status, volume_kg, actual_date, commodity: "Cabai", location: "A", grade: "Grade A", harvest_date: "2026-01-01",
});

describe("data panen", () => {
  it("kesepakatan diserap lot selesai dulu; estimasi tidak pernah dialokasikan", () => {
    const l = alokasikan(
      [lot(1, "siap", 100, "2026-01-02"), lot(2, "selesai", 50, "2026-01-01"), lot(3, "menunggu", 500)],
      [{ commodity: "cabai", volume: 70, buyer: "B" }],
    );
    expect(l.map((x) => x.dialokasikan)).toEqual([20, 50, 0]);
    expect(ringkasPanen(l)).toMatchObject({ siap: 100, bebas: 80, dialokasikan: 20, pembeli: 1, estimasi: 500 });
  });

  it("menyimpan lot, menolak panen aktual bertanggal depan, dan menjaga kepemilikan", async () => {
    const t: any = { harvest_lots: [], prospect_offers: [] };
    setSupabaseForTests(fakeSupabase(t));
    const isi = { commodity: "Cabai", location: "A", status: "menunggu", grade: "Grade A", volume_kg: "10", harvest_date: "2999-01-01" };
    expect((await tambahLot("saya", { ...isi, status: "siap" })).ok).toBe(false);
    expect((await tambahLot("saya", isi)).ok).toBe(true);
    const id = t.harvest_lots[0].id;
    expect((await ubahStatusLot("orang-lain", id, "siap")).ok).toBe(false);
    expect((await ubahStatusLot("saya", id, "siap")).ok).toBe(true);
    expect((await muatPanen("saya"))[0]).toMatchObject({ status: "siap" });
    expect(t.harvest_lots[0].actual_date).toBeTruthy();
  });
});
