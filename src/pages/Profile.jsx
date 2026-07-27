import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ChoiceCard from "../components/ChoiceCard";
import { CAREER_FIELDS, fieldLabel } from "../lib/careerFields";
import { SCHEDULE_FIELDS, weeklyFreeHours } from "../lib/capacity";
import { isFirebaseConfigured } from "../firebase/firebase";
import "../styles/Profile.css";

const BARRIERS = [
  { id: "first_gen", label: "First-generation student" },
  { id: "care_siblings", label: "I care for siblings" },
  { id: "transportation", label: "Transportation is hard" },
  { id: "financial", label: "Financial concerns" },
  { id: "limited_counselor", label: "Limited counselor access" },
  { id: "other", label: "Something else" },
];

const GRADES = ["9", "10", "11", "12"];

function Profile() {
  const navigate = useNavigate();
  const { user, profile, progress, updateProfile, signOut } = useAuth();

  const [draft, setDraft] = useState(() => ({ ...profile }));
  const [status, setStatus] = useState("idle");

  const set = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setStatus("dirty");
  };

  const toggle = (field, value) => {
    const current = draft[field] || [];
    set(field, current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  };

  const setSchedule = (field, value) => {
    setDraft((prev) => ({ ...prev, schedule: { ...prev.schedule, [field]: value } }));
    setStatus("dirty");
  };

  const handleSave = async () => {
    setStatus("saving");
    try {
      // Roadmap and recommendations are derived from the profile, so saving here
      // is all it takes for every other screen to update.
      await updateProfile({ ...draft, interests: draft.careerGoals });
      setStatus("saved");
    } catch (err) {
      console.error("[Compass] Profile save failed:", err);
      setStatus("error");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (!profile) return null;

  const freeHours = weeklyFreeHours(draft);

  return (
    <main className="page profile">
      <header className="page-head">
        <h1>Your profile</h1>
        <p className="sub">
          Everything Compass knows about you. Change anything here and your roadmap,
          opportunities, and mentor matches update immediately.
        </p>
      </header>

      <div className="profile-layout">
        <aside className="profile-summary card">
          <div className="profile-avatar" aria-hidden="true">
            {(draft.firstName?.[0] || "") + (draft.lastName?.[0] || "")}
          </div>
          <h2>{draft.firstName} {draft.lastName}</h2>
          <p className="muted">{user?.email}</p>

          <dl className="profile-stats">
            <div>
              <dt>Grade</dt>
              <dd>{draft.grade || "—"}</dd>
            </div>
            <div>
              <dt>School</dt>
              <dd>{draft.school || "—"}</dd>
            </div>
            <div>
              <dt>Free time</dt>
              <dd>~{freeHours} hrs/week</dd>
            </div>
            <div>
              <dt>Roadmap</dt>
              <dd>{progress?.percent ?? 0}% complete</dd>
            </div>
          </dl>

          {draft.careerGoals?.length > 0 && (
            <div className="tag-list">
              {draft.careerGoals.map((id) => (
                <span key={id} className="tag">{fieldLabel(id)}</span>
              ))}
            </div>
          )}

          <button type="button" className="btn btn-secondary btn-block btn-sm" onClick={handleSignOut}>
            Sign out
          </button>

          {!isFirebaseConfigured && (
            <p className="hint">
              Demo mode — this profile lives in your browser only.
            </p>
          )}
        </aside>

        <div className="profile-form">
          <section className="card">
            <h2>Basics</h2>

            <div className="field-row">
              <div className="field">
                <label htmlFor="p-first">First name</label>
                <input
                  id="p-first"
                  className="input"
                  value={draft.firstName || ""}
                  onChange={(e) => set("firstName", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="p-last">Last name</label>
                <input
                  id="p-last"
                  className="input"
                  value={draft.lastName || ""}
                  onChange={(e) => set("lastName", e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Grade</label>
              <div className="chip-row">
                {GRADES.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    className={`chip ${draft.grade === grade ? "is-selected" : ""}`}
                    onClick={() => set("grade", grade)}
                  >
                    {grade}th
                  </button>
                ))}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="p-school">School</label>
                <input
                  id="p-school"
                  className="input"
                  value={draft.school || ""}
                  onChange={(e) => set("school", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="p-state">State</label>
                <input
                  id="p-state"
                  className="input"
                  value={draft.state || ""}
                  onChange={(e) => set("state", e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Goals</h2>

            <div className="field">
              <label htmlFor="p-dream">Dream job</label>
              <input
                id="p-dream"
                className="input"
                placeholder="e.g. Environmental engineer"
                value={draft.dreamJob || ""}
                onChange={(e) => set("dreamJob", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Fields you're interested in</label>
              <div className="choice-grid">
                {CAREER_FIELDS.map((field) => (
                  <ChoiceCard
                    key={field.id}
                    icon={field.icon}
                    label={field.label}
                    selected={(draft.careerGoals || []).includes(field.id)}
                    onClick={() => toggle("careerGoals", field.id)}
                    size="sm"
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Your week</h2>
            <p className="muted" style={{ marginBottom: "16px" }}>
              Compass sizes your roadmap to what's left after everything here.
            </p>

            {SCHEDULE_FIELDS.map((field) => (
              <div className="field" key={field.id}>
                <label htmlFor={`p-${field.id}`}>{field.label}</label>
                <input
                  id={`p-${field.id}`}
                  className="input"
                  placeholder={field.placeholder}
                  value={draft.schedule?.[field.id] || ""}
                  onChange={(e) => setSchedule(field.id, e.target.value)}
                />
              </div>
            ))}
          </section>

          <section className="card">
            <h2>What's in the way</h2>
            <p className="muted" style={{ marginBottom: "16px" }}>
              Private. Used to find programs built for your situation.
            </p>

            <div className="choice-grid">
              {BARRIERS.map((barrier) => (
                <ChoiceCard
                  key={barrier.id}
                  label={barrier.label}
                  selected={(draft.barriers || []).includes(barrier.id)}
                  onClick={() => toggle("barriers", barrier.id)}
                  size="sm"
                />
              ))}
            </div>

            {(draft.barriers || []).includes("other") && (
              <div className="field" style={{ marginTop: "16px" }}>
                <label htmlFor="p-other">Tell us more</label>
                <textarea
                  id="p-other"
                  className="input"
                  rows={3}
                  value={draft.otherBarrier || ""}
                  onChange={(e) => set("otherBarrier", e.target.value)}
                />
              </div>
            )}
          </section>

          <div className="profile-save card">
            {status === "saved" && (
              <p className="alert alert-success" role="status">
                Saved. Your roadmap and recommendations have been rebuilt.
              </p>
            )}
            {status === "error" && (
              <p className="alert alert-error" role="alert">
                Couldn't save. Check your connection and try again.
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={status === "saving" || status === "idle"}
            >
              {status === "saving" ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Profile;
