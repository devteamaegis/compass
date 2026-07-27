import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import "../styles/Dashboard.css";

function Dashboard() {
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const docRef = doc(db, "students", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setStudentData(docSnap.data());
        }
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  if (loading) {
    return (
      <main className="dashboard">
        <p>Loading your dashboard...</p>
      </main>
    );
  }

  if (!studentData) {
    return (
      <main className="dashboard">
        <p>We couldn't find your profile. Let's build your roadmap.</p>
        <button className="primary-btn" onClick={() => navigate("/questionnaire")}>
          Start Onboarding
        </button>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <div className="dash-header">
        <div>
          <h1>Welcome back, {studentData.firstName}!</h1>
          <p className="goal-sub">
            {studentData.careerGoals?.[0] || "Exploring your path"}
          </p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Log Out</button>
      </div>

      <section className="dash-grid">
        <div className="dash-card roadmap-card">
          <h2>Your Roadmap</h2>
          <div className="timeline">
            <div className="timeline-group">
              <h3>This Week</h3>
              <ul>
                <li className="task current">Research 3 {studentData.careerGoals?.[0] || "career"} paths</li>
                <li className="task current">Explore a club related to {studentData.interests?.[0] || "your interests"}</li>
              </ul>
            </div>
            <div className="timeline-group">
              <h3>This Month</h3>
              <ul>
                <li className="task future">Build a resume</li>
                <li className="task future">Log volunteer hours</li>
              </ul>
            </div>
            <div className="timeline-group">
              <h3>This School Year</h3>
              <ul>
                <li className="task future">Apply for summer programs</li>
                <li className="task future">Meet with a mentor</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="dash-side">
          <div className="dash-card">
            <h2>Your Interests</h2>
            <div className="tag-list">
              {studentData.interests?.length
                ? studentData.interests.map((i) => <span key={i} className="tag">{i}</span>)
                : <p>None selected yet</p>}
            </div>
          </div>

          <div className="dash-card">
            <h2>Career Goals</h2>
            <div className="tag-list">
              {studentData.careerGoals?.length
                ? studentData.careerGoals.map((c) => <span key={c} className="tag">{c}</span>)
                : <p>None selected yet</p>}
            </div>
          </div>

          <div className="dash-card">
            <h2>Compass Is Finding You</h2>
            <div className="tag-list">
              {studentData.compassGoals?.length
                ? studentData.compassGoals.map((g) => <span key={g} className="tag gold">{g}</span>)
                : <p>None selected yet</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;