import { CATEGORY_LABELS, CATEGORIES } from "../data/opportunities";
import "../styles/components.css";

const ICONS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.icon]));

function gradeRange(grades) {
  if (!grades.length) return "All grades";
  const min = Math.min(...grades);
  const max = Math.max(...grades);
  return min === max ? `Grade ${min}` : `Grades ${min}–${max}`;
}

function OpportunityCard({ opportunity, saved, completed, onSave, onComplete, onDismiss }) {
  const opp = opportunity;

  return (
    <article className={`opp-card card card-hover ${completed ? "is-completed" : ""}`}>
      <header className="opp-head">
        <span className="tag">
          <span aria-hidden="true">{ICONS[opp.category]}</span>
          {CATEGORY_LABELS[opp.category]}
        </span>
        {!opp.eligible && <span className="tag tag-neutral">Not your grade yet</span>}
        {completed && <span className="tag tag-green">Completed</span>}
      </header>

      <h3 className="opp-title">{opp.title}</h3>
      <p className="opp-org">{opp.org}</p>
      <p className="opp-desc">{opp.description}</p>

      {opp.reasons?.length > 0 && (
        <p className="opp-reason">
          <span aria-hidden="true">✨</span> {opp.reasons.join(" · ")}
        </p>
      )}

      <dl className="opp-meta">
        <div>
          <dt>Eligibility</dt>
          <dd>{gradeRange(opp.grades)}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{opp.location}</dd>
        </div>
        <div>
          <dt>Cost</dt>
          <dd>{opp.cost}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>
            ~{opp.weeklyHours} hrs/week
            {!opp.fitsSchedule && <span className="opp-warn"> · more than you have free</span>}
          </dd>
        </div>
        <div className="opp-meta-wide">
          <dt>Deadline</dt>
          <dd>{opp.deadline}</dd>
        </div>
      </dl>

      <div className="tag-list opp-tags">
        {opp.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="tag tag-neutral">{tag}</span>
        ))}
      </div>

      <footer className="opp-actions">
        {opp.url ? (
          <a
            className="btn btn-primary btn-sm"
            href={opp.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn more ↗
          </a>
        ) : (
          <span className="btn btn-secondary btn-sm" aria-disabled="true">
            No application needed
          </span>
        )}

        <button
          type="button"
          className={`btn btn-sm ${saved ? "btn-primary" : "btn-secondary"}`}
          onClick={() => onSave(opp.id)}
        >
          {saved ? "★ Saved" : "☆ Save"}
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => onComplete(opp.id)}
        >
          {completed ? "Undo" : "Mark done"}
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm opp-dismiss"
          onClick={() => onDismiss(opp.id)}
          title="Hide this and show fewer like it"
        >
          Not interested
        </button>
      </footer>
    </article>
  );
}

export default OpportunityCard;
