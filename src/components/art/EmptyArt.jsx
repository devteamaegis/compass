/**
 * Empty-state illustrations. Line art on the same grid and stroke weight as the
 * icon set, so they read as part of one family rather than clip art.
 */

const STROKE = { stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };

function Frame({ size, children }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 100 72" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** Nothing saved yet — an open folder with a single drifting bookmark. */
function NothingSaved({ size = 132 }) {
  return (
    <Frame size={size}>
      <path d="M18 56V26a3 3 0 0 1 3-3h13l5 6h22a3 3 0 0 1 3 3v24" {...STROKE} opacity="0.4" />
      <path d="M14 56h58l6-19H20l-6 19Z" {...STROKE} opacity="0.55" />
      <path d="M69 12v17l6-4 6 4V12a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2Z" {...STROKE} />
      <circle cx="88" cy="24" r="1.6" fill="currentColor" opacity="0.4" />
      <circle cx="83" cy="38" r="1.1" fill="currentColor" opacity="0.28" />
    </Frame>
  );
}

/** Everything done — a flag planted at the summit of the roadmap arc. */
function AllDone({ size = 132 }) {
  return (
    <Frame size={size}>
      <path d="M10 60h80" {...STROKE} opacity="0.28" />
      <path d="M14 60c8-30 26-44 48-44" {...STROKE} strokeDasharray="4 5" opacity="0.5" />
      <path d="M62 60V13" {...STROKE} />
      <path d="M62 16h20l-5 7 5 7H62" {...STROKE} />
      <circle cx="62" cy="60" r="2.4" fill="currentColor" />
      <circle cx="30" cy="45" r="1.5" fill="currentColor" opacity="0.4" />
      <circle cx="44" cy="32" r="1.5" fill="currentColor" opacity="0.4" />
      <path d="M20 22l1.6 4 4 1.6-4 1.6L20 33l-1.6-3.8-4-1.6 4-1.6L20 22Z" {...STROKE} opacity="0.45" />
    </Frame>
  );
}

/** No search results — a spyglass over an empty horizon. */
function NoResults({ size = 132 }) {
  return (
    <Frame size={size}>
      <path d="M12 52h76" {...STROKE} opacity="0.28" />
      <circle cx="44" cy="30" r="17" {...STROKE} />
      <path d="M56.5 42.5 72 58" {...STROKE} />
      <path d="M34 30h20" {...STROKE} opacity="0.4" />
      <circle cx="78" cy="20" r="1.4" fill="currentColor" opacity="0.35" />
      <circle cx="86" cy="34" r="1.1" fill="currentColor" opacity="0.25" />
      <circle cx="16" cy="26" r="1.2" fill="currentColor" opacity="0.3" />
    </Frame>
  );
}

const ART = { saved: NothingSaved, done: AllDone, results: NoResults };

function EmptyArt({ variant = "results", size = 132, className = "" }) {
  const Art = ART[variant] || NoResults;
  return (
    <div className={className} style={{ color: "var(--ink-4)" }}>
      <Art size={size} />
    </div>
  );
}

export default EmptyArt;
