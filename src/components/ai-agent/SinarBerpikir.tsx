"use client";

import { useEffect, useRef } from "react";

type Sinar = {
  x0: number;
  y0: number;
  cx1: number;
  cy1: number;
  cx2: number;
  cy2: number;
  x1: number;
  y1: number;
  mulai: number;
  durasi: number;
  warna: string;
  lebar: number;
  keRobot: boolean;
  dariLahan?: boolean;
};

type Riak = {
  x: number;
  y: number;
  mulai: number;
  warna: string;
  rMax: number;
  durasi: number;
};

type Titik = { x: number; y: number };

const PALET = ["#3D8B40", "#9BE08A", "#F2A413", "#3D8B40", "#9BE08A"];
const NS = "http://www.w3.org/2000/svg";
const SIKLUS_MS = 4600;

// Pilih n titik yang tersebar merata dari barat ke timur supaya sebaran sinar mencakup seluruh peta.
function sebarMerata(daftar: Titik[], maks: number): Titik[] {
  if (daftar.length <= maks) return daftar;
  const urut = [...daftar].sort((a, b) => a.x - b.x);
  const hasil: Titik[] = [];
  for (let i = 0; i < maks; i++) {
    const idx = Math.round((i * (urut.length - 1)) / (maks - 1));
    hasil.push(urut[idx]);
  }
  return hasil;
}

function titikBezier(s: Sinar, t: number): [number, number] {
  const u = 1 - t;
  const x =
    u * u * u * s.x0 +
    3 * u * u * t * s.cx1 +
    3 * u * t * t * s.cx2 +
    t * t * t * s.x1;
  const y =
    u * u * u * s.y0 +
    3 * u * u * t * s.cy1 +
    3 * u * t * t * s.cy2 +
    t * t * t * s.y1;
  return [x, y];
}

function elSvg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

