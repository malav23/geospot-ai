export function Hud({ round, total, score }: { round: number; total: number; score: number }) {
  const cells: [string, string][] = [
    ["Map", "World"],
    ["Round", `${round} / ${total}`],
    ["Score", score.toLocaleString("en-US")],
  ];
  return (
    <div className="glass flex divide-x divide-white/10 rounded-xl">
      {cells.map(([k, v]) => (
        <div key={k} className="px-4 py-2 sm:px-5">
          <div className="text-[10px] font-bold uppercase tracking-widest text-mist">{k}</div>
          <div className="display text-xl not-italic sm:text-2xl">{v}</div>
        </div>
      ))}
    </div>
  );
}
