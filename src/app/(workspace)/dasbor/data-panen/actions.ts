"use server";

import { revalidatePath } from "next/cache";
import { hapusLot, tambahLot, ubahStatusLot } from "@/lib/panen";
import { requireFarmer } from "../../../session";

export async function simpanLot(data: unknown) {
  const hasil = await tambahLot((await requireFarmer()).id, data);
  if (hasil.ok) revalidatePath("/dasbor/data-panen");
  return hasil;
}

export async function ubahStatus(id: number, status: string, volume?: number) {
  const hasil = await ubahStatusLot(
    (await requireFarmer()).id,
    id,
    status,
    volume,
  );
  if (hasil.ok) revalidatePath("/dasbor/data-panen");
  return hasil;
}

export async function hapus(id: number) {
  const hasil = await hapusLot((await requireFarmer()).id, Number(id));
  if (hasil.ok) revalidatePath("/dasbor/data-panen");
  return hasil;
}
