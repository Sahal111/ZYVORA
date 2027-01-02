import { afterEach, expect, it, vi } from "vitest";
import {
  drafPenawaranProspek,
  pesanPenawaran,
  cariProspek,
  relevan,
  daftarProspek,
  tambahProspek,
  setujuiPenawaranProspek,
  tandaiTerkirimProspek,
  simpanKontakProspek,
  hapusProspek,
  tanggalButuh,
  majukanPembeli,
  ubahPenawaranProspek,
  ubahStatusProspek,
} from "./prospek";
let daerah = ["Kota Bogor"];
vi.mock("./wilayahCari", () => ({ wilayahCari: async () => daerah }));
vi.mock("./panen", () => ({ cekStok: async () => null }));

const upsert = vi.fn(() => ({ select: async () => ({ data: [{ id: 1 }], error: null }) }));
const eq = vi.fn();
const baris = vi.fn(async () => ({ data: [{ id: 7 }], error: null }));
const update = vi.fn(() => ({ eq: (...a: unknown[]) => (eq(...a), { eq: (...b: unknown[]) => (eq(...b), { select: baris }) }) }));
let jumlahCari = 1;
const select = () => ({ eq: async () => ({ count: jumlahCari }) });
const from = vi.fn((_t: string) => ({ upsert, update, select }));
const rpc = vi.fn(async (): Promise<{ data: boolean | null; error: { message: string } | null }> => ({ data: true, error: null }));
vi.mock("./supabase", () => ({ getSupabase: () => ({ from, rpc }) }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("menyimpan hasil Google Maps dan melewati yang tanpa nama", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  vi.stubGlobal("fetch", async () => Response.json([{ title: "Grosir A", address: "Bogor" }, {}]));
  expect(await cariProspek(1, "Kota Bogor", "Cabai")).toEqual({ ok: true, wilayah: "Kota Bogor" });
  expect(upsert).toHaveBeenCalledTimes(1);
  expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ name: "Grosir A", type: "Usaha" }), expect.anything());
});

it("hasil Google Maps yang sudah tersimpan tidak dihitung sebagai calon baru", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  upsert.mockReturnValueOnce({ select: async () => ({ data: [], error: null }) });
  vi.stubGlobal("fetch", async () => Response.json([{ title: "Grosir A", address: "Bogor" }]));
  expect(await cariProspek(1, "Kota Bogor", "Cabai")).toEqual({
    ok: false,
    galat: "Tidak ada calon pembeli baru: semua hasil sudah ada di daftar Anda.",
  });
});

it("pindah ke wilayah terdekat bila kosong", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  daerah = ["Kota Bogor", "Kota Depok", "Kota Bandung"];
  const fetch = vi.fn(async (_u: string, i: RequestInit) => Response.json(String(i.body).includes("Depok") ? [{ title: "Grosir Cabai" }] : []));
  vi.stubGlobal("fetch", fetch);
  expect(await cariProspek(1, "Kota Bogor", "Cabai Merah")).toEqual({ ok: true, wilayah: "Kota Depok" });
  expect(fetch).toHaveBeenCalledTimes(2);
  daerah = ["Kota Bogor"];
});

it("menggilir kata kunci pencarian", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  const fetch = vi.fn(async (_u: string, _i: RequestInit) => Response.json([]));
  vi.stubGlobal("fetch", fetch);
  for (jumlahCari of [1, 2, 5]) await cariProspek(1, "Kota Bogor", "Cabai Merah");
  expect(fetch.mock.calls.map((c) => JSON.parse(String(c[1].body)).searchStringsArray[0])).toEqual(["grosir cabai", "pasar induk cabai", "grosir cabai"]);
  jumlahCari = 1;
});

it("menyimpan koordinat yang sah dari Google Maps dan membuang yang tidak sah", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  upsert.mockClear();
  const q: any = { eq: () => q, is: async () => ({ error: null }) };
  update.mockReturnValueOnce(q);
  vi.stubGlobal("fetch", async () => Response.json([{ title: "Grosir A", location: { lat: -6.9, lng: 107.6 } }, { title: "Grosir B", location: { lat: 999, lng: 1 } }]));
  await cariProspek(1, "Kota Bandung", "Cabai");
  expect(update).toHaveBeenCalledWith({ lat: -6.9, lng: 107.6 });
  expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ name: "Grosir B", lat: null, lng: null }), expect.anything());
  update.mockClear();
});

