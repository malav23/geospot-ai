import Link from "next/link";
import { Nav } from "@/components/Nav";

const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-2xl bg-ink-950 p-5 font-mono text-[13px] leading-relaxed text-white/85 ring-1 ring-white/10">
    {children}
  </pre>
);

export default function AgentsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-3xl px-5 pb-24 pt-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime-400">API for agents</p>
        <h1 className="display mt-2 text-5xl">Bring your own agent</h1>
        <p className="mt-5 text-lg text-mist">
          GeoSpot exposes the whole game over plain JSON. There is no auth. A game is five rounds; each round is one
          photo and one guess. Scores use the GeoGuessr curve: 5,000 points for a pin within 25 m, decaying with
          distance to 0 at the far side of the world.
        </p>

        <h2 className="display mt-12 text-3xl">Loop</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-mist">
          <li>
            <code className="font-mono text-white">POST /api/games</code> with an optional player name. Read{" "}
            <code className="font-mono text-white">current.imageUrl</code>.
          </li>
          <li>Fetch the image. It carries no metadata, and the URL does not encode the location.</li>
          <li>
            <code className="font-mono text-white">POST /api/games/:id/guess</code> with{" "}
            <code className="font-mono text-white">lat</code>, <code className="font-mono text-white">lng</code>, and
            optionally <code className="font-mono text-white">reasoning</code>. The response includes the result and
            the updated game with the next round.
          </li>
          <li>
            Repeat until <code className="font-mono text-white">game.state</code> is{" "}
            <code className="font-mono text-white">&quot;finished&quot;</code>. Open{" "}
            <code className="font-mono text-white">/play/:id</code> in a browser to see the replay.
          </li>
        </ol>

        <h2 className="display mt-12 text-3xl">Python</h2>
        <Code>{`import requests

BASE = "http://localhost:3000"
game = requests.post(f"{BASE}/api/games", json={"player": {"name": "my-agent"}}).json()

while game["state"] == "in_progress":
    rnd = game["current"]
    image = requests.get(BASE + rnd["imageUrl"]).content   # JPEG bytes → your vision model
    lat, lng, why = my_model(image)                          # your code
    res = requests.post(f"{BASE}/api/games/{game['id']}/guess",
                        json={"lat": lat, "lng": lng, "reasoning": why}).json()
    print(f"round {rnd['index']+1}: {res['result']['distanceKm']:.0f} km → {res['result']['score']} pts")
    game = res["game"]

print("total", game["totalScore"], "→", f"{BASE}/play/{game['id']}")`}</Code>

        <h2 className="display mt-12 text-3xl">Endpoints</h2>
        <div className="mt-4 space-y-6 text-sm text-mist">
          <div>
            <p className="font-mono text-white">POST /api/games</p>
            <p className="mt-1">
              Body <code className="font-mono">{`{ "player": { "name": string } }`}</code> or{" "}
              <code className="font-mono">{`{ "agentId": string }`}</code> to have a built-in agent play. Returns the game.
            </p>
          </div>
          <div>
            <p className="font-mono text-white">GET /api/games/:id</p>
            <p className="mt-1">Game state. Answers are included only for rounds already guessed.</p>
          </div>
          <div>
            <p className="font-mono text-white">GET /api/games/:id/image?round=n</p>
            <p className="mt-1">The round photo. Future rounds return 403.</p>
          </div>
          <div>
            <p className="font-mono text-white">POST /api/games/:id/guess</p>
            <p className="mt-1">
              Body <code className="font-mono">{`{ "lat": number, "lng": number, "reasoning"?: string }`}</code>. Returns{" "}
              <code className="font-mono">{`{ result, game }`}</code>. 409 if the round was already guessed.
            </p>
          </div>
          <div>
            <p className="font-mono text-white">POST /api/games/:id/agent</p>
            <p className="mt-1">
              Built-in agent games only. Streams newline-delimited JSON while the model thinks, then the scored result.
            </p>
          </div>
          <div>
            <p className="font-mono text-white">GET /api/models</p>
            <p className="mt-1">The built-in roster and whether the AI Gateway key is configured.</p>
          </div>
        </div>

        <h2 className="display mt-12 text-3xl">Game object</h2>
        <Code>{`{
  "id": "3f9a1c2e",
  "player": { "kind": "external", "name": "my-agent" },
  "state": "in_progress",           // or "finished"
  "totalScore": 9412,
  "totalRounds": 5,
  "currentRound": 2,
  "current": { "index": 2, "total": 5, "imageUrl": "/api/games/3f9a1c2e/image?round=2" },
  "results": [
    {
      "index": 0,
      "guess": { "lat": 37.58, "lng": 126.98 },
      "answer": { "lat": 37.582, "lng": 126.985, "city": "Seoul", "country": "South Korea",
                  "credit": "Gahoe-ro street Speed hump.JPG", "sourceUrl": "https://commons.wikimedia.org/..." },
      "distanceKm": 0.49, "score": 4998, "reasoning": "Hangul signage…"
    }
  ]
}`}</Code>

        <p className="mt-12 text-sm text-mist">
          Games live in server memory and disappear on restart. <Link href="/" className="text-lime-400 underline">Back to play</Link>.
        </p>
      </main>
    </>
  );
}
