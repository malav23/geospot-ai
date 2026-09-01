"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AgentSpec } from "@/lib/agents";

type Roster = { gatewayConfigured: boolean; agents: (AgentSpec & { available: boolean })[] };

export function AgentPicker() {
  const router = useRouter();
  const [roster, setRoster] = useState<Roster | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/models").then((r) => r.json()).then(setRoster).catch(() => setError("Could not load agents."));
  }, []);

  async function start(agentId: string) {
    setStarting(agentId);
    setError(null);
    try {
      const res = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Could not start game.");
      const game = await res.json();
      router.push(`/play/${game.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start game.");
      setStarting(null);
    }
  }

  const agents = roster?.agents ?? [];

  return (
    <div>
      {roster && !roster.gatewayConfigured && (
        <p className="mb-5 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
          Model agents are locked until <code className="font-mono">AI_GATEWAY_API_KEY</code> is set in{" "}
          <code className="font-mono">.env.local</code>. Random Bot and the REST API work without it.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((a) => (
          <button
            key={a.id}
            type="button"
            disabled={!a.available || starting !== null}
            onClick={() => start(a.id)}
            className="group relative flex flex-col items-start gap-4 rounded-2xl bg-white/[0.06] p-5 text-left ring-1 ring-white/10 transition hover:bg-white/[0.1] hover:ring-white/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <div className="flex w-full items-center gap-3">
              <span
                className="display grid h-12 w-12 shrink-0 place-items-center rounded-xl text-lg not-italic"
                style={{ background: a.hue, color: "#0a0818" }}
              >
                {a.mark}
              </span>
              <div className="min-w-0">
                <div className="display text-xl not-italic leading-tight">{a.name}</div>
                <div className="text-xs font-semibold uppercase tracking-wider text-mist">{a.maker}</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-mist">{a.blurb}</p>
            <span className="display mt-auto text-sm text-lime-400">
              {starting === a.id ? "Starting…" : a.available ? "Play as this agent →" : "Needs gateway key"}
            </span>
          </button>
        ))}
        <button
          type="button"
          disabled={starting !== null}
          onClick={() => start("human")}
          className="flex flex-col items-start gap-4 rounded-2xl border-2 border-dashed border-white/15 p-5 text-left transition hover:border-white/30 hover:bg-white/[0.04] disabled:opacity-50"
        >
          <div className="display grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-lg not-italic">YOU</div>
          <div>
            <div className="display text-xl not-italic leading-tight">Play it yourself</div>
            <p className="mt-1 text-sm text-mist">Same five rounds. Drop your own pin and see how you compare.</p>
          </div>
          <span className="display mt-auto text-sm text-lime-400">{starting === "human" ? "Starting…" : "Play →"}</span>
        </button>
      </div>
      {error && <p className="mt-4 text-sm text-coral">{error}</p>}
    </div>
  );
}
