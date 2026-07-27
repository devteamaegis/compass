import { CATEGORIES, CATEGORY_LABELS } from "../data/opportunities";
import Icon from "./Icon";
import "../styles/components.css";

const CATEGORY_ICONS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.icon]));

function gradeRange(grades) {
  if (!grades.length) return "All grades";
  const min = Math.min(...grades);
  const max = Math.max(...grades);
  return min === max ? `Grade ${min}` : `Grades ${min}–${max}`;
}

function OpportunityCard({ opportunity, saved, completed, onSave, onComplete, onDismiss }) {
  const opp = opportunity;

  return (
    <article className={`opp card card-hover ${completed ? "is-completed" : ""}`}>
      <header className="opp-head">
        <span className="opp-cat">
          <Icon name={CATEGORY_ICONS[opp.category]} size={14} />
          {CATEGORY_LABELS[opp.category]}
        </span>

        {completed && (
          <span className="tag tag-moss">
            <Icon name="Check" size={12} strokeWidth={3} /> Done
          </span>
        )}
        {!opp.eligible && !completed && (
          <span className="tag tag-outline">Not your grade yet</span>
        )}
      </header>

      <h3 className="opp-title">{opp.title}</h3>
      <p className="opp-org">{opp.org}</p>
      <p className="opp-desc">{opp.description}</p>

      {opp.reasons?.length > 0 && (
        <p className="opp-why">
          <Icon name="Sparkles" size={14} />
          <span>{opp.reasons.join(" · ")}</span>
        </p>
      )}

      <dl className="opp-meta">
        <div>
          <dt><Icon name="GraduationCap" size={13} /> Eligibility</dt>
          <dd>{gradeRange(opp.grades)}</dd>
        </div>
        <div>
          <dt><Icon name="MapPin" size={13} /> Location</dt>
          <dd>{opp.location}</dd>
        </div>
        <div>
          <dt><Icon name="Wallet" size={13} /> Cost</dt>
          <dd>{opp.cost}</dd>
        </div>
        <div>
          <dt><Icon name="Clock" size={13} /> Time</dt>
          <dd>
            ~{opp.weeklyHours} hrs/week
            {!opp.fitsSchedule && <em className="opp-warn"> · over your free hours</em>}
          </dd>
        </div>
        <div className="opp-meta-wide">
          <dt><Icon name="CalendarDays" size={13} /> Deadline</dt>
          <dd>{opp.deadline}</dd>
        </div>
      </dl>

      <div className="tag-list opp-tags">
        {opp.tags.slice(0, 4).map((tag) => (
          <span key={tag} className="tag tag-outline">{tag}</span>
        ))}
      </div>

      <footer className="opp-actions">
        {opp.url ? (
          <a className="btn btn-primary btn-sm" href={opp.url} target="_blank" rel="noopener noreferrer">
            Learn more <Icon name="ArrowUpRight" size={15} />
          </a>
        ) : (
          <span className="opp-noapply">
            <Icon name="Check" size={14} /> No application needed
          </span>
        )}

        <button
          type="button"
          className={`icon-btn ${saved ? "is-active" : ""}`}
          onClick={() => onSave(opp.id)}
          aria-pressed={saved}
          title={saved ? "Remove from saved" : "Save for later"}
        >
          <Icon name={saved ? "BookmarkCheck" : "Bookmark"} size={16} />
          <span className="sr-only">{saved ? "Saved" : "Save"}</span>
        </button>

        <button
          type="button"
          className={`icon-btn ${completed ? "is-active" : ""}`}
          onClick={() => onComplete(opp.id)}
          aria-pressed={completed}
          title={completed ? "Mark as not done" : "Mark as done"}
        >
          <Icon name="CheckCircle2" size={16} />
          <span className="sr-only">{completed ? "Mark not done" : "Mark done"}</span>
        </button>

        <button
          type="button"
          className="icon-btn opp-dismiss"
          onClick={() => onDismiss(opp.id)}
          title="Hide this and show fewer like it"
        >
          <Icon name="EyeOff" size={16} />
          <span className="sr-only">Not interested</span>
        </button>
      </footer>
    </article>
  );
}

export default OpportunityCard;
