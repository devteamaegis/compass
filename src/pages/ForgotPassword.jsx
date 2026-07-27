import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordReset } from "../services/studentService";
import { friendlyAuthError } from "../lib/authErrors";
import { isFirebaseConfigured } from "../firebase/firebase";
import DemoBanner from "../components/DemoBanner";
import CompassRose from "../components/art/CompassRose";
import Icon from "../components/Icon";
import "../styles/Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Enter the email address on your account.");
      return;
    }

    setStatus("sending");
    try {
      await sendPasswordReset(email);
      setStatus("sent");
    } catch (err) {
      setError(friendlyAuthError(err));
      setStatus("idle");
    }
  };

  return (
    <main className="auth">
      <div className="auth-panel">
        <Link to="/" className="auth-brand">
          <CompassRose size={24} /> Compass
        </Link>

        <DemoBanner />

        <h1>Reset your password</h1>
        <p className="auth-sub">
          Enter your email and we'll send you a link to set a new password.
        </p>

        {status === "sent" ? (
          <>
            <p className="alert alert-success" role="status">
              Password reset email sent. Check your inbox — and your spam folder if it
              isn't there in a few minutes.
            </p>
            {!isFirebaseConfigured && (
              <p className="hint" style={{ marginTop: "12px" }}>
                In demo mode no email actually goes out. Connect Firebase to send real
                reset links.
              </p>
            )}
            <Link to="/login" className="btn btn-secondary btn-block" style={{ marginTop: "20px" }}>
              Back to sign in
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="reset-email">Email</label>
              <input
                id="reset-email"
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
              />
            </div>

            {error && (
            <p className="alert alert-error" role="alert">
              <Icon name="AlertCircle" size={16} />
              <span>{error}</span>
            </p>
          )}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <p className="auth-alt">
          Remembered it? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <aside className="auth-aside">
        <blockquote>
          Getting locked out shouldn't cost you a semester. This takes about a minute.
        </blockquote>
      </aside>
    </main>
  );
}

export default ForgotPassword;
