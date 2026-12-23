import type { Metadata } from "next";
import { display, sans, rubik } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriTrade Agent: jual cabai di kota terbaik",
  description:
    "Asisten untuk petani cabai: membandingkan harga kota, ongkos, dan cuaca, lalu menyiapkan penawaran. Tidak ada yang terkirim sebelum petani menyetujui.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} ${rubik.variable}`}
    >
      <body>
        {/* Efek tinta stempel: sedikit gelombang di tepi. */}
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <filter id="tinta">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="2"
              seed="4"
              result="n"
            />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" />
          </filter>
        </svg>
        {children}
      </body>
    </html>
  );
}
