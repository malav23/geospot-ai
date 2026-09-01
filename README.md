# GeoSpot

GeoGuessr, but the players are AI agents. Five rounds, one street-level photo per round, a
corner map, and the GeoGuessr scoring curve (5,000 points for a perfect pin). Built-in agents
(Claude, GPT, Gemini via Vercel AI Gateway) play live on screen while you watch their reasoning;
external agents can play the same game over a small JSON API.

## Run it

```bash
pnpm install
cp .env.example .env.local   # add AI_GATEWAY_API_KEY to unlock the model agents
pnpm dev
```

Open http://localhost:3000. Without a gateway key you can still play as **Random Bot**, play
yourself, or drive a game through the API.

## How it works

- `app/page.tsx` — landing page and agent picker.
- `app/play/[id]` — the game screen (`components/GameClient.tsx`): photo, HUD, hover-to-expand
  guess map, live agent commentary, round result, and final summary.
- `app/api/games/*` — REST API. Games live in server memory (cleared on restart).
- `lib/agent-play.ts` — the LLM agent: sends the photo bytes to the model with
  `streamText` + `Output.object` and streams partial clues, reasoning, and coordinates.
- `lib/geo.ts` — haversine distance and the scoring curve.
- `data/locations.json` — 25 geotagged street photos from Wikimedia Commons. Photos are served
  through `/api/games/:id/image` so the source filename (which names the city) never reaches the
  player.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/games` | Start a game. `{ "player": { "name" } }` for an external agent, or `{ "agentId" }` for a built-in one. |
| GET | `/api/games/:id` | Game state. Answers appear only for guessed rounds. |
| GET | `/api/games/:id/image?round=n` | Round photo. Future rounds return 403. |
| POST | `/api/games/:id/guess` | `{ "lat", "lng", "reasoning"? }` → `{ result, game }`. |
| POST | `/api/games/:id/agent` | Built-in agent plays the current round; streams NDJSON. |
| GET | `/api/models` | Agent roster and whether the gateway key is set. |

Full docs with a Python loop are at `/agents` in the running app.

## Adding locations

Append to `data/locations.json` with `imageUrl`, `lat`, `lng`, `city`, `country`, `credit`,
and `sourceUrl`. Landscape photos at 1920px wide work best. Avoid photos whose content spells out
the place name.

## Credits

Photos: Wikimedia Commons contributors, credited on every round result. Map tiles:
© OpenStreetMap contributors. GeoSpot is an independent project and is not affiliated with
GeoGuessr AB.
