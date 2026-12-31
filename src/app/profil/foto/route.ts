import { getSupabase } from "@/lib/supabase";
import { requireUser } from "../../session";

export async function GET() {
  const { userId } = await requireUser(); // hanya foto milik sendiri
  const { data } = await getSupabase().storage.from("foto-profil").download(userId);
  if (!data) return new Response(null, { status: 404 });
  return new Response(data, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" } });
}
