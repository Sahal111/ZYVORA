export const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");
export const perKg = (n: number) => rp(n) + "/kg";
export const ribu = (n: number) =>
  (n / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "k";
export const tgl = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
    : "–";
export const bulan = (m: string) =>
  new Date(m + "-15").toLocaleDateString("id-ID", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
export const kota = (s: string | null) =>
  s
    ? s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
    : "Semua pasar";
export const sumberData = (s: string) => (s === "wfp_hdx" ? "WFP · HDX" : s === "bapanas" ? "Panel Harga Bapanas" : s || "–");
