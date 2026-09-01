import { getGame, submitGuess, GuessError, toPublicGame } from "@/lib/store";
import { gatewayConfigured } from "@/lib/gateway";
import { runModelAgent, runRandomAgent } from "@/lib/agent-play";

export const maxDuration = 120;

/**
 * POST /api/games/:id/agent
 * Lets the game's built-in agent play the current round. Streams NDJSON:
 *   {"type":"partial","guess":{...}}   as the model thinks
 *   {"type":"result","result":{...},"game":{...}}   once the guess is scored
 *   {"type":"error","message":"..."}
 */
export async function POST(_req: Request, ctx: RouteContext<"/api/games/[id]/agent">) {
  const { id } = await ctx.params;
  const game = getGame(id);
  if (!game) return Response.json({ error: "Game not found." }, { status: 404 });
  if (game.player.kind !== "agent" || !game.player.model) {
    return Response.json({ error: "This game has no built-in agent." }, { status: 400 });
  }
  if (game.state !== "in_progress") return Response.json({ error: "Game is finished." }, { status: 409 });
  if (game.player.model !== "random" && !gatewayConfigured()) {
    return Response.json(
      { error: "AI_GATEWAY_API_KEY is not set. Add it to .env.local, or play with Random Bot." },
      { status: 503 },
    );
  }

  const model = game.player.model;
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      try {
        const events = model === "random" ? runRandomAgent() : runModelAgent(game, model);
        for await (const ev of events) {
          if (ev.type === "partial") send(ev);
          else {
            const { guess } = ev;
            const reasoning = [
              ...(guess.clues ?? []).map((c) => `• ${c}`),
              guess.reasoning,
              `Guess: ${guess.place} (${guess.confidence} confidence)`,
            ].join("\n");
            const result = submitGuess(game, { lat: guess.lat, lng: guess.lng }, reasoning);
            send({ type: "result", result, game: toPublicGame(game), guess });
          }
        }
      } catch (e) {
        const message = e instanceof GuessError ? e.message : e instanceof Error ? e.message : "Agent failed.";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
