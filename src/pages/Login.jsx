import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signIn } from "../services/studentService";
import { friendlyAuthError } from "../lib/authErrors";
import DemoBanner from "../components/DemoBanner";
import CompassRose from "../components/art/CompassRose";
import Icon from "../components/Icon";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, needsOnboarding } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already signed in — send them where they were headed rather than showing a
  // login form they don't need.
  if (!loading && user) {
    const target = needsOnboarding ? "/onboarding" : location.state?.from || "/dashboard";
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email, password });
      // AuthProvider picks up the session; ProtectedRoute routes onward to
      // onboarding or the dashboard depending on what's finished.
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <div className="auth-panel">
        <Link to="/" className="auth-brand">
          <CompassRose size={24} /> Compass
        </Link>

        <DemoBanner />

        <h1>Welcome back</h1>
        <p className="auth-sub">Sign in to pick up your roadmap.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
            />
          </div>

          {error && (
            <p className="alert alert-error" role="alert">
              <Icon name="AlertCircle" size={16} />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/forgot-password">Forgot your password?</Link>
        </div>

        <p className="auth-alt">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>

      <aside className="auth-aside">
        <blockquote>
          Every student deserves a roadmap — not just the ones whose parents already
          know the way.
        </blockquote>
      </aside>
    </main>
  );
}

export default Login;
