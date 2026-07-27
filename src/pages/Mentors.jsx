import "../styles/Mentors.css";

const SAMPLE_MENTORS = [
  { name: "Maria G.", career: "Registered Nurse", languages: "English, Spanish", bio: "First-gen college grad who worked nights while caring for younger siblings." },
  { name: "David K.", career: "Software Engineer", languages: "English", bio: "Started coding through a free library program, now works at a tech startup." },
  { name: "Amina R.", career: "Civil Engineer", languages: "English, Arabic", bio: "Immigrated at 14, learned English and got into engineering through a mentorship program." },
];

function Mentors() {
  return (
    <main className="mentors">
      <h1>Mentors For You</h1>
      <p className="sub">People who've walked a similar path.</p>

      <div className="mentor-grid">
        {SAMPLE_MENTORS.map((mentor) => (
          <div className="mentor-card" key={mentor.name}>
            <div className="mentor-avatar">{mentor.name[0]}</div>
            <h3>{mentor.name}</h3>
            <p className="mentor-career">{mentor.career}</p>
            <p className="mentor-lang">Speaks: {mentor.languages}</p>
            <p className="mentor-bio">{mentor.bio}</p>
            <button>Request Introduction</button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Mentors;