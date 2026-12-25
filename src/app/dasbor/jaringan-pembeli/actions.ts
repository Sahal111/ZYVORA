"use server";

import { revalidatePath } from "next/cache";
import { cariProspek, tambahProspek } from "@/lib/prospek";
import { requireFarmer } from "../../session";

export async function simpanProspek(form: FormData) {
  const petani = await requireFarmer();
  const hasil = await tambahProspek(petani.id, Object.fromEntries(form));
  if (hasil.ok) revalidatePath("/dasbor/jaringan-pembeli");
  return hasil;
}

export async function cariDiInternet(komoditas: string) {
  const petani = await requireFarmer();
  const hasil = await cariProspek(petani.id, petani.admin2, String(komoditas).slice(0, 80) || "cabai");
  if (hasil.ok) revalidatePath("/dasbor/jaringan-pembeli");
  return hasil;
}
