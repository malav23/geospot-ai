"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AGENTS } from "@/lib/agents";
import type { PartialGuess } from "@/lib/agent-play";
import { formatDistance, MAX_ROUND_SCORE, type LatLng } from "@/lib/geo";
import type { PublicGame, RoundResult } from "@/lib/types";
import { Hud } from "./Hud";
import { Logo } from "./Logo";
import { AgentFeed } from "./AgentFeed";
import type { ResultPair } from "./ResultMap";

const GuessMap = dynamic(() => import("./GuessMap"), { ssr: false });
const ResultMap = dynamic(() => import("./ResultMap"), { ssr: false });

type Phase = "loading" | "round" | "result" | "finished" | "missing";
type AgentStatus = "waiting" | "thinking" | "done" | "error";

const HUMAN = { name: "You", mark: "YOU", hue: "#f9c22e" };
const EXTERNAL = { name: "External agent", mark: "EXT", hue: "#8b5cf6" };

export function GameClient({ id }: { id: string }) {
  const router = useRouter();
  const [game, setGame] = useState<PublicGame | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [pin, setPin] = useState<LatLng | null>(null);
  const [partial, setPartial] = useState<PartialGuess | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("waiting");
  const [agentError, setAgentError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startedRound = useRef<number>(-1);

  const isAgent = game?.player.kind === "agent";
  const isHuman = game?.player.kind === "human";
  const spec = isAgent ? AGENTS.find((a) => a.id === game?.player.agentId) : undefined;
  const avatar = spec ?? (isHuman ? HUMAN : EXTERNAL);

  // Load game.
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/games/${id}`)
      .then(async (r) => {
        if (r.status === 404) throw new Error("missing");
        return (await r.json()) as PublicGame;
      })
      .then((g) => {
        if (cancelled) return;
        setGame(g);
        setPhase(g.state === "finished" ? "finished" : "round");
      })
      .catch(() => !cancelled && setPhase("missing"));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Run the built-in agent once the photo is on screen.
  const runAgent = useCallback(async () => {
    setAgentStatus("thinking");
    setAgentError(null);
    try {
      const res = await fetch(`/api/games/${id}/agent`, { method: "POST" });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Agent request failed (${res.status}).`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.type === "partial") {
            setPartial(ev.guess);
            if (typeof ev.guess.lat === "number" && typeof ev.guess.lng === "number") {
              setPin({ lat: ev.guess.lat, lng: ev.guess.lng });
            }
          } else if (ev.type === "result") {
            setAgentStatus("done");
            setLastResult(ev.result);
            setGame(ev.game);
            setTimeout(() => setPhase("result"), 900);
          } else if (ev.type === "error") {
            throw new Error(ev.message);
          }
        }
      }
    } catch (e) {
      setAgentStatus("error");
      setAgentError(e instanceof Error ? e.message : "Agent failed.");
    }
  }, [id]);

  useEffect(() => {
    if (phase !== "round" || !game || !isAgent || !imgLoaded) return;
    if (startedRound.current === game.currentRound) return;
    startedRound.current = game.currentRound;
    runAgent();
  }, [phase, game, isAgent, imgLoaded, runAgent]);

  // Poll for external agents so a watcher sees their guesses land.
  useEffect(() => {
    if (phase !== "round" || !game || game.player.kind !== "external") return;
    const t = setInterval(async () => {
      const g = (await (await fetch(`/api/games/${id}`)).json()) as PublicGame;
      if (g.results.length > game.results.length) {
        setLastResult(g.results[g.results.length - 1]);
        setGame(g);
        setPhase("result");
      }
    }, 2000);
    return () => clearInterval(t);
  }, [phase, game, id]);

  async function submitHumanGuess() {
    if (!pin || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/games/${id}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pin),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setLastResult(j.result);
      setGame(j.game);
      setPhase("result");
    } catch (e) {
      setAgentError(e instanceof Error ? e.message : "Could not submit guess.");
    } finally {
      setSubmitting(false);
    }
  }

  function nextRound() {
    if (!game) return;
    setPin(null);
    setPartial(null);
    setAgentStatus("waiting");
    setAgentError(null);
    setImgLoaded(false);
    setLastResult(null);
    setPhase(game.state === "finished" ? "finished" : "round");
  }

  async function playAgain() {
    const agentId = game?.player.kind === "human" ? "human" : game?.player.agentId;
    if (!agentId) return router.push("/");
    const res = await fetch("/api/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agentId }),
    });
    const g = await res.json();
    startedRound.current = -1;
    router.push(`/play/${g.id}`);
  }

  if (phase === "missing") {
    return (
      <main className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <Logo className="mb-8" />
          <h1 className="display text-4xl">Game not found</h1>
          <p className="mt-3 text-mist">Games live in server memory and are cleared on restart.</p>
          <Link href="/" className="btn btn-green mt-8">Start a new game</Link>
        </div>
      </main>
    );
  }

  if (phase === "loading" || !game) {
    return (
      <main className="grid min-h-screen place-items-center">
        <p className="display text-2xl text-mist">Loading round…</p>
      </main>
    );
  }

  if (phase === "finished") {
    return <Summary game={game} avatar={avatar} onPlayAgain={playAgain} />;
  }

  if (phase === "result" && lastResult) {
    return (
      <RoundResultScreen
        game={game}
        result={lastResult}
        avatar={avatar}
        onNext={nextRound}
      />
    );
  }

  const roundNo = game.currentRound + 1;
  const imageUrl = game.current?.imageUrl ?? "";

  return (
    <main className="fixed inset-0 overflow-hidden bg-ink-950">
      {/* Photo: blurred cover behind, contained in front so no clue is cropped. */}
      {imageUrl && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-60" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={imageUrl}
            src={imageUrl}
            alt={`Round ${roundNo} photo`}
            onLoad={() => setImgLoaded(true)}
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
        </>
      )}

      <div className="absolute left-5 top-5 z-20 flex items-start gap-3">
        <Hud round={roundNo} total={game.totalRounds} score={game.totalScore} />
      </div>
      <div className="absolute right-5 top-5 z-20 flex items-center gap-3">
        <div className="glass flex items-center gap-2 rounded-xl px-3 py-2">
          <span className="display grid h-7 w-7 place-items-center rounded-lg text-xs not-italic" style={{ background: avatar.hue, color: "#0a0818" }}>
            {avatar.mark}
          </span>
          <span className="text-sm font-semibold">{game.player.name}</span>
        </div>
        <Link href="/" className="glass rounded-xl px-3 py-2 text-sm font-semibold text-mist hover:text-white" title="Leave game">
          ✕
        </Link>
      </div>

      {isAgent && spec && (
        <div className="absolute bottom-5 left-5 z-20">
          <AgentFeed agent={spec} partial={partial} status={agentStatus} error={agentError} />
          {agentStatus === "error" && (
            <button type="button" className="btn btn-purple mt-3 text-sm" onClick={() => runAgent()}>
              Try again
            </button>
          )}
        </div>
      )}
      {game.player.kind === "external" && (
        <div className="glass absolute bottom-5 left-5 z-20 rounded-2xl px-4 py-3 text-sm text-mist">
          Waiting for <span className="font-semibold text-white">{game.player.name}</span> to post a guess…
        </div>
      )}
      {isHuman && agentError && (
        <div className="glass absolute bottom-5 left-5 z-20 rounded-2xl px-4 py-3 text-sm text-coral">{agentError}</div>
      )}

      <GuessMap
        pin={pin}
        onPick={isHuman ? setPin : undefined}
        interactive={isHuman}
        tentative={isAgent && agentStatus === "thinking"}
        label={avatar.mark}
        hue={avatar.hue}
      >
        {isHuman ? (
          <button type="button" className="btn btn-green w-full py-3 text-sm" disabled={!pin || submitting} onClick={submitHumanGuess}>
            {pin ? (submitting ? "Scoring…" : "Guess") : "Place your pin on the map"}
          </button>
        ) : (
          <div className="btn btn-green w-full py-3 text-sm pointer-events-none" aria-disabled>
            {agentStatus === "done" ? "Guess locked in" : "Agent is guessing…"}
          </div>
        )}
      </GuessMap>
    </main>
  );
}

