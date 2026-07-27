import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Loading.css";

function Loading() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/dashboard");
    }, 1800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <main className="loading">
      <div className="compass-spin">🧭</div>
      <h1>Building your roadmap...</h1>
    </main>
  );
}

export default Loading;