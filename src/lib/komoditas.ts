// Nama komoditas WFP (Inggris) -> nama yang disimpan. Sama dengan migrasi 0032.
const PETA: Record<string, string> = {
  "Chili (bird's eye, green)": "Cabai Rawit Hijau",
  "Chili (bird's eye, red)": "Cabai Rawit Merah",
  "Chili (bird's eye)": "Cabai Rawit",
  "Chili (red, curly)": "Cabai Merah Keriting",
  "Chili (red, large)": "Cabai Merah Besar",
  "Chili (red)": "Cabai Merah",
  "Eggs": "Telur",
  "Eggs (broiler)": "Telur Ayam Ras",
  "Garlic": "Bawang Putih",
  "Garlic (medium)": "Bawang Putih Ukuran Sedang",
  "Meat (beef, first quality)": "Daging Sapi Kualitas 1",
  "Meat (beef, second quality)": "Daging Sapi Kualitas 2",
  "Meat (beef)": "Daging Sapi",
  "Meat (chicken, broiler)": "Daging Ayam Ras",
  "Meat (chicken)": "Daging Ayam",
  "Oil (vegetable, bulk)": "Minyak Goreng Curah",
  "Oil (vegetable, packaged)": "Minyak Goreng Kemasan",
  "Oil (vegetable)": "Minyak Goreng",
  "Onions (shallot, medium)": "Bawang Merah Ukuran Sedang",
  "Onions (shallot)": "Bawang Merah",
  "Rice": "Beras",
  "Rice (high quality)": "Beras Kualitas Tinggi",
  "Rice (low quality)": "Beras Kualitas Rendah",
  "Rice (medium quality)": "Beras Kualitas Medium",
  "Sugar": "Gula",
  "Sugar (local)": "Gula Lokal",
  "Sugar (premium)": "Gula Premium",
};

export const indonesia = (nama: string) => PETA[nama] ?? nama;

// Daftar harga juga memuat bahan olahan dan hewani. Daftar tolak (bukan daftar izin) supaya hasil tani baru otomatis muncul.
const BUKAN_HASIL_TANI = /^(minyak|gula|tepung|ikan|daging|telur|garam|susu)/i;

export const hasilTani = (komoditas: string[]) => komoditas.filter((k) => !BUKAN_HASIL_TANI.test(k));
