import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError } from "../lib/authErrors";
import DemoBanner from "../components/DemoBanner";
import CompassRose from "../components/art/CompassRose";
import Icon from "../components/Icon";
import "../styles/Auth.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate everything locally before hitting the network, so students get an
 * instant answer for the mistakes we can catch ourselves, and Firebase only has
 * to tell us about the one thing we can't know — whether the email is taken.
 */
function validate(form) {
  if (!form.firstName.trim()) return "Please enter your first name.";
  if (!form.lastName.trim()) return "Please enter your last name.";
  if (!form.email.trim()) return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(form.email.trim())) return "That doesn't look like a valid email address.";
  if (!form.password) return "Please choose a password.";
  if (form.password.length < 6) return "Password must be at least 6 characters.";
  if (form.password !== form.confirmPassword) return "Passwords do not match.";
  return "";
}

function Signup() {
  const navigate = useNavigate();
  const { user, loading, needsOnboarding, register } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={needsOnboarding ? "/onboarding" : "/dashboard"} replace />;
  }

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const passwordsMismatch =
    form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

  return (
    <main className="auth">
      <div className="auth-panel">
        <Link to="/" className="auth-brand">
          <CompassRose size={24} /> Compass
        </Link>

        <DemoBanner />

        <h1>Create your account</h1>
        <p className="auth-sub">Two minutes of setup, then your roadmap.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field-row">
            <div className="field">
              <label htmlFor="firstName">First name</label>
              <input
                id="firstName"
                className="input"
                autoComplete="given-name"
                value={form.firstName}
                onChange={update("firstName")}
              />
            </div>
            <div className="field">
              <label htmlFor="lastName">Last name</label>
              <input
                id="lastName"
                className="input"
                autoComplete="family-name"
                value={form.lastName}
                onChange={update("lastName")}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              className="input"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
            />
          </div>

          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              className="input"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
            />
            <p className="hint">At least 6 characters.</p>
          </div>

          <div className="field">
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              id="confirm-password"
              className="input"
              type="password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              aria-invalid={passwordsMismatch}
            />
            {passwordsMismatch && <p className="hint hint-error">Passwords do not match.</p>}
          </div>

          {error && (
            <p className="alert alert-error" role="alert">
              <Icon name="AlertCircle" size={16} />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-alt">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <aside className="auth-aside">
        <blockquote>
          Compass asks about your schedule and your barriers because a plan that
          ignores your real life isn't a plan.
        </blockquote>
      </aside>
    </main>
  );
}

export default Signup;
