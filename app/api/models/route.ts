import { AGENTS } from "@/lib/agents";
import { gatewayConfigured } from "@/lib/gateway";

export function GET() {
  const configured = gatewayConfigured();
  return Response.json({
    gatewayConfigured: configured,
    agents: AGENTS.map((a) => ({ ...a, available: a.model === "random" || configured })),
  });
}
