"use server";

import { revalidatePath } from "next/cache";
import { saveSettings } from "@/lib/profile";
import { requireUser } from "../../session";

export async function simpanPengaturan(data: unknown) {
  const { userId } = await requireUser();
  const hasil = await saveSettings(userId, data);
  if (!hasil.ok) return hasil;
  revalidatePath("/dasbor/pengaturan");
  return hasil;
}
