import { randomUUID } from "node:crypto";
import { haversineKm, scoreForDistance, clampLatLng, type LatLng } from "./geo";
import { pickLocations } from "./locations";
import type { Game, Player, PublicGame, RoundResult } from "./types";

export const ROUNDS_PER_GAME = 5;

// Survive Next.js dev HMR by hanging the store off globalThis.
const g = globalThis as unknown as { __geospotGames?: Map<string, Game> };
const games: Map<string, Game> = (g.__geospotGames ??= new Map());

export function createGame(player: Player): Game {
  const locations = pickLocations(ROUNDS_PER_GAME);
  const game: Game = {
    id: randomUUID().slice(0, 8),
    createdAt: Date.now(),
    player,
    rounds: locations.map((location, index) => ({ index, location })),
    currentRound: 0,
    state: "in_progress",
    totalScore: 0,
  };
  games.set(game.id, game);
  return game;
}

export function getGame(id: string): Game | undefined {
  return games.get(id);
}

export function toRoundResult(game: Game, index: number): RoundResult | undefined {
  const r = game.rounds[index];
  if (!r || !r.guess || r.distanceKm === undefined || r.score === undefined) return undefined;
  const { location } = r;
  return {
    index,
    guess: r.guess,
    answer: {
      lat: location.lat,
      lng: location.lng,
      city: location.city,
      country: location.country,
      credit: location.credit,
      sourceUrl: location.sourceUrl,
    },
    distanceKm: r.distanceKm,
    score: r.score,
    reasoning: r.reasoning,
  };
}

export function toPublicGame(game: Game): PublicGame {
  const results = game.rounds
    .map((_, i) => toRoundResult(game, i))
    .filter((x): x is RoundResult => Boolean(x));
  const current =
    game.state === "in_progress"
      ? {
          index: game.currentRound,
          total: game.rounds.length,
          imageUrl: `/api/games/${game.id}/image?round=${game.currentRound}`,
        }
      : undefined;
  return {
    id: game.id,
    player: game.player,
    state: game.state,
    totalScore: game.totalScore,
    totalRounds: game.rounds.length,
    currentRound: game.currentRound,
    results,
    current,
  };
}

export class GuessError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function submitGuess(game: Game, guess: LatLng, reasoning?: string): RoundResult {
  if (game.state !== "in_progress") throw new GuessError("Game is already finished.", 409);
  const round = game.rounds[game.currentRound];
  if (round.guess) throw new GuessError("This round already has a guess.", 409);

  const clean = clampLatLng(guess);
  const distanceKm = haversineKm(clean, round.location);
  const score = scoreForDistance(distanceKm);

  round.guess = clean;
  round.distanceKm = distanceKm;
  round.score = score;
  round.reasoning = reasoning?.slice(0, 4000);
  round.guessedAt = Date.now();
  game.totalScore += score;

  if (game.currentRound >= game.rounds.length - 1) {
    game.state = "finished";
  } else {
    game.currentRound += 1;
  }
  return toRoundResult(game, round.index)!;
}
