// Efek aktivitas agen di atas diorama: cincin, garis berpartikel, hujan, dan label.
import * as T from "three";
import type { Aktivitas, Kunci } from "./aktivitas";

const WARNA = { bekerja: "#57A530", menunggu: "#D98E04", selesai: "#57A530", gagal: "#C62828", diam: "#57A530" };
const LAMA_SELESAI = 8; // detik sebelum sorotan sukses memudar

export function buatEfek(dunia: T.Scene, lapisan: HTMLElement, cari: (k: Kunci) => T.Vector3 | null) {
  const grup = new T.Group();
  dunia.add(grup);
  const cincinGeo = new T.RingGeometry(0.3, 0.4, 40).rotateX(-Math.PI / 2);
  const butirGeo = new T.SphereGeometry(0.05, 8, 8);
  let gerak: ((t: number, umur: number, bergerak: boolean) => void)[] = [];
  let label: { el: HTMLElement; di: T.Vector3 }[] = [];
  let mulai: number | null = null;
  let fase: Aktivitas["fase"] = "diam";

  const bersihkan = () => {
    grup.traverse((o) => {
      const m = o as T.Mesh;
      if (m.geometry && m.geometry !== cincinGeo && m.geometry !== butirGeo) m.geometry.dispose();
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
    a.sorot.forEach((s) => {
      const di = cari(s.kunci);
      const id = JSON.stringify(s.kunci);
      if (!di || (sudah.has(id) && !s.label)) return;
      sudah.add(id);
      const i = sudah.size - 1, tunda = Math.min(i * 0.25, 2);
      const warna = s.galat ? WARNA.gagal : WARNA[a.fase];

      const cincin = new T.Mesh(cincinGeo, bahan(warna));
      cincin.position.copy(di).y += 0.04;
      grup.add(cincin);
      gerak.push((_t, umur, bergerak) => {
        cincin.visible = umur >= tunda;
        const d = bergerak ? ((umur - tunda) * 0.7) % 1 : 0.3;
        cincin.scale.setScalar(1 + d * 1.6);
        cincin.material.opacity = 1 - d * 0.85;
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
        el.textContent = s.label;
        el.className = "absolute left-0 top-0 whitespace-nowrap rounded-lg border border-[#57A530]/40 bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#121315] shadow-md";
        lapisan.appendChild(el);
        label.push({ el, di: di.clone().setY(di.y + 0.9) });
      }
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
      gerak.forEach((f) => f(t, bergerak ? umur : 9, bergerak));
      // label yang bertabrakan dinaikkan, dari yang paling bawah
      const taruh = label
        .map(({ el, di }) => {
          v.copy(di).project(kamera);
          return { el, x: ((v.x + 1) / 2) * lapisan.clientWidth, y: ((1 - v.y) / 2) * lapisan.clientHeight, w: el.offsetWidth, h: el.offsetHeight };
        })
        .sort((a, b) => b.y - a.y);
      taruh.forEach((a, i) => {
        for (let lagi = true; lagi; ) {
          const b = taruh.slice(0, i).find((b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h - 2 && a.y - a.h - 2 < b.y);
          lagi = !!b;
          if (b) a.y = b.y - b.h - 2;
        }
        a.el.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -100%)`;
      });
    },
    buang() {
      bersihkan();
      cincinGeo.dispose();
      butirGeo.dispose();
      dunia.remove(grup);
    },
  };
}
