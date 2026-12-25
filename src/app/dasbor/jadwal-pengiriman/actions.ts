"use server";

import { simpanJadwalDb } from "@/lib/jadwalDb";
import { requireFarmer } from "../../session";

export async function simpanJadwalPetani(data: unknown) {
  const petani = await requireFarmer();
  return simpanJadwalDb(petani.id, data);
}
