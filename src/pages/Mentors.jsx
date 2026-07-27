import { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import MentorCard from "../components/MentorCard";
import { rankMentors } from "../lib/recommend";
import "../styles/Feed.css";

function Mentors() {
  const { profile, toggleInList } = useAuth();
  const requested = profile?.mentorRequests || [];

  // Ranked on shared lived experience as much as career overlap — that's the
  // premise of the feature, not a tiebreaker.
  const mentors = useMemo(() => rankMentors(profile || {}), [profile]);

  // Two or more shared experiences, not one — almost every mentor overlaps on
  // something, so a bare count would say "10 of 10" and mean nothing.
  const strongMatches = mentors.filter((m) => m.shared.length >= 2);

  return (
    <main className="page feed">
      <header className="page-head">
        <h1>Mentors for you</h1>
        <p className="sub">
          Matched on shared experience, not just job titles. Advice lands differently when
          it comes from someone who started where you are.
        </p>
      </header>

      {strongMatches.length > 0 && (
        <p className="alert alert-info mentor-note">
          <span aria-hidden="true">🤝</span>
          <span>
            {strongMatches.length} of these mentors share two or more experiences with
            what you told us during onboarding.
          </span>
        </p>
      )}

      <p className="alert alert-info mentor-note">
        <span aria-hidden="true">ℹ️</span>
        <span>
          These are sample profiles for the MVP, not real people you can contact yet.
          Requesting an introduction saves your interest so we know who to recruit first.
        </span>
      </p>

      <div className="feed-grid feed-grid-mentors">
        {mentors.map((mentor) => (
          <MentorCard
            key={mentor.id}
            mentor={mentor}
            requested={requested.includes(mentor.id)}
            onRequest={(id) => toggleInList("mentorRequests", id)}
          />
        ))}
      </div>
    </main>
  );
}

export default Mentors;
