"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DIAM, type Aktivitas } from "./aktivitas";
import { buatDunia, X, Z } from "./dunia";
import { buatEfek } from "./efek";
import { huruf, kg, rp } from "./sambung";
import { buatNama, WILAYAH } from "./tempat";
import { buatPeniti, WARNA, type Penanda } from "./peniti";
import { masukTab, TAB_PEMBELI, type Tahap } from "@/lib/matching";
import { BannerNotif } from "../Notifikasi";

export type TitikPeta = {
  id: number;
  name: string;
  location: string;
  commodity: string;
  volume_kg: number | null;
  price_per_kg: number | null;
  tahap: Tahap;
  riwayat: boolean;
  perkiraan: boolean;
  lat: number;
  lng: number;
};
export type DataPeta = {
  lahan: { lat: number; lng: number; desa: string; dariProfil?: boolean }[];
  titik: TitikPeta[];
  tanpaLokasi: number;
  tempat: string; // kabupaten/kota petani
  kota: Record<string, { lat: number; lng: number }>;
};

export function PanduanPetaDropdown({
  sumberLahan,
  adaPerkiraan,
}: {
  sumberLahan: "Profil" | "BMKG";
  adaPerkiraan: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tombolRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!buka) return;
    const onOutside = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setBuka(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        tombolRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [buka]);

  const itemKontrol = [
    {
      judul: "Putar peta",
      keterangan: "Seret saat utuh, atau Shift + seret saat diperbesar.",
      ikon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
      ),
    },
    {
      judul: "Zoom",
      keterangan: "Gulir untuk memperbesar atau memperkecil.",
      ikon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
          <line x1="11" y1="8" x2="11" y2="14" />
          <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
      ),
    },
    {
      judul: "Geser peta",
      keterangan: "Seret saat peta sedang diperbesar.",
      ikon: (
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="5 9 2 12 5 15" />
          <polyline points="9 5 12 2 15 5" />
          <polyline points="15 19 12 22 9 19" />
          <polyline points="19 9 22 12 19 15" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="12" y1="2" x2="12" y2="22" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={rootRef} id="panduan-peta-dropdown" className="relative ml-auto shrink-0">
      <button
        ref={tombolRef}
        type="button"
        id="panduan-peta-btn"
        aria-expanded={buka}
        aria-controls="panduan-peta-popover"
        onClick={() => setBuka((v) => !v)}
        className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-[11px] font-semibold shadow-[0_1px_2px_rgba(22,25,23,0.04)] transition-all ${
          buka
            ? "border-[#121315] bg-[#121315] text-white"
            : "border-[#EFEFEF] bg-white text-[#121315] hover:border-[#121315]/35"
        }`}
      >
        <span
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
            buka
              ? "border-[#57A530] bg-[#57A530] text-white"
              : "border-[#EFEFEF]/80 bg-[#F7F8F7] text-[#121315] group-hover:border-[#121315] group-hover:bg-[#121315] group-hover:text-white"
          }`}
          aria-hidden="true"
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5" />
            <line x1="12" y1="16.5" x2="12.01" y2="16.5" />
          </svg>
        </span>
        <span className="whitespace-nowrap">Panduan peta</span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            buka
              ? "rotate-180 text-white/80"
              : "text-[#3F4142] group-hover:text-[#121315]"
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {buka && (
        <div
          id="panduan-peta-popover"
          role="region"
          aria-label="Panduan penggunaan dan legenda peta"
          className="dasbor-drawer-enter absolute right-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-[20px] border border-[#EFEFEF] bg-white p-3 text-[#121315] shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#EFEFEF] px-0.5 pb-2">
            <span className="font-rubik text-xs font-bold text-[#121315]">
              Panduan Peta
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#57A530]/25 bg-[#57A530]/5 px-2 py-0.5 text-[10px] font-semibold text-[#3F7F20]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#57A530]"
                aria-hidden="true"
              />
              {`Lahan: ${sumberLahan}`}
            </span>
          </div>

          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {itemKontrol.map((item) => (
              <li
                key={item.judul}
                className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F7F8F7]"
              >
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7] text-[#121315]"
                  aria-hidden="true"
                >
                  {item.ikon}
                </span>
                <div className="min-w-0 leading-snug">
                  <div className="text-[11.5px] font-semibold text-[#121315]">
                    {item.judul}
                  </div>
                  <div className="text-[11px] text-[#3F4142]">
                    {item.keterangan}
                  </div>
                </div>
              </li>
            ))}

            <li className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F7F8F7]">
              <span
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7]"
                aria-hidden="true"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#121315] ring-2 ring-[#121315]/20" />
              </span>
              <div className="min-w-0 leading-snug">
                <div className="text-[11.5px] font-semibold text-[#121315]">
                  Angka hitam
                </div>
                <div className="text-[11px] text-[#3F4142]">
                  Beberapa pembeli beda tahap. Klik untuk mendekat.
                </div>
              </div>
            </li>

            {adaPerkiraan && (
              <li className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F7F8F7]">
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EFEFEF] bg-[#F7F8F7]"
                  aria-hidden="true"
                >
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-dashed border-[#3F4142] bg-white" />
                </span>
                <div className="min-w-0 leading-snug">
                  <div className="text-[11.5px] font-semibold text-[#121315]">
                    Pin garis putus-putus
                  </div>
                  <div className="text-[11px] text-[#3F4142]">
                    Posisi perkiraan (kabupaten/kota).
                  </div>
                </div>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Peta({ data, kegiatan, children }: { data: DataPeta; kegiatan: Aktivitas; children?: ReactNode }) {
  const lapisan = useRef<HTMLDivElement>(null);
  const efek = useRef<ReturnType<typeof buatEfek> | null>(null);
  const kini = useRef(kegiatan);
  const wadah = useRef<HTMLDivElement>(null);
  const peniti = useRef<HTMLDivElement>(null);
  const nama = useRef<HTMLDivElement>(null);
  const [pakaiNama, setPakaiNama] = useState(true);
  const atur = useRef<{ tab: (t: string) => void; zoom: (f: number) => void; putar: (sudut: number) => void; ulang: () => void; ke: (lng: number, lat: number, jarak: number, sisi?: number) => void } | null>(null);
  const [tab, setTab] = useState("all");
  const [info, setInfo] = useState<string[] | null>(null);
  const [galat, setGalat] = useState("");
  const [siap, setSiap] = useState(false);
  // data jadi objek baru tiap router.refresh(); bandingkan isinya supaya peta tidak disusun ulang.
  const isi = JSON.stringify(data);
  // sebelum agen bekerja peta hanya menampilkan lahan petani
  const jalan = kegiatan !== DIAM;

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
    r.outputColorSpace = T.LinearSRGBColorSpace;
    el.prepend(r.domElement);
    const dunia = new T.Scene(),
      kamera = new T.PerspectiveCamera(30, 1, 0.5, 400);
    const kendali = new OrbitControls(kamera, el);
    kendali.screenSpacePanning = false;
    kendali.zoomToCursor = true;
    kendali.enableDamping = true;
    kendali.minPolarAngle = 0.15;
    kendali.maxPolarAngle = 1.2;
    const { permukaan, batas, gerak } = buatDunia(dunia);

    const lahan = data.lahan;
    const posisi = (t: { lat: number; lng: number }) =>
      new T.Vector3(X(t.lng), permukaan(X(t.lng), Z(t.lat)), Z(t.lat));
    const label = Object.fromEntries(TAB_PEMBELI);
    const semua: Penanda[] = [
      ...lahan.map((l) => ({
        pos: posisi(l),
        jenis: "lahan" as const,
        baris: [
          l.dariProfil ? `Lahan Anda: ${l.desa}` : `Lahan Anda: Desa ${huruf(l.desa)}`,
          l.dariProfil ? "Koordinat yang Anda isi di Profil." : "Titik desa menurut BMKG, bukan titik petak lahan.",
        ],
      })),
      ...data.titik.map((t) => ({
        pos: posisi(t),
        jenis: t.tahap,
        riwayat: t.riwayat,
        baris: [
          t.name,
          t.location,
          `${label[t.tahap]} · ${t.commodity}${t.riwayat ? " · pernah sepakat" : ""}`,
          `Volume: ${t.volume_kg == null ? "belum ada" : kg(t.volume_kg)} · Harga: ${t.price_per_kg == null ? "belum ada" : rp(t.price_per_kg) + "/kg"}`,
          ...(t.perkiraan ? ["Posisi perkiraan tingkat kabupaten/kota."] : []),
        ],
      })),
    ];

    // Sorotan hanya untuk koordinat yang memang ada di data.
    efek.current = buatEfek(dunia, lapisan.current!, (k) => {
      if ("lahan" in k) return lahan.length ? posisi(lahan[0]) : null;
      if ("kota" in k) return data.kota[k.kota] ? posisi(data.kota[k.kota]) : null;
      const t = data.titik.find((x) => x.id === k.prospek);
      return t ? posisi(t) : null;
    }, data.titik.map(posisi));
    efek.current.atur(kini.current);

    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let berubah = true;
    let jauhUtuh = 0;
    kendali.addEventListener("change", () => {
      berubah = true;
      // utuh: seret = putar. Diperbesar: seret = geser. Shift + seret = kebalikannya.
      const dekat = kamera.position.distanceTo(kendali.target) < jauhUtuh * 0.8;
      kendali.mouseButtons.LEFT = dekat ? T.MOUSE.PAN : T.MOUSE.ROTATE;
      kendali.touches.ONE = dekat ? T.TOUCH.PAN : T.TOUCH.ROTATE;
    });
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
        jauh = Math.max(jauh, v.z + Math.max(Math.abs(v.x) / th, Math.abs(v.y) / tv) * (kamera.aspect < 1 ? 1.08 : 1.0));
      }
      jauhUtuh = jauh;
      kendali.minDistance = 2;
      kendali.maxDistance = jauh * 1.3;
      if (disentuh) return;
      kendali.target.copy(pusat);
      kamera.position.copy(arah).multiplyScalar(jauh * awal).add(pusat);
      berubah = true;
    };
    let awal = diam ? 1 : 1.3; // terbang mendekat sekali saat peta dibuka
    const lapisPeniti = buatPeniti(peniti.current!, semua, kamera, setInfo, (pos) => {
      disentuh = true;
      const geser = pos.clone().sub(kendali.target);
      kendali.target.add(geser);
      kamera.position.add(geser).lerp(kendali.target, 0.45);
      kendali.update();
    });
    const lapisNama = buatNama(nama.current!, kamera, permukaan, lahan[0] && [data.tempat, lahan[0].lng, lahan[0].lat]);
    const zoom = (f: number) => {
      disentuh = true;
      kamera.position.lerp(kendali.target, 1 - f);
      kendali.update();
    };
    atur.current = {
      tab: (t) => {
        lapisPeniti.saring((p) => p.jenis === "lahan" || (kini.current !== DIAM && masukTab({ tahap: p.jenis, riwayat: !!p.riwayat }, t)));
        berubah = true;
      },
      zoom,
      putar: (sudut) => {
        disentuh = true;
        kamera.position.sub(kendali.target).applyAxisAngle(kamera.up, sudut).add(kendali.target);
        kendali.update();
      },
      ke: (lng, lat, jarak, sisi = 1) => {
        disentuh = true;
        const d = jarak * Math.max(1, 1.4 / kamera.aspect); // layar sempit: mundur supaya wilayah muat
        kendali.target.set(X(lng), 0, Z(lat));
        kamera.position.set(X(lng), d * 0.68, Z(lat) + sisi * d * 0.74);
        kendali.update();
      },
      ulang: () => {
        disentuh = false;
        bingkai();
      },
    };
    const ukur = new ResizeObserver(() => {
      r.setSize(el.clientWidth, el.clientHeight);
      kamera.aspect = el.clientWidth / el.clientHeight;
      // layar lebar: gambar dinaikkan sedikit supaya tidak tertutup panel asisten
      if (el.clientWidth >= 900) kamera.setViewOffset(el.clientWidth, el.clientHeight, 0, 60, el.clientWidth, el.clientHeight);
      else kamera.clearViewOffset();
      kamera.updateProjectionMatrix();
      bingkai();
    });
    ukur.observe(el);
    // Hemat GPU: tidak menggambar saat peta di luar layar, dan cukup ~30 fps.
    let terlihat = true, terakhir = 0;
    const pantau = new IntersectionObserver((es) => (terlihat = es[es.length - 1].isIntersecting));
    pantau.observe(el);
    r.setAnimationLoop((ms) => {
      if (!terlihat || ms - terakhir < 32) return;
      terakhir = ms;
      if (!diam) gerak(ms / 1000);
      efek.current?.gambar(ms / 1000, kamera, !diam);
      if (!disentuh && awal > 1.001) {
        awal = 1 + (awal - 1) * 0.9;
        bingkai();
      }
      kendali.update();
      // geser dibatasi supaya peta tidak hilang dari layar
      const jepit = kendali.target.clone().clamp(batas.min, batas.max);
      if (!jepit.equals(kendali.target)) {
        kamera.position.add(jepit.clone().sub(kendali.target));
        kendali.target.copy(jepit);
      }
      r.render(dunia, kamera);
      // pin hanya dihitung ulang saat kamera bergerak
      if (berubah) {
        berubah = false;
        lapisPeniti.gambar(el.clientWidth, el.clientHeight);
        lapisNama.gambar(el.clientWidth, el.clientHeight, kamera.position.distanceTo(kendali.target) > jauhUtuh * 0.5);
      }
    });
    return () => {
      r.setAnimationLoop(null);
      atur.current = null;
      lapisPeniti.buang();
      lapisNama.buang();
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
        if (o instanceof T.DirectionalLight) o.dispose(); // membebaskan shadow map
      });
      r.dispose();
      r.domElement.remove();
    };
  }, [isi, siap]);

  useEffect(() => {
    kini.current = kegiatan;
    efek.current?.atur(kegiatan);
  }, [kegiatan]);

  useEffect(() => {
    atur.current?.tab(tab);
  }, [tab, isi, siap, jalan]);

  return (
    <div className="flex flex-col gap-2 xl:min-h-0 xl:flex-1">
      {galat && (
        <div className="shrink-0">
          <BannerNotif varian="galat" ringkas>
            {galat}
          </BannerNotif>
        </div>
      )}
      {siap && (
        <div role="group" aria-label="Lompat ke wilayah" className="flex shrink-0 gap-1.5 overflow-x-auto py-0.5 text-[11px] text-[#121315]">
          {[["Semua"] as const, ...WILAYAH].map(([w, lng, lat, jarak, sisi]) => (
            <button key={w} type="button" onClick={() => (lng === undefined ? atur.current?.ulang() : atur.current?.ke(lng, lat!, jarak!, sisi))} className="shrink-0 rounded-full border border-[#EFEFEF] bg-white px-3 py-1 font-semibold shadow-sm hover:border-[#121315]">
              {w}
            </button>
          ))}
          <button type="button" aria-pressed={pakaiNama} onClick={() => setPakaiNama(!pakaiNama)} className={`shrink-0 rounded-full border px-3 py-1 font-semibold shadow-sm ${pakaiNama ? "border-[#121315] bg-[#121315] text-white" : "border-[#EFEFEF] bg-white"}`}>
            Nama tempat
          </button>
        </div>
      )}
      <div className="relative xl:min-h-0 xl:flex-1">
        <div
          ref={wadah}
          role="group"
          aria-label="Peta 3D Indonesia berisi lahan dan calon pembeli"
          className="relative h-[max(480px,min(720px,76dvh))] w-full cursor-grab touch-none overflow-hidden rounded-[20px] bg-white active:cursor-grabbing xl:h-full xl:min-h-0"
        >
          <div ref={nama} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${pakaiNama ? "" : "hidden"}`} />
          <div ref={peniti} className="peniti pointer-events-none absolute inset-0 overflow-hidden" />
        </div>
        {!siap && (
          <div className="absolute inset-0 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/peta.webp" alt="" className="size-full object-contain p-4" />
            <button type="button" onClick={() => setSiap(true)} className="absolute top-1/3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#121315] px-5 py-2.5 text-sm font-semibold text-white shadow-md">
              Buka peta interaktif
            </button>
          </div>
        )}
        <div ref={lapisan} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />
        {kegiatan.teks && (
          <p
            role="status"
            className={`toast-enter pointer-events-none absolute right-14 top-14 z-20 m-0 inline-flex max-w-[270px] items-center gap-2 rounded-2xl border bg-[#161917] px-3.5 py-2 text-[11px] font-medium leading-snug text-white shadow-[0_14px_34px_rgba(22,25,23,0.28)] sm:rounded-full ${
              kegiatan.fase === "gagal"
                ? "border-[#E04F47]/45"
                : kegiatan.fase === "menunggu"
                  ? "border-[#F2A413]/40"
                  : "border-white/10"
            }`}
          >
            {kegiatan.fase === "bekerja" ? (
              <span
                className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-white/25 border-t-[#9BE08A]"
                aria-hidden="true"
              />
            ) : (
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  kegiatan.fase === "gagal"
                    ? "bg-[#E04F47]"
                    : kegiatan.fase === "menunggu"
                      ? "bg-[#F2A413]"
                      : "bg-[#57A530]"
                }`}
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 break-words">{kegiatan.teks}</span>
          </p>
        )}
        {info && (
          <button
            type="button"
            onClick={() => setInfo(null)}
            className="absolute left-3 top-16 z-20 max-w-[280px] rounded-2xl border border-[#EFEFEF] bg-white p-3 text-left text-[11px] text-[#121315] shadow-lg"
          >
            {info.map((t, i) => (
              <span key={i} className={`block ${i ? "" : "text-xs font-bold"}`}>
                {t}
              </span>
            ))}
          </button>
        )}
        {jalan && <div role="tablist" aria-label="Filter pembeli di peta" className="absolute left-3 right-14 top-3 flex flex-wrap gap-1.5 text-[11px] text-[#121315]">
          {TAB_PEMBELI.map(([id, nama]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold shadow-sm ${tab === id ? "border-[#121315] bg-[#121315] text-white" : "border-[#EFEFEF] bg-white/90"}`}
            >
              {WARNA[id] && <span className="size-2 rounded-full" style={{ background: WARNA[id] }} aria-hidden="true" />}
              {nama} ({data.titik.filter((t) => masukTab(t, id)).length})
            </button>
          ))}
        </div>}
        {siap && (
          <div className="absolute right-3 top-3 flex flex-col gap-1">
            {([["+", "Perbesar", () => atur.current?.zoom(0.75)], ["−", "Perkecil", () => atur.current?.zoom(1.3)], ["↺", "Putar kiri", () => atur.current?.putar(-0.5)], ["↻", "Putar kanan", () => atur.current?.putar(0.5)], ["⌂", "Tampilan awal", () => atur.current?.ulang()]] as const).map(([ikon, nama, aksi]) => (
              <button key={nama} type="button" title={nama} aria-label={nama} onClick={aksi} className="size-8 rounded-full border border-[#EFEFEF] bg-white text-sm font-bold text-[#121315] shadow-sm">
                {ikon}
              </button>
            ))}
          </div>
        )}
        <div className="mt-3 lg:pointer-events-none lg:absolute lg:inset-x-3 lg:bottom-3 lg:top-16 lg:mt-0 lg:flex lg:items-end lg:*:pointer-events-auto">{children}</div>
      </div>
      {(!data.titik.length || data.tanpaLokasi > 0) && (
        <div className="flex min-w-0 shrink-0 flex-col gap-0.5 text-xs leading-tight text-[#3F4142]">
          {!data.titik.length && (
            <p className="m-0">
              Belum ada calon pembeli berkoordinat.{" "}
              <a
                className="font-medium text-[#3F7F20] underline"
                href="/dasbor/jaringan-pembeli"
              >
                Cari lewat Jaringan Pembeli
              </a>
              .
            </p>
          )}
          {data.tanpaLokasi > 0 && (
            <p className="m-0">
              {data.tanpaLokasi} prospek belum ada lokasi peta.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
