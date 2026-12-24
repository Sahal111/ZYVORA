"use server";

import { revalidatePath } from "next/cache";
import { profileFromForm, saveProfile, setCropActive } from "@/lib/profile";
import { requireUser } from "../session";

export type ProfilState = { galat?: string[]; ok?: boolean };

export async function simpanProfil(
  _: ProfilState,
  data: FormData,
): Promise<ProfilState> {
  const { userId } = await requireUser(); // identitas dari sesi, bukan formulir
  const hasil = await saveProfile(userId, profileFromForm(data));
  if (!hasil.ok) return { galat: hasil.errors };
  revalidatePath("/profil");
  revalidatePath("/dasbor");
  return { ok: true };
}

export async function ubahAktifKomoditas(commodity: string, active: boolean) {
  const { userId } = await requireUser();
  await setCropActive(userId, String(commodity), active === true);
  revalidatePath("/profil");
  revalidatePath("/dasbor", "layout");
}