// Alur kilatan data selama agen berpikir:
// 1) lokasi petani → robot  2) robot menyebar ke peta  3) titik peta kembali → robot (berulang).
export function SinarBerpikir({ aktif }: { aktif: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!aktif || !svg) return;

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ambilRobot = (): Titik | null => {
      const el = document.getElementById("agent-mascot-trigger");
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const ambilLahan = (): Titik | null => {
      const peta = document.getElementById("peta-radar-jabar");
      if (!peta) return null;
      const pinLahan = peta.querySelector(".peniti .pin.pin-lahan");
      if (pinLahan) {
        const r = pinLahan.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          return { x: r.left + r.width / 2, y: r.top + r.height * 0.35 };
        }
      }
      const pusat = peta.querySelector(".nama-pusat");
      if (pusat) {
        const r = pusat.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }
      }
      return null;
    };

    const ambilTitikPeta = (): Titik[] => {
      const daftar: Titik[] = [];
      const peta = document.getElementById("peta-radar-jabar");
      if (!peta) return daftar;
      const batasPeta = peta.getBoundingClientRect();

      const masuk = (x: number, y: number) => {
        if (
          x > batasPeta.left + 8 &&
          x < batasPeta.right - 90 &&
          y > batasPeta.top + 48 &&
          y < batasPeta.bottom - 20
        ) {
          if (daftar.every((d) => Math.hypot(d.x - x, d.y - y) > 48)) {
            daftar.push({ x, y });
          }
        }
      };

      peta.querySelectorAll(".nama-kota").forEach((node) => {
        const el = node as HTMLElement;
        if (el.style.display === "none") return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        masuk(r.left + r.width / 2, r.top - 6);
      });

      peta.querySelectorAll(".peniti .pin:not(.pin-lahan)").forEach((node) => {
        const r = node.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        masuk(r.left + r.width / 2, r.top + r.height * 0.35);
      });

      return daftar;
    };

    const buatBusur = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      i: number,
      arahKeluar = false,
    ) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const tanda = i % 2 === 0 ? -1 : 1;
      const lengkung = tanda * Math.min(120, Math.abs(dx) * 0.2);
      const lift = arahKeluar
        ? -65 - ((i * 29) % 85)
        : -32 - ((i * 19) % 58);
      return {
        cx1: x0 + dx * 0.3,
        cy1: y0 + dy * 0.14 + lift + lengkung * 0.25,
        cx2: x0 + dx * 0.72,
        cy2: y1 + dy * -0.14 + lift * 0.45 - lengkung * 0.2,
      };
    };

    if (kurangiGerak) {
      const robot = ambilRobot();
      const lahan = ambilLahan();
      const tujuan = sebarMerata(ambilTitikPeta(), 4);
      if (!robot) return;
      const grup = elSvg("g", { opacity: "0.45" });
      if (lahan) {
        const b = buatBusur(lahan.x, lahan.y, robot.x, robot.y, 0);
        grup.append(
          elSvg("path", {
            d: `M${lahan.x},${lahan.y} C${b.cx1},${b.cy1} ${b.cx2},${b.cy2} ${robot.x},${robot.y}`,
            fill: "none",
            stroke: "#4F46E5",
            "stroke-width": "1.8",
            "stroke-dasharray": "4 6",
            "stroke-linecap": "round",
          }),
        );
      }
      tujuan.forEach((s, i) => {
        const b = buatBusur(robot.x, robot.y, s.x, s.y, i, true);
        grup.append(
          elSvg("path", {
            d: `M${robot.x},${robot.y} C${b.cx1},${b.cy1} ${b.cx2},${b.cy2} ${s.x},${s.y}`,
            fill: "none",
            stroke: "#3D8B40",
            "stroke-width": "1.4",
            "stroke-dasharray": "4 6",
            "stroke-linecap": "round",
          }),
        );
      });
      svg.replaceChildren(grup);
      return () => {
        svg.replaceChildren();
      };
    }

    let aktifLoop = true;
    let raf = 0;
    let siklusIdx = -1;
    let jadwal: { waktu: number; aksi: () => void }[] = [];
    let sinar: Sinar[] = [];
    let riak: Riak[] = [];

    const pulseRobot = (skala: number) => {
      const maskot = document.getElementById("agent-mascot-trigger");
      maskot?.animate(
        [
          { transform: "scale(1)" },
          { transform: `scale(${skala})` },
          { transform: "scale(1)" },
        ],
        { duration: 280, easing: "cubic-bezier(0.2, 0.85, 0.25, 1.2)" },
      );
    };

    const dorongSinar = (s: Sinar) => {
      sinar.push(s);
      if (sinar.length > 14) sinar = sinar.slice(sinar.length - 14);
    };

    const jadwalkanSiklus = (mulaiSiklus: number) => {
      const lahanAwal = ambilLahan();
      const semuaTitik = ambilTitikPeta();
      const targetSebar = sebarMerata(semuaTitik, 5);
      const targetKembali = targetSebar.length
        ? targetSebar
        : lahanAwal
          ? [lahanAwal]
          : [];

      // Fase 1 (0–1150ms): Lokasi petani → Robot
      jadwal.push({
        waktu: mulaiSiklus,
        aksi: () => {
          const robot = ambilRobot();
          const lahan = ambilLahan() ?? targetKembali[0];
          if (!robot || !lahan) return;
          const b = buatBusur(lahan.x, lahan.y, robot.x, robot.y, 0);
          dorongSinar({
            x0: lahan.x,
            y0: lahan.y,
            ...b,
            x1: robot.x,
            y1: robot.y,
            mulai: performance.now(),
            durasi: 960,
            warna: "#4F46E5",
            lebar: 3.1,
            keRobot: true,
            dariLahan: true,
          });
          riak.push({
            x: lahan.x,
            y: lahan.y,
            mulai: performance.now(),
            warna: "#4F46E5",
            rMax: 30,
            durasi: 680,
          });
        },
      });
      jadwal.push({
        waktu: mulaiSiklus + 170,
        aksi: () => {
          const robot = ambilRobot();
          const lahan = ambilLahan();
          if (!robot || !lahan) return;
          const b = buatBusur(lahan.x, lahan.y, robot.x, robot.y, 1);
          dorongSinar({
            x0: lahan.x,
            y0: lahan.y,
            ...b,
            x1: robot.x,
            y1: robot.y,
            mulai: performance.now(),
            durasi: 980,
            warna: "#9BE08A",
            lebar: 2.2,
            keRobot: true,
            dariLahan: true,
          });
        },
      });

      // Fase 2 (1180–2550ms): Robot menyebar serentak ke berbagai titik di peta
      jadwal.push({
        waktu: mulaiSiklus + 1180,
        aksi: () => {
          const robot = ambilRobot();
          if (!robot) return;
          pulseRobot(1.1);
          riak.push({
            x: robot.x,
            y: robot.y,
            mulai: performance.now(),
            warna: "#9BE08A",
            rMax: 46,
            durasi: 540,
          });
        },
      });
      targetSebar.forEach((titik, i) => {
        jadwal.push({
          waktu: mulaiSiklus + 1220 + i * 110,
          aksi: () => {
            const robot = ambilRobot();
            if (!robot) return;
            const warna = PALET[i % PALET.length];
            const b = buatBusur(robot.x, robot.y, titik.x, titik.y, i, true);
            dorongSinar({
              x0: robot.x,
              y0: robot.y,
              ...b,
              x1: titik.x,
              y1: titik.y,
              mulai: performance.now(),
              durasi: 920 + ((i * 85) % 240),
              warna,
              lebar: 2.5,
              keRobot: false,
            });
          },
        });
      });

      // Fase 3 (2480–4400ms): Titik peta kembali memancarkan data → Robot
      targetKembali.forEach((titik, i) => {
        const balik = targetKembali.length - 1 - i;
        jadwal.push({
          waktu: mulaiSiklus + 2520 + balik * 165,
          aksi: () => {
            const robot = ambilRobot();
            if (!robot) return;
            const warna = PALET[(i + 1) % PALET.length];
            const b = buatBusur(titik.x, titik.y, robot.x, robot.y, i + 3);
            dorongSinar({
              x0: titik.x,
              y0: titik.y,
              ...b,
              x1: robot.x,
              y1: robot.y,
              mulai: performance.now(),
              durasi: 960 + ((i * 75) % 220),
              warna,
              lebar: 2.4,
              keRobot: true,
            });
            riak.push({
              x: titik.x,
              y: titik.y,
              mulai: performance.now(),
              warna,
              rMax: 20,
              durasi: 520,
            });
          },
        });
      });
    };

    const gG = elSvg("g", {});
    svg.replaceChildren(gG);
    const tAwal = performance.now();

    const frame = (now: number) => {
      if (!aktifLoop) return;
      const keSiklus = Math.floor((now - tAwal) / SIKLUS_MS);
      if (keSiklus > siklusIdx) {
        siklusIdx = keSiklus;
        jadwalkanSiklus(tAwal + keSiklus * SIKLUS_MS);
      }

      if (jadwal.length) {
        const sisaJadwal: typeof jadwal = [];
        for (const item of jadwal) {
          if (now >= item.waktu) item.aksi();
          else sisaJadwal.push(item);
        }
        jadwal = sisaJadwal;
      }

      const nodes: SVGElement[] = [];
      const sisaSinar: Sinar[] = [];

      for (const s of sinar) {
        const u = (now - s.mulai) / s.durasi;
        if (u >= 1) {
          riak.push({
            x: s.x1,
            y: s.y1,
            mulai: now,
            warna: s.warna,
            rMax: s.keRobot ? (s.dariLahan ? 44 : 34) : 26,
            durasi: s.keRobot ? 520 : 580,
          });
          if (s.keRobot) pulseRobot(s.dariLahan ? 1.11 : 1.07);
          continue;
        }
        sisaSinar.push(s);
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const fade = Math.min(1, u * 6, (1 - u) * 5);

        // Jalur halus tipis
        nodes.push(
          elSvg("path", {
            d: `M${s.x0},${s.y0} C${s.cx1},${s.cy1} ${s.cx2},${s.cy2} ${s.x1},${s.y1}`,
            fill: "none",
            stroke: s.warna,
            "stroke-width": s.dariLahan ? "1.5" : "1.15",
            opacity: (fade * (s.dariLahan ? 0.3 : 0.2)).toFixed(3),
            "stroke-linecap": "round",
          }),
        );

        // Ekor komet cahaya
        const pts: string[] = [];
        for (let k = 8; k >= 0; k--) {
          const tk = Math.max(0, e - k * 0.026);
          const [px, py] = titikBezier(s, tk);
          pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
        }
        nodes.push(
          elSvg("polyline", {
            points: pts.join(" "),
            fill: "none",
            stroke: s.warna,
            "stroke-width": String(s.lebar),
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            opacity: (fade * 0.82).toFixed(3),
          }),
        );

        // Kepala kilatan cahaya + inti putih
        const [hx, hy] = titikBezier(s, e);
        nodes.push(
          elSvg("circle", {
            cx: hx.toFixed(1),
            cy: hy.toFixed(1),
            r: s.dariLahan ? "7.5" : "6",
            fill: s.warna,
            opacity: (fade * 0.3).toFixed(3),
          }),
          elSvg("circle", {
            cx: hx.toFixed(1),
            cy: hy.toFixed(1),
            r: s.dariLahan ? "3.5" : "2.8",
            fill: "#FFFFFF",
            stroke: s.warna,
            "stroke-width": "1.5",
            opacity: fade.toFixed(3),
          }),
        );
      }
      sinar = sisaSinar;

      const sisaRiak: Riak[] = [];
      for (const rk of riak) {
        const u = (now - rk.mulai) / rk.durasi;
        if (u >= 1) continue;
        sisaRiak.push(rk);
        nodes.push(
          elSvg("circle", {
            cx: rk.x.toFixed(1),
            cy: rk.y.toFixed(1),
            r: (4 + u * rk.rMax).toFixed(1),
            fill: "none",
            stroke: rk.warna,
            "stroke-width": rk.rMax >= 32 ? "2" : "1.5",
            opacity: ((1 - u) * (rk.rMax >= 32 ? 0.58 : 0.65)).toFixed(3),
          }),
        );
      }
      riak = sisaRiak;

      gG.replaceChildren(...nodes);
      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);

    return () => {
      aktifLoop = false;
      window.cancelAnimationFrame(raf);
      jadwal = [];
      svg.replaceChildren();
    };
  }, [aktif]);

  if (!aktif) return null;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] hidden h-dvh w-screen xl:block"
    />
  );
}
