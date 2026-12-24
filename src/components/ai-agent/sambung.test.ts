import { describe, expect, it } from "vitest";
import { bersihkanJawaban, ekstrakPeringkat } from "./sambung";

describe("bersihkanJawaban", () => {
  it("membuang markdown tebal, miring, dan butir bintang", () => {
    expect(bersihkanJawaban("Harga (*shallot*) hari ini:\n* **Kota Bogor**: Rp38.861/kg\n\n*Catatan: indikatif.*")).toBe(
      "Harga (shallot) hari ini:\n• Kota Bogor: Rp38.861/kg\n\nCatatan: indikatif.",
    );
  });
});

describe("ekstrakPeringkat", () => {
  const langkah = (ranking: unknown) => [
    { kind: "tool_result", tool_name: "estimate_net_return", result: { response: { output: { ranking } } } },
  ];
  it("mengambil peringkat dari hasil estimate_net_return terakhir", () => {
    expect(ekstrakPeringkat(langkah([{ admin2: "KOTA BOGOR" }]))?.ranking).toHaveLength(1);
  });
  it("null bila tool gagal atau belum dipanggil", () => {
    expect(ekstrakPeringkat([])).toBeNull();
    expect(ekstrakPeringkat([{ kind: "tool_result", tool_name: "estimate_net_return", result: { response: { error: "x" } } }])).toBeNull();
  });
});
