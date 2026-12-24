import { AiAgent } from "@/components/ai-agent/AiAgent";
import { requireFarmer } from "../../session";

export const metadata = { title: "AI Agent | AgriTrade Agent" };

export default async function Halaman() {
  await requireFarmer();
  return <AiAgent />;
}
