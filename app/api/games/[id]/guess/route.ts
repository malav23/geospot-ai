import { getGame, submitGuess, GuessError, toPublicGame } from "@/lib/store";

/**
 * POST /api/games/:id/guess
 * Body: { lat: number; lng: number; reasoning?: string }
 * Scores the current round and advances the game.
 */
export async function POST(req: Request, ctx: RouteContext<"/api/games/[id]/guess">) {
  const { id } = await ctx.params;
  const game = getGame(id);
  if (!game) return Response.json({ error: "Game not found." }, { status: 404 });

  const body = (await req.json().catch(() => null)) as
    | { lat?: unknown; lng?: unknown; reasoning?: unknown }
    | null;
  const lat = Number(body?.lat);
  const lng = Number(body?.lng);
  if (!body || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return Response.json({ error: "Body must include numeric lat and lng." }, { status: 400 });
  }
  const reasoning = typeof body.reasoning === "string" ? body.reasoning : undefined;

  try {
    const result = submitGuess(game, { lat, lng }, reasoning);
    return Response.json({ result, game: toPublicGame(game) });
  } catch (e) {
    if (e instanceof GuessError) return Response.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
