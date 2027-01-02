// Efek aktivitas agen di atas diorama: cincin, garis berpartikel, hujan, dan label.
import * as T from "three";
import type { Aktivitas, Kunci } from "./aktivitas";

const WARNA = { bekerja: "#57A530", menunggu: "#F2A413", selesai: "#57A530", gagal: "#E04F47", diam: "#57A530" };
const LAMA_SELESAI = 8; // detik sebelum sorotan sukses memudar

export function buatEfek(dunia: T.Scene, lapisan: HTMLElement, cari: (k: Kunci) => T.Vector3 | null, tujuan: T.Vector3[]) {
  const grup = new T.Group();
  dunia.add(grup);
  const cincinGeo = new T.RingGeometry(0.35, 0.45, 40).rotateX(-Math.PI / 2);
  const butirGeo = new T.SphereGeometry(0.06, 8, 8);
  let gerak: ((t: number, umur: number, bergerak: boolean, kamera: T.Camera) => void)[] = [];
  let label: { el: HTMLElement; di: T.Vector3 }[] = [];
  // kilatan: sinar di tengah, ekor memudar
  const sinar = (stops: [number, string][]) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const k = c.getContext("2d")!, g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(([p, w]) => g.addColorStop(p, w));
    k.fillStyle = g;
    k.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  };
  const inti = sinar([[0, "#ffffff"], [0.2, "#9BE08A"], [0.46, "rgba(87,165,48,0.92)"], [0.76, "rgba(61,139,64,0.22)"], [1, "rgba(22,25,23,0)"]]);
  let mulai: number | null = null;
  let fase: Aktivitas["fase"] = "diam";

  const bersihkan = () => {
    grup.traverse((o) => {
      const m = o as T.Mesh;
      if (m.geometry && !(o as T.Sprite).isSprite && m.geometry !== cincinGeo && m.geometry !== butirGeo) m.geometry.dispose();
      [m.material ?? []].flat().forEach((x) => x.dispose());
    });
    grup.clear();
    lapisan.replaceChildren();
    gerak = [];
    label = [];
  };
  const bahan = (warna: string, opacity = 1) =>
    new T.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false, toneMapped: false });

  function atur(a: Aktivitas) {
    bersihkan();
    mulai = null;
    fase = a.fase;
    grup.visible = true;
    const lahan = cari({ lahan: true });
    const sudah = new Set<string>();
    if (a.fase === "bekerja" && lahan) jelajahi(lahan);
    a.sorot.forEach((s) => {
      const di = cari(s.kunci);
      const id = JSON.stringify(s.kunci);
      if (!di || (sudah.has(id) && !s.label)) return;
      sudah.add(id);
      const i = sudah.size - 1, tunda = Math.min(i * 0.25, 2);
      const warna = s.galat ? WARNA.gagal : WARNA[a.fase];

      const cincin = new T.Mesh(cincinGeo, bahan(warna));
      cincin.position.copy(di).y += 0.04;
      const cincin2 = new T.Mesh(cincinGeo, bahan(warna, 0.7));
      cincin2.position.copy(di).y += 0.045;
      grup.add(cincin, cincin2);
      gerak.push((_t, umur, bergerak) => {
        const aktif = umur >= tunda;
        cincin.visible = aktif;
        cincin2.visible = aktif && bergerak;
        const d = bergerak ? ((umur - tunda) * 0.65) % 1 : 0.3;
        cincin.scale.setScalar(1 + d * 1.9);
        cincin.material.opacity = (1 - d) * 0.9;
        const d2 = bergerak ? ((umur - tunda + 0.5) * 0.65) % 1 : 0;
        cincin2.scale.setScalar(1 + d2 * 1.9);
        cincin2.material.opacity = (1 - d2) * 0.55;
      });

      if (s.garis && lahan && di.distanceTo(lahan) > 0.05) {
        const tengah = lahan.clone().lerp(di, 0.5).setY(1 + lahan.distanceTo(di) * 0.25);
        const kurva = new T.QuadraticBezierCurve3(lahan, tengah, di);
        const netral = !s.utama && !s.galat && a.sorot.some((x) => x.utama);
        const c = netral ? "#8A8F88" : warna;
        const garis = new T.Line(
          new T.BufferGeometry().setFromPoints(kurva.getPoints(50)),
          new T.LineBasicMaterial({ color: c, transparent: true, opacity: 0.8, toneMapped: false }),
        );
        const butir = [0, 1, 2].map(() => new T.Mesh(butirGeo, bahan(c)));
        grup.add(garis, ...butir);
        gerak.push((t, umur, bergerak) => {
          const p = bergerak ? T.MathUtils.clamp(umur - tunda, 0, 1) : 1;
          garis.geometry.setDrawRange(0, Math.floor(p * 51));
          butir.forEach((b, j) => {
            b.visible = bergerak && p === 1 && a.fase !== "menunggu";
            kurva.getPoint((t * 0.3 + j / 3) % 1, b.position);
          });
        });
      }

      if (s.hujan) {
        const titik = Array.from({ length: 60 }, (_, n) => new T.Vector3(((n * 37) % 60) / 60 - 0.5, ((n * 23) % 60) / 60, ((n * 49) % 60) / 60 - 0.5));
        const tetes = new T.Points(
          new T.BufferGeometry().setFromPoints(titik),
          new T.PointsMaterial({ color: "#7FB6D6", size: 0.06, transparent: true, opacity: 0.85 }),
        );
        tetes.position.copy(di).y += 0.2;
        grup.add(tetes);
        gerak.push((t, _u, bergerak) => {
          if (!bergerak) return;
          const p = tetes.geometry.attributes.position;
          titik.forEach((v, n) => p.setY(n, (((v.y - t * 0.8) % 1) + 1) % 1));
          p.needsUpdate = true;
        });
      }

      // label dibatasi supaya peta tidak penuh
      if (s.label && label.length < 5) {
        const el = document.createElement("span");
        el.className = `peta-callout${s.utama ? " is-utama" : ""}${s.galat ? " is-galat" : ""}`;
        const dot = document.createElement("span");
        dot.className = "peta-callout-dot";
        dot.setAttribute("aria-hidden", "true");
        if (s.galat) dot.style.backgroundColor = "#E04F47";
        else if (s.hujan) dot.style.backgroundColor = "#3B82F6";
        else if (a.fase === "menunggu") dot.style.backgroundColor = "#F2A413";
        else dot.style.backgroundColor = s.utama ? "#9BE08A" : "#57A530";
        el.appendChild(dot);

        const idx = s.label.indexOf(" · ");
        if (idx > -1) {
          const kiri = document.createElement("span");
          kiri.className = "peta-callout-label";
          kiri.textContent = s.label.slice(0, idx);
          const sep = document.createElement("span");
          sep.className = "peta-callout-sep";
          sep.setAttribute("aria-hidden", "true");
          const kanan = document.createElement("span");
          kanan.className = "peta-callout-val";
          kanan.textContent = s.label.slice(idx + 3);
          el.append(kiri, sep, kanan);
        } else {
          const teks = document.createElement("span");
          teks.className = "peta-callout-val";
          teks.textContent = s.label;
          el.appendChild(teks);
        }
        lapisan.appendChild(el);
        label.push({ el, di: di.clone().setY(di.y + 1.0) });
      }
    });
  }

  // Rute pencarian dari lahan ke calon pembeli, hanya selama agen bekerja.
  function jelajahi(lahan: T.Vector3) {
    // shortcut: paling banyak 12 rute ke titik yang berjauhan; kelompokkan per wilayah bila perlu semuanya
    const pilih: T.Vector3[] = [];
    for (const p of tujuan)
      if (pilih.length < 12 && p.distanceTo(lahan) > 0.3 && pilih.every((q) => q.distanceTo(p) > 0.8)) pilih.push(p);
    pilih.forEach((di, i) => {
      const tengah = lahan.clone().lerp(di, 0.5);
      tengah.y += 0.8 + lahan.distanceTo(di) * 0.2;
      const kurva = new T.QuadraticBezierCurve3(lahan, tengah, di);
      const garis = new T.Line(
        new T.BufferGeometry().setFromPoints(kurva.getPoints(60)),
        new T.LineBasicMaterial({ color: "#57A530", transparent: true, opacity: 0.42, toneMapped: false }),
      );
      const ekor = Array.from({ length: 24 }, () => new T.Sprite(new T.SpriteMaterial({ map: inti, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })));
      grup.add(garis, ...ekor);
      gerak.push((t, _u, bergerak, kamera) => {
        const u = (t * 0.35 + i * 0.37) % 1, besar = kamera.position.distanceTo(di) * 0.022;
        ekor.forEach((s, j) => {
          const w = u - j * 0.008, f = 1 - j / ekor.length;
          s.visible = bergerak && w > 0;
          if (!s.visible) return;
          kurva.getPoint(w, s.position);
          s.scale.setScalar(besar * (j ? 0.5 * f : 1));
          s.material.opacity = j ? f * f : 1;
        });
      });
    });
  }

  const v = new T.Vector3();
  return {
    atur,
    gambar(t: number, kamera: T.Camera, bergerak: boolean) {
      mulai ??= t;
      const umur = t - mulai;
      if (fase === "selesai" && umur > LAMA_SELESAI) {
        grup.visible = false;
        lapisan.replaceChildren();
        label = [];
        return;
      }
      gerak.forEach((f) => f(t, bergerak ? umur : 9, bergerak, kamera));
      const lw = lapisan.clientWidth;
      const lh = lapisan.clientHeight;
      const kecil = lw < 500;
      const maks = kecil ? 2 : 5;
      // Prioritaskan peringkat #1 (is-utama) di layar sempit supaya peta mobile tetap lega.
      const pilih = [...label].sort(
        (a, b) => Number(b.el.classList.contains("is-utama")) - Number(a.el.classList.contains("is-utama")),
      );
      pilih.forEach((item, i) => {
        item.el.style.display = i < maks ? "" : "none";
      });
      const tampil = pilih.slice(0, maks);
      // label yang bertabrakan dinaikkan, dari yang paling bawah, dan dijaga di dalam batas kanvas peta
      const taruh = tampil
        .map(({ el, di }) => {
          v.copy(di).project(kamera);
          return { el, x: ((v.x + 1) / 2) * lw, y: ((1 - v.y) / 2) * lh, w: el.offsetWidth, h: el.offsetHeight };
        })
        .sort((a, b) => b.y - a.y);
      const batasAtas = kecil ? 92 : 56;
      const batasBawah = 10;
      taruh.forEach((a, i) => {
        a.x = Math.max(a.w / 2 + 8, Math.min(Math.max(a.w / 2 + 8, lw - a.w / 2 - 8), a.x));
        a.y = Math.max(a.h + batasAtas, Math.min(Math.max(a.h + batasAtas, lh - batasBawah), a.y));
        for (let lagi = true; lagi; ) {
          const b = taruh.slice(0, i).find((b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h - 5 && a.y - a.h - 5 < b.y);
          lagi = !!b;
          if (b) a.y = Math.max(a.h + batasAtas, b.y - b.h - 5);
          if (b && a.y === a.h + batasAtas) lagi = false;
        }
        a.el.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -100%)`;
      });
    },
    buang() {
      bersihkan();
      cincinGeo.dispose();
      butirGeo.dispose();
      inti.dispose();
      dunia.remove(grup);
    },
  };
}