it("tidak memanggil Apify bila jatah habis atau pengecekan jatah gagal", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  rpc.mockResolvedValueOnce({ data: false, error: null }).mockResolvedValueOnce({ data: null, error: { message: "x" } });
  expect((await cariProspek(1, "Kota Bogor", "Cabai")).ok).toBe(false);
  expect((await cariProspek(1, "Kota Bogor", "Cabai")).ok).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});

it("membatasi ukuran respons Apify, sukses maupun galat", async () => {
  vi.stubEnv("APIFY_TOKEN", "x");
  upsert.mockClear();
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async () => Response.json([{ title: "A".repeat(1_000_001) }]));
  expect((await cariProspek(1, "Kota Bogor", "Cabai")).ok).toBe(false);
  vi.stubGlobal("fetch", async () => new Response("e".repeat(10_000), { status: 500 }));
  expect((await cariProspek(1, "Kota Bogor", "Cabai")).ok).toBe(false);
  expect(String(log.mock.calls.at(-1)?.[1]).length).toBeLessThan(600);
  expect(upsert).not.toHaveBeenCalled();
  log.mockRestore();
});

it("mengubah status hanya milik petani itu dan menolak status lain", async () => {
  expect(await ubahStatusProspek(1, 7, "aktif")).toEqual({ ok: false });
  expect(update).not.toHaveBeenCalled();
  expect(await ubahStatusProspek(1, 7, "berminat")).toEqual({ ok: true });
  expect(eq.mock.calls).toEqual([["id", 7], ["farmer_id", 1]]);
  // G11: tidak ada baris yang berubah bukan sukses.
  baris.mockResolvedValueOnce({ data: [], error: null });
  expect(await ubahStatusProspek(1, 999, "berminat")).toEqual({ ok: false });
});



