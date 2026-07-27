import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import TaskItem from "../components/TaskItem";
import { todaysTasks } from "../lib/roadmap";
import { rankOpportunities, rankMentors, mentorReason } from "../lib/recommend";
import { CATEGORY_LABELS } from "../data/opportunities";
import "../styles/Dashboard.css";

function Dashboard() {
  const { profile, roadmap, progress, toggleInList } = useAuth();

  // Memoized because a fresh `|| []` on every render would re-run the ranking
  // below each time.
  const completed = useMemo(() => profile?.completedTasks || [], [profile]);
  const dismissed = useMemo(() => profile?.dismissedOpportunities || [], [profile]);

  // Everything below is derived from the profile, so completing a task or
  // editing the schedule updates the whole page on the next render.
  const upNext = useMemo(
    () => (roadmap ? todaysTasks(roadmap, completed, 3) : []),
    [roadmap, completed]
  );

  const topOpportunities = useMemo(
    () => rankOpportunities(profile || {}).filter((o) => !dismissed.includes(o.id)).slice(0, 3),
    [profile, dismissed]
  );

  const topMentor = useMemo(() => rankMentors(profile || {})[0], [profile]);

  if (!roadmap) return null;

  const weekTasks = roadmap.horizons.find((h) => h.id === "week")?.tasks || [];
  const later = roadmap.horizons.filter((h) => h.id !== "week");

  return (
    <main className="page dashboard">
      <header className="dash-hero card animate-in">
        <div>
          <p className="dash-eyebrow">Welcome back, {profile.firstName || "student"} 👋</p>
          <h1>{roadmap.goal}</h1>
          <p className="dash-goal-sub">
            Grade {roadmap.grade}
            {roadmap.fieldLabels.length > 0 && ` · ${roadmap.fieldLabels.join(" · ")}`}
          </p>
        </div>

        <div className="dash-progress">
          <ProgressBar
            percent={progress.percent}
            label={`${progress.completed} of ${progress.total} steps done`}
            size="lg"
          />
          <p className="dash-capacity">{roadmap.capacity.message}</p>
        </div>
      </header>

      <div className="dash-grid">
        <section className="dash-main">
          <div className="card">
            <div className="section-title">
              <h2>Do this next</h2>
              <Link to="/roadmap" className="btn btn-ghost btn-sm">Full roadmap →</Link>
            </div>

            {upNext.length > 0 ? (
              <ul className="task-list">
                {upNext.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    done={false}
                    onToggle={(id) => toggleInList("completedTasks", id)}
                  />
                ))}
              </ul>
            ) : (
              <div className="empty-state">
                <h3>Everything's checked off 🎉</h3>
                <p>Update your goals or schedule and Compass will build the next set.</p>
                <Link to="/profile" className="btn btn-secondary btn-sm">Update my profile</Link>
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-title">
              <h2>Your roadmap</h2>
              <Link to="/roadmap" className="btn btn-ghost btn-sm">View all →</Link>
            </div>

            <div className="horizon-preview">
              <div className="horizon-col">
                <h4>This Week</h4>
                <ul>
                  {weekTasks.map((task) => (
                    <li key={task.id} className={completed.includes(task.id) ? "done" : ""}>
                      {task.title}
                    </li>
                  ))}
                </ul>
              </div>

              {later.map((horizon) => (
                <div className="horizon-col" key={horizon.id}>
                  <h4>{horizon.label}</h4>
                  <ul>
                    {horizon.tasks.slice(0, 3).map((task) => (
                      <li key={task.id} className={completed.includes(task.id) ? "done" : ""}>
                        {task.title}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="dash-side">
          <div className="card">
            <div className="section-title">
              <h2>Opportunities for you</h2>
            </div>

            <ul className="mini-list">
              {topOpportunities.map((opp) => (
                <li key={opp.id}>
                  <span className="tag tag-neutral">{CATEGORY_LABELS[opp.category]}</span>
                  <p className="mini-title">{opp.title}</p>
                  <p className="mini-meta">{opp.deadline}</p>
                </li>
              ))}
            </ul>

            <Link to="/opportunities" className="btn btn-secondary btn-block btn-sm">
              View all opportunities
            </Link>
          </div>

          {topMentor && (
            <div className="card">
              <div className="section-title">
                <h2>Mentor match</h2>
              </div>

              <p className="mini-title">{topMentor.name}</p>
              <p className="mini-meta">{topMentor.role}</p>
              <p className="mentor-preview-reason">{mentorReason(topMentor)}</p>

              <Link to="/mentors" className="btn btn-secondary btn-block btn-sm">
                View all mentors
              </Link>
            </div>
          )}

          <div className="card dash-nudge">
            <h4>Changed something?</h4>
            <p className="muted">
              Update your schedule, goals, or barriers and Compass rebuilds your roadmap
              and recommendations right away.
            </p>
            <Link to="/profile" className="btn btn-ghost btn-sm">Edit my profile →</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Dashboard;
