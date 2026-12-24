import { route } from "@/api/instance";

// Keputusan menyetujui melanjutkan run (satu panggilan model lagi), jadi durasinya sama dengan POST /api/runs.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return route(req, (api) => api.postApproval(req, id));
}
