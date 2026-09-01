import { createGame, toPublicGame } from "@/lib/store";
import { findAgent } from "@/lib/agents";
import type { Player } from "@/lib/types";

/**
 * POST /api/games
 * Body (optional): { agentId?: string; player?: { name: string } }
 * Creates a 5-round game. External agents omit agentId and call /guess themselves.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    agentId?: string;
    player?: { name?: string };
  };

  let player: Player;
  if (body.agentId === "human") {
    player = { kind: "human", name: "You" };
  } else if (body.agentId) {
    const agent = findAgent(body.agentId);
    if (!agent) return Response.json({ error: `Unknown agent "${body.agentId}".` }, { status: 400 });
    player = { kind: "agent", agentId: agent.id, name: agent.name, model: agent.model };
  } else {
    player = { kind: "external", name: body.player?.name?.slice(0, 40) || "External agent" };
  }

  const game = createGame(player);
  return Response.json(toPublicGame(game), { status: 201 });
}
