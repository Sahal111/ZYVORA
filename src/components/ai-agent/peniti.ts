// Pin HTML di atas kanvas: tajam, digabung bila berdekatan, tanpa beban GPU tambahan.
import type * as T from "three";
import type { Tahap } from "@/lib/matching";

export const WARNA: Record<string, string> = { lahan: "#5b2bd6", prospect: "#7A817A", qualified: "#2F80ED", verified: "#8B5CF6", active: "#2E9E1F", riwayat: "#D98E04", tidak_aktif: "#C62828" };
export type Penanda = { pos: T.Vector3; jenis: Tahap | "lahan"; riwayat?: boolean; baris: string[] };

const NS = "http://www.w3.org/2000/svg";

export function buatPeniti(wadah: HTMLElement, semua: Penanda[], kamera: T.Camera, pilih: (baris: string[]) => void, dekati: (pos: T.Vector3) => void) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "absolute inset-0 size-full");
  const isi = document.createElement("div");
  wadah.replaceChildren(svg, isi);
  let lolos = (_: Penanda) => true;
  // tombol dipakai ulang per kelompok supaya animasi muncul tidak berulang tiap geser
  let lama = new Map<string, HTMLButtonElement>();

  function gambar(lebar: number, tinggi: number) {
    type Grup = { x: number; y: number; isi: Penanda[]; lahan: boolean };
    const grup: Grup[] = [];
    for (const p of semua) {
      if (!lolos(p)) continue;
      const v = p.pos.clone().project(kamera);
      const x = ((v.x + 1) / 2) * lebar, y = ((1 - v.y) / 2) * tinggi;
      if (v.z > 1 || x < -40 || x > lebar + 40 || y < -40 || y > tinggi + 60) continue;
      const lahan = p.jenis === "lahan";
      const g = grup.find((g) => g.lahan === lahan && Math.hypot(g.x - x, g.y - y) < 46);
      if (g) g.isi.push(p);
      else grup.push({ x, y, isi: [p], lahan });
    }
    const rumah = grup.filter((g) => g.lahan);
    const baru = new Map<string, HTMLButtonElement>();
    const garis: SVGElement[] = [];
    for (const g of grup) {
      const { x, y } = g;
      const dekat = [...rumah].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      const jenis = g.isi.every((p) => p.jenis === g.isi[0].jenis) ? g.isi[0].jenis : "campur";
      const warna = WARNA[jenis] ?? "#121315";
      // titik bulat = koordinat asli; tidak ikut digeser
      const titik = document.createElementNS(NS, "circle");
      titik.setAttribute("cx", String(g.x));
      titik.setAttribute("cy", String(g.y));
      titik.setAttribute("r", "4.5");
      titik.setAttribute("fill", warna);
      garis.push(titik);
      const n = g.isi.length;
      const kunci = `${jenis}|${n}|${g.isi[0].baris[0]}`;
      let b = lama.get(kunci);
      if (!b) {
        b = document.createElement("button");
        b.type = "button";
        b.className = `pin ${g.lahan ? "pin-lahan" : ""} ${n > 1 ? "pin-grup" : ""} ${g.isi.every((p) => p.baris.at(-1)?.startsWith("Posisi")) ? "pin-kira" : ""}`;
        b.style.setProperty("--w", warna);
        b.style.setProperty("--tunda", `${Math.min(baru.size * 0.15, 2)}s`); // muncul satu per satu
        const t = document.createElement("span"); // kepala pin
        // textContent: nama usaha berasal dari luar
        t.textContent = n > 1 ? String(n) : g.lahan ? "⌂" : g.isi[0].baris[0].slice(0, 2).toUpperCase();
        b.append(t);
        b.title = n > 1 ? `${n} titik` : g.isi[0].baris[0];
        b.setAttribute("aria-label", b.title);
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        isi.append(b);
      }
      // dekat pin lahan: tiangnya dipanjangkan supaya tetap terlihat tanpa menggeser ujungnya
      b.classList.toggle("pin-tinggi", !g.lahan && !!dekat && Math.hypot(x - dekat.x, y - dekat.y) < 40);
      b.onclick = () => {
        if (n === 1) return pilih(g.isi[0].baris);
        dekati(g.isi[0].pos);
        const nama = g.isi.slice(0, 6).map((p) => p.baris[0]);
        pilih([`${n} titik berdekatan`, ...nama, ...(n > 6 ? [`dan ${n - 6} lainnya`] : [])]);
      };
      b.style.transform = `translate(${x}px, ${y}px)`;
      baru.set(kunci, b);
    }
    lama.forEach((b, k) => baru.get(k) !== b && b.remove());
    lama = baru;
    svg.replaceChildren(...garis);
  }

  return {
    gambar,
    saring: (f: (p: Penanda) => boolean) => void (lolos = f),
    buang: () => wadah.replaceChildren(),
  };
}
