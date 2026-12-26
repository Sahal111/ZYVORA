"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PULAU } from "./dataPulau";
import { huruf, kg, rp } from "./sambung";

export type TitikPeta = {
  id: number;
  name: string;
  location: string;
  commodity: string;
  volume_kg: number | null;
  price_per_kg: number | null;
  status: string;
  lat: number;
  lng: number;
};
export type DataPeta = {
  lahan: { lat: number; lng: number; desa: string } | null;
  titik: TitikPeta[];
  tanpaLokasi: number;
};

const STATUS: Record<string, [string, string]> = {
  lahan: ["Lahan Anda", "#121315"],
  perlu_ditinjau: ["Perlu ditinjau", "#8A8F88"],
  berminat: ["Berminat", "#57A530"],
  tidak_berminat: ["Tidak berminat", "#C62828"],
};

const X = (lng: number) => (lng - 118) * 0.5;
const Z = (lat: number) => -(lat + 1.5) * 0.5;
// Pinggir lempeng laut [bujur, lintang].
const LAUT = [
  [94, 6],
  [99, 7],
  [105, 3],
  [108, 6],
  [117, 8.5],
  [121, 4],
  [127, 5],
  [132, 1],
  [141, -2],
  [142, -10],
  [136, -9],
  [131, -11],
  [123, -12],
  [116, -10.5],
  [108, -9.5],
  [103, -7],
  [96, 0],
];
// Puncak gunung [bujur, lintang, tinggi].
const GUNUNG = [
  [96.8, 4, 0.8],
  [98.8, 2.3, 0.7],
  [100.5, -0.6, 0.9],
  [102, -2.6, 0.9],
  [103.8, -4.4, 0.8],
  [107, -7, 0.6],
  [110.4, -7.5, 0.8],
  [112.9, -8, 0.9],
  [116.4, -8.4, 0.7],
  [115, 2, 0.6],
  [116.5, 4.5, 0.9],
  [120, -2, 0.9],
  [134, -3.5, 0.7],
  [137.2, -4, 1.3],
  [139.5, -4.4, 1.2],
];
const KOTA = [
  [106.8, -6.3],
  [107.6, -6.9],
  [112.7, -7.3],
  [110.4, -7],
  [98.7, 3.5],
  [119.5, -5.1],
  [116.9, -1.2],
  [115.2, -8.4],
];

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = (x - i) ** 2 * (3 - 2 * (x - i)),
    v = (y - j) ** 2 * (3 - 2 * (y - j));
  const a = T.MathUtils.lerp(hash(i, j), hash(i + 1, j), u),
    b = T.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), u);
  return T.MathUtils.lerp(a, b, v);
}

