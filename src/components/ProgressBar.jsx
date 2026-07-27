import "../styles/components.css";

/** Animated fill; the width transition is what makes progress feel earned. */
function ProgressBar({ percent, label, size = "md" }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent || 0)));

  return (
    <div className={`progress progress-${size}`}>
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          <span className="progress-percent">{clamped}%</span>
        </div>
      )}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || "Progress"}
      >
        <div className="progress-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;
