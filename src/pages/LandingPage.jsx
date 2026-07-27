import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Constellation from "../components/art/Constellation";
import CompassRose from "../components/art/CompassRose";
import HorizonGlyph from "../components/art/HorizonGlyph";
import Icon from "../components/Icon";
import { useReveal, useCountUp, useParallax, usePointerLight, stagger } from "../lib/motion";
import "../styles/LandingPage.css";

const STEPS = [
  {
    icon: "Users",
    title: "Tell us about your life",
    body:
      "Not just your goals — your class schedule, your job, who you take care of, what's actually in the way. Six minutes, four screens.",
  },
  {
    icon: "Route",
    title: "Get a roadmap sized to you",
    body:
      "Concrete steps for this week, this month, this semester, and this year. If you work twenty hours a week you get a shorter list. That's the point.",
  },
  {
    icon: "Flag",
    title: "Work the plan",
    body:
      "Check things off, save opportunities you're eligible for, and meet people who started where you are. The plan updates as your life does.",
  },
];

const FEATURES = [
  {
    icon: "Route",
    title: "Adaptive roadmaps",
    body:
      "Every step is chosen for your grade, field, and free hours — then re-chosen the moment any of those change.",
  },
  {
    icon: "Target",
    title: "Opportunity feed",
    body:
      "Scholarships, internships, competitions, and programs filtered to what you're actually eligible for and can actually afford.",
  },
  {
    icon: "HeartHandshake",
    title: "Mentor matching",
    body:
      "Matched on shared experience — first-gen, caregiving, no counselor, no car — not just on job title.",
  },
  {
    icon: "TrendingUp",
    title: "Progress tracking",
    body:
      "One number showing how far you've come, and a short list of what to do next. No guessing.",
  },
];

const STATS = [
  { value: 385, prefix: "1 : ", label: "Average U.S. school counselor-to-student ratio" },
  { value: 100, prefix: "$", suffix: "M+", label: "Scholarship money left unclaimed each year" },
  { value: 4, suffix: " years", label: "How long a ninth grader has to build a real record" },
];

const HORIZON_PREVIEW = [
  { horizon: "week", label: "This Week", task: "Join the robotics club", done: true },
  { horizon: "month", label: "This Month", task: "Email three professors about lab work" },
  { horizon: "semester", label: "This Semester", task: "Apply to a free STEM summer program" },
  { horizon: "year", label: "This School Year", task: "Enter the regional science fair" },
];

function Stat({ stat, index }) {
  const [ref, shown] = useCountUp(stat.value);
  return (
    <div ref={ref} className="stat reveal is-visible" style={stagger(index, 90)}>
      <strong>
        {stat.prefix}
        {shown}
        {stat.suffix}
      </strong>
      <span>{stat.label}</span>
    </div>
  );
}

function Section({ className = "", children, ...rest }) {
  const [ref, visible] = useReveal();
  return (
    <section ref={ref} className={`${className} reveal ${visible ? "is-visible" : ""}`} {...rest}>
      {children}
    </section>
  );
}

