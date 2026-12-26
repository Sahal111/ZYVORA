"use server";

import { revalidatePath } from "next/cache";
import { simpanJadwalDb } from "@/lib/jadwalDb";
import { requireFarmer } from "../../session";

export async function simpanJadwalPetani(data: unknown) {
  const petani = await requireFarmer();
  const hasil = await simpanJadwalDb(petani.id, data);
  // Tanpa ini tombol Back menampilkan jadwal lama, dan simpan berikutnya menimpa yang baru.
  if (hasil.ok) revalidatePath("/dasbor/jadwal-pengiriman");
  return hasil;
}
