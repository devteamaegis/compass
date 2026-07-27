import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import "../styles/Questionnaire.css";

const INTEREST_OPTIONS = [
  "Computer Science", "Engineering", "Environmental Science", "Healthcare",
  "Business", "Arts & Design", "Law & Government", "Education",
  "Psychology", "Architecture", "Finance", "Technology",
  "Other", "I'm Still Exploring",
];

const CAREER_OPTIONS = [
  "Software Engineer", "Environmental Engineer", "Doctor", "Lawyer",
  "Entrepreneur", "Research Scientist", "Teacher", "Mechanical Engineer",
  "Civil Engineer", "Data Scientist", "Architect", "Psychologist",
  "Other", "Undecided",
];

const ACTIVITY_OPTIONS = [
  "Research", "Robotics", "Coding", "Sports", "Music", "Debate",
  "Student Government", "Volunteering", "Job", "Family Responsibilities",
  "Clubs", "Competitions",
];

const AVAILABILITY_OPTIONS = [
  "Less than 2 hours", "2–5 hours", "5–10 hours", "10+ hours",
];

const BARRIER_OPTIONS = [
  "First-Generation Student", "Care for Siblings", "Transportation Challenges",
  "Financial Concerns", "Limited Counselor Access", "Other",
];

const COMPASS_GOAL_OPTIONS = [
  "Scholarships", "Internships", "Mentors", "Competitions",
  "Research", "Summer Programs", "Volunteer Opportunities", "College Planning",
];

const TOTAL_STEPS = 6;

