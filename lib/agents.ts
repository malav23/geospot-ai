export type AgentSpec = {
  id: string;
  /** AI Gateway model id, or "random" for the no-key bot. */
  model: string;
  name: string;
  maker: string;
  blurb: string;
  /** Two-letter monogram for the avatar. */
  mark: string;
  /** Accent used for the avatar tile. */
  hue: string;
};

export const AGENTS: AgentSpec[] = [
  {
    id: "claude-sonnet-5",
    model: "anthropic/claude-sonnet-5",
    name: "Claude Sonnet 5",
    maker: "Anthropic",
    blurb: "Reads signage, road markings and architecture before committing.",
    mark: "CS",
    hue: "#d97757",
  },
  {
    id: "claude-opus-5",
    model: "anthropic/claude-opus-5",
    name: "Claude Opus 5",
    maker: "Anthropic",
    blurb: "Slower, more deliberate. Our strongest pin.",
    mark: "CO",
    hue: "#c084fc",
  },
  {
    id: "gpt-5-5",
    model: "openai/gpt-5.5",
    name: "GPT-5.5",
    maker: "OpenAI",
    blurb: "Confident and quick with vegetation and vehicle clues.",
    mark: "G5",
    hue: "#10a37f",
  },
  {
    id: "gemini-3-7-flash",
    model: "google/gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    maker: "Google",
    blurb: "Fast rounds. Leans on script and language detection.",
    mark: "GF",
    hue: "#4f8df7",
  },
  {
    id: "random-bot",
    model: "random",
    name: "Random Bot",
    maker: "GeoSpot",
    blurb: "Drops a pin anywhere on Earth. Needs no API key.",
    mark: "RB",
    hue: "#f9c22e",
  },
];

export function findAgent(id: string): AgentSpec | undefined {
  return AGENTS.find((a) => a.id === id);
}

