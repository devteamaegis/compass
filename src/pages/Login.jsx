import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../firebase/firebase";
import "../styles/Signup.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      switch (err.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          setError("Incorrect email or password.");
          break;

        case "auth/user-not-found":
          setError("No account exists with that email.");
          break;

        case "auth/too-many-requests":
          setError("Too many login attempts. Try again later.");
          break;

        default:
          setError(err.message);
      }
    }

    setLoading(false);
  };

  const handleForgotPassword = async () => {
    setError("");

    if (!email) {
      setError("Enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset email sent! Check your inbox.");
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <main className="signup">
      <Link to="/" className="back-home">
        🧭 Compass
      </Link>

      <h1>Welcome back</h1>
      <p>Sign in to continue your roadmap.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <p
        style={{
          textAlign: "center",
          marginTop: "15px",
        }}
      >
        <button
          type="button"
          onClick={handleForgotPassword}
          style={{
            background: "none",
            border: "none",
            color: "#4fc3f7",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          Forgot Password?
        </button>
      </p>

      <p className="already-account">
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </main>
  );
}

export default Login;