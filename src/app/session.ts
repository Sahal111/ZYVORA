import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, farmerFromToken } from "@/lib/auth";

// Pembungkus sesi untuk halaman (server component). Selalu panggil requireFarmer() di setiap halaman yang dilindungi,
// jangan hanya di layout: layout tidak dirender ulang saat berpindah halaman di sisi klien.
export async function currentFarmer() {
  return farmerFromToken((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function requireFarmer() {
  const farmer = await currentFarmer();
  if (!farmer) redirect("/masuk");
  return farmer;
}
