import "../styles/components.css";

/** Linear progress. The width transition is what makes progress feel earned. */
function ProgressBar({ percent, label, hint, size = "md", tone = "clay" }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent || 0)));

  return (
    <div className={`progress progress-${size} progress-${tone}`}>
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
      {hint && <p className="progress-hint">{hint}</p>}
    </div>
  );
}

export default ProgressBar;
