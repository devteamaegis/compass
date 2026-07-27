// The shared vocabulary that ties onboarding answers, roadmap templates, and the
// opportunity catalog together. Everything personalized in Compass keys off these
// field ids, so a new opportunity or template only has to tag itself with an id
// here to reach the right students.

export const CAREER_FIELDS = [
  { id: "engineering", label: "Engineering", icon: "Cog" },
  { id: "computer_science", label: "Computer Science & Tech", icon: "Terminal" },
  { id: "healthcare", label: "Healthcare & Medicine", icon: "Stethoscope" },
  { id: "environmental", label: "Environmental Science", icon: "Leaf" },
  { id: "science", label: "Science & Research", icon: "FlaskConical" },
  { id: "business", label: "Business & Entrepreneurship", icon: "TrendingUp" },
  { id: "law", label: "Law & Government", icon: "Scale" },
  { id: "arts", label: "Arts & Design", icon: "Palette" },
  { id: "education", label: "Education", icon: "GraduationCap" },
  { id: "finance", label: "Finance", icon: "Coins" },
  { id: "psychology", label: "Psychology & Social Work", icon: "Brain" },
  { id: "architecture", label: "Architecture", icon: "Building2" },
];

export const FIELD_LABELS = Object.fromEntries(
  CAREER_FIELDS.map((f) => [f.id, f.label])
);

export function fieldLabel(id) {
  return FIELD_LABELS[id] || "Exploring";
}

// Dream jobs students type in are free text, so match on keywords rather than
// forcing them to pick from a list.
const KEYWORD_TO_FIELD = [
  [["software", "programmer", "developer", "coding", "computer", "data scien", "cyber", "game dev", "ai ", "machine learning"], "computer_science"],
  [["engineer", "robotic", "mechanical", "electrical", "aerospace", "civil"], "engineering"],
  [["doctor", "nurse", "physician", "surgeon", "medic", "dentist", "pharmac", "therap", "veterinar", "health"], "healthcare"],
  [["environment", "climate", "sustainab", "ecolog", "conservation", "wildlife", "marine"], "environmental"],
  [["scientist", "research", "biolog", "chemist", "physic", "astronom", "lab"], "science"],
  [["business", "entrepreneur", "startup", "marketing", "founder", "manager", "sales"], "business"],
  [["lawyer", "attorney", "legal", "politic", "government", "policy", "judge", "diplomat"], "law"],
  [["artist", "design", "graphic", "film", "music", "photograph", "writer", "animat", "fashion"], "arts"],
  [["teacher", "educat", "professor", "counselor", "coach"], "education"],
  [["finance", "account", "invest", "bank", "economist", "actuar"], "finance"],
  [["psycholog", "social work", "counsel", "therapist", "mental health"], "psychology"],
  [["architect", "urban plan", "interior design"], "architecture"],
];

/** Best-effort map of a free-text career or interest string onto a field id. */
export function inferField(text) {
  if (!text) return null;
  const lower = String(text).toLowerCase();
  if (FIELD_LABELS[lower]) return lower;

  const exact = CAREER_FIELDS.find((f) => f.label.toLowerCase() === lower);
  if (exact) return exact.id;

  for (const [keywords, field] of KEYWORD_TO_FIELD) {
    if (keywords.some((kw) => lower.includes(kw))) return field;
  }
  return null;
}

// Each scenario card maps onto the fields it hints at, so "Undecided" students
// still come out of onboarding with something concrete to build a roadmap from.
export const SCENARIO_CARDS = [
  { id: "robot", icon: "Bot", label: "Design and build a robot for a competition", fields: ["engineering", "computer_science"] },
  { id: "community", icon: "HeartHandshake", label: "Help organize a community service event", fields: ["education", "psychology", "law"] },
  { id: "app", icon: "Smartphone", label: "Create a website or mobile app", fields: ["computer_science"] },
  { id: "logo", icon: "Palette", label: "Design a logo or create digital artwork", fields: ["arts"] },
  { id: "experiment", icon: "FlaskConical", label: "Conduct a science experiment to solve a real-world problem", fields: ["science", "environmental"] },
  { id: "debate", icon: "Gavel", label: "Debate an important issue or argue a case", fields: ["law", "business"] },
  { id: "business", icon: "Rocket", label: "Start a small business or sell a product", fields: ["business", "finance"] },
  { id: "shadow", icon: "Stethoscope", label: "Shadow a doctor, nurse, or healthcare professional", fields: ["healthcare"] },
  { id: "wildlife", icon: "Sprout", label: "Protect wildlife or work on an environmental project", fields: ["environmental", "science"] },
  { id: "explore", icon: "Compass", label: "I honestly don't know — I want to explore different options", fields: [] },
];

