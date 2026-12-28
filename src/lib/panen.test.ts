import { describe, expect, it } from "vitest";
import { fakeSupabase } from "../test/fakeSupabase";
import {
  alokasikan,
  statusTampil,
  hapusLot,
  muatPanen,
  ringkasPanen,
  tambahLot,
  ubahStatusLot,
  type Lot,
  stokBebas,
  sedangDitawarkan,
  totalDipanen,
  awalMusim,
  bacaKg,
} from "./panen";
import { setSupabaseForTests } from "./supabase";

const lot = (
  id: number,
  status: Lot["status"],
  volume_kg: number,
  actual_date: string | null = null,
): Lot => ({
  id,
  status,
  volume_kg,
  actual_date,
  commodity: "Cabai",
  location: "A",
  grade: "Grade A",
  harvest_date: "2026-01-01",
});

describe("data panen", () => {
  it("kesepakatan diserap lot selesai dulu; estimasi tidak pernah dialokasikan", () => {
    const l = alokasikan(
      [
        lot(1, "siap", 100, "2026-01-02"),
        lot(2, "selesai", 50, "2026-01-01"),
        lot(3, "menunggu", 500),
      ],
      [{ commodity: "cabai", volume: 70, buyer: "B" }],
    );
    expect(l.map((x) => x.dialokasikan)).toEqual([20, 50, 0]);
    expect(ringkasPanen(l)).toMatchObject({
      siap: 100,
      bebas: 80,
      dialokasikan: 20,
      pembeli: 1,
      estimasi: 500,
    });
  });

  it("menyimpan lot, menolak panen aktual bertanggal depan, dan menjaga kepemilikan", async () => {
    const t: any = { harvest_lots: [], prospect_offers: [] };
    setSupabaseForTests(fakeSupabase(t));
    const isi = {
      commodity: "Cabai",
      location: "A",
      status: "menunggu",
      grade: "Grade A",
      volume_kg: "10",
      harvest_date: "2999-01-01",
    };
    expect((await tambahLot("saya", { ...isi, status: "siap" })).ok).toBe(
      false,
    );
    expect((await tambahLot("saya", isi)).ok).toBe(true);
    const id = t.harvest_lots[0].id;
    expect((await ubahStatusLot("orang-lain", id, "siap")).ok).toBe(false);
    expect((await ubahStatusLot("saya", id, "siap")).ok).toBe(true);
    expect((await muatPanen("saya"))[0]).toMatchObject({ status: "siap" });
    expect(t.harvest_lots[0].actual_date).toBeTruthy();
  });
});

it("total dipanen menghitung lot siap dan selesai saja", () => {
  const l = alokasikan(
    [lot(1, "siap", 50), lot(2, "selesai", 30), lot(3, "menunggu", 200)],
    [],
  );
  expect(totalDipanen(l).get("cabai")).toBe(80);
});

it("panen musim lalu tidak dihitung bila semua lahan punya tanggal tanam", () => {
  const l = alokasikan(
    [lot(1, "siap", 50, "2026-12-01"), lot(2, "selesai", 30, "2026-06-01")],
    [],
  );
  const tanam = (plantedOn: string) => ({ commodity: "Cabai", plantedOn });
  expect(
    totalDipanen(l, awalMusim([tanam("2026-11-01"), tanam("2026-10-01")])).get(
      "cabai",
    ),
  ).toBe(50);
  expect(
    totalDipanen(l, awalMusim([tanam("2026-11-01"), tanam("")])).get("cabai"),
  ).toBe(80);
});

it("konfirmasi panen menyimpan kg nyata", async () => {
  expect([bacaKg("1.000"), bacaKg("12,5"), bacaKg("50")]).toEqual([
    1000, 12.5, 50,
  ]);
  const t: any = {
    harvest_lots: [{ ...lot(1, "menunggu", 250), farmer_id: "f" }],
    prospect_offers: [],
  };
  setSupabaseForTests(fakeSupabase(t));
  expect((await ubahStatusLot("f", 1, "siap", 0)).ok).toBe(false);
  expect((await ubahStatusLot("f", 1, "siap", 50)).ok).toBe(true);
  expect(t.harvest_lots[0].volume_kg).toBe(50);
});

it("stok bebas hanya dari lot siap yang belum dialokasikan", () => {
  const lot = (id: number, status: any, volume_kg: number) => ({
    id,
    commodity: "Tomat",
    location: "A",
    status,
    grade: "Grade A",
    volume_kg,
    harvest_date: "2026-12-01",
    actual_date: "2026-12-01",
    dialokasikan: id === 1 ? 30 : 0,
    pembeli: [],
  });
  expect(
    stokBebas([
      lot(1, "siap", 100),
      lot(2, "menunggu", 50),
      lot(3, "selesai", 40),
    ]).get("tomat"),
  ).toBe(70);
});

it("sedangDitawarkan hanya menjumlahkan penawaran aktif yang disetujui, terkirim, atau negosiasi", () => {
  const hasil = sedangDitawarkan([
    { commodity: "Cabai", volume_kg: 40, status: "disetujui", is_current: true },
    { commodity: " cabai ", volume_kg: "30", status: "terkirim", is_current: true },
    { commodity: "Cabai", volume_kg: 20, status: "negosiasi", is_current: true },
    { commodity: "Cabai", volume_kg: 50, status: "persetujuan", is_current: true },
    { commodity: "Cabai", volume_kg: 60, status: "kesepakatan", is_current: true },
    { commodity: "Cabai", volume_kg: 70, status: "ditolak", is_current: true },
    { commodity: "Cabai", volume_kg: 80, status: "disetujui", is_current: false },
  ]);
  expect(hasil.get("cabai")).toBe(90);
});

it("G7: lot yang menampung kesepakatan tidak bisa dibatalkan statusnya atau dihapus", async () => {
  const baris = (id: number, volume_kg: number) => ({
    ...lot(id, "siap", volume_kg, "2026-01-01"),
    farmer_id: "f",
  });
  const t: any = {
    harvest_lots: [baris(1, 100)],
    prospect_offers: [
      {
        id: 1,
        farmer_id: "f",
        commodity: "Cabai",
        volume_kg: 60,
        status: "kesepakatan",
      },
    ],
  };
  setSupabaseForTests(fakeSupabase(t));
  expect((await ubahStatusLot("f", 1, "perencanaan")).ok).toBe(false);
  expect((await hapusLot("f", 1)).ok).toBe(false);
  expect((await ubahStatusLot("f", 1, "selesai")).ok).toBe(true);
  t.harvest_lots.push(baris(2, 60)); // lot lain cukup menampung
  expect((await ubahStatusLot("f", 1, "perencanaan")).ok).toBe(true);
});

it("lot siap jadi selesai hanya bila habis dialokasikan", () => {
  const status = (volume: number) =>
    statusTampil(
      alokasikan(
        [lot(1, "siap", 100)],
        [{ commodity: "Cabai", volume, buyer: "B" }],
      )[0],
    );
  expect([status(60), status(100)]).toEqual(["siap", "selesai"]);
});
