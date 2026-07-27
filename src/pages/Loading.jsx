import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProgressBar from "../components/ProgressBar";
import CompassRose from "../components/art/CompassRose";
import "../styles/Loading.css";

// The roadmap is computed synchronously, so this screen exists to mark the
// moment rather than to wait on anything. Keep it short.
const BEATS = [
  "Reading your answers…",
  "Matching opportunities to your grade and interests…",
  "Sizing your plan to the time you have…",
  "Finding mentors who started where you are…",
];

function Loading() {
  const navigate = useNavigate();
  const { roadmap } = useAuth();
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => setBeat((b) => Math.min(b + 1, BEATS.length - 1)), 650);
    const done = setTimeout(() => navigate("/dashboard", { replace: true }), 2600);
    return () => {
      clearInterval(tick);
      clearTimeout(done);
    };
  }, [navigate]);

  return (
    <main className="loading-screen">
      <div className="loading-inner">
        <CompassRose size={56} spin className="loading-mark" />
        <h1>Building your roadmap</h1>
        <p className="loading-beat" key={beat}>{BEATS[beat]}</p>
        <ProgressBar percent={((beat + 1) / BEATS.length) * 100} />
        {roadmap && (
          <p className="loading-count muted">
            {roadmap.totalTasks} steps mapped across four time horizons.
          </p>
        )}
      </div>
    </main>
  );
}

export default Loading;
