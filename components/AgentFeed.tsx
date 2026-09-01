import type { AgentSpec } from "@/lib/agents";
import type { PartialGuess } from "@/lib/agent-play";

type Props = {
  agent: Pick<AgentSpec, "name" | "mark" | "hue">;
  partial: PartialGuess | null;
  status: "waiting" | "thinking" | "done" | "error";
  error?: string | null;
};

/** The agent's live commentary while it studies the round. */
export function AgentFeed({ agent, partial, status, error }: Props) {
  const clues = partial?.clues?.filter(Boolean) ?? [];
  const headline =
    status === "waiting"
      ? "is loading the photo…"
      : status === "thinking"
        ? "is looking…"
        : status === "error"
          ? "hit a problem"
          : "has guessed";

  return (
    <div className="glass w-[min(520px,calc(100vw-2.5rem))] rounded-2xl p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="display grid h-7 w-7 place-items-center rounded-lg text-xs not-italic" style={{ background: agent.hue, color: "#0a0818" }}>
          {agent.mark}
        </span>
        <span className="text-xs font-bold uppercase tracking-widest text-mist">
          {agent.name} {headline}
        </span>
      </div>
      {error ? (
        <p className="text-sm text-coral">{error}</p>
      ) : (
        <div className="max-h-[38vh] overflow-y-auto pr-1 text-[13.5px] leading-snug text-white/90">
          {clues.length === 0 && status !== "done" && <p className="caret text-mist">Studying the frame</p>}
          <ul className="space-y-1.5">
            {clues.map((c, i) => (
              <li key={i} className="rise">
                <span className="mr-2 text-lime-400">•</span>
                {c}
              </li>
            ))}
          </ul>
          {partial?.reasoning && <p className={`rise mt-3 text-white/80 ${status === "thinking" && !partial.place ? "caret" : ""}`}>{partial.reasoning}</p>}
          {partial?.place && (
            <p className="rise mt-3 font-semibold">
              <span className="text-lime-400">Pin:</span> {partial.place}
              {partial.confidence && <span className="ml-2 text-xs font-bold uppercase tracking-widest text-mist">{partial.confidence} confidence</span>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
