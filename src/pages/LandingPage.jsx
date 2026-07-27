import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/LandingPage.css";

const STEPS = [
  {
    icon: "🙋",
    title: "Tell us about your life",
    body:
      "Not just your goals — your class schedule, your job, who you take care of, what's actually in the way. Six minutes, four screens.",
  },
  {
    icon: "🧭",
    title: "Get a roadmap sized to you",
    body:
      "Concrete steps for this week, this month, this semester, and this year. If you work 20 hours a week, you get a shorter list. That's the point.",
  },
  {
    icon: "🚀",
    title: "Work the plan",
    body:
      "Check things off, save opportunities you're eligible for, and meet people who started where you are. The plan updates as your life does.",
  },
];

const FEATURES = [
  {
    icon: "🗺️",
    title: "Adaptive roadmaps",
    body:
      "Every step is chosen for your grade, field, and free hours — then re-chosen the moment any of those change.",
  },
  {
    icon: "🎯",
    title: "Opportunity feed",
    body:
      "Scholarships, internships, competitions, and programs filtered to what you're actually eligible for and can actually afford.",
  },
  {
    icon: "🤝",
    title: "Mentor matching",
    body:
      "Matched on shared experience — first-gen, caregiving, no counselor, no car — not just on job title.",
  },
  {
    icon: "📈",
    title: "Progress tracking",
    body:
      "One number that shows how far you've come, and a short list of what to do next. No guessing.",
  },
];

function LandingPage() {
  const { user } = useAuth();
  const primaryTo = user ? "/dashboard" : "/signup";
  const primaryLabel = user ? "Go to my dashboard" : "Get started — it's free";

  return (
    <main className="landing">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy animate-in">
            <span className="hero-badge">For students who weren't handed a plan</span>
            <h1>Every student deserves a roadmap.</h1>
            <p className="hero-sub">
              Compass turns your goals, your schedule, and your real constraints into a
              step-by-step plan — plus the opportunities and mentors to go with it.
            </p>
            <div className="hero-actions">
              <Link to={primaryTo} className="btn btn-primary btn-lg">{primaryLabel}</Link>
              <a href="#how" className="btn btn-secondary btn-lg">See how it works</a>
            </div>
            <p className="hero-note">Free for students. No credit card, no catch.</p>
          </div>

          <div className="hero-art animate-in" aria-hidden="true">
            <div className="art-card art-card-main">
              <div className="art-row">
                <span className="art-dot" />
                <div>
                  <p className="art-title">This Week</p>
                  <p className="art-sub">Join the robotics club</p>
                </div>
              </div>
              <div className="art-row">
                <span className="art-dot art-dot-done" />
                <div>
                  <p className="art-title">This Month</p>
                  <p className="art-sub">Email 3 professors about lab work</p>
                </div>
              </div>
              <div className="art-row">
                <span className="art-dot" />
                <div>
                  <p className="art-title">This School Year</p>
                  <p className="art-sub">Enter the regional science fair</p>
                </div>
              </div>
              <div className="art-progress">
                <div className="art-progress-fill" />
              </div>
              <p className="art-caption">Roadmap · 40% complete</p>
            </div>

            <div className="art-card art-card-float">
              <p className="art-badge">Matched mentor</p>
              <p className="art-title">Maria G. · Pediatric ICU nurse</p>
              <p className="art-sub">First-gen · cared for siblings · started at CC</p>
            </div>
          </div>
        </div>
      </section>

      <section className="problem">
        <div className="problem-inner">
          <h2>Ambition isn't the thing students are missing.</h2>
          <p>
            Plenty of students want to become engineers, nurses, lawyers, designers. What
            separates them from the ones who get there is rarely talent — it's knowing
            which club to join in ninth grade, which summer program opens applications in
            February, which scholarship nobody applies to, and which adult to ask.
          </p>
          <p>
            Some students inherit that knowledge at the dinner table. Compass gives it to
            everyone else, in the order they need it.
          </p>

          <div className="problem-stats">
            <div>
              <strong>1 : 385</strong>
              <span>Average U.S. school counselor-to-student ratio</span>
            </div>
            <div>
              <strong>~$100M+</strong>
              <span>Scholarship money that goes unclaimed each year</span>
            </div>
            <div>
              <strong>4 years</strong>
              <span>How long a ninth grader has to build a real record</span>
            </div>
          </div>
        </div>
      </section>

      <section className="how" id="how">
        <div className="how-inner">
          <div className="section-heading">
            <h2>How Compass works</h2>
            <p>Three steps. About six minutes to start.</p>
          </div>

          <div className="step-grid">
            {STEPS.map((step, index) => (
              <article className="step-card card card-hover" key={step.title}>
                <span className="step-number">{index + 1}</span>
                <span className="step-icon" aria-hidden="true">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="features">
        <div className="features-inner">
          <div className="section-heading">
            <h2>What you get</h2>
            <p>Four features that all read from the same profile, so they never disagree.</p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <article className="feature-card card card-hover" key={feature.title}>
                <span className="feature-icon" aria-hidden="true">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="cta-inner">
          <h2>Your roadmap is about six minutes away.</h2>
          <p>
            Answer four screens of questions. Compass handles the rest — and keeps
            handling it as your goals and schedule change.
          </p>
          <Link to={primaryTo} className="btn btn-lg cta-btn">{primaryLabel}</Link>
        </div>
      </section>

      <footer className="landing-footer">
        <span className="brand-mark" aria-hidden="true">🧭</span>
        <p>Compass — every student deserves a roadmap.</p>
      </footer>
    </main>
  );
}

export default LandingPage;