function bangun(dunia: T.Scene) {
  const W = 520,
    H = 220,
    lebar = 25,
    dalam = 11;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const k = c.getContext("2d", { willReadFrequently: true })!;
  PULAU.forEach((r) => {
    k.beginPath();
    r.forEach(([a, b]) =>
      k.lineTo((X(a) / lebar + 0.5) * W, (Z(b) / dalam + 0.5) * H),
    );
    k.fill();
  });
  const px = k.getImageData(0, 0, W, H).data;
  const darat = (x: number, z: number) => {
    const i = Math.round((x / lebar + 0.5) * W),
      j = Math.round((z / dalam + 0.5) * H);
    return i >= 0 && i < W && j >= 0 && j < H && px[(j * W + i) * 4 + 3] > 100;
  };
  const tinggi = (x: number, z: number) => {
    if (!darat(x, z)) return -0.15;
    let dalamDarat = 0;
    for (let a = 0; a < 8; a++)
      dalamDarat +=
        +darat(x + Math.cos(a * 0.785) * 0.25, z + Math.sin(a * 0.785) * 0.25) /
        8;
    const kasar = noise(x * 5, z * 5) * 0.6 + noise(x * 14, z * 14) * 0.4;
    const puncak = GUNUNG.reduce(
      (n, [a, b, h]) =>
        n + h * Math.exp(-((x - X(a)) ** 2 + (z - Z(b)) ** 2) / 0.12),
      0,
    );
    return 0.28 + dalamDarat * (kasar * 0.3 + puncak * (0.4 + kasar));
  };

  const taruh = (o: T.Mesh) => {
    o.castShadow = o.receiveShadow = true;
    dunia.add(o);
  };
  const tanah = new T.PlaneGeometry(lebar, dalam, 620, 270).rotateX(
    -Math.PI / 2,
  );
  const p = tanah.attributes.position,
    warna: number[] = [],
    w = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = tinggi(x, z),
      n = noise(x * 9, z * 9);
    p.setY(i, y);
    if (y < 0.27) w.set("#6d604e").multiplyScalar(0.6 + n * 0.7);
    else if (y > 1.15) w.set("#eef1f2");
    else if (y > 0.85) w.set("#7d7866").multiplyScalar(0.8 + n * 0.4);
    else
      w.set("#2f5a22").lerp(
        new T.Color("#8aa846"),
        noise(x * 3, z * 3) * n * 1.5,
      );
    warna.push(w.r, w.g, w.b);
  }
  tanah.setAttribute("color", new T.Float32BufferAttribute(warna, 3));
  // buang segitiga yang seluruhnya laut, supaya tidak menonjol di luar lempeng
  const idx = tanah.index!,
    pakai: number[] = [];
  for (let i = 0; i < idx.count; i += 3) {
    const t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
    if (t.some((v) => p.getY(v) > 0)) pakai.push(...t);
  }
  tanah.setIndex(pakai);
  tanah.computeVertexNormals();
  taruh(
    new T.Mesh(
      tanah,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
    ),
  );

  const laut = new T.ExtrudeGeometry(
    new T.Shape(LAUT.map(([a, b]) => new T.Vector2(X(a), -Z(b)))),
    { depth: 0.9, bevelEnabled: false },
  )
    .rotateX(-Math.PI / 2)
    .translate(0, -0.9, 0);
  taruh(
    new T.Mesh(laut, [
      new T.MeshStandardMaterial({
        color: "#13708f",
        roughness: 0.18,
        metalness: 0.25,
      }),
      new T.MeshStandardMaterial({ color: "#5d5345", flatShading: true }),
    ]),
  );

  const o = new T.Object3D();
  const banyak = (g: T.BufferGeometry, hex: string, data: number[][]) => {
    const m = new T.InstancedMesh(
      g,
      new T.MeshStandardMaterial({
        color: hex,
        flatShading: true,
        roughness: 0.9,
      }),
      data.length,
    );
    data.forEach(([x, y, z, sx, sy, sz], i) => {
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.rotation.y = hash(x, z) * 6.3;
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, w.setScalar(0.65 + hash(z, x) * 0.6));
    });
    taruh(m);
  };

  // batu tebing: sepanjang pantai dan pinggir lempeng laut
  const batu: number[][] = [];
  const susuri = (r: number[][], y: number, tebal: number, ukuran: number) =>
    r.forEach(([a, b], i) => {
      const [c2, d] = r[(i + 1) % r.length];
      const n = Math.ceil(Math.hypot(c2 - a, d - b) / (ukuran * 2.2));
      for (let j = 0; j < n; j++) {
        const x = X(a + ((c2 - a) * j) / n),
          z = Z(b + ((d - b) * j) / n),
          s = ukuran * (0.6 + hash(x, z));
        batu.push([x, y, z, s, s * tebal, s]);
      }
    });
  PULAU.forEach((r) => susuri(r, 0.1, 2.4, 0.055));
  susuri(LAUT, -0.5, 2.6, 0.2);
  banyak(new T.DodecahedronGeometry(1, 0), "#8a7c66", batu);

  const pohon: number[][] = [],
    gedung: number[][] = [],
    kapal: number[][] = [];
  for (let i = 0; i < 60000 && pohon.length < 14000; i++) {
    const x = (hash(i, 1) - 0.5) * lebar,
      z = (hash(i, 2) - 0.5) * dalam,
      y = tinggi(x, z);
    const s = 0.025 + hash(i, 3) * 0.035;
    if (y > 0.27 && y < 0.85 && noise(x * 4, z * 4) > 0.3)
      pohon.push([x, y + s, z, s, s * 1.3, s]);
  }
  banyak(new T.IcosahedronGeometry(1, 0), "#3f7a2b", pohon);
  KOTA.forEach(([a, b], n) => {
    for (let i = 0; i < (n ? 25 : 90); i++) {
      const x = X(a) + (hash(i, n) - 0.5) * 0.6,
        z = Z(b) + (hash(n, i + 9) - 0.5) * 0.25,
        y = tinggi(x, z),
        h = 0.05 + hash(i, n + 5) ** 3 * (n ? 0.3 : 0.7);
      if (y > 0) gedung.push([x, y + h / 2, z, 0.045, h, 0.045]);
    }
  });
  banyak(new T.BoxGeometry(1, 1, 1), "#d5d8d8", gedung);
  k.beginPath();
  LAUT.forEach(([a, b]) =>
    k.lineTo((X(a) / lebar + 0.5) * W, (Z(b) / dalam + 0.5) * H),
  );
  for (let i = 0; i < 900 && kapal.length < 45; i++) {
    const x = (hash(i, 7) - 0.5) * 20,
      z = (hash(i, 8) - 0.5) * 7;
    if (
      k.isPointInPath((x / lebar + 0.5) * W, (z / dalam + 0.5) * H) &&
      !darat(x, z) &&
      !darat(x + 0.3, z) &&
      !darat(x - 0.3, z)
    )
      kapal.push([x, 0.03, z, 0.22, 0.05, 0.06]);
  }
  banyak(new T.BoxGeometry(1, 1, 1), "#ffffff", kapal);
  return (x: number, z: number) => Math.max(0, tinggi(x, z));
}

