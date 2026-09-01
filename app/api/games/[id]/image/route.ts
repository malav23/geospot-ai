import { getGame } from "@/lib/store";

/**
 * GET /api/games/:id/image?round=n
 * Proxies the round photo so the source filename (which names the city)
 * never reaches the player. Defaults to the current round; completed
 * rounds can be re-fetched by index.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/games/[id]/image">) {
  const { id } = await ctx.params;
  const game = getGame(id);
  if (!game) return new Response("Game not found.", { status: 404 });

  const url = new URL(req.url);
  const requested = url.searchParams.get("round");
  const index = requested === null ? game.currentRound : Number(requested);
  const round = game.rounds[index];
  if (!round) return new Response("No such round.", { status: 404 });
  // Only the current round or already-guessed rounds may be viewed.
  if (index > game.currentRound && !round.guess) return new Response("Not yet.", { status: 403 });

  const upstream = await fetch(round.location.imageUrl, {
    headers: { "User-Agent": "geospot/0.1 (https://github.com; contact via site)" },
  });
  if (!upstream.ok || !upstream.body) return new Response("Image unavailable.", { status: 502 });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
