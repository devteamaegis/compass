/**
 * Compass rose — the brand mark, replacing the 🧭 emoji.
 *
 * Drawn on a 32-unit grid: a four-point star whose north arm is filled clay and
 * whose remaining arms are outlined, so the mark reads as *oriented* even at
 * 20px. The ring is deliberately open at the cardinal points, which keeps the
 * silhouette legible when it shrinks.
 */
function CompassRose({ size = 32, className = "", spin = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g className={spin ? "rose-ring" : undefined} style={{ transformOrigin: "16px 16px" }}>
        {/* Open ring — four arcs with gaps at the cardinals. */}
        <path
          d="M16 2.6a13.4 13.4 0 0 1 13.4 13.4M29.4 16A13.4 13.4 0 0 1 16 29.4M16 29.4A13.4 13.4 0 0 1 2.6 16M2.6 16A13.4 13.4 0 0 1 16 2.6"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="14 5.5"
          opacity="0.42"
        />
      </g>

      {/* Diagonal arms, outlined. */}
      <path
        d="M16 16 22.9 9.1 20.4 18.4 16 16ZM16 16 9.1 22.9 11.6 13.6 16 16Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
        opacity="0.45"
      />

      {/* North–south needle. North filled, south hollow — the orientation cue. */}
      <path d="M16 4.4 19.5 16 16 16 12.5 16 16 4.4Z" fill="currentColor" />
      <path
        d="M16 27.6 12.5 16 16 16 19.5 16 16 27.6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      <circle cx="16" cy="16" r="1.55" fill="currentColor" />
    </svg>
  );
}

export default CompassRose;
