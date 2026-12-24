"use server";

import { redirect } from "next/navigation";
import { profileFromForm, saveProfile } from "@/lib/profile";
import { requireUser } from "../session";

export type ProfilState = { galat?: string[] };

export async function simpanProfil(
  _: ProfilState,
  data: FormData,
): Promise<ProfilState> {
  const { userId } = await requireUser(); // identitas dari sesi, bukan formulir
  const hasil = await saveProfile(userId, profileFromForm(data));
  if (!hasil.ok) return { galat: hasil.errors };
  redirect("/dasbor");
}
