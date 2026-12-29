"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DIAM, type Aktivitas } from "./aktivitas";
import { buatDunia, X, Z } from "./dunia";
import { buatEfek } from "./efek";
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
  lahan: { lat: number; lng: number; desa: string; dariProfil?: boolean }[];
  titik: TitikPeta[];
  tanpaLokasi: number;
  kota: Record<string, { lat: number; lng: number }>;
};

const STATUS: Record<string, [string, string]> = {
  lahan: ["Lahan Anda", "#121315"],
  perlu_ditinjau: ["Perlu ditinjau", "#8A8F88"],
  berminat: ["Berminat", "#57A530"],
  tidak_berminat: ["Tidak berminat", "#C62828"],
};

export function Peta({ data, kegiatan }: { data: DataPeta; kegiatan: Aktivitas }) {
  const lapisan = useRef<HTMLDivElement>(null);
  const efek = useRef<ReturnType<typeof buatEfek> | null>(null);
  const kini = useRef(kegiatan);
  const wadah = useRef<HTMLDivElement>(null);
  const pin = useRef<T.Object3D[]>([]);
  const [mati, setMati] = useState<string[]>([]);
  const [info, setInfo] = useState<string[] | null>(null);
  const [galat, setGalat] = useState("");
  const [siap, setSiap] = useState(false);
  // data jadi objek baru tiap router.refresh(); bandingkan isinya supaya peta tidak disusun ulang.
  const isi = JSON.stringify(data);

  // Menyusun peta 3D membekukan browser beberapa detik: baru disusun saat diminta atau saat agen mulai bekerja.
  useEffect(() => {
    if (kegiatan !== DIAM) setSiap(true);
  }, [kegiatan]);

  useEffect(() => {
    if (!siap) return;
    const el = wadah.current!;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setGalat("Peta 3D tidak bisa ditampilkan di perangkat ini.");
      return;
    }
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    // pemandangan diam: peta bayangan cukup dihitung sekali
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = true;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1;
    el.appendChild(r.domElement);
    const dunia = new T.Scene(),
      kamera = new T.PerspectiveCamera(30, 1, 0.5, 200);
    const kendali = new OrbitControls(kamera, r.domElement);
    kendali.enablePan = false;
    kendali.enableDamping = true;
    kendali.minPolarAngle = 0.3;
    kendali.maxPolarAngle = 1.1;
    kendali.minAzimuthAngle = -1.1;
    kendali.maxAzimuthAngle = 1.1;
    const matahari = new T.DirectionalLight("#fff0d8", 3);
    matahari.position.set(-11, 11, 5);
    matahari.castShadow = true;
    Object.assign(matahari.shadow.camera, {
      left: -15,
      right: 15,
      top: 11,
      bottom: -11,
    });
    matahari.shadow.mapSize.set(4096, 4096);
    matahari.shadow.bias = -0.0004;
    matahari.shadow.normalBias = 0.012;
    dunia.add(
      matahari,
      new T.HemisphereLight("#eef5ff", "#6b6250", 1.5),
    );
    const { permukaan, batas, teks, waktu, layarKapal } = buatDunia(dunia);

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
      ...lahan.map((l) => ({
        lat: l.lat,
        lng: l.lng,
        status: "lahan",
        baris: [
          l.dariProfil ? `Lahan Anda: ${l.desa}` : `Lahan Anda: Desa ${huruf(l.desa)}`,
          l.dariProfil ? "Koordinat yang Anda isi di Profil." : "Titik desa menurut BMKG, bukan titik petak lahan.",
        ],
      })),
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
        if (lahan.length && t.status !== "lahan") {
          // Garis ditarik dari lahan terdekat.
          const jarak = (l: { lat: number; lng: number }) => Math.hypot(l.lat - t.lat, l.lng - t.lng);
          const a = posisi(lahan.reduce((x, y) => (jarak(y) < jarak(x) ? y : x))),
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

    // Sorotan hanya untuk koordinat yang memang ada di data.
    efek.current = buatEfek(dunia, lapisan.current!, (k) => {
      if ("lahan" in k) return lahan.length ? posisi(lahan[0]) : null;
      if ("kota" in k) return data.kota[k.kota] ? posisi(data.kota[k.kota]) : null;
      const t = data.titik.find((x) => x.id === k.prospek);
      return t ? posisi(t) : null;
    });
    efek.current.atur(kini.current);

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
    // Jarak kamera terkecil yang memuat seluruh lempeng; dihitung ulang sampai pengguna menggeser sendiri.
    const pusat = batas.getCenter(new T.Vector3());
    const arah = new T.Vector3().setFromSphericalCoords(1, 0.72, -0.1);
    let disentuh = false;
    kendali.addEventListener("start", () => (disentuh = true));
    const bingkai = () => {
      const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(arah, new T.Vector3(), kamera.up)).invert();
      const tv = Math.tan(T.MathUtils.degToRad(kamera.fov / 2)), th = tv * kamera.aspect;
      let jauh = 0;
      for (let i = 0; i < 8; i++) {
        const v = new T.Vector3(i & 1 ? batas.max.x : batas.min.x, i & 2 ? batas.max.y : batas.min.y, i & 4 ? batas.max.z : batas.min.z)
          .sub(pusat)
          .applyQuaternion(q);
        jauh = Math.max(jauh, v.z + Math.max(Math.abs(v.x) / th, Math.abs(v.y) / tv) * (kamera.aspect < 1 ? 1.03 : 0.93));
      }
      kendali.minDistance = jauh * 0.35;
      kendali.maxDistance = jauh * 1.3;
      if (disentuh) return;
      kendali.target.copy(pusat);
      kamera.position.copy(arah).multiplyScalar(jauh).add(pusat);
    };
    const ukur = new ResizeObserver(() => {
      r.setSize(el.clientWidth, el.clientHeight);
      kamera.aspect = el.clientWidth / el.clientHeight;
      kamera.updateProjectionMatrix();
      bingkai();
    });
    ukur.observe(el);
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Hemat GPU: tidak menggambar saat peta di luar layar, dan cukup ~30 fps.
    let terlihat = true, terakhir = 0;
    const pantau = new IntersectionObserver((es) => (terlihat = es[es.length - 1].isIntersecting));
    pantau.observe(el);
    r.setAnimationLoop((ms) => {
      if (!terlihat || ms - terakhir < 32) return;
      terakhir = ms;
      if (!diam) {
        waktu.value = ms / 1000;
        layarKapal(ms / 1000);
      }
      efek.current?.gambar(ms / 1000, kamera, !diam);
      kendali.update();
      r.render(dunia, kamera);
    });
    return () => {
      r.setAnimationLoop(null);
      efek.current?.buang();
      efek.current = null;
      ukur.disconnect();
      pantau.disconnect();
      kendali.dispose();
      dunia.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        [m.material ?? []].flat().forEach((x) => {
          (x as T.MeshBasicMaterial).map?.dispose();
          x.dispose();
        });
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      teks.dispose();
      matahari.dispose(); // membebaskan shadow map
      r.dispose();
      r.domElement.remove();
    };
  }, [isi, siap]);

  useEffect(() => {
    kini.current = kegiatan;
    efek.current?.atur(kegiatan);
  }, [kegiatan]);

  useEffect(() => {
    pin.current.forEach((o) => (o.visible = !mati.includes(o.userData.status)));
  }, [mati, isi, siap]);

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
        {!siap && (
          <div className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/peta.webp" alt="" className="size-full object-contain p-4" />
            <button type="button" onClick={() => setSiap(true)} className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#121315] px-5 py-2.5 text-sm font-semibold text-white shadow-md">
              Buka peta interaktif
            </button>
          </div>
        )}
        <div ref={lapisan} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        {kegiatan.teks && (
          <p
            role="status"
            className={`pointer-events-none absolute right-3 top-3 m-0 max-w-[260px] rounded-2xl border-l-4 bg-white/90 px-3 py-2 text-[11px] font-medium text-[#121315] shadow-lg ${kegiatan.fase === "gagal" ? "border-[#C62828]" : kegiatan.fase === "menunggu" ? "border-[#D98E04]" : "border-[#57A530]"}`}
          >
            {kegiatan.teks}
          </p>
        )}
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
        <span>Lokasi lahan: {data.lahan[0]?.dariProfil ? "Profil" : "BMKG"}</span>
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
