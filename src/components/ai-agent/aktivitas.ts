// Keadaan peta, diturunkan hanya dari kejadian run yang nyata. Murni, tanpa Three.js.
import type { AgentEvent } from "../../agent/runner";
import { huruf, kg, NAMA_TOOL, rp } from "./sambung";

export type Kejadian =
  | AgentEvent
  | { type: "mulai" }
  | { type: "selesai"; status: string };

export type Kunci = { lahan: true } | { kota: string } | { prospek: number };
export type Sorot = {
  kunci: Kunci;
  label?: string;
  utama?: boolean; // tujuan teratas
  galat?: boolean;
  hujan?: boolean;
  garis?: boolean; // hubungkan ke lahan
};
export type Aktivitas = {
  fase: "diam" | "bekerja" | "menunggu" | "selesai" | "gagal";
  teks: string;
  sorot: Sorot[];
  // tool satu giliran berjalan paralel; sorotan giliran itu digabung per id
  giliran: Record<number, Sorot[]>;
  draf?: number; // prospek draf terakhir, untuk tahap persetujuan
};

export const DIAM: Aktivitas = { fase: "diam", teks: "", sorot: [], giliran: {} };

const PROSES: Record<string, string> = {
  get_farmer_profile: "Membaca profil lahan…",
  get_price_snapshot: "Menganalisis harga pasar…",
  get_price_trend: "Membaca tren harga…",
  list_buyers: "Memeriksa daftar calon pembeli…",
  search_buyers: "Mencari calon pembeli baru…",
  estimate_net_return: "Menghitung peringkat tujuan…",
  get_weather_forecast: "Memeriksa cuaca…",
  get_order_status: "Memeriksa pesanan…",
  get_offer_history: "Memeriksa riwayat penawaran…",
  get_harvest_data: "Memeriksa data panen…",
  create_offer_draft: "Menyusun draf penawaran…",
  send_offer: "Memeriksa persetujuan…",
};

const kota = (daftar: unknown): Sorot[] =>
  Array.isArray(daftar) ? daftar.map((k) => ({ kunci: { kota: String(k) } })) : [];

// Sorotan saat tool mulai: hanya yang sudah diketahui dari argumennya.
function awal(name: string, a: any, draf?: number): Sorot[] {
  if (name === "get_farmer_profile" || name === "get_weather_forecast" || name === "list_buyers")
    return [{ kunci: { lahan: true } }];
  if (name === "search_buyers")
    return a?.admin2 ? [{ kunci: { kota: String(a.admin2) } }] : [{ kunci: { lahan: true } }];
  if (name === "create_offer_draft" && a?.prospectId)
    return [{ kunci: { prospek: Number(a.prospectId) }, garis: true }];
  if (name === "send_offer" && draf) return [{ kunci: { prospek: draf }, garis: true }];
  return kota(a?.admin2List);
}

