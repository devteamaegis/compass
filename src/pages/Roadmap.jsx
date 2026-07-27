import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import TaskItem from "../components/TaskItem";
import HorizonGlyph from "../components/art/HorizonGlyph";
import Icon from "../components/Icon";
import { stagger } from "../lib/motion";
import "../styles/Roadmap.css";

function Roadmap() {
  const { profile, roadmap, progress, toggleInList } = useAuth();

  if (!roadmap) return null;

  const completed = profile?.completedTasks || [];

  return (
    <main className="page roadmap">
      <header className="page-head">
        <span className="eyebrow">Your plan</span>
        <h1>{roadmap.goal}</h1>
        <p className="lead">
          Built from your grade, goals, schedule, and what you told us is in the way.
          Change any of those and this rebuilds itself.
        </p>
      </header>

      <div className="roadmap-summary card animate-rise">
        <div className="roadmap-summary-main">
          <div className="tag-list">
            {roadmap.fieldLabels.map((label) => (
              <span key={label} className="tag tag-clay">{label}</span>
            ))}
          </div>
          <p className="roadmap-capacity">
            <Icon name="Clock" size={16} />
            <span>
              <strong>~{roadmap.capacity.hours} free hours a week.</strong>{" "}
              {roadmap.capacity.message}
            </span>
          </p>
        </div>

        <div className="roadmap-summary-progress">
          <ProgressBar
            percent={progress.percent}
            label={`${progress.completed} of ${progress.total} steps done`}
            size="lg"
          />
        </div>
      </div>

      {/* A vertical timeline rather than four equal cards — the horizons are a
          sequence, and the layout should say so. */}
      <ol className="timeline">
        {roadmap.horizons.map((horizon, index) => {
          const doneCount = horizon.tasks.filter((t) => completed.includes(t.id)).length;
          const allDone = horizon.tasks.length > 0 && doneCount === horizon.tasks.length;

          return (
            <li
              className={`horizon reveal is-visible ${allDone ? "is-complete" : ""}`}
              key={horizon.id}
              style={stagger(index, 80)}
            >
              <div className="horizon-marker">
                <span className="horizon-glyph">
                  <HorizonGlyph horizon={horizon.id} size={28} />
                </span>
              </div>

              <div className="horizon-body card">
                <header className="horizon-head">
                  <div>
                    <h2>{horizon.label}</h2>
                    <p className="muted">{horizon.blurb}</p>
                  </div>
                  <span className={`horizon-count ${allDone ? "is-complete" : ""}`}>
                    {allDone && <Icon name="Check" size={13} strokeWidth={3} />}
                    {doneCount}/{horizon.tasks.length}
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
              </div>
            </li>
          );
        })}
      </ol>

      <div className="card card-sunk roadmap-footer">
        <Icon name="Route" size={22} />
        <h3>This roadmap adapts</h3>
        <p className="muted">
          If your schedule changes, you pick up a job, or your goals shift, update your
          profile — Compass recalculates which steps make sense and how many to give you.
        </p>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          Update my profile <Icon name="ArrowRight" size={15} />
        </Link>
      </div>
    </main>
  );
}

export default Roadmap;
