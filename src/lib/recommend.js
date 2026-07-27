import { OPPORTUNITIES } from "../data/opportunities";
import { MENTORS, EXPERIENCE_LABELS } from "../data/mentors";
import { resolveFields } from "./careerFields";
import { weeklyFreeHours } from "./capacity";

function parseGrade(grade) {
  const n = parseInt(String(grade).replace(/\D/g, ""), 10);
  return Number.isFinite(n) && n >= 6 && n <= 12 ? n : 9;
}

const FREE_COST = /free|no cost|waiver|stipend|paid/i;

/**
 * Rank the shared opportunity catalog for one student.
 *
 * Returns every eligible opportunity with a score and a short human-readable
 * reason, because "why am I seeing this?" is the difference between a feed that
 * feels personalized and one that feels random.
 */
export function rankOpportunities(profile = {}) {
  const grade = parseGrade(profile.grade);
  const fields = resolveFields(profile);
  const barriers = profile.barriers || [];
  const freeHours = weeklyFreeHours(profile);

  return OPPORTUNITIES.map((opp) => {
    const eligible = opp.grades.includes(grade);
    const matchIndex = opp.fields.findIndex((f) => fields.includes(f));
    const isUniversal = opp.fields.length === 0;

    let score = 0;
    const reasons = [];

    if (matchIndex !== -1) {
      const studentRank = fields.indexOf(opp.fields[matchIndex]);
      score += Math.max(6, 20 - studentRank * 4);

      // Reward breadth of overlap. An opportunity that speaks to two of a
      // student's fields is a better fit than one that clips a single tag —
      // this is what keeps an architecture event from outranking a science
      // program for a student interested in engineering *and* the environment.
      const overlap = opp.fields.filter((f) => fields.includes(f)).length;
      score += (overlap - 1) * 6;

      reasons.push("Matches your career interests");
    } else if (isUniversal) {
      // Scholarships and college-prep tasks apply to everyone.
      score += 10;
      reasons.push("Applies to every student on a college path");
    }

    if (eligible) {
      score += 8;
    } else {
      // Keep near-miss grades visible but well below the fold rather than hiding
      // them — a 10th grader should be able to see what's coming in 11th.
      const nearest = Math.min(...opp.grades.map((g) => Math.abs(g - grade)));
      score -= nearest * 6;
    }

    const helpfulFor = opp.barrierFit.filter((b) => barriers.includes(b));
    if (helpfulFor.length) {
      score += helpfulFor.length * 5;
      reasons.push("Built for the barriers you told us about");
    }

    if (barriers.includes("financial") && FREE_COST.test(opp.cost)) {
      score += 4;
      if (!reasons.includes("Built for the barriers you told us about")) {
        reasons.push("Free or paid, not out of pocket");
      }
    }
    if (barriers.includes("transportation") && /virtual/i.test(opp.location)) {
      score += 4;
      reasons.push("Fully virtual — no travel needed");
    }

    // Time fit. Summer programs run 40 hours a week but only during the summer,
    // so they aren't penalized against the school-year budget.
    const isSummer = opp.category === "summer_program" || opp.weeklyHours >= 30;
    if (!isSummer) {
      if (opp.weeklyHours <= freeHours) {
        score += 5;
        if (freeHours <= 5) reasons.push("Fits the hours you actually have free");
      } else {
        score -= (opp.weeklyHours - freeHours) * 2;
      }
    }

    return {
      ...opp,
      score,
      eligible,
      reasons: reasons.slice(0, 2),
      fitsSchedule: isSummer || opp.weeklyHours <= freeHours,
    };
  })
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .filter((opp) => opp.score > 0);
}

/**
 * Rank mentors, weighting shared lived experience as heavily as career overlap.
 * Barrier ids from onboarding line up with mentor experience ids by design.
 */
export function rankMentors(profile = {}) {
  const fields = resolveFields(profile);
  const barriers = profile.barriers || [];

  return MENTORS.map((mentor) => {
    let score = 0;
    const shared = [];

    const matchIndex = mentor.fields.findIndex((f) => fields.includes(f));
    if (matchIndex !== -1) {
      const studentRank = fields.indexOf(mentor.fields[matchIndex]);
      score += Math.max(5, 18 - studentRank * 4);
    }

    mentor.experiences.forEach((exp) => {
      if (barriers.includes(exp)) {
        score += 9;
        shared.push(EXPERIENCE_LABELS[exp]);
      }
    });

    // First-gen is the single strongest predictor of who benefits from a mentor,
    // so it gets extra weight beyond the generic experience match.
    if (barriers.includes("first_gen") && mentor.experiences.includes("first_gen")) {
      score += 4;
    }

    return { ...mentor, score, shared: shared.slice(0, 3), careerMatch: matchIndex !== -1 };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

/** Plain-language explanation shown on each mentor card. */
export function mentorReason(mentor) {
  if (mentor.shared.length && mentor.careerMatch) {
    return `Works in a field you're interested in, and shares your experience: ${mentor.shared[0].toLowerCase()}.`;
  }
  if (mentor.shared.length) {
    return `Shares your experience: ${mentor.shared.map((s) => s.toLowerCase()).join(", ")}.`;
  }
  if (mentor.careerMatch) {
    return "Works in a field you're interested in.";
  }
  return "Took a non-traditional path worth hearing about.";
}
