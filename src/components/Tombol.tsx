import Link from "next/link";

const GAYA = {
  utama: "bg-cabai text-white hover:bg-cabai-tua",
  garis: "border-2 border-daun text-daun hover:bg-daun hover:text-timbang",
  terang: "bg-timbang text-daun hover:bg-white",
} as const;

export function Tombol({
  href,
  gaya = "utama",
  children,
}: {
  href: string;
  gaya?: keyof typeof GAYA;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center rounded-xl px-6 text-base font-semibold transition-colors ${GAYA[gaya]}`}
    >
      {children}
    </Link>
  );
}