function ScoreBar({ score, className = "" }: { score: number; className?: string }) {
  const pct = Math.max(2, Math.round((score / MAX_ROUND_SCORE) * 100));
  return (
    <div className={`h-3 w-full overflow-hidden rounded-full bg-white/10 ${className}`}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-gold via-lime-400 to-lime-500 transition-[width] duration-1000 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function RoundResultScreen({
  game,
  result,
  avatar,
  onNext,
}: {
  game: PublicGame;
  result: RoundResult;
  avatar: { mark: string; hue: string };
  onNext: () => void;
}) {
  const last = result.index === game.totalRounds - 1;
  const pairs = useMemo<ResultPair[]>(
    () => [{ guess: result.guess, answer: result.answer, label: avatar.mark, hue: avatar.hue }],
    [result, avatar],
  );
  return (
    <main className="fixed inset-0 bg-ink-950">
      <div className="absolute inset-0 z-0 isolate">
        <ResultMap pairs={pairs} className="h-full w-full" />
      </div>
      <div className="absolute left-5 top-5 z-20">
        <Hud round={result.index + 1} total={game.totalRounds} score={game.totalScore} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-ink-950 via-ink-950/90 to-transparent pt-24">
        <div className="pointer-events-auto mx-auto flex max-w-2xl flex-col items-center px-5 pb-8 text-center">
          <p className="display rise text-5xl text-lime-400 sm:text-6xl">
            {result.score.toLocaleString("en-US")} <span className="text-3xl text-white sm:text-4xl">points</span>
          </p>
          <ScoreBar score={result.score} className="mt-4 max-w-md" />
          <p className="mt-4 text-base text-white/90">
            {game.player.kind === "human" ? "Your" : `${game.player.name}'s`} guess was{" "}
            <span className="font-bold text-white">{formatDistance(result.distanceKm)}</span> from the correct location.
          </p>
          <p className="mt-1 text-sm text-mist">
            {result.answer.city}, {result.answer.country} ·{" "}
            <a href={result.answer.sourceUrl} target="_blank" rel="noreferrer" className="underline decoration-mist/50 hover:text-white">
              photo credit
            </a>
          </p>
          {result.reasoning && (
            <details className="mt-3 max-w-xl text-left text-xs text-mist">
              <summary className="cursor-pointer text-center font-bold uppercase tracking-widest">Reasoning</summary>
              <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed">{result.reasoning}</pre>
            </details>
          )}
          <button type="button" className="btn btn-green mt-6 px-10 text-base" onClick={onNext} autoFocus>
            {last ? "View results" : "Next round"}
          </button>
        </div>
      </div>
    </main>
  );
}

function Summary({
  game,
  avatar,
  onPlayAgain,
}: {
  game: PublicGame;
  avatar: { mark: string; hue: string };
  onPlayAgain: () => void;
}) {
  const pairs = useMemo<ResultPair[]>(
    () => game.results.map((r) => ({ guess: r.guess, answer: r.answer, label: avatar.mark, hue: avatar.hue })),
    [game.results, avatar],
  );
  const max = game.totalRounds * MAX_ROUND_SCORE;
  return (
    <main className="fixed inset-0 bg-ink-950">
      <div className="absolute inset-0 z-0 isolate opacity-90">
        <ResultMap pairs={pairs} className="h-full w-full" />
      </div>
      <div className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-ink-950 via-ink-950/85 to-transparent pb-24 pt-6">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center">
          <Logo />
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-mist">Game finished · {game.player.name}</p>
          <p className="display rise mt-2 text-6xl text-lime-400 sm:text-7xl">
            {game.totalScore.toLocaleString("en-US")}
            <span className="ml-3 text-2xl text-white sm:text-3xl">/ {max.toLocaleString("en-US")}</span>
          </p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-ink-950 via-ink-950/90 to-transparent pt-20">
        <div className="mx-auto max-w-3xl px-5 pb-8">
          <ol className="glass divide-y divide-white/10 rounded-2xl">
            {game.results.map((r) => (
              <li key={r.index} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 px-4 py-3 text-sm">
                <span className="display text-lg text-mist not-italic">{r.index + 1}</span>
                <div className="min-w-0">
                  <div className="truncate font-semibold">
                    {r.answer.city}, {r.answer.country}
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <ScoreBar score={r.score} className="max-w-xs" />
                    <span className="shrink-0 text-xs text-mist">{formatDistance(r.distanceKm)}</span>
                  </div>
                </div>
                <span className="display text-xl text-lime-400 not-italic">{r.score.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn btn-green px-8" onClick={onPlayAgain}>
              Play again
            </button>
            <Link href="/" className="btn btn-ghost">
              Choose another player
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
