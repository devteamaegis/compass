import "../styles/components.css";

/**
 * Large clickable card used throughout onboarding instead of radio buttons.
 * Renders as a real <button> so keyboard and screen reader users get the same
 * affordance the mouse users get.
 */
function ChoiceCard({ icon, label, description, selected, onClick, size = "md" }) {
  return (
    <button
      type="button"
      className={`choice-card choice-${size} ${selected ? "selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {icon && <span className="choice-icon" aria-hidden="true">{icon}</span>}
      <span className="choice-body">
        <span className="choice-label">{label}</span>
        {description && <span className="choice-desc">{description}</span>}
      </span>
      <span className="choice-check" aria-hidden="true">✓</span>
    </button>
  );
}

export default ChoiceCard;
