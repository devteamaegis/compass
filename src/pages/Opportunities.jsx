import "../styles/Opportunities.css";

const SAMPLE_OPPORTUNITIES = [
  { title: "STEM Summer Scholars Program", category: "Engineering", grades: "10-12", location: "Virtual", cost: "Free" },
  { title: "Local Hospital Volunteer Program", category: "Healthcare", grades: "9-12", location: "In-person", cost: "Free" },
  { title: "First-Gen College Scholarship Fund", category: "Scholarship", grades: "11-12", location: "N/A", cost: "N/A" },
  { title: "Youth Robotics Club", category: "Engineering", grades: "9-12", location: "In-person", cost: "Free" },
  { title: "Community Business Pitch Competition", category: "Business", grades: "9-12", location: "In-person", cost: "Free" },
];

function Opportunities() {
  return (
    <main className="opportunities">
      <h1>Opportunities For You</h1>
      <p className="sub">Scholarships, programs, and events picked for your goals.</p>

      <div className="opp-grid">
        {SAMPLE_OPPORTUNITIES.map((opp) => (
          <div className="opp-card" key={opp.title}>
            <span className="opp-category">{opp.category}</span>
            <h3>{opp.title}</h3>
            <p>Grades: {opp.grades}</p>
            <p>Location: {opp.location}</p>
            <p>Cost: {opp.cost}</p>
            <button>Learn More</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Opportunities;