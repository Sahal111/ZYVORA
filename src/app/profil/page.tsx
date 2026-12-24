import type { Metadata } from "next";
import { knownCommodities } from "@/agent/tools/options";
import { getProfile, listLocations } from "@/lib/profile";
import { keluar } from "../masuk/actions";
import { requireUser } from "../session";
import { FormProfil } from "./FormProfil";

export const metadata: Metadata = { title: "Profil Petani | AgriTrade Agent" };

export default async function Profil() {
  const { userId, email, phone, name } = await requireUser();
  const [profil, lokasi, komoditas] = await Promise.all([
    getProfile(userId),
    listLocations(),
    knownCommodities(),
  ]);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-8 font-rubik">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="m-0 text-2xl">Profil Petani</h1>
          <p className="m-0 text-sm text-tanah">{email || phone}</p>
        </div>
        <form action={keluar}>
          <button type="submit" className="rounded-full border border-garis px-4 py-1.5 text-sm">
            Keluar
          </button>
        </form>
      </header>
      <FormProfil profil={profil} awal={{ name, phone }} lokasi={lokasi} komoditas={komoditas} />
    </main>
  );
}
