/**
 * Four time-horizon glyphs, drawn as one system rather than four unrelated icons.
 *
 * Each is an arc on the same 24-unit grid; the arc widens and the marks along it
 * multiply as the horizon lengthens. Read left to right they show a plan opening
 * up — week is a single near point, year is a full sweep.
 */

const ARCS = {
  // [arc path, tick positions along it]
  week: {
    path: "M4 17.5a8 8 0 0 1 16 0",
    ticks: [[12, 9.5]],
    sweep: 0.28,
  },
  month: {
    path: "M3 18.5a9 9 0 0 1 18 0",
    ticks: [[8.4, 11.6], [15.6, 11.6]],
    sweep: 0.5,
  },
  semester: {
    path: "M2.5 19a9.5 9.5 0 0 1 19 0",
    ticks: [[6.6, 13.4], [12, 9.9], [17.4, 13.4]],
    sweep: 0.75,
  },
  year: {
    path: "M2 19.5a10 10 0 0 1 20 0",
    ticks: [[5.4, 14.6], [9.4, 10.9], [14.6, 10.9], [18.6, 14.6]],
    sweep: 1,
  },
};

function HorizonGlyph({ horizon = "week", size = 26, className = "" }) {
  const spec = ARCS[horizon] || ARCS.week;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Ground line — constant across all four, the shared baseline. */}
      <path d="M2 19.5h20" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.22" />

      {/* The arc itself, drawn proportionally to the horizon length. */}
      <path
        d={spec.path}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - spec.sweep}
      />

      {spec.ticks.map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={index === 0 ? 1.9 : 1.35}
          fill="currentColor"
          opacity={index === 0 ? 1 : 0.55}
        />
      ))}

      {/* Origin marker — where the student is standing now. */}
      <circle cx="2" cy="19.5" r="1.6" fill="currentColor" />
    </svg>
  );
}

export default HorizonGlyph;
