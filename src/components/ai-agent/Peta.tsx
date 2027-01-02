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
  lahan: {
    lat: number;
    lng: number;
    desa: string;
    dariProfil?: boolean;
    lokasi?: string;
    areaHa?: number;
    commodities?: string[];
  }[];
  titik: TitikPeta[];
  tanpaLokasi: number;
  tempat: string; // kabupaten/kota petani
  kota: Record<string, { lat: number; lng: number }>;
};

export function PanduanPetaDropdown({
  labelSumber,
  adaPerkiraan,
}: {
  labelSumber: string;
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
            ? "border-[#161917] bg-[#161917] text-white"
            : "border-[#E5E8E3] bg-white text-[#161917] hover:border-[#161917]/35"
        }`}
      >
        <span
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
            buka
              ? "border-[#3D8B40] bg-[#3D8B40] text-white"
              : "border-[#E5E8E3]/80 bg-[#F6F8F5] text-[#161917] group-hover:border-[#161917] group-hover:bg-[#161917] group-hover:text-white"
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
              : "text-[#525652] group-hover:text-[#161917]"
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
          className="dasbor-drawer-enter absolute right-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-[20px] border border-[#E5E8E3] bg-white p-3 text-[#161917] shadow-[0_16px_36px_rgba(22,25,23,0.14),0_2px_8px_rgba(22,25,23,0.04)]"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E5E8E3] px-0.5 pb-2">
            <span className="font-rubik text-xs font-bold text-[#161917]">
              Panduan Peta
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3D8B40]/25 bg-[#3D8B40]/5 px-2 py-0.5 text-[10px] font-semibold text-[#27642A]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#3D8B40]"
                aria-hidden="true"
              />
              {labelSumber}
            </span>
          </div>

          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {itemKontrol.map((item) => (
              <li
                key={item.judul}
                className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F6F8F5]"
              >
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5] text-[#161917]"
                  aria-hidden="true"
                >
                  {item.ikon}
                </span>
                <div className="min-w-0 leading-snug">
                  <div className="text-[11.5px] font-semibold text-[#161917]">
                    {item.judul}
                  </div>
                  <div className="text-[11px] text-[#525652]">
                    {item.keterangan}
                  </div>
                </div>
              </li>
            ))}

            <li className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F6F8F5]">
              <span
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5]"
                aria-hidden="true"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-[#161917] ring-2 ring-[#161917]/20" />
              </span>
              <div className="min-w-0 leading-snug">
                <div className="text-[11.5px] font-semibold text-[#161917]">
                  Angka hitam
                </div>
                <div className="text-[11px] text-[#525652]">
                  Beberapa pembeli beda tahap. Klik untuk mendekat.
                </div>
              </div>
            </li>

            {adaPerkiraan && (
              <li className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#F6F8F5]">
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E5E8E3] bg-[#F6F8F5]"
                  aria-hidden="true"
                >
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-dashed border-[#525652] bg-white" />
                </span>
                <div className="min-w-0 leading-snug">
                  <div className="text-[11.5px] font-semibold text-[#161917]">
                    Pin garis putus-putus
                  </div>
                  <div className="text-[11px] text-[#525652]">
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

const DURASI_INFO_PIN = 5500;

function InfoPinKartu({
  info,
  bekerja,
  onTutup,
}: {
  info: string[];
  bekerja: boolean;
  onTutup: () => void;
}) {
  const [jeda, setJeda] = useState(false);
  const sisaRef = useRef(DURASI_INFO_PIN);
  const mulaiRef = useRef(0);

  useEffect(() => {
    if (jeda) return;
    mulaiRef.current = Date.now();
    const timer = window.setTimeout(onTutup, sisaRef.current);
    return () => {
      window.clearTimeout(timer);
      const lewat = Date.now() - mulaiRef.current;
      sisaRef.current = Math.max(0, sisaRef.current - lewat);
    };
  }, [jeda, onTutup]);

  const [judul, ...isi] = info;

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      className={`toast-enter absolute left-3 right-3 z-20 overflow-hidden rounded-[16px] px-3.5 py-3 text-left text-white shadow-[0_14px_34px_rgba(22,25,23,0.28)] sm:bottom-auto sm:left-3 sm:right-auto sm:top-14 sm:w-[min(290px,calc(100%-24px))] ${
        bekerja ? "bottom-14" : "bottom-3"
      }`}
      style={{
        backgroundColor: "#161917",
        border: "1px solid rgba(61,139,64, 0.38)",
      }}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: "#9BE08A" }}
            aria-hidden="true"
          />
          <span className="truncate font-rubik text-xs font-bold leading-snug text-white">
            {judul}
          </span>
        </div>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup info titik"
          className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {isi.length > 0 && (
        <ul className="m-0 mt-2 flex list-none flex-col gap-1 border-t border-white/10 p-0 pt-2">
          {isi.map((t, i) => (
            <li
              key={i}
              className="text-[11px] leading-snug"
              style={{ color: "rgba(255, 255, 255, 0.82)" }}
            >
              {t}
            </li>
          ))}
        </ul>
      )}

      <span
        aria-hidden="true"
        className="toast-progress absolute bottom-0 left-0 h-[2px] w-full origin-left"
        style={{
          backgroundColor: "#3D8B40",
          animationDuration: `${DURASI_INFO_PIN}ms`,
          animationPlayState: jeda ? "paused" : "running",
        }}
      />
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
  const wilayahRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const [pakaiNama, setPakaiNama] = useState(true);
  const [bukaWilayah, setBukaWilayah] = useState(false);
  const [bukaFilter, setBukaFilter] = useState(false);
  const [wilayahAktif, setWilayahAktif] = useState("Semua");
  const atur = useRef<{ tab: (t: string) => void; zoom: (f: number) => void; putar: (sudut: number) => void; ulang: () => void; ke: (lng: number, lat: number, jarak: number, sisi?: number) => void } | null>(null);
  const [tab, setTab] = useState("all");
  const [info, setInfo] = useState<string[] | null>(null);
  const [infoSeq, setInfoSeq] = useState(0);
  const [galat, setGalat] = useState("");
  const [siap, setSiap] = useState(false);
  // data jadi objek baru tiap router.refresh(); bandingkan isinya supaya peta tidak disusun ulang.
  const isi = JSON.stringify(data);
  // sebelum agen bekerja peta hanya menampilkan lahan petani
  const jalan = kegiatan !== DIAM;

  useEffect(() => {
    if (!bukaWilayah && !bukaFilter) return;
    const onOutside = (e: MouseEvent) => {
      if (!wilayahRef.current?.contains(e.target as Node)) setBukaWilayah(false);
      if (!filterRef.current?.contains(e.target as Node)) setBukaFilter(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBukaWilayah(false);
        setBukaFilter(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [bukaWilayah, bukaFilter]);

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
      ...lahan.map((l) =>
        l.dariProfil
          ? {
              pos: posisi(l),
              jenis: "lahan" as const,
              baris: [
                `Lahan: ${l.desa}`,
                ...(l.lokasi ? [l.lokasi] : []),
                ...(l.areaHa
                  ? [
                      `Luas: ${l.areaHa} ha${l.commodities?.length ? ` · ${l.commodities.join(", ")}` : ""}`,
                    ]
                  : []),
                "Koordinat petak lahan dari Profil.",
              ],
            }
          : {
              pos: posisi(l),
              jenis: "lokasi" as const,
              baris: [
                `Lokasi Anda: Desa ${huruf(l.desa)}`,
                "Alamat domisili menurut BMKG, bukan titik petak lahan.",
              ],
            },
      ),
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
    let tujuanKamera: { pos: T.Vector3; target: T.Vector3 } | null = null;
    const terbangKe = (pos: T.Vector3, target: T.Vector3) => {
      disentuh = true;
      if (diam) {
        tujuanKamera = null;
        kendali.target.copy(target);
        kamera.position.copy(pos);
        kendali.update();
      } else {
        tujuanKamera = { pos, target };
      }
      berubah = true;
    };
    kendali.addEventListener("start", () => {
      disentuh = true;
      tujuanKamera = null;
    });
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
    const lapisPeniti = buatPeniti(peniti.current!, semua, kamera, (baris) => {
      setInfoSeq((n) => n + 1);
      setInfo(baris);
    }, (pos) => {
      const geser = pos.clone().sub(kendali.target);
      const nextTarget = pos.clone();
      const nextPos = kamera.position.clone().add(geser).lerp(nextTarget, 0.45);
      terbangKe(nextPos, nextTarget);
    });
    // ponytail: label data.tempat (domisili) hanya menempel ke pin lokasi domisili, bukan petak lahan pertama
    const titikLokasi = lahan.find((l) => !l.dariProfil);
    const lapisNama = buatNama(nama.current!, kamera, permukaan, titikLokasi && [data.tempat, titikLokasi.lng, titikLokasi.lat]);
    const zoom = (f: number) => {
      const baseTarget = tujuanKamera ? tujuanKamera.target.clone() : kendali.target.clone();
      const basePos = tujuanKamera ? tujuanKamera.pos.clone() : kamera.position.clone();
      const offset = basePos.sub(baseTarget);
      const len = T.MathUtils.clamp(offset.length() * f, kendali.minDistance, kendali.maxDistance);
      offset.setLength(len);
      terbangKe(baseTarget.clone().add(offset), baseTarget);
    };
    atur.current = {
      tab: (t) => {
        lapisPeniti.saring((p) => p.jenis === "lahan" || p.jenis === "lokasi" || (kini.current !== DIAM && masukTab({ tahap: p.jenis, riwayat: !!p.riwayat }, t)));
        berubah = true;
      },
      zoom,
      putar: (sudut) => {
        const baseTarget = tujuanKamera ? tujuanKamera.target.clone() : kendali.target.clone();
        const basePos = tujuanKamera ? tujuanKamera.pos.clone() : kamera.position.clone();
        const offset = basePos.sub(baseTarget).applyAxisAngle(kamera.up, sudut);
        terbangKe(baseTarget.clone().add(offset), baseTarget);
      },
      ke: (lng, lat, jarak, sisi = 1) => {
        const d = jarak * Math.max(1, 1.4 / kamera.aspect); // layar sempit: mundur supaya wilayah muat
        const target = new T.Vector3(X(lng), 0, Z(lat));
        const pos = new T.Vector3(X(lng), d * 0.68, Z(lat) + sisi * d * 0.74);
        terbangKe(pos, target);
      },
      ulang: () => {
        const target = pusat.clone();
        const pos = arah.clone().multiplyScalar(jauhUtuh).add(pusat);
        terbangKe(pos, target);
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
      if (tujuanKamera) {
        kamera.position.lerp(tujuanKamera.pos, 0.16);
        kendali.target.lerp(tujuanKamera.target, 0.16);
        berubah = true;
        if (
          kamera.position.distanceTo(tujuanKamera.pos) < 0.04 &&
          kendali.target.distanceTo(tujuanKamera.target) < 0.04
        ) {
          kamera.position.copy(tujuanKamera.pos);
          kendali.target.copy(tujuanKamera.target);
          tujuanKamera = null;
        }
      } else if (!disentuh && awal > 1.001) {
        awal = 1 + (awal - 1) * 0.88;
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
      <div className="relative xl:min-h-0 xl:flex-1">
        {/* Pembungkus khusus area peta agar lapisan callout, info pin, dan indikator live terukur tepat sebesar kanvas WebGL */}
        <div className="relative h-[clamp(300px,46dvh,420px)] w-full sm:h-[clamp(380px,54dvh,520px)] lg:h-[clamp(480px,64dvh,640px)] xl:h-full xl:min-h-0">
          <div
            ref={wadah}
            role="group"
            aria-label="Peta 3D Indonesia berisi lahan dan calon pembeli"
            className="relative size-full cursor-grab touch-none overflow-hidden rounded-[20px] border border-[#E5E8E3]/80 bg-gradient-to-b from-[#F9FBF9] via-white to-[#F4F8F4] active:cursor-grabbing"
          >
            <div ref={nama} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${pakaiNama ? "" : "hidden"}`} />
            <div ref={peniti} className="peniti pointer-events-none absolute inset-0 overflow-hidden" />
          </div>
          {!siap && (
            <div className="absolute inset-0 overflow-hidden rounded-[20px] border border-[#E5E8E3]/80 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/peta.webp" alt="" className="size-full object-contain p-4" />
              <button type="button" onClick={() => setSiap(true)} className="absolute left-1/2 top-1/3 -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-full bg-[#161917] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(22,25,23,0.22)] transition-transform hover:scale-105">
                Buka peta interaktif
              </button>
            </div>
          )}
          <div ref={lapisan} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" />

        {/* Baris Kontrol Atas Peta: Kiri = Dropdown Wilayah & Tahap, Kanan = Zoom/Putar/Reset/Nama tempat */}
        {siap && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2">
            {/* Dropdown Wilayah & Tahap Pembeli */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div ref={wilayahRef} className="relative">
                <button
                  type="button"
                  aria-expanded={bukaWilayah}
                  aria-haspopup="listbox"
                  aria-label="Pilih wilayah peta"
                  onClick={() => {
                    setBukaFilter(false);
                    setBukaWilayah((v) => !v);
                  }}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-[11px] font-semibold shadow-[0_6px_20px_rgba(22,25,23,0.08)] backdrop-blur-md transition-all sm:h-9 sm:pl-1.5 sm:pr-3 sm:text-[11.5px] ${
                    bukaWilayah
                      ? "border-[#161917] bg-[#161917] text-white"
                      : "border-[#E5E8E3] bg-white/92 text-[#161917] hover:border-[#161917]/35"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full sm:h-6 sm:w-6 ${
                      bukaWilayah
                        ? "bg-[#3D8B40] text-white"
                        : "bg-[#EBF5E9] text-[#27642A]"
                    }`}
                    aria-hidden="true"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="max-w-[92px] truncate whitespace-nowrap sm:max-w-[116px]">
                    {wilayahAktif === "Semua" ? "Semua wilayah" : wilayahAktif}
                  </span>
                  <svg
                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${bukaWilayah ? "rotate-180 text-white/80" : "text-[#525652]"}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                  </svg>
                </button>

                {bukaWilayah && (
                  <div
                    role="listbox"
                    aria-label="Lompat ke wilayah"
                    className="dasbor-drawer-enter absolute left-0 top-full z-30 mt-2 w-[min(264px,calc(100vw-3rem))] rounded-[20px] border border-[#E5E8E3] bg-white/95 p-2 shadow-[0_16px_38px_rgba(22,25,23,0.14)] backdrop-blur-xl"
                  >
                    <p className="m-0 mb-1.5 px-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                      Fokus Wilayah
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {([["Semua"] as const, ...WILAYAH]).map(([w, lng, lat, jarak, sisi]) => {
                        const aktif = wilayahAktif === w;
                        return (
                          <button
                            key={w}
                            type="button"
                            role="option"
                            aria-selected={aktif}
                            onClick={() => {
                              setWilayahAktif(w);
                              setBukaWilayah(false);
                              if (lng === undefined) atur.current?.ulang();
                              else atur.current?.ke(lng, lat!, jarak!, sisi);
                            }}
                            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                              aktif
                                ? "bg-[#161917] text-white"
                                : "text-[#161917] hover:bg-[#F6F8F5]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${aktif ? "bg-[#9BE08A]" : "bg-[#E5E8E3]"}`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{w === "Semua" ? "Seluruh RI" : w}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown ringkas filter tahap pembeli (menggantikan deretan tab panjang) */}
              {jalan && (() => {
                const aktifMeta = TAB_PEMBELI.find(([id]) => id === tab) ?? TAB_PEMBELI[0];
                const aktifJumlah = data.titik.filter((t) => masukTab(t, tab)).length;
                const labelPendek = aktifMeta[1].replace(/^\d+\.\s*/, "");
                return (
                  <div ref={filterRef} className="relative">
                    <button
                      type="button"
                      aria-expanded={bukaFilter}
                      aria-haspopup="listbox"
                      aria-label="Filter tahap pembeli di peta"
                      onClick={() => {
                        setBukaWilayah(false);
                        setBukaFilter((v) => !v);
                      }}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border pl-2 pr-2 text-[11px] font-semibold shadow-[0_6px_20px_rgba(22,25,23,0.08)] backdrop-blur-md transition-all sm:h-9 sm:pl-2.5 sm:pr-2.5 sm:text-[11.5px] ${
                        bukaFilter || tab !== "all"
                          ? "border-[#161917] bg-[#161917] text-white"
                          : "border-[#E5E8E3] bg-white/92 text-[#161917] hover:border-[#161917]/35"
                      }`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: WARNA[tab] ?? "#9BE08A",
                        }}
                        aria-hidden="true"
                      />
                      <span className="max-w-[82px] truncate whitespace-nowrap sm:max-w-[96px]">
                        {tab === "all" ? "Semua tahap" : labelPendek}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                          bukaFilter || tab !== "all"
                            ? "bg-white/15 text-white"
                            : "bg-[#F6F8F5] text-[#525652]"
                        }`}
                      >
                        {aktifJumlah}
                      </span>
                      <svg
                        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                          bukaFilter
                            ? "rotate-180 text-white/80"
                            : tab !== "all"
                              ? "text-white/75"
                              : "text-[#525652]"
                        }`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                      </svg>
                    </button>

                    {bukaFilter && (
                      <div
                        role="listbox"
                        aria-label="Filter pembeli di peta"
                        className="dasbor-drawer-enter absolute right-0 top-full z-30 mt-2 w-[min(228px,calc(100vw-3rem))] rounded-[20px] border border-[#E5E8E3] bg-white/95 p-1.5 shadow-[0_16px_38px_rgba(22,25,23,0.14)] backdrop-blur-xl sm:left-0 sm:right-auto"
                      >
                        <p className="m-0 mb-1 px-2.5 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#525652]">
                          Tahap Pembeli
                        </p>
                        <div className="flex flex-col gap-0.5">
                          {TAB_PEMBELI.map(([id, nama]) => {
                            const aktif = tab === id;
                            const jml = data.titik.filter((t) => masukTab(t, id)).length;
                            return (
                              <button
                                key={id}
                                type="button"
                                role="option"
                                aria-selected={aktif}
                                onClick={() => {
                                  setTab(id);
                                  setBukaFilter(false);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-full px-2.5 py-1.5 text-left text-[11.5px] font-semibold transition-colors ${
                                  aktif
                                    ? "bg-[#161917] text-white"
                                    : "text-[#161917] hover:bg-[#F6F8F5]"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor:
                                        WARNA[id] ?? (aktif ? "#9BE08A" : "#CBD2C9"),
                                    }}
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{nama}</span>
                                </span>
                                <span
                                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                                    aktif
                                      ? "bg-white/15 text-white"
                                      : "border border-[#E5E8E3] bg-[#F6F8F5] text-[#525652]"
                                  }`}
                                >
                                  {jml}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Horizontal Floating Control Dock: Zoom In/Out | Rotate L/R | Reset | Nama tempat */}
            <div
              role="group"
              aria-label="Kontrol kamera dan label peta"
              className="pointer-events-auto ml-auto inline-flex h-8 shrink-0 items-center gap-0.5 rounded-full border border-[#E5E8E3] bg-white/92 p-0.5 shadow-[0_6px_20px_rgba(22,25,23,0.08)] backdrop-blur-md sm:ml-0 sm:h-9 sm:p-1"
            >
              <button
                type="button"
                title="Perbesar"
                aria-label="Perbesar"
                onClick={() => atur.current?.zoom(0.75)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-all hover:bg-[#F6F8F5] active:scale-95"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <button
                type="button"
                title="Perkecil"
                aria-label="Perkecil"
                onClick={() => atur.current?.zoom(1.3)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-all hover:bg-[#F6F8F5] active:scale-95"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <span className="mx-0.5 h-4 w-px bg-[#E5E8E3]" aria-hidden="true" />
              <button
                type="button"
                title="Putar kiri"
                aria-label="Putar kiri"
                onClick={() => atur.current?.putar(-0.5)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-all hover:bg-[#F6F8F5] active:scale-95"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                type="button"
                title="Putar kanan"
                aria-label="Putar kanan"
                onClick={() => atur.current?.putar(0.5)}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#161917] transition-all hover:bg-[#F6F8F5] active:scale-95"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
              </button>
              <span className="mx-0.5 h-4 w-px bg-[#E5E8E3]" aria-hidden="true" />
              <button
                type="button"
                title="Tampilan awal"
                aria-label="Tampilan awal"
                onClick={() => {
                  setWilayahAktif("Semua");
                  atur.current?.ulang();
                }}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#161917] text-white transition-all hover:bg-[#3D8B40] active:scale-95"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </button>
              <button
                type="button"
                aria-pressed={pakaiNama}
                aria-label={pakaiNama ? "Sembunyikan nama tempat" : "Tampilkan nama tempat"}
                title={pakaiNama ? "Sembunyikan nama tempat" : "Tampilkan nama tempat"}
                onClick={() => setPakaiNama(!pakaiNama)}
                className={`relative inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all active:scale-95 ${
                  pakaiNama
                    ? "bg-[#EBF5E9] text-[#27642A] ring-1 ring-[#3D8B40]/35 hover:bg-[#dff0dc]"
                    : "text-[#525652] hover:bg-[#F6F8F5] hover:text-[#161917]"
                }`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="4 7 4 4 20 4 20 7" />
                  <line x1="9" y1="20" x2="15" y2="20" />
                  <line x1="12" y1="4" x2="12" y2="20" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {info && (
          <InfoPinKartu
            key={infoSeq}
            info={info}
            bekerja={kegiatan.fase === "bekerja"}
            onTutup={() => setInfo(null)}
          />
        )}

        {/* Indikator live hanya saat AI bekerja, tenang di sudut kiri bawah dalam kanvas */}
        {kegiatan.fase === "bekerja" && kegiatan.teks && (
          <p
            role="status"
            className="toast-enter pointer-events-none absolute bottom-3 left-3 z-20 m-0 inline-flex max-w-[min(280px,calc(100%-24px))] items-center gap-2 rounded-full px-3 py-1.5 text-[10.5px] font-semibold leading-snug text-white shadow-[0_8px_22px_rgba(22,25,23,0.18)] sm:px-3.5 sm:text-[11px]"
            style={{
              backgroundColor: "#161917",
              border: "1px solid rgba(61,139,64, 0.42)",
            }}
          >
            <span
              className="inline-flex h-3 shrink-0 items-end gap-[2px]"
              aria-hidden="true"
            >
              <span className="agent-wave-bar" />
              <span className="agent-wave-bar" />
              <span className="agent-wave-bar" />
            </span>
            <span className="min-w-0 truncate">{kegiatan.teks}</span>
          </p>
        )}
        </div>

        <div className="mt-3 lg:pointer-events-none lg:absolute lg:inset-x-3 lg:bottom-3 lg:top-20 lg:mt-0 lg:flex lg:items-end lg:*:pointer-events-auto">{children}</div>
      </div>
    </div>
  );
}
