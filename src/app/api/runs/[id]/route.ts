import { route } from "@/api/instance";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return route(req, (api) => api.getRun(req, id));
}
