// Diorama 3D Indonesia: geometri prosedural, tanpa data petani/pembeli (itu di Peta.tsx).
// Semua "acak" memakai hash posisi, jadi hasilnya sama setiap dimuat.
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PULAU } from "./dataPulau";

// Utara-selatan diregangkan supaya kepulauan tidak pipih. Penanda memakai fungsi yang sama.
export const X = (lng: number) => (lng - 118) * 0.5;
export const Z = (lat: number) => -(lat + 1.5) * 0.73;

// Pinggir lempeng laut [bujur, lintang].
const LAUT = [
  [94, 6], [99, 7], [105, 3], [108, 6], [117, 8.5], [121, 4], [127, 5], [132, 1], [141, -2],
  [142, -10], [136, -9], [131, -11], [123, -12], [116, -10.5], [108, -9.5], [103, -7], [96, 0],
];
// Puncak gunung [bujur, lintang, tinggi].
const GUNUNG = [
  [96.8, 4, 0.8], [97.8, 3.2, 0.5], [98.8, 2.3, 0.7], [99.7, 1, 0.5], [100.5, -0.6, 0.9],
  [102, -2.6, 0.9], [103.8, -4.4, 0.8], [107, -7, 0.6], [108.4, -7.2, 0.5], [110.4, -7.5, 0.8],
  [112.9, -8, 0.9], [116.4, -8.4, 0.7], [113.5, 0.5, 0.5], [115, 2, 0.6], [116.5, 4.5, 0.9],
  [120, -2, 0.9], [121.5, -3.5, 0.6], [134, -3.5, 0.7], [136, -3.8, 1], [137.2, -4, 1.3], [139.5, -4.4, 1.2],
];
const KOTA = [
  [106.8, -6.3], [107.6, -6.9], [112.7, -7.3], [110.4, -7], [98.7, 3.5], [119.5, -5.1],
  [116.9, -1.2], [115.2, -8.4], [104.7, -3], [109.3, -0.1], [124.8, 1.4], [140.6, -2.6],
];
const JALAN = [
  [[106.8, -6.3], [107.6, -6.9], [109.2, -7.3], [110.4, -7], [111.6, -7.5], [112.7, -7.3]],
  [[98.7, 3.5], [100.3, 0.5], [102.3, -1.6], [104.7, -3], [105.3, -5.3]],
];
const JEMBATAN = [
  [[105.95, -5.95], [105.72, -5.85]],
  [[112.72, -7.17], [112.78, -7.07]],
  [[114.36, -8.16], [114.48, -8.18]],
];

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y),
    u = (x - i) ** 2 * (3 - 2 * (x - i)),
    v = (y - j) ** 2 * (3 - 2 * (y - j));
  return T.MathUtils.lerp(
    T.MathUtils.lerp(hash(i, j), hash(i + 1, j), u),
    T.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  );
}
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.3, y * 2.3) * 0.3 + noise(x * 5.7, y * 5.7) * 0.15;
const halus = T.MathUtils.smoothstep;

// Bidang grid: nilai per simpul, interpolasi bilinear.
const MIN_X = -14, MIN_Z = -9, LEBAR = 28, DALAM = 18, SEL = 0.035;
const NX = Math.round(LEBAR / SEL) + 1, NZ = Math.round(DALAM / SEL) + 1;
function ambil(f: Float32Array, x: number, z: number) {
  const a = T.MathUtils.clamp((x - MIN_X) / SEL, 0, NX - 1.001),
    b = T.MathUtils.clamp((z - MIN_Z) / SEL, 0, NZ - 1.001),
    i = a | 0, j = b | 0, k = j * NX + i, u = a - i, v = b - j;
  return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
}

// Jarak (satuan dunia) ke simpul "sumber" terdekat, dua sapuan chamfer.
function jarak(sumber: (k: number) => boolean) {
  const d = new Float32Array(NX * NZ);
  for (let k = 0; k < d.length; k++) d[k] = sumber(k) ? 0 : 1e9;
  const cek = (k: number, i: number, j: number, c: number) => {
    if (i >= 0 && i < NX && j >= 0 && j < NZ) d[k] = Math.min(d[k], d[j * NX + i] + c);
  };
  for (const s of [1, -1])
    for (let n = 0; n < d.length; n++) {
      const k = s > 0 ? n : d.length - 1 - n, i = k % NX, j = (k / NX) | 0;
      cek(k, i - s, j, SEL);
      cek(k, i, j - s, SEL);
      cek(k, i - s, j - s, SEL * 1.414);
      cek(k, i + s, j - s, SEL * 1.414);
    }
  return d;
}

