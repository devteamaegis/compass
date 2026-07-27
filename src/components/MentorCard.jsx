import { fieldLabel } from "../lib/careerFields";
import { mentorReason } from "../lib/recommend";
import Icon from "./Icon";
import "../styles/components.css";

/**
 * Monogram avatar. These are illustrative MVP profiles, so rather than a stock
 * photo of a real person who has not agreed to appear here, each mentor gets a
 * deterministic geometric mark: initials over a warm two-tone field, with the
 * hue derived from their id so it is stable across sessions.
 */
// Explicit hues drawn from the brand ramp rather than a formula — an even sweep
// spends most of its range in yellow-green, which is nowhere in this palette.
const MONOGRAM_HUES = [14, 26, 38, 152, 8];

function Monogram({ id, name }) {
  const seed = [...id].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue = MONOGRAM_HUES[seed % MONOGRAM_HUES.length];
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2);

  return (
    <span
      className="monogram"
      style={{
        "--mono-a": `hsl(${hue} 42% 42%)`,
        "--mono-b": `hsl(${hue} 46% 26%)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 56 56" className="monogram-bg" focusable="false">
        <circle cx="28" cy="28" r="27" fill="var(--mono-a)" />
        <path d="M28 1a27 27 0 0 1 0 54Z" fill="var(--mono-b)" opacity="0.55" />
        <circle cx="28" cy="28" r="20.5" fill="none" stroke="#fff" strokeWidth="0.9" opacity="0.28" />
      </svg>
      <span className="monogram-text">{initials}</span>
    </span>
  );
}

function MentorCard({ mentor, onRequest, requested }) {
  return (
    <article className="mentor card card-hover">
      <header className="mentor-head">
        <Monogram id={mentor.id} name={mentor.name} />
        <div>
          <h3>{mentor.name}</h3>
          <p className="mentor-role">{mentor.role}</p>
        </div>
      </header>

      <p className="mentor-why">
        <Icon name="Sparkles" size={14} />
        <span>{mentorReason(mentor)}</span>
      </p>

      {mentor.shared.length > 0 && (
        <div className="tag-list">
          {mentor.shared.map((item) => (
            <span key={item} className="tag tag-gold">{item}</span>
          ))}
        </div>
      )}

      <blockquote className="mentor-story">
        <Icon name="Quote" size={18} className="mentor-quote-mark" />
        {mentor.story}
      </blockquote>

      <p className="mentor-advice">
        <strong>Their advice</strong>
        {mentor.advice}
      </p>

      <dl className="mentor-meta">
        <div>
          <dt><Icon name="Target" size={13} /> Field</dt>
          <dd>{mentor.fields.map(fieldLabel).join(", ")}</dd>
        </div>
        <div>
          <dt><Icon name="Languages" size={13} /> Languages</dt>
          <dd>{mentor.languages.join(", ")}</dd>
        </div>
        <div>
          <dt><Icon name="School" size={13} /> Education</dt>
          <dd>{mentor.education}</dd>
        </div>
      </dl>

      <button
        type="button"
        className={`btn btn-block btn-sm ${requested ? "btn-secondary" : "btn-primary"}`}
        onClick={() => onRequest(mentor.id)}
        aria-pressed={requested}
      >
        {requested ? (
          <>
            <Icon name="Check" size={15} strokeWidth={2.5} /> Introduction requested
          </>
        ) : (
          <>
            Request an introduction <Icon name="ArrowRight" size={15} />
          </>
        )}
      </button>
    </article>
  );
}

export default MentorCard;
