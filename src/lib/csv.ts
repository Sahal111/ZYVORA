// Pemisah ";" dan BOM supaya Excel berbahasa Indonesia langsung membaginya ke kolom.
export function keCsv(baris: (string | number)[][]) {
  const sel = (v: string | number) => {
    // Teks dari luar (nama usaha) tidak boleh dijalankan Excel sebagai rumus; "-" sendiri aman.
    const t = typeof v === "string" && /^[=+\-@\t\r]./.test(v) ? `'${v}` : String(v);
    return `"${t.replace(/"/g, '""')}"`;
  };
  return "\uFEFF" + baris.map((b) => b.map(sel).join(";")).join("\r\n");
}
