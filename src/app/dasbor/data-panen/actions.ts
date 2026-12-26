"use server";

import { revalidatePath } from "next/cache";
import { tambahLot, ubahStatusLot } from "@/lib/panen";
import { requireFarmer } from "../../session";

export async function simpanLot(data: unknown) {
  const hasil = await tambahLot((await requireFarmer()).id, data);
  if (hasil.ok) revalidatePath("/dasbor/data-panen");
  return hasil;
}

export async function ubahStatus(id: number, status: string) {
  const hasil = await ubahStatusLot((await requireFarmer()).id, id, status);
  if (hasil.ok) revalidatePath("/dasbor/data-panen");
  return hasil;
}
