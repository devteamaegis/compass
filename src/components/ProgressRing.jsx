import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../lib/motion";
import "../styles/components.css";

/**
 * Circular progress. Sweeps from zero on mount via stroke-dashoffset, which
 * makes arriving at the dashboard feel like the number was measured rather than
 * printed. Jumps straight to the value under reduced motion.
 */
function ProgressRing({ percent, size = 132, stroke = 9, label, sublabel }) {
  const target = Math.max(0, Math.min(100, Math.round(percent || 0)));
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? target : 0));

  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    // One frame at zero so the browser has a value to transition *from*. Under
    // reduced motion the CSS transition is already neutralised, so the same
    // path lands instantly.
    const raf = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true" focusable="false">
        <circle
          className="ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (shown / 100) * circumference}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>

      <div className="ring-center">
        <span className="ring-value">
          {target}
          <span className="ring-unit">%</span>
        </span>
        {label && <span className="ring-label">{label}</span>}
      </div>

      {sublabel && <span className="sr-only">{sublabel}</span>}
    </div>
  );
}

export default ProgressRing;
