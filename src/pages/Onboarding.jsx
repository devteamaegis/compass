import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import ChoiceCard from "../components/ChoiceCard";
import CompassRose from "../components/art/CompassRose";
import Icon from "../components/Icon";
import {
  CAREER_FIELDS,
  SCENARIO_CARDS,
  FAVORITE_SUBJECTS,
  HOBBIES,
} from "../lib/careerFields";
import { SCHEDULE_FIELDS } from "../lib/capacity";
import "../styles/Onboarding.css";

const GRADES = ["9", "10", "11", "12"];

const SPECIAL_PROGRAMS = [
  "STEM Magnet",
  "IB Programme",
  "AP Capstone",
  "Career Academy",
  "Dual Enrollment",
  "Honors Program",
  "Early College",
];

const BARRIERS = [
  { id: "first_gen", icon: "GraduationCap", label: "First-generation student", desc: "Neither parent finished a four-year degree" },
  { id: "care_siblings", icon: "Baby", label: "I care for siblings", desc: "Regular caregiving at home" },
  { id: "transportation", icon: "Bus", label: "Transportation is hard", desc: "No car, or limited rides" },
  { id: "financial", icon: "Wallet", label: "Financial concerns", desc: "Cost affects what I can join" },
  { id: "limited_counselor", icon: "UserRoundSearch", label: "Limited counselor access", desc: "Hard to get time with a counselor" },
  { id: "other", icon: "Pencil", label: "Something else", desc: "Tell us in your own words" },
];

const COLLEGE_GOALS = [
  "Four-year university",
  "Community college, then transfer",
  "Trade or technical school",
  "Military service",
  "Straight into work",
  "Not sure yet",
];