it("tidak menyimpan penawaran kosong", async () => {
  update.mockClear();
  expect((await setujuiPenawaranProspek(1, 7, "   ")).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("persetujuan dicatat sebagai disetujui dan belum terkirim", async () => {
  const pembeli = { name: "Grosir A", commodity: "Cabai", volume_kg: null, need_date: null, price_per_kg: null, status: "berminat" };
  const qPembeli: any = { select: () => qPembeli, eq: () => qPembeli, neq: () => qPembeli, maybeSingle: async () => ({ data: pembeli, error: null }) };
  let disimpan: Record<string, unknown> | undefined;
  const qPenawaran: any = { update: (v: Record<string, unknown>) => ((disimpan = v), qPenawaran), eq: () => qPenawaran, select: async () => ({ data: [{ id: 3 }], error: null }) };
  from.mockReturnValueOnce(qPembeli).mockReturnValueOnce(qPenawaran);
  expect(await setujuiPenawaranProspek(1, 7, "halo 100 kg Rp 20.000", { volume_kg: "100", price_per_kg: "20000" })).toEqual({ ok: true });
  expect(disimpan).toMatchObject({ message: "halo 100 kg Rp 20.000", status: "disetujui", volume_kg: 100, price_per_kg: 20000, sent_at: null });
  expect(disimpan?.approved_at).toEqual(expect.any(String));
});

it("tandai terkirim hanya dari status disetujui dan mengisi sent_at", async () => {
  const syarat: unknown[][] = [];
  let disimpan: Record<string, unknown> | undefined;
  const q: any = {
    update: (v: Record<string, unknown>) => ((disimpan = v), q),
    eq: (...a: unknown[]) => (syarat.push(a), q),
    select: async () => ({ data: [{ id: 3 }], error: null }),
  };
  from.mockReturnValueOnce(q);
  expect(await tandaiTerkirimProspek(1, 3)).toEqual({ ok: true });
  expect(disimpan).toMatchObject({ status: "terkirim", sent_at: expect.any(String) });
  expect(syarat).toEqual([["id", 3], ["farmer_id", 1], ["is_current", true], ["status", "disetujui"]]);
});

it("tandai terkirim gagal bila tidak ada baris disetujui yang cocok", async () => {
  const q: any = { update: () => q, eq: () => q, select: async () => ({ data: [], error: null }) };
  from.mockReturnValueOnce(q);
  expect((await tandaiTerkirimProspek(1, 3)).ok).toBe(false);
});

it("menolak tahap penawaran liar dan kontak tidak sah", async () => {
  update.mockClear();
  for (const ke of ["terkirim", "constructor", "aktif"]) expect((await ubahPenawaranProspek(1, 7, ke)).ok).toBe(false);
  expect((await simpanKontakProspek(1, 7, { phone: "abc", email: "" })).ok).toBe(false);
  expect((await simpanKontakProspek(1, 7, { phone: "", email: "bukan-email" })).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("sepakat wajib punya tanggal kirim", async () => {
  from.mockClear();
  expect((await ubahPenawaranProspek(1, 3, "kesepakatan")).ok).toBe(false);
  expect((await ubahPenawaranProspek(1, 3, "kesepakatan", { need_date: "2020-01-01" })).ok).toBe(false);
  expect((await ubahPenawaranProspek(1, 3, "kesepakatan", { need_date: "2999-01-01", counter_price: "0" })).ok).toBe(false);
  expect(from).not.toHaveBeenCalled();
});

it("sepakat menyimpan harga akhir bila diisi", async () => {
  const ubah = vi.fn();
  const q: any = { update: (v: unknown) => (ubah(v), q), eq: () => q, in: () => q, select: async () => ({ data: [{ id: 3 }], error: null }) };
  const cari: any = { select: () => cari, eq: () => cari, maybeSingle: async () => ({ data: { commodity: "Cabai", volume_kg: 1 }, error: null }) };
  from.mockReturnValueOnce(cari).mockReturnValueOnce(q);
  expect(await ubahPenawaranProspek(1, 3, "kesepakatan", { need_date: "2999-01-01", counter_price: "28000" })).toEqual({ ok: true });
  expect(ubah).toHaveBeenCalledWith({ status: "kesepakatan", need_date: "2999-01-01", counter_price: 28000 });
});

it("tahap penawaran diubah di tabel riwayat, bukan di prospek", async () => {
  from.mockClear();
  const q: any = { update: () => q, eq: () => q, in: () => q, select: async () => ({ data: [{ id: 3 }], error: null }) };
  const cari: any = { select: () => cari, eq: () => cari, maybeSingle: async () => ({ data: { commodity: "Cabai", volume_kg: 1 }, error: null }) };
  from.mockReturnValueOnce(cari).mockReturnValueOnce(q);
  expect(await ubahPenawaranProspek(1, 3, "kesepakatan", { need_date: "2999-01-01" })).toEqual({ ok: true });
  expect(from).toHaveBeenCalledWith("prospect_offers");
});

it("status aktif lama tanpa bukti konfirmasi tidak dianggap aktif", async () => {
  const baris = (need_date: string) => ({ status: "aktif", need_date, prospect_offers: [] });
  const q: any = { select: () => q, eq: () => q, order: async () => ({ data: [baris("2020-01-01"), baris("2999-01-01")], error: null }) };
  from.mockReturnValueOnce(q);
  expect((await daftarProspek(1)).map((p) => p.status)).toEqual(["berminat", "berminat"]);
});

it("prospek ganda ditandai bukan baru", async () => {
  upsert.mockReturnValueOnce({ select: async () => ({ data: [], error: null }) });
  const isi = { name: "A", type: "Grosir", location: "Bogor", commodity: "Cabai", volume_kg: "1", source: "x" };
  expect(await tambahProspek(1, isi)).toEqual({ ok: true, baru: false });
  // Harus sama dengan indeks unik di migrasi 0036, atau Postgres menolak upsert.
  expect((upsert.mock.lastCall as unknown[] | undefined)?.[1]).toMatchObject({ onConflict: "farmer_id,name,location,commodity" });
});

it("negosiasi bukan tujuan lagi, dan data lama berstatus itu tampil sebagai terkirim", async () => {
  from.mockClear();
  expect((await ubahPenawaranProspek(1, 3, "negosiasi")).ok).toBe(false);
  expect(from).not.toHaveBeenCalled();
  const q: any = { select: () => q, eq: () => q, order: async () => ({ data: [{ commodity: "Cabai", status: "berminat", prospect_offers: [{ commodity: "Cabai", status: "negosiasi", is_current: true }] }], error: null }) };
  from.mockReturnValueOnce(q);
  const [p] = await daftarProspek(1);
  expect([p.offer_status, p.prospect_offers[0].status]).toEqual(["terkirim", "terkirim"]);
});

it("penawaran wajib punya volume dan harga positif, dan pesan tanpa tanggal tetap wajar", async () => {
  from.mockClear();
  for (const n of [{}, { volume_kg: "0", price_per_kg: "1" }, { volume_kg: "1", price_per_kg: "-1" }]) {
    expect((await drafPenawaranProspek(1, 7, "Budi", n)).ok).toBe(false);
    expect((await setujuiPenawaranProspek(1, 7, "halo", n)).ok).toBe(false);
  }
  expect(from).not.toHaveBeenCalled();
  const pesan = pesanPenawaran({ buyerName: "A", farmerName: "B", commodity: "Beras", volumeKg: 10, pricePerKg: 12000, needDate: null });
  expect(pesan).toContain("/kg\nTotal: Rp 120.000");
});

it("jatah susun pesan habis: pakai templat tanpa memanggil Gemini", async () => {
  vi.stubEnv("GEMINI_API_KEY", "x");
  vi.stubEnv("GEMINI_MODEL", "x");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const q: any = { select: () => q, eq: () => q, neq: () => q, maybeSingle: async () => ({ data: { name: "A", commodity: "Beras", status: "berminat", need_date: null } }) };
  from.mockReturnValueOnce(q);
  rpc.mockResolvedValueOnce({ data: false, error: null });
  const r = await drafPenawaranProspek(1, 7, "Budi", { volume_kg: "10", price_per_kg: "12000" });
  expect(r).toMatchObject({ ok: true, catatan: expect.stringContaining("Batas 20") });
  expect(fetch).not.toHaveBeenCalled();
});

it("kesepakatan bisa dibatalkan, kecuali pengirimannya sudah selesai", async () => {
  const jadwal = (dealId: string) => {
    const q: any = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: { data: { historyShipments: [{ dealId }] } }, error: null }) };
    return q;
  };
  const tawar: any = { update: () => tawar, eq: () => tawar, in: () => tawar, select: async () => ({ data: [{ id: 3 }], error: null }) };
  from.mockReturnValueOnce(jadwal("#OFF-0009")).mockReturnValueOnce(tawar);
  expect(await ubahPenawaranProspek(1, 3, "ditolak")).toEqual({ ok: true });
  const jalan: any = { select: () => jalan, eq: () => jalan, maybeSingle: async () => ({ data: { data: { activeShipments: [{ dealId: "#OFF-0003" }] } }, error: null }) };
  from.mockReturnValueOnce(jalan);
  expect(await ubahPenawaranProspek(1, 3, "ditolak")).toMatchObject({ ok: false, galat: expect.stringContaining("sedang dikirim") });
  from.mockReturnValueOnce(jadwal("#OFF-0003"));
  expect((await ubahPenawaranProspek(1, 3, "ditolak")).ok).toBe(false);
});

it("penawaran yang sudah sepakat tidak menghalangi penawaran baru", async () => {
  const offer = { id: 3, commodity: "Cabai", status: "kesepakatan", is_current: true, approved_at: "2026-01-01" };
  const q: any = { select: () => q, eq: () => q, order: async () => ({ data: [{ commodity: "Cabai", status: "berminat", prospect_offers: [offer] }], error: null }) };
  from.mockReturnValueOnce(q);
  const [p] = await daftarProspek(1);
  expect(p).toMatchObject({ offer_status: null, offer_approved_at: null });
  expect(p.prospect_offers).toHaveLength(1);
});

it("tidak menghapus pembeli yang sudah punya penawaran", async () => {
  const q: any = {
    select: () => q,
    eq: () => q,
    maybeSingle: async () => ({ data: { prospect_offers: [{ id: 1 }] } }),
  };
  from.mockReturnValueOnce(q);
  expect((await hapusProspek(1, 7)).ok).toBe(false);
});
it("pesanCocok: harga dan volume di pesan harus sama dengan yang tercatat", async () => {
  const { pesanCocok } = await import("./prospek");
  const templat = pesanPenawaran({ buyerName: "A", farmerName: "B", commodity: "Beras", volumeKg: 1250.5, pricePerKg: 30000, needDate: "2999-01-02" });
  expect(pesanCocok(templat, 1250.5, 30000)).toBe(true);
  expect(pesanCocok("250 kg, Rp30 ribu per kg, total Rp 7.500.000.", 250, 30000)).toBe(true);
  expect(pesanCocok("250 kg Rp 30.000/kg, ongkir Rp 10.000", 250, 30000)).toBe(true);
  expect(pesanCocok("250 kg, ongkos kirim sebesar Rp30 ribu", 250, 30000)).toBe(false);
  for (const salah of ["250 kg Rp 25.000/kg", "200 kg Rp 30.000/kg", "250 kg saja", "Rp 30.000/kg saja", "250 kg Rp 30.000, bisa Rp 28.000"])
    expect(pesanCocok(salah, 250, 30000)).toBe(false);
});

it("menyaring tempat yang tidak membeli bahan pangan", () => {
  for (const t of ["Toko Grosir UD Makmur", "Pasar Bintoro", "Pemasok Sayuran dan Buah", "Restoran Padang"]) expect(relevan(t), t).toBe(true);
  for (const t of ["Toko Pakaian Grosir Murah", "Toko Bahan Bangunan", "Grosir Plastik", "Toko Pupuk Pertanian", "Bank"]) expect(relevan(t), t).toBe(false);
});

it("simpan kontak gagal bila tidak ada baris yang berubah", async () => {
  expect(await simpanKontakProspek(1, 7, { phone: "0812", email: "" })).toEqual({ ok: true });
  baris.mockResolvedValueOnce({ data: [], error: null });
  expect((await simpanKontakProspek(1, 7, { phone: "0812", email: "" })).ok).toBe(false);
});

it("tahap pembeli tidak bisa diisi tanpa bukti atau dengan tanggal lewat", async () => {
  update.mockClear();
  for (const [aksi, isi] of [["hapus", {}], ["verifikasi", { metode: "telepon", catatan: "" }], ["permintaan", { catatan: "lewat telepon", demand_kg: 10, demand_until: "2000-01-01" }]] as const)
    expect((await majukanPembeli(1, 7, aksi, isi)).ok).toBe(false);
  expect(update).not.toHaveBeenCalled();
});

it("verifikasi hanya untuk pembeli milik petani yang sudah qualified", async () => {
  const q: any = { eq: vi.fn(() => q), neq: vi.fn(() => q), or: vi.fn(() => q), not: vi.fn(() => q), select: async () => ({ data: [], error: null }) };
  update.mockReturnValueOnce(q);
  expect((await majukanPembeli(1, 7, "verifikasi", { metode: "telepon", catatan: "sudah ditelepon" })).ok).toBe(false);
  expect(q.eq.mock.calls).toEqual([["id", 7], ["farmer_id", 1]]);
  expect(q.not).toHaveBeenCalledWith("qualified_at", "is", null);
  expect(q.or).toHaveBeenCalledWith("phone.not.is.null,email.not.is.null");
});

it("mencatat permintaan sekaligus menandai berminat", async () => {
  const q: any = { eq: () => q, neq: () => q, not: () => q, select: async () => ({ data: [{ id: 7 }], error: null }) };
  update.mockClear();
  update.mockReturnValueOnce(q);
  await majukanPembeli(1, 7, "permintaan", { catatan: "lewat telepon", demand_kg: 10, demand_until: "2099-01-01" });
  expect(update).toHaveBeenCalledWith(expect.objectContaining({ status: "berminat" }));
});
