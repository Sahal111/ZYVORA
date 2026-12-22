import Link from "next/link";

export function Logo({ terang = false }: { terang?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="AgriTrade Agent, ke beranda">
      <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={terang ? "#f1f3ec" : "#12301f"} />
        <path d="M40 12c2 6-1 9-1 13 0 12-9 22-22 27 8-11 6-24 12-33 3-4 9-6 11-7z" fill="#d2281e" />
        <path d="M40 12c0-4 4-6 7-5-1 2-3 3-3 5z" fill={terang ? "#12301f" : "#f1f3ec"} />
      </svg>
      <span className={`font-display text-xl font-bold tracking-tight ${terang ? "text-timbang" : "text-daun"}`}>
        AgriTrade
      </span>
    </Link>
  );
}
