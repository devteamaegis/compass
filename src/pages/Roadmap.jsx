import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import TaskItem from "../components/TaskItem";
import "../styles/Roadmap.css";

function Roadmap() {
  const { profile, roadmap, progress, toggleInList } = useAuth();

  if (!roadmap) return null;

  const completed = profile?.completedTasks || [];

  return (
    <main className="page roadmap">
      <header className="page-head">
        <h1>Your roadmap</h1>
        <p className="sub">
          Built from your grade, goals, schedule, and what you told us is in the way.
          Change any of those and this rebuilds itself.
        </p>
      </header>

      <div className="roadmap-summary card animate-in">
        <div>
          <p className="roadmap-goal-label">Working toward</p>
          <h2>{roadmap.goal}</h2>
          <div className="tag-list" style={{ marginTop: "10px" }}>
            {roadmap.fieldLabels.map((label) => (
              <span key={label} className="tag">{label}</span>
            ))}
          </div>
        </div>

        <div className="roadmap-progress">
          <ProgressBar
            percent={progress.percent}
            label={`${progress.completed} of ${progress.total} steps done`}
            size="lg"
          />
          <p className="muted roadmap-capacity">
            <strong>~{roadmap.capacity.hours} free hours a week.</strong>{" "}
            {roadmap.capacity.message}
          </p>
        </div>
      </div>

      <div className="horizons">
        {roadmap.horizons.map((horizon, index) => (
          <section
            className="horizon card animate-in"
            key={horizon.id}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <header className="horizon-head">
              <div>
                <h2>{horizon.label}</h2>
                <p className="muted">{horizon.blurb}</p>
              </div>
              <span className="horizon-count">
                {horizon.tasks.filter((t) => completed.includes(t.id)).length}/
                {horizon.tasks.length}
              </span>
            </header>

            {horizon.tasks.length > 0 ? (
              <ul className="task-list">
                {horizon.tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    done={completed.includes(task.id)}
                    onToggle={(id) => toggleInList("completedTasks", id)}
                  />
                ))}
              </ul>
            ) : (
              <p className="muted">Nothing scheduled for this window yet.</p>
            )}
          </section>
        ))}
      </div>

      <div className="card roadmap-footer">
        <h3>This roadmap adapts</h3>
        <p className="muted">
          If your schedule changes, you pick up a job, or your goals shift, update your
          profile — Compass recalculates which steps make sense and how many to give you.
        </p>
        <Link to="/profile" className="btn btn-secondary btn-sm">Update my profile</Link>
      </div>
    </main>
  );
}

export default Roadmap;