// Sorotan dan keterangan dari hasil tool.
function hasil(name: string, o: any, sebelum: Sorot[]): [Sorot[], string] {
  if (name === "get_price_snapshot")
    return [
      o.prices.map((p: any) => ({ kunci: { kota: p.admin2 }, label: `${huruf(p.admin2)} · ${rp(p.avgPrice)}/kg`, garis: true })),
      `Harga ${o.prices.length} wilayah${o.date ? `, data per ${o.date}` : " tidak ada"}.`,
    ];
  if (name === "get_price_trend") {
    const s = o.spike;
    const teks = s?.status === "ok"
      ? `Tren ${s.latestMonth}: ${s.changePct >= 0 ? "naik" : "turun"} ${Math.abs(Math.round(s.changePct * 100))}%${s.isSpike ? " (lonjakan)" : ""}.`
      : "Data tren belum cukup.";
    return [sebelum, teks];
  }
  if (name === "estimate_net_return")
    return [
      o.ranking.map((r: any, i: number) => ({
        kunci: { kota: r.admin2 },
        label: `#${i + 1} ${huruf(r.admin2)} · ${rp(r.netPerKg)}/kg`,
        utama: i === 0,
        garis: true,
      })),
      o.ranking.length ? `Tujuan teratas: ${o.ranking[0].admin2}. Angka per kg estimasi (ASUMSI).` : "Tidak ada tujuan yang bisa diperingkat.",
    ];
  if (name === "list_buyers")
    return [
      o.buyers.map((b: any) => ({ kunci: { prospek: b.prospectId }, garis: true })),
      `${o.buyers.length} calon pembeli berkontak.`,
    ];
  if (name === "search_buyers")
    return [
      o.buyers.map((b: any) => ({ kunci: { prospek: b.prospectId }, garis: true })),
      o.foundNew ? "Calon pembeli baru tersimpan (perlu ditinjau)." : o.note,
    ];
  if (name === "get_weather_forecast") {
    const h = o.days[0];
    const teks = `${h.label}: ${h.minTempC}–${h.maxTempC} °C, ${h.rainSlots ? `hujan di ${h.rainSlots} slot` : "tanpa hujan"} (BMKG${o.source === "cache" ? ", cache" : ""}).`;
    return [[{ kunci: { lahan: true }, label: `${h.minTempC}–${h.maxTempC} °C${h.rainSlots ? " · hujan" : ""}`, hujan: h.rainSlots > 0 }], teks];
  }
  if (name === "create_offer_draft")
    return [
      sebelum.map((s) => ({ ...s, label: `Draf ${kg(o.volumeKg)} · ${rp(o.pricePerKg)}/kg` })),
      `Draf untuk ${o.buyer} siap.`,
    ];
  return [sebelum, `${NAMA_TOOL[name] ?? name}: selesai.`];
}

export function aktivitas(k: Aktivitas, e: Kejadian): Aktivitas {
  switch (e.type) {
    case "mulai":
      return { ...DIAM, fase: "bekerja", teks: "Memulai agen…", draf: k.draf };
    case "run":
      return k;
    case "model":
      // sorotan hasil terakhir dipertahankan selagi model mengolahnya
      return { ...k, fase: "bekerja", teks: "Agen sedang berpikir…", giliran: {} };
    case "tool":
    case "tool_result": {
      let baru: Sorot[], teks: string;
      if (e.type === "tool") {
        baru = awal(e.name, e.args, k.draf);
        teks = PROSES[e.name] ?? "Menjalankan alat…";
      } else if (e.error !== undefined) {
        baru = (k.giliran[e.id] ?? []).map((s) => ({ ...s, galat: true }));
        teks = `Gagal mengambil ${NAMA_TOOL[e.name] ?? e.name}.`;
      } else [baru, teks] = hasil(e.name, e.output, k.giliran[e.id] ?? []);
      const giliran = { ...k.giliran, [e.id]: baru };
      const prospek = baru[0] && "prospek" in baru[0].kunci ? baru[0].kunci.prospek : undefined;
      return {
        fase: "bekerja",
        teks,
        giliran,
        sorot: Object.values(giliran).flat(),
        draf: e.type === "tool_result" && e.name === "create_offer_draft" ? (prospek ?? k.draf) : k.draf,
      };
    }
    case "approval":
      return { ...k, fase: "menunggu", teks: "Menunggu persetujuan Anda." };
    case "selesai":
      if (e.status === "awaiting_approval") return { ...k, fase: "menunggu", teks: "Menunggu persetujuan Anda." };
      if (e.status === "failed")
        return { ...k, fase: "gagal", teks: "Agen gagal menyelesaikan tugas.", sorot: k.sorot.map((s) => ({ ...s, galat: true })) };
      if (e.status === "running")
        return { ...k, fase: "gagal", teks: "Belum selesai, coba lagi." };
      if (e.status === "rejected") return DIAM;
      return { ...k, fase: "selesai", teks: "Analisis selesai." };
  }
}