function topeng(gambar: (k: CanvasRenderingContext2D, px: (x: number) => number, pz: (z: number) => number) => void, bengkok = 0.06) {
  const c = document.createElement("canvas");
  c.width = NX;
  c.height = NZ;
  const k = c.getContext("2d", { willReadFrequently: true })!;
  k.lineJoin = k.lineCap = "round";
  gambar(k, (x) => (x - MIN_X) / SEL + 0.5, (z) => (z - MIN_Z) / SEL + 0.5);
  const d = k.getImageData(0, 0, NX, NZ).data;
  // pantai dibengkokkan sedikit supaya berteluk; bengkokan < pelebaran, jadi titik darat asli tetap darat
  const asli = new Float32Array(NX * NZ).map((_, i) => d[i * 4 + 3] / 255);
  return asli.map((_, n) => {
    const x = MIN_X + (n % NX) * SEL, z = MIN_Z + ((n / NX) | 0) * SEL;
    return ambil(asli, x + (fbm(x * 3, z * 3) - 0.5) * bengkok, z + (fbm(z * 3 + 9, x * 3) - 0.5) * bengkok);
  });
}

const geo = (pos: number[], warna: number[], normal?: number[]) => {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(warna, 3));
  if (normal) g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  else g.computeVertexNormals();
  return g;
};

// Marching squares: permukaan atas mengikuti garis isi 0,5 dan dinding batu berlapis di sepanjangnya.
function lempeng(
  isi: Float32Array,
  langkah: number,
  atas: (x: number, z: number) => number,
  dasar: number,
  baris: number,
  tonjol: number,
  lumut: boolean,
  cat: (x: number, y: number, z: number, ny: number) => T.Color,
  lapis?: string[], // lapisan warna dari atas; sekaligus membuat sisi meruncing seperti pulau melayang
) {
  const pos: number[] = [], warna: number[] = [], normal: number[] = [];
  const dPos: number[] = [], dWarna: number[] = [], tepi: [number, number][] = [];
  const s = langkah * SEL, n = new T.Vector3(), w = new T.Color();
  const BATU = ["#4a453e", "#6f6a60", "#86745c", "#5d5143", "#9a9283"].map((c) => new T.Color(c));
  const titikAtas = (x: number, z: number) => {
    const y = atas(x, z);
    n.set(atas(x - s, z) - atas(x + s, z), 2 * s, atas(x, z - s) - atas(x, z + s)).normalize();
    pos.push(x, y, z);
    normal.push(n.x, n.y, n.z);
    const c = cat(x, y, z, n.y);
    warna.push(c.r, c.g, c.b);
  };
  const dinding = (x: number, z: number, r: number): number[] => {
    const t = r / baris, gx = ambil(isi, x - SEL, z) - ambil(isi, x + SEL, z), gz = ambil(isi, x, z - SEL) - ambil(isi, x, z + SEL);
    const p = Math.hypot(gx, gz) || 1;
    // tonjolan per baris = undakan batu; baris teratas menempel ke permukaan
    const o = r === 0 || lapis ? 0 : tonjol * (noise(x * 11 + r * 7.3, z * 11) * 1.5 + noise(x * 3.1, z * 3.1 + r) - 0.6);
    const goyang = lapis || r === 0 || r === baris ? 0 : (noise(x * 8, z * 8 + r * 3) - 0.5) * (0.8 / baris);
    const masuk = lapis ? t * t * 0.3 : 0;
    const bawah = lapis ? dasar * (0.85 + noise(x * 0.8, z * 0.8) * 0.4) : dasar;
    return [x + (gx / p) * (o - masuk), T.MathUtils.lerp(atas(x, z), bawah, t + goyang), z + (gz / p) * (o - masuk)];
  };
  for (let j = 0; j + langkah < NZ; j += langkah)
    for (let i = 0; i + langkah < NX; i += langkah) {
      const sudut = [[i, j], [i, j + langkah], [i + langkah, j + langkah], [i + langkah, j]];
      const v = sudut.map(([a, b]) => isi[b * NX + a] - 0.5);
      if (v.every((q) => q <= 0)) continue;
      const poli: { x: number; z: number; potong: boolean }[] = [];
      sudut.forEach(([a, b], e) => {
        const f = (e + 1) % 4, x = MIN_X + a * SEL, z = MIN_Z + b * SEL;
        if (v[e] > 0) poli.push({ x, z, potong: false });
        if (v[e] > 0 !== v[f] > 0) {
          const t = v[e] / (v[e] - v[f]);
          poli.push({ x: x + (sudut[f][0] - a) * SEL * t, z: z + (sudut[f][1] - b) * SEL * t, potong: true });
        }
      });
      for (let e = 2; e < poli.length; e++) [poli[0], poli[e - 1], poli[e]].forEach((q) => titikAtas(q.x, q.z));
      poli.forEach((a, e) => {
        const b = poli[(e + 1) % poli.length];
        // sisi pantai = dua titik potong yang tidak berada di garis sel yang sama
        const diSisi = [MIN_X + i * SEL, MIN_X + (i + langkah) * SEL].some((x) => Math.abs(a.x - x) < 1e-6 && Math.abs(b.x - x) < 1e-6) ||
          [MIN_Z + j * SEL, MIN_Z + (j + langkah) * SEL].some((z) => Math.abs(a.z - z) < 1e-6 && Math.abs(b.z - z) < 1e-6);
        if (!a.potong || !b.potong || diSisi) return;
        tepi.push([a.x, a.z]);
        for (let r = 0; r < baris; r++) {
          const p = dinding(a.x, a.z, r), q = dinding(b.x, b.z, r), u = dinding(a.x, a.z, r + 1), t = dinding(b.x, b.z, r + 1);
          for (const tri of [[p, u, t], [p, t, q]]) {
            const [x, y, z] = tri[0];
            w.copy(BATU[(noise(x * 1.1, z * 1.1) * 7 + r) % 5 | 0]).lerp(BATU[1], 0.3).multiplyScalar(0.7 + noise(x * 7, z * 7 + r) * 0.4 + (1 - r / baris) * 0.35);
            if (lumut && r === 0 && noise(x * 6, z * 6) > 0.45) w.set("#4d6a2c");
            if (lapis) w.set(lapis[r]).multiplyScalar(0.95 + noise(x * 0.9, z * 0.9 + r) * 0.1);
            tri.forEach((c) => {
              dPos.push(...c);
              dWarna.push(w.r, w.g, w.b);
            });
          }
        }
      });
    }
  return { atas: geo(pos, warna, normal), dinding: geo(dPos, dWarna), tepi };
}

