"use server";

import { revalidatePath } from "next/cache";
import { gantiSandiAkun } from "@/lib/auth";
import {
  farmFromForm,
  landFromForm,
  profileFromForm,
  plantingFromForm,
  savePlanting,
  hapusPlanting,
  saveFarmProfile,
  saveLand,
  hapusLand,
  saveProfile,
  saveSettings,
  setCropActive,
} from "@/lib/profile";
import { getSupabase } from "@/lib/supabase";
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

export async function simpanUsaha(
  _: ProfilState,
  data: FormData,
): Promise<ProfilState> {
  const { userId } = await requireUser();
  const hasil = await saveFarmProfile(userId, farmFromForm(data));
  if (!hasil.ok) return { galat: hasil.errors };
  revalidatePath("/profil");
  return { ok: true };
}

export async function simpanLahan(
  _: ProfilState,
  data: FormData,
): Promise<ProfilState> {
  const { userId } = await requireUser();
  const hasil = await saveLand(userId, landFromForm(data));
  if (!hasil.ok) return { galat: hasil.errors };
  revalidatePath("/profil");
  return { ok: true };
}

export async function hapusLahan(id: string) {
  const { userId } = await requireUser();
  const ok = await hapusLand(userId, String(id));
  if (ok) revalidatePath("/profil");
  return ok;
}

export async function simpanTanaman(
  _: ProfilState,
  data: FormData,
): Promise<ProfilState> {
  const { userId } = await requireUser();
  const hasil = await savePlanting(userId, plantingFromForm(data));
  if (!hasil.ok) return { galat: hasil.errors };
  revalidatePath("/profil");
  revalidatePath("/dasbor", "layout");
  return { ok: true };
}

export async function hapusTanaman(commodity: string, id?: string) {
  const { userId } = await requireUser();
  const ok = await hapusPlanting(userId, String(commodity), id && String(id));
  if (ok) {
    revalidatePath("/profil");
    revalidatePath("/dasbor", "layout");
  }
  return ok;
}

export async function ubahAktifKomoditas(commodity: string, active: boolean) {
  const { userId } = await requireUser();
  await setCropActive(userId, String(commodity), active === true);
  revalidatePath("/profil");
  revalidatePath("/dasbor", "layout");
}

export async function simpanPengaturan(data: unknown) {
  const { userId } = await requireUser();
  const hasil = await saveSettings(userId, data);
  if (hasil.ok) {
    revalidatePath("/profil");
    revalidatePath("/dasbor", "layout");
  }
  return hasil;
}

export type SandiState = { galat?: string; ok?: boolean };

export async function ubahSandi(
  _: SandiState,
  data: FormData,
): Promise<SandiState> {
  const { userId } = await requireUser();
  const teks = (k: string) => String(data.get(k) ?? "");
  const lama = teks("lama");
  const baru = teks("baru");
  if (!lama) return { galat: "Isi kata sandi saat ini." };
  if (baru.length < 8) return { galat: "Kata sandi baru minimal 8 karakter." };
  if (baru !== teks("konfirmasi"))
    return { galat: "Konfirmasi kata sandi baru tidak cocok." };

  const hasil = await gantiSandiAkun(userId, lama, baru);
  if (hasil === "ok") return { ok: true };
  if (hasil === "akun_google")
    return {
      galat:
        "Akun ini masuk dengan Google dan tidak memakai kata sandi. Kelola kata sandi di akun Google Anda.",
    };
  if (hasil === "sandi_lama_salah")
    return { galat: "Kata sandi saat ini salah." };
  if (hasil === "sandi_ditolak")
    return {
      galat:
        "Kata sandi baru terlalu lemah atau sama dengan kata sandi saat ini.",
    };
  return { galat: "Gagal memperbarui kata sandi. Coba lagi nanti." };
}

export async function simpanFoto(data: FormData): Promise<{ galat?: string }> {
  const { userId } = await requireUser();
  const foto = data.get("foto");
  if (!(foto instanceof File) || foto.size > 1024 * 1024) return { galat: "Foto tidak valid atau terlalu besar." };
  const isi = new Uint8Array(await foto.arrayBuffer());
  if (isi[0] !== 0xff || isi[1] !== 0xd8 || isi[2] !== 0xff) return { galat: "Berkas bukan gambar JPEG." };
  const { error } = await getSupabase().storage.from("foto-profil").upload(userId, isi, { contentType: "image/jpeg", upsert: true });
  return error ? { galat: "Foto gagal disimpan. Coba lagi." } : {};
}
