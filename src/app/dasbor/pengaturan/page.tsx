import { redirect } from "next/navigation";

// ponytail: redirect agar tautan lama tidak 404 setelah Pengaturan digabung ke /profil.
export default function Halaman() {
  redirect("/profil");
}
