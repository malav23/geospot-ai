/* A static, animated mock of one round: photo, agent commentary, corner map. */
const LINES = [
  "Left-hand traffic, white-on-green expressway signage.",
  "Hangul on the shopfronts. Pine trees pruned in the Korean style.",
  "Low-rise hanok-adjacent buildings, speed hump. Bukchon, Seoul.",
];

export function HeroPreview() {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl ring-1 ring-white/15 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Gahoe-ro_street_Speed_hump.JPG/1920px-Gahoe-ro_street_Speed_hump.JPG"
        alt="A quiet street in Bukchon, Seoul, used as the sample round"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950/90 to-transparent" />

      <div className="glass absolute left-4 top-4 hidden divide-x divide-white/10 rounded-xl text-left sm:flex">
        {[
          ["Map", "World"],
          ["Round", "3 / 5"],
          ["Score", "9,412"],
        ].map(([k, v]) => (
          <div key={k} className="px-4 py-2">
            <div className="text-[10px] font-bold uppercase tracking-widest text-mist">{k}</div>
            <div className="display text-lg not-italic">{v}</div>
          </div>
        ))}
      </div>

      <div className="glass absolute bottom-4 left-4 hidden w-[58%] rounded-2xl p-4 text-left sm:block">
        <div className="mb-2 flex items-center gap-2">
          <span className="display grid h-7 w-7 place-items-center rounded-lg text-xs not-italic" style={{ background: "#d97757", color: "#0a0818" }}>
            CS
          </span>
          <span className="text-xs font-bold uppercase tracking-widest text-mist">Claude Sonnet 5 is looking…</span>
        </div>
        <ul className="space-y-1.5 text-[13px] leading-snug text-white/90">
          {LINES.map((l, i) => (
            <li key={l} className="rise" style={{ animationDelay: `${i * 700 + 300}ms` }}>
              <span className="mr-2 text-lime-400">•</span>
              {l}
            </li>
          ))}
        </ul>
      </div>

      <div className="absolute bottom-4 right-4 w-[36%]">
        <div
          className="aspect-[4/3] w-full rounded-xl ring-2 ring-white/60"
          style={{
            background:
              "radial-gradient(circle at 62% 40%, #8fe03c 0 5px, #fff 5px 8px, transparent 8px), linear-gradient(135deg,#dbe7f3,#c9d8ea)",
          }}
          aria-hidden="true"
        />
        <div className="btn btn-green mt-2 w-full py-2 text-sm pointer-events-none">Guess</div>
      </div>
    </div>
  );
}
