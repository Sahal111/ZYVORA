import { describe, expect, it } from "vitest";
import { aktivitas, DIAM, type Kejadian } from "./aktivitas";

const jalankan = (...e: Kejadian[]) => e.reduce(aktivitas, DIAM);

describe("aktivitas peta", () => {
  it("menggabungkan tool paralel dan mempertahankan hasil saat model berpikir", () => {
    const a = jalankan(
      { type: "mulai" },
      { type: "tool", id: 0, name: "get_price_snapshot", args: { admin2List: ["KOTA BOGOR"] } },
      { type: "tool", id: 1, name: "list_buyers", args: {} },
      { type: "tool_result", id: 1, name: "list_buyers", output: { buyers: [{ prospectId: 7 }] } },
      { type: "model" },
    );
    expect(a.sorot.map((s) => s.kunci)).toEqual([{ kota: "KOTA BOGOR" }, { prospek: 7 }]);
  });

  it("persetujuan menyorot pembeli draf sampai diputuskan", () => {
    const a = jalankan(
      { type: "tool", id: 0, name: "create_offer_draft", args: { prospectId: 7 } },
      { type: "tool_result", id: 0, name: "create_offer_draft", output: { buyer: "A", volumeKg: 10, pricePerKg: 1000 } },
      { type: "model" },
      { type: "tool", id: 0, name: "send_offer", args: { offerId: 1 } },
      { type: "approval", id: 0, name: "send_offer" },
      { type: "selesai", status: "awaiting_approval" },
    );
    expect(a.fase).toBe("menunggu");
    expect(a.sorot[0].kunci).toEqual({ prospek: 7 });
    expect(aktivitas(a, { type: "selesai", status: "rejected" })).toBe(DIAM);
  });

  it("menandai tool yang gagal", () => {
    const a = jalankan(
      { type: "tool", id: 0, name: "get_weather_forecast", args: {} },
      { type: "tool_result", id: 0, name: "get_weather_forecast", error: "BMKG mati" },
    );
    expect(a.sorot[0].galat).toBe(true);
  });

  it("run berstatus running tidak dianggap selesai", () => {
    expect(aktivitas(DIAM, { type: "selesai", status: "running" })).toMatchObject({
      fase: "gagal",
      teks: "Belum selesai, coba lagi.",
    });
  });

  it("search_buyers menyorot kota/lahan lalu prospek hasil pencarian", () => {
    const a = jalankan(
      { type: "tool", id: 0, name: "search_buyers", args: { commodity: "Cabai", admin2: "KOTA BANDUNG" } },
      { type: "tool_result", id: 0, name: "search_buyers", output: { foundNew: true, buyers: [{ prospectId: 3 }] } },
    );
    expect(a.sorot.map((s) => s.kunci)).toEqual([{ prospek: 3 }]);
    expect(a.teks).toContain("perlu ditinjau");
  });
});
