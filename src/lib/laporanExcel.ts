// Generator .xlsx (OOXML ZIP tanpa kompresi) murni tanpa dependensi eksternal.
// Semua sel teks memakai inlineStr sehingga karakter seperti "=" tidak pernah dieksekusi sebagai rumus.

export type BarisExcelDeal = {
  kode: string;
  pembeli: string;
  komoditas: string;
  volume: number;
  harga: number;
  nilai: number;
  kirim: string;
  status: string;
  tanggal: string;
  ongkos: number;
};

export type BarisExcelKomoditas = {
  k: string;
  nilai: number;
  volume: number;
  jumlah: number;
};

export type MasukanExcel = {
  deals: BarisExcelDeal[];
  perKomoditas?: BarisExcelKomoditas[];
  ongkos?: number;
  hariIni?: string;
  petani?: { nama: string; daerah: string };
};

const NAMA_STATUS = (s: string) => (s === "-" ? "Belum ada status" : s);

function escXml(s: string): string {
  return s
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colHuruf(idx: number): string {
  let n = idx + 1;
  let out = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

// CRC-32 IEEE standar untuk header ZIP.
const CRC_TABEL = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    c = CRC_TABEL[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buatZip(files: { name: string; content: string }[]): Uint8Array {
  const enc = new TextEncoder();
  const entries = files.map((f) => {
    const nameBytes = enc.encode(f.name);
    const dataBytes = enc.encode(f.content);
    return { nameBytes, dataBytes, crc: crc32(dataBytes) };
  });

  let localSize = 0;
  let centralSize = 0;
  for (const e of entries) {
    localSize += 30 + e.nameBytes.length + e.dataBytes.length;
    centralSize += 46 + e.nameBytes.length;
  }

  const out = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(out.buffer);
  let pos = 0;
  const offsets: number[] = [];

  for (const e of entries) {
    offsets.push(pos);
    view.setUint32(pos, 0x04034b50, true);
    view.setUint16(pos + 4, 20, true);
    view.setUint16(pos + 6, 0x0800, true); // UTF-8
    view.setUint16(pos + 8, 0, true); // STORE (tanpa kompresi)
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, 0, true);
    view.setUint32(pos + 14, e.crc, true);
    view.setUint32(pos + 18, e.dataBytes.length, true);
    view.setUint32(pos + 22, e.dataBytes.length, true);
    view.setUint16(pos + 26, e.nameBytes.length, true);
    view.setUint16(pos + 28, 0, true);
    out.set(e.nameBytes, pos + 30);
    out.set(e.dataBytes, pos + 30 + e.nameBytes.length);
    pos += 30 + e.nameBytes.length + e.dataBytes.length;
  }

  const cdStart = pos;
  entries.forEach((e, i) => {
    view.setUint32(pos, 0x02014b50, true);
    view.setUint16(pos + 4, 20, true);
    view.setUint16(pos + 6, 20, true);
    view.setUint16(pos + 8, 0x0800, true);
    view.setUint16(pos + 10, 0, true);
    view.setUint16(pos + 12, 0, true);
    view.setUint16(pos + 14, 0, true);
    view.setUint32(pos + 16, e.crc, true);
    view.setUint32(pos + 20, e.dataBytes.length, true);
    view.setUint32(pos + 24, e.dataBytes.length, true);
    view.setUint16(pos + 28, e.nameBytes.length, true);
    view.setUint16(pos + 30, 0, true);
    view.setUint16(pos + 32, 0, true);
    view.setUint16(pos + 34, 0, true);
    view.setUint16(pos + 36, 0, true);
    view.setUint32(pos + 38, 0, true);
    view.setUint32(pos + 42, offsets[i], true);
    out.set(e.nameBytes, pos + 46);
    pos += 46 + e.nameBytes.length;
  });

  view.setUint32(pos, 0x06054b50, true);
  view.setUint16(pos + 4, 0, true);
  view.setUint16(pos + 6, 0, true);
  view.setUint16(pos + 8, entries.length, true);
  view.setUint16(pos + 10, entries.length, true);
  view.setUint32(pos + 12, centralSize, true);
  view.setUint32(pos + 16, cdStart, true);
  view.setUint16(pos + 20, 0, true);
  return out;
}

// Indeks style (cellXfs) pada xl/styles.xml
const S = {
  PLAIN: 0,
  BANNER: 1, // #121315, putih bold 15pt
  ACCENT_BAR: 2, // #57A530 solid
  META_LBL: 3, // #F7F8F7, #5C635D bold 8pt uppercase
  META_VAL: 4, // #F7F8F7, #121315 bold 10pt
  SECTION: 5, // bold 10pt #121315, garis bawah hijau #57A530
  KPI_DARK_LBL: 6, // #121315, #C8D4C6 bold 8pt
  KPI_DARK_RP: 7, // #121315, putih bold 13pt Rp
  KPI_LBL: 8, // putih, #5C635D bold 8pt, garis atas #57A530
  KPI_KG: 9, // putih, #121315 bold 13pt kg
  KPI_INT: 10, // putih, #121315 bold 13pt integer
  KPI_RP: 11, // putih, #121315 bold 13pt Rp
  TH_L: 12, // #121315, putih bold 9pt kiri
  TH_R: 13, // #121315, putih bold 9pt kanan
  TD_L: 14, // putih, kiri, garis bawah #E5E8E3
  TD_L_ALT: 15, // #F7F8F7, kiri
  TD_B_L: 16, // putih bold kiri
  TD_B_ALT: 17, // #F7F8F7 bold kiri
  TD_KG: 18, // putih, kg kanan
  TD_KG_ALT: 19, // #F7F8F7, kg kanan
  TD_RP: 20, // putih, Rp kanan
  TD_RP_ALT: 21, // #F7F8F7, Rp kanan
  TD_RP_G: 22, // putih, Rp bold #3F7F20 kanan
  TD_RP_G_ALT: 23, // #F7F8F7, Rp bold #3F7F20 kanan
  TD_PCT: 24, // putih, % kanan #3F7F20 bold
  TD_PCT_ALT: 25, // #F7F8F7, % kanan #3F7F20 bold
  TD_INT: 26, // putih, integer kanan
  TD_INT_ALT: 27, // #F7F8F7, integer kanan
  TD_C: 28, // putih, tengah
  TD_C_ALT: 29, // #F7F8F7, tengah
  ST_DONE: 30, // #EBF5E9 bg, #3F7F20 bold tengah
  ST_MOVE: 31, // #F2F9EE bg, #3F7F20 semibold tengah
  ST_PREP: 32, // #EFEFEF bg, #121315 bold tengah
  ST_NONE: 33, // #F7F8F7 bg, #5C635D tengah
  TOT_L: 34, // #EBF5E9 bg, bold kiri, garis atas #57A530
  TOT_KG: 35, // #EBF5E9 bg, bold kg kanan
  TOT_RP: 36, // #EBF5E9 bg, bold #3F7F20 Rp kanan
  TOT_INT: 37, // #EBF5E9 bg, bold integer kanan
  TOT_PCT: 38, // #EBF5E9 bg, bold % kanan
  NOTE_HDR: 39, // #F7F8F7 bg, #121315 bold 9pt, garis kiri #57A530
  NOTE_TXT: 40, // #F7F8F7 bg, #5C635D 8.5pt wrap, garis kiri #57A530
} as const;

function styleStatus(status: string): number {
  if (status === "Selesai" || status === "Diterima pembeli") return S.ST_DONE;
  if (
    status === "Sedang diantar" ||
    status === "Tiba di tujuan" ||
    status === "Dalam perjalanan"
  ) {
    return S.ST_MOVE;
  }
  if (status === "Barang disiapkan") return S.ST_PREP;
  return S.ST_NONE;
}

const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="3">
    <numFmt numFmtId="164" formatCode="&quot;Rp&quot;#,##0"/>
    <numFmt numFmtId="165" formatCode="#,##0&quot; kg&quot;"/>
    <numFmt numFmtId="166" formatCode="0%"/>
  </numFmts>
  <fonts count="11">
    <font><sz val="9.5"/><color rgb="FF121315"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="8"/><color rgb="FF5C635D"/><name val="Calibri"/></font>
    <font><b/><sz val="9.5"/><color rgb="FF121315"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF121315"/><name val="Calibri"/></font>
    <font><b/><sz val="7.5"/><color rgb="FFC8D4C6"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FF121315"/><name val="Calibri"/></font>
    <font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="9.5"/><color rgb="FF3F7F20"/><name val="Calibri"/></font>
    <font><sz val="8.5"/><color rgb="FF5C635D"/><name val="Calibri"/></font>
  </fonts>
  <fills count="8">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF121315"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF57A530"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF7F8F7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEBF5E9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF2F9EE"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEFEFEF"/></patternFill></fill>
  </fills>
  <borders count="7">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin"><color rgb="FFE5E8E3"/></left><right style="thin"><color rgb="FFE5E8E3"/></right><top style="thin"><color rgb="FFE5E8E3"/></top><bottom style="thin"><color rgb="FFE5E8E3"/></bottom><diagonal/></border>
    <border><left/><right/><top/><bottom style="medium"><color rgb="FF57A530"/></bottom><diagonal/></border>
    <border><left style="thin"><color rgb="FFE5E8E3"/></left><right style="thin"><color rgb="FFE5E8E3"/></right><top style="medium"><color rgb="FF57A530"/></top><bottom/><diagonal/></border>
    <border><left/><right/><top/><bottom style="thin"><color rgb="FFE5E8E3"/></bottom><diagonal/></border>
    <border><left/><right/><top style="medium"><color rgb="FF57A530"/></top><bottom style="thin"><color rgb="FF57A530"/></bottom><diagonal/></border>
    <border><left style="thick"><color rgb="FF57A530"/></left><right style="thin"><color rgb="FFE5E8E3"/></right><top style="thin"><color rgb="FFE5E8E3"/></top><bottom style="thin"><color rgb="FFE5E8E3"/></bottom><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="41">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/>
    <xf numFmtId="0" fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="164" fontId="6" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="3" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="165" fontId="7" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="3" fontId="7" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="164" fontId="7" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="8" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="8" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="4" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="4" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="4" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="4" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="4" borderId="4" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="4" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="4" borderId="4" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="9" fillId="0" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="9" fillId="4" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="9" fillId="0" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="9" fillId="4" borderId="4" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="3" fontId="0" fillId="0" borderId="4" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="3" fontId="0" fillId="4" borderId="4" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="4" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="4" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="9" fillId="5" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="9" fillId="6" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="7" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="10" fillId="4" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="5" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="165" fontId="3" fillId="5" borderId="5" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="9" fillId="5" borderId="5" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="3" fontId="3" fillId="5" borderId="5" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="166" fontId="9" fillId="5" borderId="5" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="6" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="10" fillId="4" borderId="6" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1" indent="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

type Sel =
  | { kind: "str"; v: string; s: number }
  | { kind: "num"; v: number; s: number }
  | { kind: "fx"; f: string; v: number; s: number }
  | { kind: "empty"; s: number };

const t = (v: string, s: number): Sel => ({ kind: "str", v, s });
const num = (v: number, s: number): Sel => ({
  kind: "num",
  v: Number.isFinite(v) ? v : 0,
  s,
});
const fx = (f: string, v: number, s: number): Sel => ({
  kind: "fx",
  f,
  v: Number.isFinite(v) ? v : 0,
  s,
});
const emp = (s: number): Sel => ({ kind: "empty", s });

export function buatXlsx({
  deals,
  perKomoditas,
  ongkos,
  hariIni,
  petani,
}: MasukanExcel): Uint8Array {
  const totalNilai = deals.reduce((n, d) => n + d.nilai, 0);
  const totalVolume = deals.reduce((n, d) => n + d.volume, 0);
  const totalOngkos = ongkos ?? deals.reduce((n, d) => n + (d.ongkos || 0), 0);

  const rows: { r: number; ht?: number; cells: { c: number; sel: Sel }[] }[] =
    [];
  const merges: string[] = [];

  const setRow = (
    r: number,
    ht: number | undefined,
    cells: { c: number; sel: Sel }[],
  ) => rows.push({ r, ht, cells });

  const fillRange = (r: number, c1: number, c2: number, first: Sel, rest: number) => {
    const arr: { c: number; sel: Sel }[] = [{ c: c1, sel: first }];
    for (let c = c1 + 1; c <= c2; c++) arr.push({ c, sel: emp(rest) });
    if (c2 > c1) merges.push(`${colHuruf(c1)}${r}:${colHuruf(c2)}${r}`);
    return arr;
  };

  // Row 1: Banner gelap Zyvoplan
  setRow(
    1,
    36,
    fillRange(
      1,
      0,
      9,
      t("ZYVOPLAN BY ZYVORA  ·  LAPORAN KESEPAKATAN PENJUALAN", S.BANNER),
      S.BANNER,
    ),
  );
  // Row 2: Aksen hijau tipis
  setRow(2, 5, fillRange(2, 0, 9, emp(S.ACCENT_BAR), S.ACCENT_BAR));
  // Row 3: Spacer
  setRow(3, 10, []);

  // Rows 4-5: Kartu metadata
  setRow(4, 21, [
    ...fillRange(4, 0, 1, t("PETANI", S.META_LBL), S.META_LBL),
    ...fillRange(
      4,
      2,
      4,
      t(petani ? `${petani.nama} (${petani.daerah})` : "-", S.META_VAL),
      S.META_VAL,
    ),
    ...fillRange(4, 5, 6, t("TANGGAL LAPORAN", S.META_LBL), S.META_LBL),
    ...fillRange(4, 7, 9, t(hariIni ?? "-", S.META_VAL), S.META_VAL),
  ]);
  setRow(5, 21, [
    ...fillRange(5, 0, 1, t("CAKUPAN", S.META_LBL), S.META_LBL),
    ...fillRange(
      5,
      2,
      4,
      t(`${deals.length} kesepakatan tercatat`, S.META_VAL),
      S.META_VAL,
    ),
    ...fillRange(5, 5, 6, t("CATATAN STATUS", S.META_LBL), S.META_LBL),
    ...fillRange(
      5,
      7,
      9,
      t("Status barang bukan status pembayaran", S.META_VAL),
      S.META_VAL,
    ),
  ]);
  setRow(6, 12, []);

  // Row 7-9: KPI Summary Cards
  setRow(
    7,
    22,
    fillRange(7, 0, 9, t("RINGKASAN KESEPAKATAN", S.SECTION), S.SECTION),
  );
  setRow(8, 17, [
    ...fillRange(8, 0, 2, t("NILAI KESEPAKATAN", S.KPI_DARK_LBL), S.KPI_DARK_LBL),
    ...fillRange(8, 3, 4, t("TOTAL VOLUME", S.KPI_LBL), S.KPI_LBL),
    ...fillRange(8, 5, 6, t("JUMLAH KESEPAKATAN", S.KPI_LBL), S.KPI_LBL),
    ...fillRange(8, 7, 9, t("BIAYA PENGIRIMAN (TERPISAH)", S.KPI_LBL), S.KPI_LBL),
  ]);
  setRow(9, 28, [
    ...fillRange(9, 0, 2, num(totalNilai, S.KPI_DARK_RP), S.KPI_DARK_RP),
    ...fillRange(9, 3, 4, num(totalVolume, S.KPI_KG), S.KPI_KG),
    ...fillRange(9, 5, 6, num(deals.length, S.KPI_INT), S.KPI_INT),
    ...fillRange(9, 7, 9, num(totalOngkos, S.KPI_RP), S.KPI_RP),
  ]);

  let y = 11;
  setRow(10, 12, []);

  // Rekapitulasi Komoditas
  if (perKomoditas && perKomoditas.length > 0) {
    setRow(
      y,
      22,
      fillRange(y, 0, 9, t("REKAPITULASI KOMODITAS", S.SECTION), S.SECTION),
    );
    y++;
    setRow(y, 23, [
      ...fillRange(y, 0, 2, t("KOMODITAS", S.TH_L), S.TH_L),
      { c: 3, sel: t("JUMLAH", S.TH_R) },
      { c: 4, sel: t("VOLUME", S.TH_R) },
      ...fillRange(y, 5, 6, t("NILAI", S.TH_R), S.TH_R),
      { c: 7, sel: t("PORSI NILAI", S.TH_R) },
      ...fillRange(y, 8, 9, emp(S.TH_R), S.TH_R),
    ]);
    y++;
    const komStart = y;
    perKomoditas.forEach((k, idx) => {
      const alt = idx % 2 === 1;
      const porsi = totalNilai > 0 ? k.nilai / totalNilai : 0;
      setRow(y, 20, [
        ...fillRange(
          y,
          0,
          2,
          t(k.k, alt ? S.TD_B_ALT : S.TD_B_L),
          alt ? S.TD_B_ALT : S.TD_B_L,
        ),
        { c: 3, sel: num(k.jumlah, alt ? S.TD_INT_ALT : S.TD_INT) },
        { c: 4, sel: num(k.volume, alt ? S.TD_KG_ALT : S.TD_KG) },
        ...fillRange(
          y,
          5,
          6,
          num(k.nilai, alt ? S.TD_RP_G_ALT : S.TD_RP_G),
          alt ? S.TD_RP_G_ALT : S.TD_RP_G,
        ),
        { c: 7, sel: num(porsi, alt ? S.TD_PCT_ALT : S.TD_PCT) },
        ...fillRange(y, 8, 9, emp(alt ? S.TD_L_ALT : S.TD_L), alt ? S.TD_L_ALT : S.TD_L),
      ]);
      y++;
    });
    const komEnd = y - 1;
    setRow(y, 22, [
      ...fillRange(y, 0, 2, t("Total", S.TOT_L), S.TOT_L),
      { c: 3, sel: fx(`SUM(D${komStart}:D${komEnd})`, deals.length, S.TOT_INT) },
      { c: 4, sel: fx(`SUM(E${komStart}:E${komEnd})`, totalVolume, S.TOT_KG) },
      ...fillRange(
        y,
        5,
        6,
        fx(`SUM(F${komStart}:F${komEnd})`, totalNilai, S.TOT_RP),
        S.TOT_RP,
      ),
      { c: 7, sel: num(totalNilai > 0 ? 1 : 0, S.TOT_PCT) },
      ...fillRange(y, 8, 9, emp(S.TOT_L), S.TOT_L),
    ]);
    y++;
    setRow(y, 12, []);
    y++;
  }

  // Detail Kesepakatan
  setRow(
    y,
    22,
    fillRange(y, 0, 9, t("DETAIL KESEPAKATAN", S.SECTION), S.SECTION),
  );
  y++;
  setRow(y, 24, [
    { c: 0, sel: t("ID", S.TH_L) },
    { c: 1, sel: t("PEMBELI", S.TH_L) },
    { c: 2, sel: t("KOMODITAS", S.TH_L) },
    { c: 3, sel: t("VOLUME", S.TH_R) },
    { c: 4, sel: t("HARGA/KG", S.TH_R) },
    { c: 5, sel: t("NILAI", S.TH_R) },
    { c: 6, sel: t("BIAYA KIRIM", S.TH_R) },
    { c: 7, sel: t("TGL DIBUAT", S.TH_L) },
    { c: 8, sel: t("TGL KIRIM", S.TH_L) },
    { c: 9, sel: t("STATUS BARANG", S.TH_L) },
  ]);
  y++;
  const detStart = y;
  deals.forEach((d, idx) => {
    const alt = idx % 2 === 1;
    setRow(y, 20, [
      { c: 0, sel: t(d.kode, alt ? S.TD_B_ALT : S.TD_B_L) },
      { c: 1, sel: t(d.pembeli, alt ? S.TD_L_ALT : S.TD_L) },
      { c: 2, sel: t(d.komoditas, alt ? S.TD_L_ALT : S.TD_L) },
      { c: 3, sel: num(d.volume, alt ? S.TD_KG_ALT : S.TD_KG) },
      { c: 4, sel: num(d.harga, alt ? S.TD_RP_ALT : S.TD_RP) },
      { c: 5, sel: num(d.nilai, alt ? S.TD_RP_G_ALT : S.TD_RP_G) },
      { c: 6, sel: num(d.ongkos || 0, alt ? S.TD_RP_ALT : S.TD_RP) },
      { c: 7, sel: t(d.tanggal, alt ? S.TD_C_ALT : S.TD_C) },
      { c: 8, sel: t(d.kirim, alt ? S.TD_C_ALT : S.TD_C) },
      { c: 9, sel: t(NAMA_STATUS(d.status), styleStatus(d.status)) },
    ]);
    y++;
  });
  const detEnd = y - 1;
  setRow(y, 22, [
    { c: 0, sel: t("Total", S.TOT_L) },
    { c: 1, sel: t(`${deals.length} kesepakatan`, S.TOT_L) },
    { c: 2, sel: emp(S.TOT_L) },
    {
      c: 3,
      sel:
        detEnd >= detStart
          ? fx(`SUM(D${detStart}:D${detEnd})`, totalVolume, S.TOT_KG)
          : num(0, S.TOT_KG),
    },
    { c: 4, sel: emp(S.TOT_L) },
    {
      c: 5,
      sel:
        detEnd >= detStart
          ? fx(`SUM(F${detStart}:F${detEnd})`, totalNilai, S.TOT_RP)
          : num(0, S.TOT_RP),
    },
    {
      c: 6,
      sel:
        detEnd >= detStart
          ? fx(`SUM(G${detStart}:G${detEnd})`, totalOngkos, S.TOT_RP)
          : num(0, S.TOT_RP),
    },
    { c: 7, sel: emp(S.TOT_L) },
    { c: 8, sel: emp(S.TOT_L) },
    { c: 9, sel: emp(S.TOT_L) },
  ]);
  y++;
  setRow(y, 12, []);
  y++;

  // Kotak Catatan & Penafian
  setRow(
    y,
    20,
    fillRange(y, 0, 9, t("CATATAN & PENAFIAN", S.NOTE_HDR), S.NOTE_HDR),
  );
  y++;
  setRow(
    y,
    34,
    fillRange(
      y,
      0,
      9,
      t(
        "Nilai kesepakatan bukan bukti uang sudah diterima. Status pembayaran belum dicatat di Zyvoplan, dan status barang bukan status pembayaran. Laporan ini tidak menghitung keuntungan bersih. Dokumen dihasilkan otomatis oleh Zyvoplan berdasarkan catatan kesepakatan penjualan.",
        S.NOTE_TXT,
      ),
      S.NOTE_TXT,
    ),
  );

  const renderSel = (r: number, c: number, sel: Sel): string => {
    const ref = `${colHuruf(c)}${r}`;
    if (sel.kind === "empty") return `<c r="${ref}" s="${sel.s}"/>`;
    if (sel.kind === "num") {
      return `<c r="${ref}" s="${sel.s}"><v>${sel.v}</v></c>`;
    }
    if (sel.kind === "fx") {
      return `<c r="${ref}" s="${sel.s}"><f>${escXml(sel.f)}</f><v>${sel.v}</v></c>`;
    }
    const preserve =
      sel.v.startsWith(" ") || sel.v.endsWith(" ") ? ' xml:space="preserve"' : "";
    return `<c r="${ref}" s="${sel.s}" t="inlineStr"><is><t${preserve}>${escXml(sel.v)}</t></is></c>`;
  };

  const sheetData = rows
    .map((row) => {
      const htAttr = row.ht ? ` ht="${row.ht}" customHeight="1"` : "";
      const body = row.cells
        .map(({ c, sel }) => renderSel(row.r, c, sel))
        .join("");
      return `<row r="${row.r}"${htAttr}>${body}</row>`;
    })
    .join("");

  const colsXml = [14, 28, 19, 13, 15, 17, 15, 13, 14, 20]
    .map(
      (w, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`,
    )
    .join("");

  const mergeXml = merges
    .map((m) => `<mergeCell ref="${m}"/>`)
    .join("");

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>${colsXml}</cols>
  <sheetData>${sheetData}</sheetData>
  <mergeCells count="${merges.length}">${mergeXml}</mergeCells>
  <pageMargins left="0.35" right="0.35" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Laporan Zyvoplan" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  return buatZip([
    { name: "[Content_Types].xml", content: contentTypes },
    { name: "_rels/.rels", content: rootRels },
    { name: "xl/workbook.xml", content: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", content: workbookRels },
    { name: "xl/styles.xml", content: STYLES_XML },
    { name: "xl/worksheets/sheet1.xml", content: sheetXml },
  ]);
}