function Onboarding() {
  const navigate = useNavigate();
  const { user, profile, loading, updateProfile } = useAuth();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  const [data, setData] = useState(() => ({
    firstName: profile?.firstName || "",
    lastName: profile?.lastName || "",
    grade: profile?.grade || "",
    school: profile?.school || "",
    state: profile?.state || "",
    specialPrograms: profile?.specialPrograms || [],
    careerGoals: profile?.careerGoals || [],
    dreamJob: profile?.dreamJob || "",
    collegeGoal: profile?.collegeGoal || "",
    undecided: profile?.undecided || false,
    favoriteSubjects: profile?.favoriteSubjects || [],
    hobbies: profile?.hobbies || [],
    scenarios: profile?.scenarios || [],
    schedule: profile?.schedule || {
      schoolHours: "", clubs: "", sports: "",
      extracurriculars: "", job: "", familyResponsibilities: "",
    },
    barriers: profile?.barriers || [],
    otherBarrier: profile?.otherBarrier || "",
  }));

  const set = (field, value) => setData((prev) => ({ ...prev, [field]: value }));

  const toggle = (field, value) =>
    setData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value],
    }));

  const setSchedule = (field, value) =>
    setData((prev) => ({ ...prev, schedule: { ...prev.schedule, [field]: value } }));

  // The exploration step only exists for students who said they're undecided.
  // Building the step list from state means the progress bar stays honest when
  // that choice changes mid-flow.
  const steps = useMemo(() => {
    const base = ["basics", "goals"];
    if (data.undecided) base.push("explore");
    return [...base, "schedule", "barriers"];
  }, [data.undecided]);

  const current = steps[Math.min(step, steps.length - 1)];
  const percent = ((step + 1) / steps.length) * 100;

  if (!loading && !user) return <Navigate to="/signup" replace />;

  // Bounce students who already finished — unless we just finished them, in
  // which case this guard would fire on the save and skip the /loading handoff.
  if (!loading && !finished && profile?.onboardingComplete) {
    return <Navigate to="/dashboard" replace />;
  }

  const canContinue = {
    basics: data.firstName.trim() && data.grade,
    goals: data.undecided || data.careerGoals.length > 0 || data.dreamJob.trim(),
    explore: data.favoriteSubjects.length > 0 || data.scenarios.length > 0,
    schedule: true,
    barriers: true,
  }[current];

  const go = (delta) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setStep((s) => Math.max(0, Math.min(steps.length - 1, s + delta)));
  };

  const handleFinish = async () => {
    setError("");
    setSaving(true);
    setFinished(true);
    try {
      // Interests double as a plain-language mirror of the field selections, so
      // the profile page and recommendations can show them without re-deriving.
      await updateProfile({
        ...data,
        interests: data.careerGoals,
        onboardingComplete: true,
        onboardedAt: new Date().toISOString(),
      });
      navigate("/loading", { replace: true });
    } catch (err) {
      console.error("[Compass] Onboarding save failed:", err);
      setError("Couldn't save your answers. Check your connection and try again.");
      setSaving(false);
      setFinished(false);
    }
  };

  return (
    <main className="onboarding">
      <div className="onboarding-bar">
        <span className="onboarding-brand">
          <CompassRose size={22} />
          Compass
        </span>
        <ProgressBar percent={percent} label={`Step ${step + 1} of ${steps.length}`} />
      </div>

      <div className="onboarding-body" key={current}>
        {current === "basics" && (
          <section className="step animate-rise">
            <h1>Let's start with the basics.</h1>
            <p className="step-sub">This tells Compass which opportunities you're eligible for.</p>

            <div className="field-row">
              <div className="field">
                <label htmlFor="firstName">What's your first name?</label>
                <input
                  id="firstName"
                  className="input"
                  value={data.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="lastName">Last name</label>
                <input
                  id="lastName"
                  className="input"
                  value={data.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>What grade are you in?</label>
              <div className="chip-row">
                {GRADES.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    className={`chip ${data.grade === grade ? "is-selected" : ""}`}
                    onClick={() => set("grade", grade)}
                    aria-pressed={data.grade === grade}
                  >
                    {grade}th
                  </button>
                ))}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="school">What school do you go to?</label>
                <input
                  id="school"
                  className="input"
                  value={data.school}
                  onChange={(e) => set("school", e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  className="input"
                  placeholder="e.g. Maryland"
                  value={data.state}
                  onChange={(e) => set("state", e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Are you in any special programs?</label>
              <p className="hint">Select any that apply — or skip this.</p>
              <div className="chip-row">
                {SPECIAL_PROGRAMS.map((program) => (
                  <button
                    key={program}
                    type="button"
                    className={`chip ${data.specialPrograms.includes(program) ? "is-selected" : ""}`}
                    onClick={() => toggle("specialPrograms", program)}
                    aria-pressed={data.specialPrograms.includes(program)}
                  >
                    {program}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {current === "goals" && (
          <section className="step animate-rise">
            <h1>What are you aiming for?</h1>
            <p className="step-sub">
              Pick the fields you're drawn to. If you don't know yet, that's a real answer —
              say so and Compass will help you find out.
            </p>

            <button
              type="button"
              className={`undecided-toggle ${data.undecided ? "is-selected" : ""}`}
              onClick={() => set("undecided", !data.undecided)}
              aria-pressed={data.undecided}
            >
              <span className="undecided-icon">
                <Icon name="Compass" size={20} />
              </span>
              <span className="undecided-copy">
                <strong>I'm undecided</strong>
                <em>Help me figure out what fits</em>
              </span>
              <span className="undecided-check">
                <Icon name="Check" size={12} strokeWidth={3} />
              </span>
            </button>

            {!data.undecided && (
              <>
                <div className="field">
                  <label>Which fields interest you?</label>
                  <div className="choice-grid">
                    {CAREER_FIELDS.map((field) => (
                      <ChoiceCard
                        key={field.id}
                        icon={field.icon}
                        label={field.label}
                        selected={data.careerGoals.includes(field.id)}
                        onClick={() => toggle("careerGoals", field.id)}
                        size="sm"
                      />
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="dreamJob">Is there a dream job you have in mind?</label>
                  <input
                    id="dreamJob"
                    className="input"
                    placeholder="e.g. Environmental engineer, pediatric nurse, game developer"
                    value={data.dreamJob}
                    onChange={(e) => set("dreamJob", e.target.value)}
                  />
                  <p className="hint">Optional — but it makes your roadmap much sharper.</p>
                </div>
              </>
            )}

            <div className="field">
              <label>What's your aim after high school?</label>
              <div className="chip-row">
                {COLLEGE_GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    className={`chip ${data.collegeGoal === goal ? "is-selected" : ""}`}
                    onClick={() => set("collegeGoal", goal)}
                    aria-pressed={data.collegeGoal === goal}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {current === "explore" && (
          <section className="step animate-rise">
            <h1>Let's find out what fits.</h1>
            <p className="step-sub">
              No wrong answers here. Compass reads these to suggest directions worth
              exploring — nothing gets locked in.
            </p>

            <div className="field">
              <label>Which subjects do you actually enjoy?</label>
              <div className="choice-grid">
                {FAVORITE_SUBJECTS.map((subject) => (
                  <ChoiceCard
                    key={subject.id}
                    label={subject.label}
                    selected={data.favoriteSubjects.includes(subject.id)}
                    onClick={() => toggle("favoriteSubjects", subject.id)}
                    size="sm"
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <label>What do you spend free time doing?</label>
              <div className="choice-grid">
                {HOBBIES.map((hobby) => (
                  <ChoiceCard
                    key={hobby.id}
                    label={hobby.label}
                    selected={data.hobbies.includes(hobby.id)}
                    onClick={() => toggle("hobbies", hobby.id)}
                    size="sm"
                  />
                ))}
              </div>
            </div>

            <div className="field">
              <label>If you had to do one of these this weekend, which would you pick?</label>
              <p className="hint">Choose as many as appeal to you.</p>
              <div className="choice-grid choice-grid-wide">
                {SCENARIO_CARDS.map((scenario) => (
                  <ChoiceCard
                    key={scenario.id}
                    icon={scenario.icon}
                    label={scenario.label}
                    selected={data.scenarios.includes(scenario.id)}
                    onClick={() => toggle("scenarios", scenario.id)}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {current === "schedule" && (
          <section className="step animate-rise">
            <h1>What does your week actually look like?</h1>
            <p className="step-sub">
              This is the part most college advice skips. Compass uses it to size your
              roadmap to the time you really have — not the time a brochure assumes.
            </p>

            {SCHEDULE_FIELDS.map((field) => (
              <div className="field" key={field.id}>
                <label htmlFor={field.id}>{field.label}</label>
                <input
                  id={field.id}
                  className="input"
                  placeholder={field.placeholder}
                  value={data.schedule[field.id]}
                  onChange={(e) => setSchedule(field.id, e.target.value)}
                />
              </div>
            ))}

            <p className="hint">
              Rough numbers are fine. Leave anything blank that doesn't apply to you.
            </p>
          </section>
        )}

        {current === "barriers" && (
          <section className="step animate-rise">
            <h1>Anything making this harder?</h1>
            <p className="step-sub">
              Optional and private. Compass uses this to recommend programs built for your
              situation — and to stop suggesting things that assume a car or a spare $500.
            </p>

            <div className="choice-grid choice-grid-wide">
              {BARRIERS.map((barrier) => (
                <ChoiceCard
                  key={barrier.id}
                  icon={barrier.icon}
                  label={barrier.label}
                  description={barrier.desc}
                  selected={data.barriers.includes(barrier.id)}
                  onClick={() => toggle("barriers", barrier.id)}
                />
              ))}
            </div>

            {data.barriers.includes("other") && (
              <div className="field" style={{ marginTop: "24px" }}>
                <label htmlFor="otherBarrier">Tell us more</label>
                <textarea
                  id="otherBarrier"
                  className="input"
                  rows={3}
                  value={data.otherBarrier}
                  onChange={(e) => set("otherBarrier", e.target.value)}
                />
              </div>
            )}

            {error && (
              <p className="alert alert-error" role="alert" style={{ marginTop: "20px" }}>
                <Icon name="AlertCircle" size={16} />
                <span>{error}</span>
              </p>
            )}
          </section>
        )}

        <div className="step-nav">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => go(-1)}
            disabled={step === 0}
          >
            <Icon name="ArrowLeft" size={16} /> Back
          </button>

          {step < steps.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => go(1)}
              disabled={!canContinue}
            >
              Continue <Icon name="ArrowRight" size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleFinish}
              disabled={saving}
            >
              {saving ? "Building your roadmap…" : "Create my roadmap"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export default Onboarding;