function LandingPage() {
  const { user } = useAuth();
  const heroRef = usePointerLight();
  const cardsRef = useParallax(0.06);

  const primaryTo = user ? "/dashboard" : "/signup";
  const primaryLabel = user ? "Go to my dashboard" : "Start my roadmap";

  return (
    <main className="landing">
      {/* ------------------------------------------------------------ hero */}
      <div ref={heroRef} className="hero">
        <Constellation />
        <div className="hero-light" aria-hidden="true" />

        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-badge animate-rise">
              <CompassRose size={15} />
              For students who weren't handed a plan
            </span>

            <h1 className="display-1 animate-rise" style={{ animationDelay: "80ms" }}>
              Every student deserves a roadmap.
            </h1>

            <p className="hero-sub animate-rise" style={{ animationDelay: "160ms" }}>
              Compass turns your goals, your schedule, and your real constraints into a
              step-by-step plan — plus the opportunities and mentors to go with it.
            </p>

            <div className="hero-actions animate-rise" style={{ animationDelay: "240ms" }}>
              <Link to={primaryTo} className="btn btn-primary btn-lg">
                {primaryLabel} <Icon name="ArrowRight" size={18} />
              </Link>
              <a href="#how" className="btn btn-secondary btn-lg">See how it works</a>
            </div>

            <p className="hero-note animate-rise" style={{ animationDelay: "320ms" }}>
              Free for students. No credit card, no catch.
            </p>
          </div>

          <div ref={cardsRef} className="hero-art animate-rise" style={{ animationDelay: "200ms" }}>
            <div className="plan-card">
              <div className="plan-head">
                <span className="eyebrow">Your roadmap</span>
                <span className="plan-pct">40%</span>
              </div>

              <ul className="plan-rows">
                {HORIZON_PREVIEW.map((row) => (
                  <li key={row.horizon} className={row.done ? "is-done" : ""}>
                    <HorizonGlyph horizon={row.horizon} size={24} />
                    <span>
                      <em>{row.label}</em>
                      {row.task}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="plan-bar"><div className="plan-bar-fill" /></div>
            </div>

            <div className="mentor-chip">
              <span className="eyebrow">Matched mentor</span>
              <strong>Maria G. · Pediatric ICU nurse</strong>
              <span className="mentor-chip-tags">
                First-gen · cared for siblings · started at community college
              </span>
            </div>
          </div>
        </div>

        <a className="hero-scroll" href="#problem" aria-label="Scroll to learn more">
          <Icon name="ChevronRight" size={18} />
        </a>
      </div>

      {/* --------------------------------------------------------- problem */}
      <Section className="problem" id="problem">
        <div className="problem-inner">
          <span className="eyebrow">The gap</span>
          <h2>Ambition isn't what students are missing.</h2>
          <hr className="rule-short" />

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

          <div className="stats">
            {STATS.map((stat, index) => (
              <Stat key={stat.label} stat={stat} index={index} />
            ))}
          </div>
        </div>
      </Section>

      {/* ------------------------------------------------------------- how */}
      <Section className="how" id="how">
        <div className="how-inner">
          <header className="section-heading">
            <span className="eyebrow">How it works</span>
            <h2>Three steps. About six minutes to start.</h2>
          </header>

          <div className="step-grid">
            {STEPS.map((step, index) => (
              <article className="step card card-hover reveal is-visible" key={step.title} style={stagger(index, 80)}>
                <span className="step-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="step-icon"><Icon name={step.icon} size={22} /></span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {/* -------------------------------------------------------- horizons */}
      <Section className="horizons-band">
        <div className="horizons-inner">
          <header className="section-heading">
            <span className="eyebrow">Four horizons</span>
            <h2>A plan you can actually see the end of.</h2>
          </header>

          <ol className="horizon-rail">
            {HORIZON_PREVIEW.map((row, index) => (
              <li key={row.horizon} className="reveal is-visible" style={stagger(index, 90)}>
                <HorizonGlyph horizon={row.horizon} size={34} />
                <h4>{row.label}</h4>
                <p>{row.task}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* -------------------------------------------------------- features */}
      <Section className="features">
        <div className="features-inner">
          <header className="section-heading">
            <span className="eyebrow">What you get</span>
            <h2>Four features reading from one profile, so they never disagree.</h2>
          </header>

          <div className="feature-grid">
            {FEATURES.map((feature, index) => (
              <article className="feature card card-hover reveal is-visible" key={feature.title} style={stagger(index, 70)}>
                <span className="feature-icon"><Icon name={feature.icon} size={20} /></span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {/* ------------------------------------------------------------- cta */}
      <Section className="cta inverse">
        <div className="cta-inner">
          <CompassRose size={44} className="cta-rose" />
          <h2>Your roadmap is about six minutes away.</h2>
          <p>
            Answer four screens of questions. Compass handles the rest — and keeps
            handling it as your goals and schedule change.
          </p>
          <Link to={primaryTo} className="btn btn-inverse btn-lg">
            {primaryLabel} <Icon name="ArrowRight" size={18} />
          </Link>
        </div>
      </Section>

      <footer className="landing-footer">
        <CompassRose size={20} />
        <p>Compass — every student deserves a roadmap.</p>
      </footer>
    </main>
  );
}

export default LandingPage;
