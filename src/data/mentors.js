// Mentor catalog.
//
// These are illustrative profiles for the MVP, not real people — the UI labels
// them as sample profiles so no student believes they are contacting someone
// real. Replace this array with a Firestore `mentors` collection (same shape)
// when real mentors are onboarded; nothing else has to change.
//
// Matching deliberately weights shared *lived experience* as heavily as career
// overlap. That is the premise of the feature: guidance lands differently when
// it comes from someone who started where you are.

export const SHARED_EXPERIENCES = [
  { id: "first_gen", label: "First-generation college student" },
  { id: "immigrant", label: "Immigrant or child of immigrants" },
  { id: "care_siblings", label: "Cared for younger siblings" },
  { id: "financial", label: "Paid their own way through school" },
  { id: "limited_counselor", label: "No college counselor at their school" },
  { id: "transportation", label: "Got around without a car" },
  { id: "worked_hs", label: "Worked a job through high school" },
  { id: "community_college", label: "Started at community college" },
];

export const EXPERIENCE_LABELS = Object.fromEntries(
  SHARED_EXPERIENCES.map((e) => [e.id, e.label])
);

export const MENTORS = [
  {
    id: "maria-g",
    name: "Maria G.",
    role: "Registered Nurse, Pediatric ICU",
    fields: ["healthcare"],
    languages: ["English", "Spanish"],
    education: "BSN, state university — started at community college",
    experiences: ["first_gen", "care_siblings", "worked_hs", "community_college", "financial"],
    story:
      "I watched my two younger brothers every night while my mom worked doubles, so I did homework at 11pm and thought that meant I wasn't a good student. I started at community college because it was what we could afford, transferred after two years, and finished my BSN. The path took longer. It counted exactly the same.",
    advice: "Community college is not a downgrade. It is the same degree for a fraction of the money.",
  },
  {
    id: "david-k",
    name: "David K.",
    role: "Software Engineer",
    fields: ["computer_science"],
    languages: ["English"],
    education: "B.S. Computer Science — self-taught before that",
    experiences: ["first_gen", "limited_counselor", "transportation"],
    story:
      "My high school had one counselor for 600 students and no CS class. I learned to code on library computers because we didn't have internet at home, and I biked there because we had one car. Nobody told me internships existed until my sophomore year of college. That's the part I want to fix for you.",
    advice: "You do not need permission or a class to start building. You need a free editor and a project you actually care about.",
  },
  {
    id: "amina-r",
    name: "Amina R.",
    role: "Civil Engineer",
    fields: ["engineering", "architecture"],
    languages: ["English", "Arabic"],
    education: "B.S. Civil Engineering",
    experiences: ["immigrant", "first_gen", "financial"],
    story:
      "I moved here at fourteen and spent my first year mostly silent because I was learning English. Teachers read that as struggling. A mentorship program put me in a room with an engineer who asked what I wanted to build, not how well I spoke. I applied to engineering school the next year.",
    advice: "Being new to the language says nothing about how good you are at the subject. Find one adult who understands the difference.",
  },
  {
    id: "james-o",
    name: "James O.",
    role: "Environmental Scientist, State Water Agency",
    fields: ["environmental", "science"],
    languages: ["English"],
    education: "M.S. Environmental Science",
    experiences: ["first_gen", "worked_hs", "financial"],
    story:
      "I worked 20 hours a week at a grocery store from sophomore year on, which meant I couldn't do the unpaid summer programs everyone said were essential. What I could do was a science fair project on the creek behind my neighborhood. That project got me into my program.",
    advice: "One deep project beats five shallow activities. Pick something near you and go far into it.",
  },
  {
    id: "priya-s",
    name: "Priya S.",
    role: "Attorney, Public Defender's Office",
    fields: ["law"],
    languages: ["English", "Hindi", "Gujarati"],
    education: "J.D. — undergrad on a full need-based scholarship",
    experiences: ["immigrant", "first_gen", "limited_counselor"],
    story:
      "My parents did not know what the LSAT was, and neither did I until I was twenty. I found mock trial almost by accident junior year and it was the first time school felt like something I was good at rather than something I was surviving.",
    advice: "Ask every adult you meet what they do and how they got there. Most people are flattered, and one answer will change your plan.",
  },
  {
    id: "tasha-w",
    name: "Tasha W.",
    role: "Founder, Community Retail Business",
    fields: ["business", "finance"],
    languages: ["English"],
    education: "B.A. Business — night classes while working",
    experiences: ["care_siblings", "worked_hs", "financial", "community_college"],
    story:
      "I started selling things in high school because we needed the money, not because I was being entrepreneurial. It turned out to be the same skill. I finished my degree at night over six years while running the store.",
    advice: "The hustle you're already doing is experience. Learn to describe it that way on an application.",
  },
  {
    id: "luis-m",
    name: "Luis M.",
    role: "High School Physics Teacher",
    fields: ["education", "science"],
    languages: ["English", "Spanish"],
    education: "B.S. Physics, M.Ed.",
    experiences: ["first_gen", "immigrant", "transportation", "limited_counselor"],
    story:
      "I took three buses to a magnet school across the city. I nearly quit in tenth grade because the commute was two hours each way. A teacher started letting me do homework in her room before the first bus, and that small thing is the reason I graduated.",
    advice: "Tell one teacher what is actually making school hard. Most of them will build something around it.",
  },
  {
    id: "grace-l",
    name: "Grace L.",
    role: "Clinical Psychologist",
    fields: ["psychology", "healthcare"],
    languages: ["English", "Mandarin"],
    education: "Ph.D. Clinical Psychology",
    experiences: ["immigrant", "care_siblings", "first_gen"],
    story:
      "I was the family translator from the age of nine — doctor's offices, landlords, parent-teacher conferences. I thought of it as a chore. It was actually a decade of practice at sitting with people in stressful moments, which is most of my job now.",
    advice: "Responsibilities you did not choose still built real skills. Name them.",
  },
  {
    id: "andre-b",
    name: "André B.",
    role: "Industrial Designer",
    fields: ["arts", "architecture", "engineering"],
    languages: ["English", "French"],
    education: "BFA Industrial Design — portfolio-based admission",
    experiences: ["immigrant", "financial", "limited_counselor"],
    story:
      "Nobody at my school knew what a design portfolio was, so I built mine from photos of things I made in my garage. Design programs care about how you think through a problem, not whether you had studio classes.",
    advice: "Document everything you make, even the bad versions. Process is what portfolios are actually reviewing.",
  },
  {
    id: "renee-h",
    name: "Renée H.",
    role: "Financial Analyst",
    fields: ["finance", "business"],
    languages: ["English"],
    education: "B.S. Finance — full-tuition merit scholarship",
    experiences: ["first_gen", "worked_hs", "financial", "transportation"],
    story:
      "I applied to eleven scholarships senior year and won two. Everyone remembers the two. The applications took about four hours each and paid for my degree, which is the best hourly rate I have ever earned.",
    advice: "Treat scholarship applications like a paid job. Do two a month starting junior year instead of thirty in one panicked December.",
  },
];

export function mentorById(id) {
  return MENTORS.find((m) => m.id === id) || null;
}
