// Menyambungkan tampilan template AI Agent (MARKUP di isi.ts, tidak diubah) ke API agen sungguhan.
// Template hanya berisi markup dan animasi; di sini isinya diganti data nyata lewat DOM (textContent, bukan innerHTML,
// supaya nama pembeli dan teks model tidak pernah dianggap HTML).

export type Saran = { label: string; teks: string };
export type OpsiSambung = { kota: string; saran: Saran[]; stokKg: number | null };

const NAMA_TOOL: Record<string, string> = {
  get_farmer_profile: "profil petani",
  get_price_snapshot: "harga pasar",
  get_price_trend: "tren harga",
  list_buyers: "pembeli",
  estimate_net_return: "peringkat tujuan",
  get_weather_forecast: "cuaca BMKG",
  create_offer_draft: "draf penawaran",
  send_offer: "pengiriman",
};

const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const kg = (n: number) => Number(n).toLocaleString("id-ID") + " kg";
const huruf = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

// Teks model sering berisi markdown; tampilan ini teks polos.
export function bersihkanJawaban(t: string) {
  return t
    .replace(/\*\*/g, "")
    .replace(/^\s*\*\s+/gm, "• ")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .trim();
}

export function ekstrakPeringkat(steps: any[]) {
  const s = [...steps].reverse().find((x) => x.kind === "tool_result" && x.tool_name === "estimate_net_return");
  const o = s?.result?.response?.output;
  return o && Array.isArray(o.ranking) ? o : null;
}

const PILL = {
  menunggu: "inline-flex items-center rounded-full bg-white/95 text-[#252C24] px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
  setuju: "inline-flex items-center rounded-full bg-[#3F7F20] text-white px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
  tolak: "inline-flex items-center rounded-full bg-white text-[#C62828] px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
};
const WARNA = ["bg-[#3F7F20]", "bg-[#252C24]", "bg-[#121315]"];

