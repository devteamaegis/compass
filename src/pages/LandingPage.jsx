import { Link } from "react-router-dom";
import "../styles/LandingPage.css";

function LandingPage() {
  return (
    <main className="landing">
      <section className="hero">
        <h1>Every student deserves a roadmap.</h1>
        <p>
          Compass builds a personalized, adaptive plan connecting you to real
          mentors, opportunities, and next steps — built around your goals
          and your life.
        </p>
        <Link to="/signup">
          <button className="primary-btn">Get Started</button>
        </Link>
      </section>

      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-icon">🙋</div>
            <h3>Tell us about yourself</h3>
            <p>Your schedule, your goals, your barriers — all of it matters.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">🧭</div>
            <h3>Receive your roadmap</h3>
            <p>A living, step-by-step plan built around your real life.</p>
          </div>
          <div className="step-card">
            <div className="step-icon">🚀</div>
            <h3>Start achieving your goals</h3>
            <p>Track progress, connect with mentors, and keep moving forward.</p>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>What Compass Offers</h2>
        <div className="features-grid">
          <div className="feature-card">
            <h3>Adaptive Roadmaps</h3>
            <p>Plans that update as your schedule and life change.</p>
          </div>
          <div className="feature-card">
            <h3>Mentor Matching</h3>
            <p>Connect with people who've walked a similar path.</p>
          </div>
          <div className="feature-card">
            <h3>Opportunity Feed</h3>
            <p>Scholarships, internships, and programs picked for you.</p>
          </div>
          <div className="feature-card">
            <h3>Progress Tracking</h3>
            <p>See how far you've come toward your own goals.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LandingPage;