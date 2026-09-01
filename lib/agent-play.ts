import { streamText, Output } from "ai";
import { z } from "zod";
import type { Game } from "./types";

export const guessSchema = z.object({
  clues: z
    .array(z.string())
    .describe("Three to six short observations: script, language, driving side, vegetation, architecture, vehicles, signage, climate, terrain."),
  reasoning: z.string().describe("Two or three sentences weighing the clues and narrowing to a region, then a city."),
  place: z.string().describe("Best guess as 'City, Country'."),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  confidence: z.enum(["low", "medium", "high"]),
});

export type AgentGuess = z.infer<typeof guessSchema>;
export type PartialGuess = Partial<AgentGuess>;

const SYSTEM = `You are an expert GeoGuessr player. You will be shown one street-level photograph taken somewhere on Earth. Study it like a competitive player: writing systems and languages on signs, which side of the road traffic drives on, licence plate shapes and colours, road markings and bollards, utility poles, architecture and roofing, vegetation and soil colour, climate cues, vehicle makes, shop names, and any place names. Reason from the general (continent, climate zone, country) to the specific (city, district). Then commit to a single coordinate. Never refuse; if unsure, still give your most probable coordinate.`;

export type AgentEvent =
  | { type: "partial"; guess: PartialGuess }
  | { type: "final"; guess: AgentGuess };

/**
 * Runs an LLM agent against the current round and yields partial output as it
 * streams. The image is sent as bytes so the source URL cannot leak the answer.
 */
export async function* runModelAgent(game: Game, model: string): AsyncGenerator<AgentEvent> {
  const round = game.rounds[game.currentRound];
  const res = await fetch(round.location.imageUrl, {
    headers: { "User-Agent": "geospot/0.1 (https://github.com; contact via site)" },
  });
  if (!res.ok) throw new Error(`Could not load round image (${res.status}).`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const mediaType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";

  const result = streamText({
    model,
    system: SYSTEM,
    output: Output.object({ schema: guessSchema }),
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: `Round ${game.currentRound + 1} of ${game.rounds.length}. Where was this photo taken?` },
          { type: "file", mediaType, data: bytes },
        ],
      },
    ],
  });

  for await (const partial of result.partialOutputStream) {
    yield { type: "partial", guess: partial as PartialGuess };
  }
  const final = await result.output;
  yield { type: "final", guess: final };
}

const RANDOM_LINES = [
  "Scanning the photo for clues…",
  "Detected: sky, ground, probably a road.",
  "Cross-referencing with my extensive memory of nothing.",
  "Spinning the globe. Closing my eyes. Pointing.",
];

/** A key-less bot that thinks out loud and then guesses uniformly at random. */
export async function* runRandomAgent(): AsyncGenerator<AgentEvent> {
  const clues: string[] = [];
  for (const line of RANDOM_LINES) {
    await sleep(550);
    clues.push(line);
    yield { type: "partial", guess: { clues: [...clues] } };
  }
  await sleep(400);
  // Land-biased random point: keep latitude away from the poles.
  const lat = (Math.random() * 2 - 1) * 60;
  const lng = Math.random() * 360 - 180;
  const guess: AgentGuess = {
    clues,
    reasoning: "Statistically, this is a place on Earth. Confidence is a construct.",
    place: "Somewhere, Earth",
    lat,
    lng,
    confidence: "low",
  };
  yield { type: "partial", guess: { ...guess } };
  yield { type: "final", guess };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
