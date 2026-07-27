import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import "../styles/Profile.css";

function Profile() {
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      const docSnap = await getDoc(doc(db, "students", user.uid));
      if (docSnap.exists()) setStudentData(docSnap.data());
      setLoading(false);
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  if (loading) return <main className="profile"><p>Loading...</p></main>;

  return (
    <main className="profile">
      <div className="profile-card">
        <div className="avatar">
          {studentData?.firstName?.[0]}{studentData?.lastName?.[0]}
        </div>
        <h1>{studentData?.firstName} {studentData?.lastName}</h1>
        <p className="school">{studentData?.school} — Grade {studentData?.grade}</p>

        <div className="info-grid">
          <div className="info-block">
            <h3>Interests</h3>
            <p>{studentData?.interests?.join(", ") || "—"}</p>
          </div>
          <div className="info-block">
            <h3>Career Goals</h3>
            <p>{studentData?.careerGoals?.join(", ") || "—"}</p>
          </div>
          <div className="info-block">
            <h3>Activities</h3>
            <p>{studentData?.activities?.join(", ") || "—"}</p>
          </div>
          <div className="info-block">
            <h3>Weekly Availability</h3>
            <p>{studentData?.availability || "—"}</p>
          </div>
        </div>

        <button className="logout-btn" onClick={handleLogout}>Log Out</button>
      </div>
    </main>
  );
}

export default Profile;