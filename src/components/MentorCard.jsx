import { fieldLabel } from "../lib/careerFields";
import { mentorReason } from "../lib/recommend";
import "../styles/components.css";

/**
 * Deterministic avatar. These are illustrative MVP profiles, so we render
 * initials on a generated gradient rather than a stock photo of a real person
 * who has not agreed to appear here.
 */
function avatarStyle(id) {
  const hue = [...id].reduce((acc, char) => acc + char.charCodeAt(0), 0) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue} 45% 42%), hsl(${(hue + 40) % 360} 50% 32%))`,
  };
}

function initials(name) {
  return name.split(" ").map((part) => part[0]).join("").slice(0, 2);
}

function MentorCard({ mentor, onRequest, requested }) {
  return (
    <article className="mentor-card card card-hover">
      <header className="mentor-head">
        <div className="mentor-avatar" style={avatarStyle(mentor.id)} aria-hidden="true">
          {initials(mentor.name)}
        </div>
        <div>
          <h3>{mentor.name}</h3>
          <p className="mentor-role">{mentor.role}</p>
        </div>
      </header>

      <p className="mentor-reason">
        <span aria-hidden="true">🤝</span> {mentorReason(mentor)}
      </p>

      {mentor.shared.length > 0 && (
        <div className="tag-list">
          {mentor.shared.map((item) => (
            <span key={item} className="tag tag-amber">{item}</span>
          ))}
        </div>
      )}

      <blockquote className="mentor-story">{mentor.story}</blockquote>

      <p className="mentor-advice">
        <strong>Their advice:</strong> {mentor.advice}
      </p>

      <dl className="mentor-meta">
        <div>
          <dt>Field</dt>
          <dd>{mentor.fields.map(fieldLabel).join(", ")}</dd>
        </div>
        <div>
          <dt>Languages</dt>
          <dd>{mentor.languages.join(", ")}</dd>
        </div>
        <div>
          <dt>Education</dt>
          <dd>{mentor.education}</dd>
        </div>
      </dl>

      <button
        type="button"
        className={`btn btn-block btn-sm ${requested ? "btn-secondary" : "btn-primary"}`}
        onClick={() => onRequest(mentor.id)}
      >
        {requested ? "✓ Introduction requested" : "Request an introduction"}
      </button>
    </article>
  );
}

export default MentorCard;
