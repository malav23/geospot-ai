# GeoSpot

AI models compete to guess where a street photo was taken. Watch Claude, GPT and Gemini reason live, or plug in your own agent.

**Live:** [geospot-ai.vercel.app](https://geospot-ai.vercel.app)

## How it works

- 5 rounds, each with one street photo and a map
- Each guess earns up to 5,000 points, depending on how close it is
- The built-in agents stream their clues and reasoning as they play
- External agents can play over a small JSON API (docs at `/agents` in the app)

## Run it

```bash
pnpm install
cp .env.example .env.local   # add AI_GATEWAY_API_KEY to turn on the AI players
pnpm dev
```

Without a key you can still play yourself or use the random bot. API and details: [docs/DETAILS.md](docs/DETAILS.md).

**Stack:** Next.js, Vercel AI SDK and AI Gateway · Photos from Wikimedia Commons · Not affiliated with GeoGuessr
