import { fieldLabel } from "../lib/careerFields";
import Icon from "./Icon";
import "../styles/components.css";

function TaskItem({ task, done, onToggle }) {
  return (
    <li className={`task ${done ? "is-done" : ""}`}>
      <button
        type="button"
        className="task-check"
        onClick={() => onToggle(task.id)}
        aria-pressed={done}
        aria-label={done ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
      >
        {/* The tick draws itself on check — see .task-check svg path in CSS. */}
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M3.5 8.4 6.6 11.5 12.5 4.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="task-body">
        <p className="task-title">{task.title}</p>
        {task.detail && <p className="task-detail">{task.detail}</p>}

        <div className="task-meta">
          {task.field && <span className="tag tag-outline">{fieldLabel(task.field)}</span>}
          <span className="task-hours">
            <Icon name="Clock" size={13} />
            {task.hours} {task.hours === 1 ? "hour" : "hours"}
          </span>
        </div>
      </div>
    </li>
  );
}

export default TaskItem;
