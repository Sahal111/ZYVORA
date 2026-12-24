import { route } from "@/api/instance";

// Satu run bisa memakan satu sampai dua menit (panggilan Gemini); batas durasi di deployment: O-25.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export const POST = (req: Request) => route(req, (api) => api.postRun(req));