function Questionnaire() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [studentData, setStudentData] = useState({
    firstName: "",
    lastName: "",
    grade: "",
    school: "",
    state: "",

    interests: [],
    careerGoals: [],
    activities: [],
    barriers: [],
    compassGoals: [],

    availability: "",
    otherInterest: "",
    otherCareer: "",
    otherBarrier: "",
  });

  const toggleSelection = (category, value) => {
    setStudentData((prev) => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter((item) => item !== value)
        : [...prev[category], value],
    }));
  };

  const updateField = (field, value) => {
    setStudentData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    window.scrollTo(0, 0);
    setStep((s) => s + 1);
  };

  const previousStep = () => {
    window.scrollTo(0, 0);
    setStep((s) => s - 1);
  };

  const handleFinish = async () => {
    setSaveError("");
    const user = auth.currentUser;

    if (!user) {
      navigate("/login");
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, "students", user.uid), {
        ...studentData,
        uid: user.uid,
        email: user.email,
        createdAt: new Date().toISOString(),
      });
      navigate("/loading");
    } catch (err) {
      console.error("Error saving questionnaire:", err);
      setSaveError("Couldn't save your info. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="questionnaire">
      <div className="progress-container">
        <p>Step {step} of {TOTAL_STEPS}</p>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* ================= STEP 1: BASIC INFO ================= */}
      {step === 1 && (
        <div className="card">
          <h1>Let's get to know you.</h1>
          <p>Tell us a little about yourself.</p>

          <div className="form-fields">
            <input
              type="text"
              placeholder="First Name"
              value={studentData.firstName}
              onChange={(e) => updateField("firstName", e.target.value)}
            />
            <input
              type="text"
              placeholder="Last Name"
              value={studentData.lastName}
              onChange={(e) => updateField("lastName", e.target.value)}
            />
            <input
              type="text"
              placeholder="Grade"
              value={studentData.grade}
              onChange={(e) => updateField("grade", e.target.value)}
            />
            <input
              type="text"
              placeholder="School"
              value={studentData.school}
              onChange={(e) => updateField("school", e.target.value)}
            />
            <input
              type="text"
              placeholder="State"
              value={studentData.state}
              onChange={(e) => updateField("state", e.target.value)}
            />
          </div>

          <div className="nav-buttons">
            <button disabled>← Back</button>
            <button
              onClick={nextStep}
              disabled={!studentData.firstName || !studentData.lastName}
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 2: ACADEMIC INTERESTS ================= */}
      {step === 2 && (
        <div className="card">
          <h1>What academic fields interest you?</h1>
          <p>Select all that apply.</p>

          <div className="interest-grid">
            {INTEREST_OPTIONS.map((interest) => (
              <div
                key={interest}
                className={`interest-card ${
                  studentData.interests.includes(interest) ? "selected" : ""
                }`}
                onClick={() => toggleSelection("interests", interest)}
              >
                <h3>{interest}</h3>
              </div>
            ))}
          </div>

          {studentData.interests.includes("Other") && (
            <input
              type="text"
              className="other-input"
              placeholder="Tell us another academic interest..."
              value={studentData.otherInterest}
              onChange={(e) => updateField("otherInterest", e.target.value)}
            />
          )}

          <div className="nav-buttons">
            <button onClick={previousStep}>← Back</button>
            <button onClick={nextStep} disabled={studentData.interests.length === 0}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: CAREERS ================= */}
      {step === 3 && (
        <div className="card">
          <h1>What careers interest you?</h1>
          <p>Select every career you're interested in.</p>

          <div className="interest-grid">
            {CAREER_OPTIONS.map((career) => (
              <div
                key={career}
                className={`interest-card ${
                  studentData.careerGoals.includes(career) ? "selected" : ""
                }`}
                onClick={() => toggleSelection("careerGoals", career)}
              >
                <h3>{career}</h3>
              </div>
            ))}
          </div>

          {studentData.careerGoals.includes("Other") && (
            <input
              className="other-input"
              placeholder="Enter another career..."
              value={studentData.otherCareer}
              onChange={(e) => updateField("otherCareer", e.target.value)}
            />
          )}

          <div className="nav-buttons">
            <button onClick={previousStep}>← Back</button>
            <button onClick={nextStep} disabled={studentData.careerGoals.length === 0}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 4: ACTIVITIES + AVAILABILITY ================= */}
      {step === 4 && (
        <div className="card">
          <h1>What are you involved in?</h1>
          <p>Select everything you're currently involved in.</p>

          <div className="interest-grid">
            {ACTIVITY_OPTIONS.map((activity) => (
              <div
                key={activity}
                className={`interest-card ${
                  studentData.activities.includes(activity) ? "selected" : ""
                }`}
                onClick={() => toggleSelection("activities", activity)}
              >
                <h3>{activity}</h3>
              </div>
            ))}
          </div>

          <h2 className="section-title">Weekly Availability</h2>
          <div className="interest-grid">
            {AVAILABILITY_OPTIONS.map((time) => (
              <div
                key={time}
                className={`interest-card ${
                  studentData.availability === time ? "selected" : ""
                }`}
                onClick={() => updateField("availability", time)}
              >
                <h3>{time}</h3>
              </div>
            ))}
          </div>

          <div className="nav-buttons">
            <button onClick={previousStep}>← Back</button>
            <button onClick={nextStep} disabled={!studentData.availability}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 5: BARRIERS (private, optional) ================= */}
      {step === 5 && (
        <div className="card">
          <h1>A few things that help us personalize your plan.</h1>
          <p>
            This is private and optional — it only helps Compass build a more
            realistic roadmap for you. It's never shown to other students.
          </p>

          <div className="interest-grid">
            {BARRIER_OPTIONS.map((barrier) => (
              <div
                key={barrier}
                className={`interest-card ${
                  studentData.barriers.includes(barrier) ? "selected" : ""
                }`}
                onClick={() => toggleSelection("barriers", barrier)}
              >
                <h3>{barrier}</h3>
              </div>
            ))}
          </div>

          {studentData.barriers.includes("Other") && (
            <input
              type="text"
              className="other-input"
              placeholder="Tell us more (optional)..."
              value={studentData.otherBarrier}
              onChange={(e) => updateField("otherBarrier", e.target.value)}
            />
          )}

          <div className="nav-buttons">
            <button onClick={previousStep}>← Back</button>
            <button onClick={nextStep}>Continue →</button>
          </div>
        </div>
      )}

      {/* ================= STEP 6: WHAT COMPASS SHOULD FIND ================= */}
      {step === 6 && (
        <div className="card">
          <h1>What should Compass help you find?</h1>
          <p>Select everything you're interested in.</p>

          <div className="interest-grid">
            {COMPASS_GOAL_OPTIONS.map((goal) => (
              <div
                key={goal}
                className={`interest-card ${
                  studentData.compassGoals.includes(goal) ? "selected" : ""
                }`}
                onClick={() => toggleSelection("compassGoals", goal)}
              >
                <h3>{goal}</h3>
              </div>
            ))}
          </div>

          {saveError && <p className="error-text">{saveError}</p>}

          <div className="nav-buttons">
            <button onClick={previousStep}>← Back</button>
            <button
              onClick={handleFinish}
              disabled={saving || studentData.compassGoals.length === 0}
            >
              {saving ? "Saving..." : "Finish →"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default Questionnaire;