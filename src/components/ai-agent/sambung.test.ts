import { describe, expect, it } from "vitest";
import { bacaPersetujuan, bersihkanJawaban, lengkapiJawaban, ekstrakPeringkat, bacaHarga, ringkasLangkah } from "./sambung";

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

it("kartu persetujuan membaca nama parameter dari server", () => {
  const params = { offerId: 1, buyerName: "Toko A", commodity: "Cabai", volumeKg: 100, pricePerKg: 5000, farmerMinPrice: 4000 };
  const p = bacaPersetujuan({ approvals: [{ id: "x", status: "pending", params }], offers: [] });
  expect(p.aktif?.harga).toBe(5000);
  expect(p.baris?.[0]).toEqual(["Toko A", "100 kg"]);
});

it("kartu persetujuan menampilkan isi pesan yang disetujui", () => {
  const params = { offerId: 1, buyerName: "Toko A", commodity: "Cabai", volumeKg: 100, pricePerKg: 5000, farmerMinPrice: 4000, message: "Halo Toko A" };
  expect(bacaPersetujuan({ approvals: [{ id: "x", status: "pending", params }], offers: [] }).pesan).toBe("Halo Toko A");
});

it("draf tanpa permintaan persetujuan diarahkan ke halaman Penawaran", () => {
  const offers = [{ id: 42, status: "persetujuan", commodity: "Beras", volume_kg: 250, price_per_kg: 30000 }];
  const p = bacaPersetujuan({ approvals: [], offers });
  expect(p).toMatchObject({ label: "Draf dibuat", aktif: null, diPenawaran: true });
  expect(p.baris?.[0]).toEqual(["Draf penawaran", "250 kg"]);
});

it("setelah disetujui memberi tautan WhatsApp ke pembeli", () => {
  const params = { offerId: 1, buyerName: "Toko A", commodity: "Cabai", volumeKg: 100, pricePerKg: 5000, farmerMinPrice: 4000 };
  const offers = [{ id: 1, status: "disetujui", message: "halo", buyer_prospects: { phone: "08123456789", email: null } }];
  const p = bacaPersetujuan({ approvals: [{ id: "x", status: "approved", params }], offers });
  expect(p.kirim).toEqual({ wa: "https://wa.me/628123456789?text=halo", surel: null });
  expect(p.umpan).toContain("pesan belum dikirim");
});

it("status ditandai terkirim tidak lagi menyebut belum terkirim", () => {
  const params = { offerId: 1, buyerName: "Toko A", commodity: "Cabai", volumeKg: 100, pricePerKg: 5000, farmerMinPrice: 4000 };
  const offers = [{ id: 1, status: "terkirim", message: "halo", buyer_prospects: { phone: "08123456789", email: null } }];
  const p = bacaPersetujuan({ approvals: [{ id: "x", status: "approved", params }], offers });
  expect(p.umpan).toBe("Pesan penawaran sudah Anda kirim. Menunggu balasan pembeli.");
});

it("harga: menerima rupiah bulat dan menolak desimal atau teks", () => {
  for (const t of ["12500", "12.500", "Rp 12.500", " 12500 "]) expect(bacaHarga(t)).toBe(12500);
  for (const t of ["12.500,50", "12500.50", "12,500", "12.50", "0", "-5", "12rb", ""]) expect(bacaHarga(t)).toBeNull();
});

it("harga disesuaikan: tampil harga baru dan penawaran yang cocok", () => {
  const params = {
    offerId: 2,
    buyerName: "Toko A",
    commodity: "Cabai",
    volumeKg: 100,
    pricePerKg: 5000,
    farmerMinPrice: 4000,
  };
  const offers = [
    { id: 1, status: "disetujui", message: "lain" },
    {
      id: 2,
      status: "disetujui",
      message: "benar",
      buyer_prospects: { phone: "08123456789" },
    },
  ];
  const p = bacaPersetujuan({
    approvals: [
      {
        status: "edited",
        params,
        decided_params: { ...params, pricePerKg: 6000 },
      },
    ],
    offers,
  });
  expect(p.baris?.[1][1]).toBe("Rp6.000/kg");
  expect(p.kirim?.wa).toContain("benar");
});

describe("lengkapiJawaban", () => {
  const p = { priceDate: "2026-11-15", ranking: [{ admin2: "KOTA SORONG", netPerKg: 67400 }] };
  it("menambah daftar hanya bila jawaban berhenti di titik dua", () => {
    expect(lengkapiJawaban("Berikut perbandingannya:", p)).toContain("• Kota Sorong: Rp67.400/kg");
    expect(lengkapiJawaban("Selesai.", p)).toBe("Selesai.");
    expect(lengkapiJawaban("Berikut:", null)).toBe("Berikut:");
  });
});

describe("ringkasLangkah", () => {
  it("membedakan komoditas, menggabung duplikat identik, dan mengabaikan galat", () => {
    const steps = [
      { kind: "tool_result", tool_name: "get_farmer_profile", args: {}, result: { response: { output: {} } } },
      { kind: "tool_result", tool_name: "get_price_snapshot", args: { commodity: "Bawang Merah" }, result: { response: { output: {} } } },
      { kind: "tool_result", tool_name: "get_price_snapshot", args: { commodity: "Beras SPHP" }, result: { response: { output: {} } } },
      { kind: "tool_result", tool_name: "get_price_snapshot", args: { commodity: "bawang merah" }, result: { response: { output: {} } } },
      { kind: "tool_result", tool_name: "get_price_snapshot", args: { commodity: "Cabai" }, result: { response: { error: "gagal" } } },
      { kind: "tool_result", tool_name: "create_offer_draft", args: { commodity: "Beras SPHP" }, result: { response: { output: { buyer: "Toko A" } } } },
    ];
    expect(ringkasLangkah(steps)).toEqual([
      { nama: "profil petani", jumlah: 1 },
      { nama: "harga pasar", detail: "Bawang Merah", jumlah: 2 },
      { nama: "harga pasar", detail: "Beras SPHP", jumlah: 1 },
      { nama: "draf penawaran", detail: "Toko A", jumlah: 1 },
    ]);
  });

  it("menggabung langkah tanpa argumen yang berulang menjadi ×N", () => {
    const steps = [
      { kind: "tool_result", tool_name: "get_price_snapshot", result: { response: { output: {} } } },
      { kind: "tool_result", tool_name: "get_price_snapshot", result: { response: { output: {} } } },
    ];
    expect(ringkasLangkah(steps)).toEqual([{ nama: "harga pasar", jumlah: 2 }]);
  });
});
