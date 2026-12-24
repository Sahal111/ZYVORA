import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, farmerFromToken, userFromToken } from "@/lib/auth";

// Pembungkus sesi untuk halaman (server component). Selalu panggil requireFarmer() di setiap halaman yang dilindungi,
// jangan hanya di layout: layout tidak dirender ulang saat berpindah halaman di sisi klien.
const token = async () => (await cookies()).get(SESSION_COOKIE)?.value;

// cache(): layout dan halaman berbagi satu pengecekan ke Supabase. Hanya berlaku dalam satu permintaan.
export const currentFarmer = cache(async () => farmerFromToken(await token()));
const currentUser = cache(async () => userFromToken(await token()));

// Akun sah walau belum punya profil petani.
export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/masuk");
  return user;
}

export async function requireFarmer() {
  const farmer = await currentFarmer();
  if (!farmer) {
    await requireUser();
    redirect("/profil");
  }
  return farmer;
}
