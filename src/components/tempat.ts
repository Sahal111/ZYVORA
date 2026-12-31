// Nama tempat dan tujuan lompat wilayah, dari diorama Nusantara_3D_Zyvoplan. [nama, bujur, lintang]
import * as T from "three";
import { X, Z } from "./dunia";

const KOTA: [string, number, number][] = [
  ["Jakarta", 106.8, -6.2], ["Medan", 98.7, 3.6], ["Palembang", 104.7, -3], ["Pontianak", 109.3, 0], ["Surabaya", 112.7, -7.25],
  ["Denpasar", 115.2, -8.65], ["Kupang", 123.6, -10.2], ["Banjarmasin", 114.6, -3.3], ["Samarinda", 117.1, -0.5], ["Makassar", 119.4, -5.1],
  ["Manado", 124.8, 1.5], ["Ambon", 128.2, -3.7], ["Jayapura", 140.6, -2.6], ["Merauke", 140.4, -8.5], ["Padang", 100.4, -0.95], ["Bandung", 107.6, -6.9],
];
// bukan ibu kota: hanya tampil saat diperbesar
const ALAM: [string, number, number][] = [
  ["Danau Toba", 98.85, 2.65], ["G. Kerinci", 101.3, -1.7], ["G. Semeru", 112.9, -8.1], ["G. Rinjani", 116.5, -8.4], ["Danau Poso", 120.6, -1.9], ["Puncak Jaya", 137.2, -4.08],
];
// [nama, bujur, lintang, jarak kamera, sisi (-1 = dilihat dari utara)]
export const WILAYAH: [string, number, number, number, number?][] = [
  ["Sumatra", 101.5, -1, 19], ["Jawa", 110, -7.3, 13], ["Bali & Nusra", 119, -8.5, 13], ["Bali dekat", 115.2, -8.45, 3.6],
  ["Jakarta", 106.82, -6.2, 3.4, -1], ["Kalimantan", 114, 0, 16], ["Sulawesi", 121.5, -2, 14], ["Maluku", 128.5, -2.5, 14], ["Papua", 136.5, -4, 16],
];

export function buatNama(wadah: HTMLElement, kamera: T.Camera, tinggiDi: (x: number, z: number) => number) {
  const semua = [...KOTA, ...ALAM].map(([nama, lng, lat], i) => {
    const el = document.createElement("span");
    el.textContent = nama;
    el.className = `nama${i < KOTA.length ? " nama-kota" : ""}${nama === "Jakarta" ? " nama-pusat" : ""}`;
    wadah.append(el);
    return { el, kota: i < KOTA.length, pos: new T.Vector3(X(lng), tinggiDi(X(lng), Z(lat)), Z(lat)) };
  });
  const v = new T.Vector3();
  return {
    // urutan daftar = prioritas: nama yang bertabrakan dengan yang lebih dulu disembunyikan
    gambar(lebar: number, tinggi: number, jauh: boolean) {
      const pakai: number[][] = [];
      for (const n of semua) {
        v.copy(n.pos).project(kamera);
        const x = ((v.x + 1) / 2) * lebar, y = ((1 - v.y) / 2) * tinggi + (n.kota ? 9 : -8);
        let tampil = v.z < 1 && !(jauh && !n.kota) && x > 0 && x < lebar && y > 48 && y < tinggi - 20;
        n.el.style.display = tampil ? "" : "none";
        if (!tampil) continue;
        const w = n.el.offsetWidth, h = n.el.offsetHeight, q = [x - w / 2 - 2, y - 2, x + w / 2 + 2, y + h + 2];
        tampil = !pakai.some((u) => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]);
        if (tampil) {
          pakai.push(q);
          n.el.style.transform = `translate(${x - w / 2}px, ${y}px)`;
        } else n.el.style.display = "none";
      }
    },
    buang: () => wadah.replaceChildren(),
  };
}
