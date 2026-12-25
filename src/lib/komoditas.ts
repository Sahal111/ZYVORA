// Database memakai nama WFP (Inggris) sebagai kunci; nama Indonesia hanya untuk ditampilkan dan diketik.
export const NAMA_KOMODITAS: Record<string, string> = {
  "Rice": "Beras",
  "Rice (high quality)": "Beras Kualitas Tinggi",
  "Rice (medium quality)": "Beras Medium",
  "Rice (low quality)": "Beras Kualitas Rendah",
  "Chili": "Cabai",
  "Chili (red)": "Cabai Merah",
  "Chili (red, curly)": "Cabai Merah Keriting",
  "Chili (red, large)": "Cabai Merah Besar",
  "Chili (bird's eye)": "Cabai Rawit",
  "Chili (bird's eye, red)": "Cabai Rawit Merah",
  "Chili (bird's eye, green)": "Cabai Rawit Hijau",
  "Shallots": "Bawang Merah",
  "Onions (shallot)": "Bawang Merah Lokal",
  "Onions (shallot, medium)": "Bawang Merah Sedang",
  "Garlic": "Bawang Putih",
  "Garlic (medium)": "Bawang Putih Sedang",
  "Tomatoes": "Tomat",
  "Potatoes": "Kentang",
  "Eggs": "Telur Ayam",
  "Eggs (broiler)": "Telur Ayam Ras",
  "Meat (chicken)": "Daging Ayam",
  "Meat (chicken, broiler)": "Daging Ayam Ras",
  "Meat (beef)": "Daging Sapi",
  "Meat (beef, first quality)": "Daging Sapi Kualitas 1",
  "Sugar": "Gula Pasir",
  "Sugar (local)": "Gula Pasir Lokal",
  "Oil (vegetable, bulk)": "Minyak Goreng Curah",
  "Oil (vegetable, packaged)": "Minyak Goreng Kemasan",
};

// Nama di luar kamus tampil apa adanya.
export const namaKomoditas = (k: string) => (Object.hasOwn(NAMA_KOMODITAS, k) ? NAMA_KOMODITAS[k] : k);

const ASLI = new Map(Object.entries(NAMA_KOMODITAS).map(([en, id]) => [id.toLowerCase(), en]));
export const kunciKomoditas = (k: string) => ASLI.get(k.trim().toLowerCase()) ?? k;