export function Peta({ data }: { data: DataPeta }) {
  const wadah = useRef<HTMLDivElement>(null);
  const pin = useRef<T.Object3D[]>([]);
  const [mati, setMati] = useState<string[]>([]);
  const [info, setInfo] = useState<string[] | null>(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const el = wadah.current!;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setGalat("Peta 3D tidak bisa ditampilkan di perangkat ini.");
      return;
    }
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    el.appendChild(r.domElement);
    const dunia = new T.Scene(),
      kamera = new T.PerspectiveCamera(35, 1, 0.1, 200);
    kamera.position.set(0, 19, 14);
    const kendali = new OrbitControls(kamera, r.domElement);
    kendali.enablePan = false;
    kendali.enableDamping = true;
    kendali.minDistance = 10;
    kendali.maxDistance = 30;
    kendali.minPolarAngle = 0.3;
    kendali.maxPolarAngle = 1.2;
    const matahari = new T.DirectionalLight("#fff4e0", 2.6);
    matahari.position.set(-10, 12, 6);
    matahari.castShadow = true;
    Object.assign(matahari.shadow.camera, {
      left: -15,
      right: 15,
      top: 10,
      bottom: -10,
    });
    matahari.shadow.mapSize.set(4096, 4096);
    matahari.shadow.bias = -0.0005;
    const lantai = new T.Mesh(
      new T.PlaneGeometry(80, 60).rotateX(-Math.PI / 2),
      new T.ShadowMaterial({ opacity: 0.18 }),
    );
    lantai.position.y = -1.3;
    lantai.receiveShadow = true;
    dunia.add(
      matahari,
      lantai,
      new T.HemisphereLight("#ffffff", "#6b6250", 1.4),
    );
    const permukaan = bangun(dunia);

    const lahan = data.lahan;
    const semua = [
      ...data.titik.map((t) => ({
        lat: t.lat,
        lng: t.lng,
        status: STATUS[t.status] ? t.status : "perlu_ditinjau",
        baris: [
          t.name,
          t.location,
          `${(STATUS[t.status] ?? STATUS.perlu_ditinjau)[0]} · ${t.commodity}`,
          `Volume: ${t.volume_kg == null ? "belum ada" : kg(t.volume_kg)} · Harga: ${t.price_per_kg == null ? "belum ada" : rp(t.price_per_kg) + "/kg"}`,
        ],
      })),
      ...(lahan
        ? [
            {
              lat: lahan.lat,
              lng: lahan.lng,
              status: "lahan",
              baris: [
                `Lahan Anda: Desa ${huruf(lahan.desa)}`,
                "Titik desa menurut BMKG, bukan titik petak lahan.",
              ],
            },
          ]
        : []),
    ];
    const posisi = (t: { lat: number; lng: number }) =>
      new T.Vector3(X(t.lng), permukaan(X(t.lng), Z(t.lat)), Z(t.lat));
    pin.current = semua
      .map((t) => {
        const g = new T.Group(),
          m = new T.MeshStandardMaterial({
            color: STATUS[t.status][1],
            roughness: 0.35,
          });
        const badan = new T.Mesh(
          new T.ConeGeometry(0.17, 0.5, 20)
            .rotateX(Math.PI)
            .translate(0, 0.25, 0),
          m,
        );
        const kepala = new T.Mesh(
          new T.SphereGeometry(0.2, 24, 16).translate(0, 0.57, 0),
          m,
        );
        const putih = new T.Mesh(
          new T.SphereGeometry(0.08, 12, 12).translate(0, 0.57, 0.16),
          new T.MeshBasicMaterial({ color: "#fff" }),
        );
        g.add(badan, kepala, putih);
        g.position.copy(posisi(t));
        g.userData = t;
        dunia.add(g);
        if (lahan && t.status !== "lahan") {
          const a = posisi(lahan),
            b = posisi(t),
            tengah = a
              .clone()
              .lerp(b, 0.5)
              .setY(1 + a.distanceTo(b) * 0.25);
          const garis = new T.Line(
            new T.BufferGeometry().setFromPoints(
              new T.QuadraticBezierCurve3(a, tengah, b).getPoints(50),
            ),
            new T.LineDashedMaterial({
              color: STATUS[t.status][1],
              dashSize: 0.18,
              gapSize: 0.1,
            }),
          );
          garis.computeLineDistances();
          garis.userData = { status: t.status };
          dunia.add(garis);
          return [g, garis];
        }
        return [g];
      })
      .flat();

    const sinar = new T.Raycaster();
    const klik = (e: MouseEvent) => {
      const b = r.domElement.getBoundingClientRect();
      sinar.setFromCamera(
        new T.Vector2(
          ((e.clientX - b.left) / b.width) * 2 - 1,
          1 - ((e.clientY - b.top) / b.height) * 2,
        ),
        kamera,
      );
      const kena = sinar.intersectObjects(
        pin.current.filter((o) => o.visible && o.type === "Group"),
      )[0];
      setInfo(kena?.object.parent?.userData.baris ?? null);
    };
    r.domElement.addEventListener("click", klik);
    const ukur = new ResizeObserver(() => {
      r.setSize(el.clientWidth, el.clientHeight);
      kamera.aspect = el.clientWidth / el.clientHeight;
      // lebar pandang tetap, supaya seluruh kepulauan terlihat di layar apa pun
      kamera.fov = (2 * Math.atan(0.6 / kamera.aspect) * 180) / Math.PI;
      kamera.updateProjectionMatrix();
    });
    ukur.observe(el);
    r.setAnimationLoop(() => {
      kendali.update();
      r.render(dunia, kamera);
    });
    return () => {
      r.setAnimationLoop(null);
      ukur.disconnect();
      kendali.dispose();
      dunia.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        [m.material ?? []].flat().forEach((x) => x.dispose());
      });
      r.dispose();
      r.domElement.remove();
    };
  }, [data]);

  useEffect(() => {
    pin.current.forEach((o) => (o.visible = !mati.includes(o.userData.status)));
  }, [mati, data]);

  return (
    <div className="flex flex-col gap-2">
      {galat && (
        <p role="alert" className="m-0 text-xs text-[#C62828]">
          {galat}
        </p>
      )}
      <div className="relative">
        <div
          ref={wadah}
          role="img"
          aria-label="Peta 3D Indonesia berisi lahan dan calon pembeli"
          className="w-full cursor-grab overflow-hidden rounded-[20px] bg-[#F5F4F0] active:cursor-grabbing"
          style={{ height: 660 }}
        />
        {info && (
          <button
            type="button"
            onClick={() => setInfo(null)}
            className="absolute left-3 top-3 max-w-[280px] rounded-2xl border border-[#EFEFEF] bg-white p-3 text-left text-[11px] text-[#121315] shadow-lg"
          >
            {info.map((t, i) => (
              <span key={i} className={`block ${i ? "" : "text-xs font-bold"}`}>
                {t}
              </span>
            ))}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#3F4142]">
        {Object.entries(STATUS).map(([id, [nama, hex]]) => (
          <button
            key={id}
            type="button"
            aria-pressed={!mati.includes(id)}
            onClick={() =>
              setMati(
                mati.includes(id)
                  ? mati.filter((x) => x !== id)
                  : [...mati, id],
              )
            }
            className={`inline-flex items-center gap-1.5 rounded-full border border-[#EFEFEF] bg-white px-3 py-1 ${mati.includes(id) ? "opacity-40" : ""}`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: hex }}
              aria-hidden="true"
            />
            {nama}
          </button>
        ))}
        <span>Lokasi lahan: BMKG</span>
      </div>
      {!data.titik.length && (
        <p className="m-0 text-xs text-[#3F4142]">
          Belum ada calon pembeli berkoordinat.{" "}
          <a
            className="text-[#3F7F20] underline"
            href="/dasbor/jaringan-pembeli"
          >
            Cari lewat Jaringan Pembeli
          </a>
          .
        </p>
      )}
      {data.tanpaLokasi > 0 && (
        <p className="m-0 text-xs text-[#3F4142]">
          {data.tanpaLokasi} prospek belum ada lokasi peta.
        </p>
      )}
    </div>
  );
}
