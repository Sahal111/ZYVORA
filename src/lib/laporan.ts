type Baris = { komoditas: string; volume: number; nilai: number; ongkos: number; status: string; tanggal: string };

// dari/sampai "" = tanpa batas; tanggal berformat YYYY-MM-DD sehingga bisa dibandingkan sebagai teks.
export function susunLaporan<T extends Baris>(semua: T[], dari: string, sampai: string, status: string) {
  const deals = semua.filter((d) => (!dari || d.tanggal >= dari) && (!sampai || d.tanggal <= sampai) && (!status || d.status === status));
  const komoditas = new Map<string, { k: string; volume: number; nilai: number }>();
  const perStatus = new Map<string, number>();
  let volume = 0, nilai = 0, ongkos = 0;
  for (const d of deals) {
    volume += d.volume; nilai += d.nilai; ongkos += d.ongkos;
    const kunci = d.komoditas.trim().toLowerCase();
    const k = komoditas.get(kunci) ?? { k: d.komoditas, volume: 0, nilai: 0 };
    k.volume += d.volume; k.nilai += d.nilai;
    komoditas.set(kunci, k);
    perStatus.set(d.status, (perStatus.get(d.status) ?? 0) + 1);
  }
  return { deals, volume, nilai, ongkos, komoditas: [...komoditas.values()].sort((a, b) => b.nilai - a.nilai), perStatus: [...perStatus] };
}
