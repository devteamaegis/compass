import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressRing from "../components/ProgressRing";
import TaskItem from "../components/TaskItem";
import HorizonGlyph from "../components/art/HorizonGlyph";
import EmptyArt from "../components/art/EmptyArt";
import Icon from "../components/Icon";
import { todaysTasks } from "../lib/roadmap";
import { rankOpportunities, rankMentors, mentorReason } from "../lib/recommend";
import { CATEGORIES, CATEGORY_LABELS } from "../data/opportunities";
import { stagger } from "../lib/motion";
import "../styles/Dashboard.css";

const CATEGORY_ICONS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.icon]));

function Dashboard() {
  const { profile, roadmap, progress, toggleInList } = useAuth();

  // Memoized because a fresh `|| []` on every render would re-run the ranking
  // below each time.
  const completed = useMemo(() => profile?.completedTasks || [], [profile]);
  const dismissed = useMemo(() => profile?.dismissedOpportunities || [], [profile]);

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

  return (
    <main className="page dashboard">
      {/* Umber banner — the one heavy surface on the page, so the goal and the
          number read as the headline rather than another card. */}
      <header className="dash-hero inverse animate-rise">
        <div className="dash-hero-copy">
          <span className="eyebrow">Welcome back, {profile.firstName || "student"}</span>
          <h1>{roadmap.goal}</h1>
          <p className="dash-goal-sub">
            Grade {roadmap.grade}
            {roadmap.fieldLabels.length > 0 && ` · ${roadmap.fieldLabels.join(" · ")}`}
          </p>
          <p className="dash-capacity">
            <Icon name="Clock" size={15} />
            <span>{roadmap.capacity.message}</span>
          </p>
        </div>

        <div className="dash-hero-ring">
          <ProgressRing percent={progress.percent} label="complete" size={138} />
          <p className="dash-ring-caption">
            {progress.completed} of {progress.total} steps
          </p>
        </div>
      </header>

      <div className="dash-grid">
        <section className="dash-main">
          <div className="card">
            <div className="section-title">
              <h2>Do this next</h2>
              <Link to="/roadmap" className="btn btn-ghost btn-sm">
                Full roadmap <Icon name="ArrowRight" size={15} />
              </Link>
            </div>

            {upNext.length > 0 ? (
              <ul className="task-list">
                {upNext.map((task, index) => (
                  <div key={task.id} className="reveal is-visible" style={stagger(index)}>
                    <TaskItem
                      task={task}
                      done={false}
                      onToggle={(id) => toggleInList("completedTasks", id)}
                    />
                  </div>
                ))}
              </ul>
            ) : (
              <div className="empty-state">
                <EmptyArt variant="done" size={124} />
                <h3>Everything's checked off</h3>
                <p>Update your goals or schedule and Compass will build the next set.</p>
                <Link to="/profile" className="btn btn-secondary btn-sm">Update my profile</Link>
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-title">
              <h2>Your roadmap</h2>
              <Link to="/roadmap" className="btn btn-ghost btn-sm">
                View all <Icon name="ArrowRight" size={15} />
              </Link>
            </div>

            <div className="horizon-preview">
              {roadmap.horizons.map((horizon, index) => (
                <div className="horizon-col reveal is-visible" key={horizon.id} style={stagger(index, 70)}>
                  <header>
                    <HorizonGlyph horizon={horizon.id} size={24} />
                    <h4>{horizon.label}</h4>
                  </header>
                  <ul>
                    {horizon.tasks.slice(0, 3).map((task) => (
                      <li key={task.id} className={completed.includes(task.id) ? "is-done" : ""}>
                        {task.title}
                      </li>
                    ))}
                    {horizon.tasks.length === 0 && <li className="is-empty">Nothing yet</li>}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="dash-side">
          <div className="card">
            <div className="section-title">
              <h3>Opportunities for you</h3>
            </div>

            <ul className="mini-list">
              {topOpportunities.map((opp) => (
                <li key={opp.id}>
                  <span className="mini-cat">
                    <Icon name={CATEGORY_ICONS[opp.category]} size={13} />
                    {CATEGORY_LABELS[opp.category]}
                  </span>
                  <p className="mini-title">{opp.title}</p>
                  <p className="mini-meta">
                    <Icon name="CalendarDays" size={12} /> {opp.deadline}
                  </p>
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
                <h3>Mentor match</h3>
              </div>

              <p className="mini-title">{topMentor.name}</p>
              <p className="mini-meta">{topMentor.role}</p>
              <p className="mentor-why">
                <Icon name="Sparkles" size={14} />
                <span>{mentorReason(topMentor)}</span>
              </p>

              <Link to="/mentors" className="btn btn-secondary btn-block btn-sm">
                View all mentors
              </Link>
            </div>
          )}

          <div className="card card-sunk dash-nudge">
            <h4>Changed something?</h4>
            <p className="muted">
              Update your schedule, goals, or barriers and Compass rebuilds your roadmap
              and recommendations right away.
            </p>
            <Link to="/profile" className="btn btn-ghost btn-sm">
              Edit my profile <Icon name="ArrowRight" size={15} />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Dashboard;
