"use server";

import { revalidatePath } from "next/cache";
import { simpanAnalisis } from "@/lib/analisis";
import { requireFarmer } from "../../session";

export type SimpanState = { galat?: string; ok?: boolean };

export async function simpan(_: SimpanState, data: FormData): Promise<SimpanState> {
  const petani = await requireFarmer();
  const hasil = await simpanAnalisis(petani.id, {
    commodity: data.get("commodity"),
    region: data.get("region"),
    note: data.get("note"),
  });
  if (!hasil.ok) return { galat: hasil.galat };
  revalidatePath("/dasbor/analisis-pasar");
  return { ok: true };
}
