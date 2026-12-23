import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  Rubik,
} from "next/font/google";

export const rubik = Rubik({
  subsets: ["latin"],
  variable: "--font-rubik-src",
  display: "swap",
});

// Bricolage Grotesque untuk judul dan angka besar (bentuknya sedikit kasar, seperti huruf cetak label pasar);
// Plus Jakarta Sans untuk teks dan antarmuka (jernih di layar kecil, huruf rancangan studio Jakarta).
export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
export const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
