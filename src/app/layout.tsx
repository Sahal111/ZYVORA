import type { Metadata } from "next";
import { ToastProvider } from "@/components/Notifikasi";
import { display, sans, rubik } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zyvoplan by ZYVORA: jual panen di kota terbaik",
  description:
    "Asisten untuk petani: membandingkan harga kota, ongkos, dan cuaca, lalu menyiapkan penawaran. Tidak ada yang terkirim sebelum petani menyetujui.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} ${rubik.variable}`}
    >
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
