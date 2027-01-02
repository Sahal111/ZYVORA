// Data dan hitungan murni untuk tampilan AI Agent.
import { tautanEmail, tautanWa } from "../../lib/kontak";

export type Saran = { label: string; teks: string };
export type OpsiSambung = { kota: string; saran: Saran[]; stok: Record<string, number | null> };

export const NAMA_TOOL: Record<string, string> = {
  get_farmer_profile: "profil petani",
  get_price_snapshot: "harga pasar",
  get_price_trend: "tren harga",
  list_buyers: "pembeli",
  search_buyers: "pencarian pembeli",
  estimate_net_return: "peringkat tujuan",
  get_weather_forecast: "cuaca BMKG",
  get_order_status: "status pesanan",
  get_offer_history: "riwayat penawaran",
  get_harvest_data: "data panen",
  create_offer_draft: "draf penawaran",
  send_offer: "persetujuan",
};

export const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
// Rupiah bulat saja: "12500" atau "12.500". Desimal ditolak, bukan dibuang (dulu 12.500,50 jadi 1250050).
export function bacaHarga(teks: string) {
  const t = teks.trim().replace(/^rp\s*/i, "");
  const n = /^(\d+|\d{1,3}(\.\d{3})+)$/.test(t) ? Number(t.replace(/\./g, "")) : 0;
  return n > 0 ? n : null;
}
export const kg = (n: number) => Number(n).toLocaleString("id-ID") + " kg";
export const huruf = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

// Teks model sering berisi markdown; tampilan ini teks polos.
export function bersihkanJawaban(t: string) {
  return t
    .replace(/\*\*/g, "")
    .replace(/^\s*\*\s+/gm, "• ")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .trim();
}

// Model kadang berhenti di "berikut perbandingannya:" tanpa daftar; daftarnya disusun dari hasil tool.
export function lengkapiJawaban(teks: string, p: any) {
  if (!teks.endsWith(":") || !p?.ranking.length) return teks;
  const baris = p.ranking.slice(0, 3).map((r: any) => `• ${huruf(r.admin2)}: ${rp(r.netPerKg)}/kg${r.usang ? " (DATA LAMA)" : ""}`);
  return `${teks}\n${baris.join("\n")}\nINDIKATIF, memakai ASUMSI. Data harga per ${p.priceDate}.${p.usang ? " Kota bertanda DATA LAMA jangan dipakai sebagai harga sekarang." : ""}`;
}

export function ekstrakPeringkat(steps: any[]) {
  const s = [...steps].reverse().find((x) => x.kind === "tool_result" && x.tool_name === "estimate_net_return");
  const o = s?.result?.response?.output;
  return o && Array.isArray(o.ranking) ? o : null;
}

export type ItemLangkah = { nama: string; detail?: string; jumlah: number };

// Ringkas langkah tool nyata: sertakan komoditas/pembeli bila ada dan gabung langkah identik dengan penanda ×N.
export function ringkasLangkah(steps: any[]): ItemLangkah[] {
  const hasil: ItemLangkah[] = [];
  const indeks = new Map<string, number>();
  for (const s of steps) {
    if (s.kind !== "tool_result" || s.result?.response?.error) continue;
    const nama = NAMA_TOOL[s.tool_name] ?? String(s.tool_name ?? "");
    if (!nama) continue;
    const mentahDetail =
      s.tool_name === "create_offer_draft"
        ? (s.result?.response?.output?.buyer ?? s.args?.commodity)
        : s.args?.commodity;
    const detail =
      typeof mentahDetail === "string" && mentahDetail.trim()
        ? mentahDetail.trim()
        : undefined;
    const kunci = `${nama}\0${(detail ?? "").toLowerCase()}`;
    const ada = indeks.get(kunci);
    if (ada !== undefined) {
      hasil[ada].jumlah += 1;
    } else {
      indeks.set(kunci, hasil.length);
      hasil.push({ nama, ...(detail ? { detail } : {}), jumlah: 1 });
    }
  }
  return hasil;
}

export const PILL = {
  menunggu: "inline-flex items-center rounded-full bg-white/95 text-[#1F2E21] px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
  setuju: "inline-flex items-center rounded-full bg-[#27642A] text-white px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
  tolak: "inline-flex items-center rounded-full bg-white text-[#B3261E] px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
};
export const WARNA = ["bg-[#27642A]", "bg-[#1F2E21]", "bg-[#161917]"];

export type Persetujuan = {
  label: string;
  nada: keyof typeof PILL;
  umpan: string;
  baris: [kiri: string, kanan: string][] | null;
  aktif: { id: string; harga: number } | null;
  // Isi pesan yang disetujui; ikut di-hash di server, jadi wajib terlihat.
  pesan?: string;
  // Terisi setelah disetujui: tautan kirim. Keduanya null = kontak pembeli belum diisi.
  kirim?: { wa: string | null; surel: string | null };
  // Draf tersimpan tanpa send_offer: disetujui di halaman Penawaran.
  diPenawaran?: boolean;
};