export const FAVORITE_SUBJECTS = [
  { id: "math", label: "Math", fields: ["engineering", "computer_science", "finance"] },
  { id: "biology", label: "Biology", fields: ["healthcare", "science", "environmental"] },
  { id: "chemistry", label: "Chemistry", fields: ["science", "healthcare", "environmental"] },
  { id: "physics", label: "Physics", fields: ["engineering", "science"] },
  { id: "cs", label: "Computer Science", fields: ["computer_science"] },
  { id: "english", label: "English & Writing", fields: ["law", "arts", "education"] },
  { id: "history", label: "History & Government", fields: ["law", "education"] },
  { id: "art", label: "Art & Music", fields: ["arts", "architecture"] },
  { id: "business_cls", label: "Business & Economics", fields: ["business", "finance"] },
  { id: "psych", label: "Psychology", fields: ["psychology", "healthcare"] },
];

export const HOBBIES = [
  { id: "building", label: "Building or fixing things", fields: ["engineering", "architecture"] },
  { id: "gaming", label: "Gaming & computers", fields: ["computer_science"] },
  { id: "sports", label: "Sports & fitness", fields: ["healthcare", "education"] },
  { id: "volunteering", label: "Volunteering", fields: ["healthcare", "psychology", "education"] },
  { id: "creating", label: "Drawing, music, or making videos", fields: ["arts"] },
  { id: "reading", label: "Reading & writing", fields: ["law", "education", "arts"] },
  { id: "outdoors", label: "Being outdoors", fields: ["environmental", "science"] },
  { id: "money", label: "Making money / side hustles", fields: ["business", "finance"] },
];

/**
 * Turn a completed onboarding profile into a ranked list of field ids.
 * Explicit career goals outweigh exploration answers, but both contribute, so a
 * student who names a career *and* answers the exploration questions gets a
 * roadmap weighted toward the career without throwing the rest away.
 */
export function resolveFields(profile = {}) {
  const scores = new Map();
  const bump = (field, weight) => {
    if (!field) return;
    scores.set(field, (scores.get(field) || 0) + weight);
  };

  (profile.careerGoals || []).forEach((c) => bump(inferField(c), 10));
  bump(inferField(profile.dreamJob), 8);
  bump(inferField(profile.collegeGoal), 4);
  (profile.interests || []).forEach((i) => bump(inferField(i), 5));

  const lookup = (list, id) => list.find((item) => item.id === id);
  (profile.favoriteSubjects || []).forEach((id) =>
    (lookup(FAVORITE_SUBJECTS, id)?.fields || []).forEach((f) => bump(f, 3))
  );
  (profile.hobbies || []).forEach((id) =>
    (lookup(HOBBIES, id)?.fields || []).forEach((f) => bump(f, 2))
  );
  (profile.scenarios || []).forEach((id) =>
    (lookup(SCENARIO_CARDS, id)?.fields || []).forEach((f) => bump(f, 4))
  );

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([field]) => field);
}

/** Headline goal shown across the dashboard, roadmap, and profile. */
export function primaryGoal(profile = {}) {
  if (profile.dreamJob) return profile.dreamJob;
  if (profile.careerGoals?.length) return profile.careerGoals.join(" & ");
  const [top] = resolveFields(profile);
  if (top) return `Exploring ${fieldLabel(top)}`;
  return "Exploring your path";
}
