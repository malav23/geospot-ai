import type { LatLng } from "./geo";

export type Location = {
  id: string;
  imageUrl: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  /** Wikimedia Commons file title, for attribution. */
  credit: string;
  sourceUrl: string;
};

export type PlayerKind = "agent" | "human" | "external";

export type Player = {
  kind: PlayerKind;
  /** Display name, e.g. "Claude Sonnet 5" or "Random Bot". */
  name: string;
  /** Roster id (see lib/agents.ts) when kind === "agent". */
  agentId?: string;
  /** AI Gateway model id when kind === "agent". */
  model?: string;
};

export type Round = {
  index: number;
  location: Location;
  guess?: LatLng;
  distanceKm?: number;
  score?: number;
  reasoning?: string;
  guessedAt?: number;
};

export type GameState = "in_progress" | "finished";

export type Game = {
  id: string;
  createdAt: number;
  player: Player;
  rounds: Round[];
  currentRound: number;
  state: GameState;
  totalScore: number;
};

/** What the API shows about a round that hasn't been guessed yet. */
export type RoundPrompt = {
  index: number;
  total: number;
  imageUrl: string;
};

export type RoundResult = {
  index: number;
  guess: LatLng;
  answer: LatLng & { city: string; country: string; credit: string; sourceUrl: string };
  distanceKm: number;
  score: number;
  reasoning?: string;
};

export type PublicGame = {
  id: string;
  player: Player;
  state: GameState;
  totalScore: number;
  totalRounds: number;
  currentRound: number;
  results: RoundResult[];
  current?: RoundPrompt;
};
