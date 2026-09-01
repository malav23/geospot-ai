import { getGame, toPublicGame } from "@/lib/store";

export async function GET(_req: Request, ctx: RouteContext<"/api/games/[id]">) {
  const { id } = await ctx.params;
  const game = getGame(id);
  if (!game) return Response.json({ error: "Game not found." }, { status: 404 });
  return Response.json(toPublicGame(game));
}