// Geometri satu warna untuk digabung.
function bagian(g: T.BufferGeometry, hex: string) {
  const h = g.index ? g.toNonIndexed() : g;
  if (h !== g) g.dispose();
  h.deleteAttribute("uv");
  const c = new T.Color(hex), n = h.attributes.position.count;
  h.setAttribute("color", new T.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return h;
}
const gabung = (...g: T.BufferGeometry[]) => {
  const hasil = mergeGeometries(g);
  g.forEach((x) => x.dispose());
  return hasil;
};
const kotak = (w: number, h: number, d: number, x: number, y: number, z: number, hex: string) =>
  bagian(new T.BoxGeometry(w, h, d).translate(x, y, z), hex);

type Benda = [x: number, y: number, z: number, sx: number, sy: number, sz: number, putar?: number, warna?: string];

export function buatDunia(dunia: T.Scene) {
  // ---- topeng darat ----
  const cincin = (k: CanvasRenderingContext2D, px: (x: number) => number, pz: (z: number) => number, r: number[][]) => {
    k.beginPath();
    r.forEach(([a, b]) => k.lineTo(px(X(a)), pz(Z(b))));
    k.closePath();
    k.fill();
  };
  // tepi lempeng laut: sudut poligon dibulatkan
  const tepiLaut = (k: CanvasRenderingContext2D, px: (x: number) => number, pz: (z: number) => number) => {
    const t = LAUT.map(([a, b]) => [px(X(a)), pz(Z(b))]);
    const tengah = (i: number) => [(t[i][0] + t[(i + 1) % t.length][0]) / 2, (t[i][1] + t[(i + 1) % t.length][1]) / 2] as const;
    k.beginPath();
    k.moveTo(...tengah(t.length - 1));
    t.forEach(([x, z], i) => k.quadraticCurveTo(x, z, ...tengah(i)));
    k.closePath();
    k.fill();
  };
  const pulauAsli = topeng((k, px, pz) => {
    k.lineWidth = 0.17 / SEL;
    PULAU.forEach((r) => {
      cincin(k, px, pz, r);
      k.stroke();
    });
  });
  const lautAsli = topeng((k, px, pz) => {
    tepiLaut(k, px, pz);
    k.lineWidth = 0.9 / SEL;
    PULAU.forEach((r) => {
      cincin(k, px, pz, r);
      k.stroke();
    });
  }, 0);
  // pulau karang hias di laut lepas (bukan pulau nyata)
  const jarakAwal = jarak((k) => pulauAsli[k] > 0.5);
  let karang = 0;
  for (let i = 0; i < 3000 && karang < 45; i++) {
    const x = MIN_X + hash(i, 21) * LEBAR, z = MIN_Z + hash(i, 22) * DALAM, r = 0.07 + hash(i, 23) ** 2 * 0.17;
    if (ambil(lautAsli, x, z) < 0.9 || ambil(jarakAwal, x, z) < r + 0.3) continue;
    karang++;
    for (let j = Math.floor((z - r * 2 - MIN_Z) / SEL); j <= (z + r * 2 - MIN_Z) / SEL; j++)
      for (let a = Math.floor((x - r * 2 - MIN_X) / SEL); a <= (x + r * 2 - MIN_X) / SEL; a++) {
        const k = j * NX + a, dx = MIN_X + a * SEL - x, dz = MIN_Z + j * SEL - z;
        const v = T.MathUtils.clamp(0.5 + (r * (0.5 + fbm(dx * 14 + i, dz * 14)) - Math.hypot(dx, dz)) / SEL, 0, 1);
        if (k >= 0 && k < pulauAsli.length) pulauAsli[k] = Math.max(pulauAsli[k], v);
      }
  }

  const keLaut = jarak((k) => pulauAsli[k] <= 0.5); // jarak darat ke pantai
  const keDarat = jarak((k) => pulauAsli[k] > 0.5); // jarak laut ke pantai

  // ---- relief ----
  const relief = new Float32Array(NX * NZ);
  for (let k = 0; k < relief.length; k++) {
    const x = MIN_X + (k % NX) * SEL, z = MIN_Z + ((k / NX) | 0) * SEL, d = keLaut[k];
    let g = 0;
    for (const [a, b, h] of GUNUNG) {
      const bx = x + (fbm(x * 4, z * 4) - 0.5) * 0.7, bz = z + (fbm(z * 4 + 5, x * 4) - 0.5) * 0.7;
      const r2 = (bx - X(a)) ** 2 + (bz - Z(b)) ** 2 * 1.6;
      if (r2 < 2) g = Math.max(g, h * Math.exp(-r2 / 0.26));
    }
    const punggung = 1 - Math.abs(noise(x * 4.5, z * 4.5) * 2 - 1); // ridged noise
    const rinci = 1 - Math.abs(noise(x * 12, z * 12) * 2 - 1);
    relief[k] =
      0.16 + noise(x * 2.2, z * 2.2) * 0.24 + // tinggi tebing bervariasi
      halus(d, 0.02, 0.5) * Math.max(0, fbm(x * 1.8, z * 1.8) - 0.3) * 0.75 +
      halus(d, 0, 0.35) * g * (0.22 + punggung ** 2 * 0.62 + rinci ** 2 * 0.3);
  }
  const tinggi = (x: number, z: number) => ambil(relief, x, z);
  const darat = (x: number, z: number) => ambil(pulauAsli, x, z) > 0.5;
  const permukaan = (x: number, z: number) => (darat(x, z) ? tinggi(x, z) : 0);
  const lereng = (x: number, z: number) => Math.hypot(tinggi(x + 0.05, z) - tinggi(x - 0.05, z), tinggi(x, z + 0.05) - tinggi(x, z - 0.05)) * 10;

  const bahan = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, ...o });
  const taruh = <O extends T.Object3D>(o: O, bayang = true) => {
    o.castShadow = bayang;
    o.receiveShadow = true;
    dunia.add(o);
    return o;
  };

  // ---- pulau ----
  const w = new T.Color(), w2 = new T.Color();
  const pulau = lempeng(pulauAsli, 1, tinggi, -0.08, 5, 0.022, true, (x, y, z, ny) => {
    const n = fbm(x * 7, z * 7), d = ambil(keLaut, x, z);
    w.set("#2e5220").lerp(w2.set("#7f9c3c"), halus(fbm(x * 2.6, z * 2.6), 0.4, 0.75));
    // petak sawah di dataran rendah
    if (y < 0.42 && d > 0.12 && noise(x * 1.7 + 40, z * 1.7) > 0.68)
      w.set(["#a9b84a", "#c2a94e", "#7fa83a", "#8d7a48"][(hash(Math.floor((x + z * 0.3) * 8), Math.floor((z - x * 0.3) * 8)) * 4) | 0]);
    if (d < 0.045) w.set("#b9a578");
    if (ny < 0.55 || y > 0.75) w.lerp(w2.set("#7c7668"), Math.max(halus(1 - ny, 0.42, 0.68), halus(y + (n - 0.5) * 0.3, 0.78, 1.02)));
    if (y > 1.05) w.lerp(w2.set("#eef1f3"), halus(y + (n - 0.5) * 0.4, 1.1, 1.25));
    // oklusi ambien dipanggang: lembah lebih gelap daripada sekitarnya
    const sekitar = (tinggi(x - 0.12, z) + tinggi(x + 0.12, z) + tinggi(x, z - 0.12) + tinggi(x, z + 0.12)) / 4;
    return w.multiplyScalar(T.MathUtils.clamp(1 - (sekitar - y) * 4, 0.55, 1.15) * (0.8 + n * 0.4));
  });
  taruh(new T.Mesh(pulau.atas, bahan({})));
  taruh(new T.Mesh(pulau.dinding, bahan({ flatShading: true })));

  // ---- laut ----
  const laut = lempeng(lautAsli, 2, () => 0, -1.2, 7, 0.07, false, () => w.set("#ffffff"),
    ["#9ff0ee", "#35bcd1", "#1786ab", "#0d5c85", "#d9b073", "#a9764a", "#6b4a36"]);
  taruh(new T.Mesh(laut.dinding, bahan({ flatShading: true })));
  const teks = new T.DataTexture(Uint8Array.from(keDarat, (d) => Math.min(255, d * 170)), NX, NZ, T.RedFormat);
  teks.magFilter = teks.minFilter = T.LinearFilter;
  teks.needsUpdate = true;
  const waktu = { value: 0 };
  const air = bahan({ roughness: 0.22, metalness: 0.05 });
  air.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uJarak: { value: teks }, uWaktu: waktu });
    s.vertexShader = "varying vec3 vP;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position;");
    s.fragmentShader =
      `varying vec3 vP; uniform sampler2D uJarak; uniform float uWaktu;
      float ombak(vec2 p){ return sin(p.x*7.+uWaktu*1.3+sin(p.y*3.))*.5 + sin(p.y*11.-uWaktu+sin(p.x*4.))*.3 + sin((p.x+p.y)*19.+uWaktu*1.7)*.2; }
      ` +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          `vec2 uvL = (vP.xz - vec2(${MIN_X}., ${MIN_Z}.)) / ${SEL} + .5;
          float d = texture2D(uJarak, uvL / vec2(${NX}., ${NZ}.)).r * 1.5;
          d += sin(vP.x*2.3 + sin(vP.z*3.1))*.03;
          vec3 c = mix(vec3(.07,.40,.43), vec3(.006,.15,.26), smoothstep(.02,.32,d));
          c = mix(c, vec3(.002,.06,.14), smoothstep(.35,1.2,d));
          c *= 1. + ombak(vP.xz*.9 + vec2(sin(vP.z*1.7), sin(vP.x*1.3)))*.03;
          float buih = smoothstep(.065,.012,d) * (.6 + .35*sin(d*130. - uWaktu*2.5 + vP.x*9.));
          buih = max(buih, smoothstep(.2,.12,d) * smoothstep(.75,1., sin(d*70. - uWaktu*1.6 + sin(vP.z*8.)*2.)) * .2);
          diffuseColor.rgb = mix(c, vec3(.82,.93,.92), clamp(buih,0.,1.));`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `vec2 q = vP.xz*1.6; float o0 = ombak(q);
          vec3 miring = vec3(o0 - ombak(q+vec2(.04,0.)), 0., o0 - ombak(q+vec2(0.,.04)));
          normal = normalize(normal + (viewMatrix * vec4(miring*.35, 0.)).xyz);`,
        );
  };
  taruh(new T.Mesh(laut.atas, air), false);

  // ---- benda berulang ----
  const o = new T.Object3D();
  const banyak = (g: T.BufferGeometry, data: Benda[], bayang = true, goyang = false) => {
    const mat = bahan({ flatShading: true });
    if (goyang) {
      // angin halus: puncak bergeser sedikit, pangkal diam
      mat.onBeforeCompile = (s) => {
        s.uniforms.uWaktu = waktu;
        s.vertexShader = "uniform float uWaktu;\n" + s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\ntransformed.x += sin(uWaktu * 1.4 + instanceMatrix[3].x * 9. + instanceMatrix[3].z * 7.) * .07 * position.y;",
        );
      };
      mat.customProgramCacheKey = () => "goyang";
    }
    const m = new T.InstancedMesh(g, mat, data.length);
    data.forEach(([x, y, z, sx, sy, sz, putar, warna], i) => {
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.rotation.y = putar ?? hash(x, z) * 6.3;
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, warna ? w.set(warna) : w.setScalar(0.7 + hash(z, x) * 0.6));
    });
    taruh(m, bayang);
    return m;
  };

  // permukiman, kota, jalan
  const rumah: Benda[] = [], menara: Benda[] = [], hias: T.BufferGeometry[] = [];
  const terbangun = new Set<string>();
  const sel = (x: number, z: number) => `${Math.round(x * 10)},${Math.round(z * 10)}`;
  KOTA.forEach(([a, b], n) => {
    const besar = n === 0 || n === 2 || n === 4;
    for (let i = 0; i < (besar ? 130 : 45); i++) {
      const r = Math.sqrt(hash(i, n)) * (besar ? 0.38 : 0.22), t = hash(n, i + 9) * 6.3;
      const x = X(a) + Math.cos(t) * r * 1.4, z = Z(b) + Math.sin(t) * r * 0.8;
      if (!darat(x, z) || ambil(keLaut, x, z) < 0.04 || lereng(x, z) > 0.9) continue;
      terbangun.add(sel(x, z));
      const y = tinggi(x, z), s = 0.04 + hash(i, n + 3) * 0.022;
      if (besar && r < 0.2 && hash(i, n + 5) > 0.45)
        menara.push([x, y, z, s * 1.2, 0.09 + hash(i, n + 7) ** 2 * (n ? 0.22 : 0.45), s * 1.2, 0.3]);
      else rumah.push([x, y, z, s, s, s]);
    }
    if (n === 0 && darat(X(a), Z(b)))
      hias.push(
        bagian(new T.CylinderGeometry(0.015, 0.04, 0.7, 6).translate(X(a), tinggi(X(a), Z(b)) + 0.35, Z(b)), "#e8e4da"),
        bagian(new T.IcosahedronGeometry(0.045, 0).translate(X(a), tinggi(X(a), Z(b)) + 0.73, Z(b)), "#e2ab2c"),
      );
    // pelabuhan: dermaga ke arah laut terdekat
    let pantai: [number, number, number] | null = null;
    for (let r = 0.05; r < 1.2 && !pantai; r += 0.04)
      for (let t = 0; t < 6.28; t += 0.3)
        if (!darat(X(a) + Math.cos(t) * r, Z(b) + Math.sin(t) * r)) {
          pantai = [X(a) + Math.cos(t) * r, Z(b) + Math.sin(t) * r, t];
          break;
        }
    if (pantai) {
      const [x, z, t] = pantai;
      for (const geser of [-0.07, 0.07])
        hias.push(
          bagian(new T.BoxGeometry(0.28, 0.025, 0.035).translate(0.11, 0.045, geser).rotateY(-t).translate(x, 0, z), "#b59a6f"),
          bagian(new T.BoxGeometry(0.09, 0.025, 0.03).translate(0.14, 0.015, geser * 1.7).rotateY(-t).translate(x, 0, z), "#f1f0ea"),
        );
      hias.push(bagian(new T.BoxGeometry(0.03, 0.025, 0.2).translate(0, 0.045, 0).rotateY(-t).translate(x, 0, z), "#b59a6f"));
    }
  });
  JALAN.forEach((r) => {
    const titik = new T.CatmullRomCurve3(r.map(([a, b]) => new T.Vector3(X(a), 0, Z(b)))).getPoints(220);
    titik.slice(1).forEach((q, i) => {
      const p = titik[i], tengah = p.clone().lerp(q, 0.5);
      if (!darat(tengah.x, tengah.z)) return;
      terbangun.add(sel(tengah.x, tengah.z));
      hias.push(
        bagian(
          new T.BoxGeometry(p.distanceTo(q) * 1.3, 0.012, 0.026)
            .rotateZ(Math.atan2(tinggi(q.x, q.z) - tinggi(p.x, p.z), p.distanceTo(q)))
            .rotateY(Math.atan2(p.z - q.z, q.x - p.x))
            .translate(tengah.x, tinggi(tengah.x, tengah.z) + 0.01, tengah.z),
          "#d9ccaa",
        ),
      );
    });
  });
  JEMBATAN.forEach(([[a, b], [c, d]]) => {
    const dx = X(c) - X(a), dz = Z(d) - Z(b), p = Math.hypot(dx, dz), arah = Math.atan2(-dz, dx);
    const tx = X(a) + dx / 2, tz = Z(b) + dz / 2;
    const taruhDi = (g: T.BufferGeometry) => g.rotateY(arah).translate(tx, 0, tz);
    hias.push(bagian(taruhDi(new T.BoxGeometry(p + 0.2, 0.025, 0.045).translate(0, 0.21, 0)), "#e4e1d8"));
    for (let i = 0; i <= 6; i++) hias.push(bagian(taruhDi(new T.BoxGeometry(0.02, 0.22, 0.03).translate((i / 6 - 0.5) * p, 0.1, 0)), "#b9b4a8"));
    for (const s of [-0.25, 0.25]) hias.push(bagian(taruhDi(new T.BoxGeometry(0.025, 0.2, 0.06).translate(s * p, 0.31, 0)), "#c0392b"));
  });
  taruh(new T.Mesh(gabung(...hias), bahan({ flatShading: true })));
  banyak(
    gabung(kotak(1.5, 0.9, 1, 0, 0.45, 0, "#efe9dc"), bagian(new T.ConeGeometry(1.05, 0.7, 4).rotateY(Math.PI / 4).scale(1.2, 1, 0.85).translate(0, 1.25, 0), "#b3503a")),
    rumah,
  );
  banyak(
    gabung(kotak(1, 1, 1, 0, 0.5, 0, "#c3ccd2"), kotak(1.06, 0.05, 1.06, 0, 0.33, 0, "#56656f"), kotak(1.06, 0.05, 1.06, 0, 0.66, 0, "#56656f"), kotak(0.55, 0.1, 0.55, 0, 1.05, 0, "#eef0f1")),
    menara,
  );

  // vegetasi: grid acak, jenis menurut ketinggian dan jarak pantai
  const rimbun: Benda[] = [], cemara: Benda[] = [], palem: Benda[] = [], semak: Benda[] = [];
  for (let j = 0, gz = MIN_Z; gz < MIN_Z + DALAM; gz += 0.062, j++)
    for (let i = 0, gx = MIN_X; gx < MIN_X + LEBAR; gx += 0.062, i++) {
      const x = gx + (hash(i, j) - 0.5) * 0.06, z = gz + (hash(j, i) - 0.5) * 0.06;
      if (!darat(x, z) || terbangun.has(sel(x, z))) continue;
      const y = tinggi(x, z), d = ambil(keLaut, x, z), r = hash(i + 5, j), lebat = fbm(x * 3.2, z * 3.2);
      if (y > 0.92 || d < 0.025 || lereng(x, z) > 2.4) continue;
      const s = 0.022 + hash(i, j + 7) ** 2 * 0.026;
      const hijau = ["#2f6a26", "#3f7d2b", "#245620", "#5c8f2f", "#4a7a24", "#6f8f2c"][(noise(x * 5, z * 5) * 14 + r * 2) % 6 | 0];
      if (d < 0.09) {
        if (r > 0.8) palem.push([x, y, z, s, s * 1.2, s]);
      } else if (y > 0.55) {
        if (lebat > 0.36) cemara.push([x, y, z, s, s * (1 + r * 0.6), s]);
      } else if (lebat > 0.44) rimbun.push([x, y, z, s, s * (0.85 + r * 0.6), s, undefined, hijau]);
      else if (r > 0.72) semak.push([x, y, z, s * 0.55, s * 0.4, s * 0.55, undefined, hijau]);
    }
  const tajuk = (r: number, x: number, y: number, z: number, hex: string) => bagian(new T.IcosahedronGeometry(r, 0).translate(x, y, z), hex);
  banyak(gabung(tajuk(1, 0, 1.1, 0, "#ffffff"), tajuk(0.7, 0.65, 0.8, 0.2, "#d8d8d8"), tajuk(0.65, -0.5, 0.85, -0.4, "#eeeeee")), rimbun, true, true);
  banyak(
    gabung(bagian(new T.ConeGeometry(0.9, 1.7, 6).translate(0, 1, 0), "#1f4d2a"), bagian(new T.ConeGeometry(0.65, 1.4, 6).translate(0, 1.85, 0), "#2c6135")),
    cemara,
    true,
    true,
  );
  banyak(
    gabung(
      bagian(new T.CylinderGeometry(0.1, 0.17, 2.2, 5).translate(0, 1.1, 0), "#7a5c3a"),
      ...[0, 1, 2, 3, 4].map((i) => bagian(new T.ConeGeometry(0.28, 1.5, 3).rotateZ(-1.85).translate(0.65, 2.15, 0).rotateY(i * 1.26), "#4f8f2c")),
    ),
    palem,
    true,
    true,
  );
  banyak(tajuk(1, 0, 0.6, 0, "#ffffff"), semak, false);

  // batu: kaki tebing pantai, kaki lempeng, dan lereng gunung
  const batu: Benda[] = [];
  const tabur = (x: number, y: number, z: number, u: number) =>
    batu.push([x, y, z, u * (0.6 + hash(x, z)), u * (0.5 + hash(z, x) * 1.4), u * (0.6 + hash(x + 1, z)), undefined, ["#565049", "#7d776b", "#8b7659", "#66604f", "#5a6440"][(hash(z + 2, x) * 5) | 0]]);
  pulau.tepi.forEach(([x, z]) => hash(x, z) > 0.8 && tabur(x, hash(z, x) * 0.06, z, 0.022));
  for (let i = 0; i < 9000; i++) {
    const x = MIN_X + hash(i, 31) * LEBAR, z = MIN_Z + hash(i, 32) * DALAM;
    if (darat(x, z) && lereng(x, z) > 0.9) tabur(x, tinggi(x, z), z, 0.025);
  }
  banyak(bagian(new T.DodecahedronGeometry(1, 0), "#ffffff"), batu);

  // kapal
  const kapal: Benda[] = [];
  for (let i = 0; i < 2000 && kapal.length < 32; i++) {
    const x = MIN_X + hash(i, 7) * LEBAR, z = MIN_Z + hash(i, 8) * DALAM, s = 0.8 + hash(i, 9) * 0.9;
    if (ambil(lautAsli, x, z) > 0.9 && ambil(keDarat, x, z) > 0.3 && kapal.every(([a, , b]) => Math.hypot(a - x, b - z) > 0.6))
      kapal.push([x, 0, z, s, s, s, (hash(i, 10) - 0.5) * 1.6, "#ffffff"]);
  }
  const armada = banyak(
    gabung(
      kotak(0.2, 0.04, 0.065, 0, 0.02, 0, "#a83a32"),
      bagian(new T.ConeGeometry(0.046, 0.08, 4).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.62, 1).translate(0.14, 0.02, 0), "#a83a32"),
      kotak(0.2, 0.012, 0.07, 0, 0.046, 0, "#f4f2ea"),
      kotak(0.09, 0.035, 0.045, -0.025, 0.069, 0, "#f4f2ea"),
      kotak(0.022, 0.04, 0.022, -0.04, 0.105, 0, "#33424d"),
      // jejak buih
      kotak(0.22, 0.004, 0.018, -0.22, 0.004, 0, "#cfe9e8"),
    ),
    kapal,
    false,
  );

  // Kapal maju-mundur pendek searah haluan; jaraknya dipangkas sampai seluruh lintasan tetap di laut.
  const jelajah = kapal.map(([x, , z, , , , p = 0]) => {
    let j = 0.35;
    const aman = () => [-1, -0.5, 0.5, 1].every((s) => {
      const a = x + Math.cos(p) * j * s, b = z - Math.sin(p) * j * s;
      return ambil(lautAsli, a, b) > 0.9 && ambil(keDarat, a, b) > 0.2;
    });
    while (j > 0.02 && !aman()) j -= 0.05;
    return Math.max(j, 0);
  });
  const layarKapal = (t: number) => {
    kapal.forEach(([x, , z, s, , , p = 0], i) => {
      const fase = t * 0.09 + i * 1.7, geser = Math.sin(fase) * jelajah[i];
      o.position.set(x + Math.cos(p) * geser, Math.sin(t * 1.6 + i) * 0.006, z - Math.sin(p) * geser);
      // haluan berbalik mulus di ujung lintasan
      o.rotation.set(Math.sin(t * 1.3 + i) * 0.06, p + Math.PI * (0.5 - 0.5 * Math.tanh(Math.cos(fase) * 6)), 0);
      o.scale.setScalar(s);
      o.updateMatrix();
      armada.setMatrixAt(i, o.matrix);
    });
    armada.instanceMatrix.needsUpdate = true;
  };

  // bayangan kontak lembut di bawah lempeng
  const c = document.createElement("canvas");
  c.width = 560;
  c.height = 360;
  const k = c.getContext("2d")!;
  k.filter = "blur(9px)";
  k.fillStyle = "rgba(40,36,28,.42)";
  tepiLaut(k, (x) => ((x - MIN_X) / LEBAR) * 560 + 5, (z) => ((z - MIN_Z) / DALAM) * 360 + 8);
  const bayang = new T.Mesh(
    new T.PlaneGeometry(LEBAR, DALAM).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }),
  );
  bayang.position.set(MIN_X + LEBAR / 2, -1.28, MIN_Z + DALAM / 2);
  dunia.add(bayang);

  const batas = new T.Box3();
  LAUT.forEach(([a, b]) => batas.expandByPoint(new T.Vector3(X(a), -1.2, Z(b))).expandByPoint(new T.Vector3(X(a), 0.6, Z(b))));
  return { permukaan, batas, teks, waktu, layarKapal };
}
