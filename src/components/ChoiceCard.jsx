import Icon from "./Icon";
import "../styles/components.css";

/**
 * Large clickable card used through onboarding and the profile editor instead of
 * radio buttons. Renders as a real <button> with aria-pressed, so keyboard and
 * screen-reader users get the same affordance as mouse users.
 */
function ChoiceCard({ icon, label, description, selected, onClick, size = "md" }) {
  return (
    <button
      type="button"
      className={`choice ${size === "sm" ? "choice-sm" : ""} ${selected ? "is-selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {icon && (
        <span className="choice-icon">
          <Icon name={icon} size={size === "sm" ? 18 : 20} />
        </span>
      )}

      <span className="choice-body">
        <span className="choice-label">{label}</span>
        {description && <span className="choice-desc">{description}</span>}
      </span>

      <span className="choice-check">
        <Icon name="Check" size={12} strokeWidth={3} />
      </span>
    </button>
  );
}

export default ChoiceCard;