export const BELUM_ADA_DRAF: Persetujuan = {
  label: "Belum ada draf",
  nada: "menunggu",
  umpan: "Belum ada draf. Penawaran tidak dikirim sebelum Anda menyetujui.",
  baris: null,
  aktif: null,
};

export function bacaPersetujuan(r: any): Persetujuan {
  const a = r.approvals.find((x: any) => x.status === "pending") ?? r.approvals[r.approvals.length - 1];
  if (!a) {
    const d = r.offers.find((x: any) => x.status === "persetujuan");
    if (!d) return BELUM_ADA_DRAF;
    return {
      label: "Draf dibuat",
      nada: "menunggu",
      umpan: "Draf tersimpan. Tinjau dan setujui di halaman Penawaran.",
      baris: [["Draf penawaran", kg(Number(d.volume_kg))], [d.commodity, rp(Number(d.price_per_kg)) + "/kg"]],
      aktif: null,
      diPenawaran: true,
    };
  }
    const p = a.decided_params ?? a.params;
  const baris: Persetujuan["baris"] = [
    [p.buyerName, kg(p.volumeKg)],
    [p.commodity, rp(p.pricePerKg) + "/kg"],
    ["Harga minimal Anda", rp(p.farmerMinPrice) + "/kg"],
  ];
  if (a.status === "pending") {
    return {
      label: "Menunggu",
      nada: "menunggu",
      umpan:
        p.pricePerKg < p.farmerMinPrice
          ? "Perhatian: harga di bawah harga minimal Anda. Tidak ada yang dikirim sebelum Anda menyetujui."
          : "Tidak ada yang dikirim sebelum Anda menyetujui.",
      baris,
      pesan: p.message,
      aktif: { id: a.id, harga: Number(p.pricePerKg) },
    };
  }
  const tolak = a.status === "rejected";
    const o = r.offers.find(
      (x: any) =>
        Number(x.id) === Number(p.offerId) &&
        (x.status === "disetujui" || x.status === "terkirim"),
    );
  const kontak = o?.buyer_prospects;
  return {
    label: tolak ? "Ditolak" : a.status === "edited" ? "Disesuaikan" : "Draf Disetujui",
    nada: tolak ? "tolak" : "setuju",
    umpan: tolak
      ? "Anda menolak. Tidak ada penawaran yang dikirim."
      : o
        ? o.status === "terkirim"
          ? "Pesan penawaran sudah Anda kirim. Menunggu balasan pembeli."
          : tautanWa(kontak?.phone, o.message) || tautanEmail(kontak?.email, o.message)
            ? "Penawaran disetujui, pesan belum dikirim. Kirim lewat WhatsApp atau email."
            : `Penawaran disetujui, pesan belum dikirim. ${kontak?.phone ? `${kontak.phone} bukan nomor HP (tanpa WhatsApp): telepon langsung, atau isi nomor HP/email.` : "Kontak pembeli belum ada."}`
        : "Keputusan Anda dicatat.",
    baris,
    pesan: p.message,
    aktif: null,
    kirim: o && { wa: tautanWa(kontak?.phone, o.message), surel: tautanEmail(kontak?.email, o.message) },
  };
}

// Dengan onEvent, server mengalirkan NDJSON: tiap kejadian diteruskan, baris "hasil" dikembalikan.
export async function panggil(url: string, isiBody?: unknown, onEvent?: (e: any) => void) {
  const res = await fetch(url, {
    method: isiBody ? "POST" : "GET",
    headers: {
      ...(isiBody ? { "content-type": "application/json" } : {}),
      ...(onEvent ? { accept: "application/x-ndjson" } : {}),
    },
    body: isiBody ? JSON.stringify(isiBody) : undefined,
  });
  if (res.status === 401) {
    window.location.href = "/masuk";
    throw new Error("Sesi berakhir. Masuk lagi.");
  }
  if (onEvent && res.body && res.headers.get("content-type")?.includes("ndjson")) {
    const baca = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let sisa = "";
    for (;;) {
      const { value, done } = await baca.read();
      if (done) break;
      const baris = (sisa + value).split("\n");
      sisa = baris.pop()!;
      for (const b of baris) {
        const e = JSON.parse(b);
        if (e.type === "hasil") return e;
        if (e.type === "galat") throw new Error(e.error);
        onEvent(e);
      }
    }
    throw new Error("Koneksi terputus sebelum agen selesai.");
  }
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error ?? "Permintaan gagal.");
  return d;
}