export function sambung(root: HTMLElement, o: OpsiSambung) {
  const doc = root.ownerDocument;
  const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
  const qa = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const h = (tag: string, cls: string, text?: string) => {
    const e = doc.createElement(tag);
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  let mati = false;
  const timers: number[] = [];

  // ---- Header: jam WIB nyata dan kota petani (bukan angka contoh) ----
  const chips = qa("#workspace-header > div:last-child > div");
  const jam = chips[0]?.querySelector("div")?.children;
  const cuaca = chips[1]?.querySelector("div")?.children;
  const tik = () => {
    if (!jam) return;
    jam[0].textContent = new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour12: false });
    jam[1].textContent = new Date().toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" });
  };
  tik();
  timers.push(window.setInterval(tik, 1000));
  if (cuaca) {
    cuaca[0].textContent = o.kota;
    cuaca[1].textContent = "Cuaca: tanya agen";
  }

  // ---- Kolom tanya dan saran dari profil petani ----
  const input = q<HTMLInputElement>("#agent-instruction-input")!;
  const kirimBtn = q<HTMLButtonElement>("#btn-submit-prompt")!;
  input.value = o.saran[0]?.teks ?? "";
  qa<HTMLButtonElement>(".prompt-preset-btn").forEach((b, i) => {
    if (i > 1) return;
    const s = o.saran[i];
    if (!s) {
      b.style.display = "none";
      return;
    }
    b.setAttribute("data-prompt-preset", s.teks);
    b.textContent = s.label;
  });

  // ---- Panel status dan jawaban (satu-satunya tambahan: template tidak punya tempat teks jawaban) ----
  const panel = h("div", "relative z-10 flex-col gap-1 border-t border-white/45 pt-2");
  panel.style.display = "none";
  panel.setAttribute("role", "status");
  panel.setAttribute("aria-live", "polite");
  const status = h("p", "m-0 text-[11px] font-medium text-[#3F4142]");
  const jawaban = h("p", "m-0 max-h-56 overflow-y-auto whitespace-pre-line text-xs leading-5 text-[#121315]");
  const langkah = h("p", "m-0 text-[10px] text-[#3F4142]");
  panel.append(status, jawaban, langkah);
  q("section[aria-label='Instruksi Cepat Petani']")?.append(panel);

  // ---- Kartu data: kosong sampai agen menghitung ----
  const judulTop = q("#popover-title");
  const badgeTop = q("#popover-badge span:last-child");
  const daftar = q("#popover-list");
  const kolomK = qa("#card-kebutuhan .grid-cols-3 > div");
  const gridK = qa("#card-kebutuhan .grid-cols-4 > div");
  const totalK = q("#card-kebutuhan span.tabular-nums");
  const batang = qa("#analisis-harga-card .h-1\\.5 > div");
  const barisHarga = qa("#analisis-harga-card .flex-col.gap-1 > .justify-between span:last-child");
  const harga = qa("#analisis-harga-card .grid-cols-3 > div");
  const isi = (e: Element | null | undefined, t: string) => e && (e.textContent = t);
  const nilai = (e: Element | undefined, i: number, t: string) => isi(e?.children[i], t);

  function kosongkan() {
    if (judulTop) judulTop.textContent = "Top 3 Tujuan Jual";
    if (badgeTop) badgeTop.textContent = "—";
    daftar?.replaceChildren(h("p", "m-0 py-3 text-center text-[11px] text-[#3F4142]", "Belum ada hasil. Tanya agen untuk melihat peringkat tujuan jual."));
    isi(totalK, "—");
    kolomK.forEach((k) => { nilai(k, 1, "—"); nilai(k, 2, "—"); });
    gridK.forEach((g, i) => nilai(g, 1, i === 1 && o.stokKg ? kg(o.stokKg) : "—"));
    barisHarga.forEach((b) => isi(b, "—"));
    batang.forEach((b) => (b.style.width = "0%"));
    harga.forEach((g) => nilai(g, 1, "—"));
  }

  function isiPeringkat(p: any) {
    const top = p.ranking.slice(0, 3);
    const maks = Math.max(...top.map((r: any) => r.netPerKg), 1);
    if (judulTop) judulTop.textContent = "Top 3 Tujuan Jual";
    if (badgeTop) badgeTop.textContent = kg(p.volumeKg);
    daftar?.replaceChildren(
      ...top.map((r: any, i: number) => {
        const baris = h("div", `${i === 0 ? "pb-2" : i === 2 ? "pt-2" : "py-2"} flex flex-col gap-1.5`);
        const atas = h("div", "flex items-center justify-between gap-2");
        const kiri = h("div", "flex items-center gap-2.5 min-w-0");
        const nama = h("div", "min-w-0");
        nama.append(
          h("div", "font-semibold text-[#121315] truncate text-xs leading-tight", huruf(r.admin2)),
          h("div", "text-[10px] text-[#3F4142]", `Prioritas #${i + 1}${r.belowMin ? " · di bawah harga minimal" : ""}`),
        );
        kiri.append(h("span", `w-7 h-7 rounded-full ${WARNA[i]} text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0`, String(i + 1)), nama);
        const kanan = h("div", "text-right shrink-0");
        kanan.append(
          h("div", "font-bold text-[#374631] tabular-nums text-xs leading-tight", rp(r.netPerKg) + "/kg"),
          h("div", "text-[10px] font-medium text-[#3F4142] tabular-nums", "Usulan " + rp(r.suggestedPrice)),
        );
        atas.append(kiri, kanan);
        const rel = h("div", "h-1 w-full rounded-full bg-white/55 overflow-hidden");
        const isiBar = h("div", `h-full rounded-full ${WARNA[i]}`);
        isiBar.style.width = `${Math.max(4, (r.netPerKg / maks) * 100)}%`;
        rel.append(isiBar);
        baris.append(atas, rel);
        return baris;
      }),
    );
    isi(totalK, kg(p.volumeKg));
    kolomK.forEach((k, i) => {
      const r = top[i];
      nilai(k, 1, r ? huruf(r.admin2) : "—");
      nilai(k, 2, r ? rp(r.netPerKg) : "—");
    });
    nilai(gridK[2], 1, `${p.ranking.length} kota`);
    isi(barisHarga[0], kg(p.volumeKg));
    if (batang[0]) batang[0].style.width = "100%";
    nilai(harga[1], 1, rp(top[0].referencePrice));
    nilai(harga[2], 1, rp(top[0].retailPrice));
  }

  // ---- Kartu persetujuan ----
  const kartu = q("#persetujuan-card")!;
  const rowsAp = kartu.querySelector(".divide-y")!;
  const pill = q("#approval-status-pill")!;
  const umpan = q("#approval-feedback")!;
  const tombol: Record<string, HTMLButtonElement> = {};
  qa<HTMLButtonElement>(".approval-action-btn").forEach((b) => {
    const baru = b.cloneNode(true) as HTMLButtonElement; // buang pendengar contoh bawaan template
    b.replaceWith(baru);
    tombol[baru.getAttribute("data-approval-action")!] = baru;
  });
  let aktif: { id: string; harga: number } | null = null;
  const aktifkan = (on: boolean) =>
    Object.values(tombol).forEach((b) => {
      b.disabled = !on;
      b.style.opacity = on ? "1" : "0.45";
      b.style.cursor = on ? "pointer" : "not-allowed";
    });

  function kartuKosong() {
    pill.textContent = "Belum ada draf";
    pill.className = PILL.menunggu;
    umpan.textContent = "Belum ada draf. Penawaran tidak dikirim sebelum Anda menyetujui.";
    rowsAp.replaceChildren(h("p", "m-0 py-2 text-[11px] text-white/80", "Draf penawaran dari agen akan muncul di sini."));
    aktif = null;
    aktifkan(false);
  }

  const namaPembeli = (steps: any[], id: number) =>
    steps.map((s) => s.result?.response?.output).find((x) => x?.buyerId === id && x?.buyer)?.buyer ?? `Pembeli #${id}`;

  function isiPersetujuan(r: any) {
    const a = r.approvals.find((x: any) => x.status === "pending") ?? r.approvals[r.approvals.length - 1];
    if (!a) return kartuKosong();
    const p = a.params;
    const baris = (i: number, kiri: string, kanan: string) => {
      const b = h("div", `${i === 0 ? "pb-1.5" : i === 2 ? "pt-1.5" : "py-1.5"} flex items-center justify-between gap-2`);
      const k = h("div", "flex items-center gap-2 min-w-0");
      k.append(
        h("span", `w-5 h-5 rounded-full ${i === 0 ? "bg-[#3F7F20]" : "bg-[#374631] border border-white/20"} text-white text-[10px] font-bold inline-flex items-center justify-center shrink-0`, String(i + 1)),
        h("span", "font-medium text-white truncate text-[11px]", kiri),
      );
      b.append(k, h("span", "font-bold text-white tabular-nums text-[11px] shrink-0", kanan));
      return b;
    };
    rowsAp.replaceChildren(
      baris(0, namaPembeli(r.steps, p.buyer_id), kg(p.volume_kg)),
      baris(1, p.commodity, rp(p.price_per_kg) + "/kg"),
      baris(2, "Harga minimal Anda", rp(p.farmerMinPrice) + "/kg"),
    );
    const terkirim = r.outbox.length > 0;
    if (a.status === "pending") {
      pill.textContent = "Menunggu";
      pill.className = PILL.menunggu;
      umpan.textContent =
        p.price_per_kg < p.farmerMinPrice
          ? "Perhatian: harga di bawah harga minimal Anda. Tidak ada yang dikirim sebelum Anda menyetujui."
          : "Tidak ada yang dikirim sebelum Anda menyetujui.";
      aktif = { id: a.id, harga: Number(p.price_per_kg) };
      aktifkan(true);
    } else {
      aktif = null;
      aktifkan(false);
      pill.textContent = a.status === "rejected" ? "Ditolak" : a.status === "edited" ? "Disesuaikan" : "Draf Disetujui";
      pill.className = a.status === "rejected" ? PILL.tolak : PILL.setuju;
      umpan.textContent =
        a.status === "rejected"
          ? "Anda menolak. Tidak ada penawaran yang dikirim."
          : terkirim
            ? "Penawaran tercatat di outbox. Pengiriman masih simulasi: tidak ada pesan nyata ke pembeli."
            : "Keputusan Anda dicatat.";
    }
  }

  // ---- Alur: kirim pertanyaan, putuskan persetujuan ----
  async function panggil(url: string, isiBody?: unknown) {
    const res = await fetch(url, {
      method: isiBody ? "POST" : "GET",
      headers: isiBody ? { "content-type": "application/json" } : undefined,
      body: isiBody ? JSON.stringify(isiBody) : undefined,
    });
    if (res.status === 401) {
      window.location.href = "/masuk";
      throw new Error("Sesi berakhir. Masuk lagi.");
    }
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error ?? "Permintaan gagal.");
    return d;
  }

  let sibuk = false;
  const labelKirim = kirimBtn.querySelector("span");
  async function jalan(kerja: () => Promise<string>) {
    if (sibuk) return;
    sibuk = true;
    kirimBtn.disabled = true;
    aktifkan(false);
    if (labelKirim) labelKirim.textContent = "Agen bekerja…";
    panel.style.display = "flex";
    jawaban.textContent = "";
    langkah.textContent = "";
    let detik = 0;
    const tulis = () => (status.textContent = `Agen mengambil data dan berpikir (${detik} detik). Satu pertanyaan bisa memakan 1 sampai 2 menit. Jangan tutup halaman ini.`);
    tulis();
    const t = window.setInterval(() => { detik++; tulis(); }, 1000);
    try {
      const runId = await kerja();
      const r = await panggil(`/api/runs/${runId}`);
      if (mati) return;
      const p = ekstrakPeringkat(r.steps);
      if (p && p.ranking.length) isiPeringkat(p);
      isiPersetujuan(r);
      const teks = [...r.steps].reverse().find((s: any) => s.kind === "message" && s.text)?.text;
      jawaban.textContent = teks ? bersihkanJawaban(teks) : "";
      status.textContent =
        r.run.status === "failed" ? `Run gagal: ${r.run.error ?? "alasan tidak tercatat"}. Coba tanya lagi.` :
        r.run.status === "awaiting_approval" ? "Agen menunggu persetujuan Anda di kartu Persetujuan Draf." : "Selesai.";
      const ok = r.steps.filter((s: any) => s.kind === "tool_result" && !s.result?.response?.error).map((s: any) => NAMA_TOOL[s.tool_name] ?? s.tool_name);
      langkah.textContent = ok.length ? "Langkah agen: " + ok.join(" → ") : "";
    } catch (e) {
      if (!mati) status.textContent = e instanceof Error ? e.message : "Terjadi galat.";
    } finally {
      clearInterval(t);
      sibuk = false;
      if (!mati) {
        kirimBtn.disabled = false;
        if (labelKirim) labelKirim.textContent = "Analisis";
        aktifkan(!!aktif);
      }
    }
  }

  kirimBtn.addEventListener("click", () => {
    const teks = input.value.trim();
    if (!teks) return;
    kosongkan();
    kartuKosong();
    void jalan(async () => (await panggil("/api/runs", { inputText: teks })).runId);
  });
  const putuskan = (isiBody: object) => {
    const a = aktif;
    if (!a) return;
    void jalan(async () => (await panggil(`/api/approvals/${a.id}`, isiBody)).runId);
  };
  tombol.approved?.addEventListener("click", () => putuskan({ decision: "approve" }));
  tombol.rejected?.addEventListener("click", () => putuskan({ decision: "reject" }));
  tombol.revision?.addEventListener("click", () => {
    if (!aktif) return;
    const v = Number((window.prompt("Harga baru (Rp per kg)", String(aktif.harga)) ?? "").replace(/\D/g, ""));
    if (v > 0) putuskan({ decision: "edit", pricePerKg: v });
  });

  kosongkan();
  kartuKosong();
  return () => {
    mati = true;
    timers.forEach((t) => clearInterval(t));
  };
}
