import { fieldLabel } from "../lib/careerFields";
import "../styles/components.css";

function TaskItem({ task, done, onToggle }) {
  return (
    <li className={`task ${done ? "done" : ""}`}>
      <button
        type="button"
        className="task-check"
        onClick={() => onToggle(task.id)}
        aria-pressed={done}
        aria-label={done ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`}
      >
        <span aria-hidden="true">✓</span>
      </button>

      <div className="task-body">
        <p className="task-title">{task.title}</p>
        {task.detail && <p className="task-detail">{task.detail}</p>}
        <div className="task-meta">
          {task.field && <span className="tag tag-neutral">{fieldLabel(task.field)}</span>}
          <span className="task-hours">
            ~{task.hours} {task.hours === 1 ? "hour" : "hours"}
          </span>
        </div>
      </div>
    </li>
  );
}

export default TaskItem;
