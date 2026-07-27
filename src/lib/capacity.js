// How much can this student realistically take on?
//
// The roadmap and the opportunity feed both need one honest number: free hours
// per week. Deriving it here (instead of asking students to estimate) keeps the
// two features consistent and means a schedule edit updates both at once.

export const SCHEDULE_FIELDS = [
  { id: "schoolHours", label: "School hours", placeholder: "e.g. 8:00am – 3:15pm", hoursHint: 0 },
  { id: "clubs", label: "Clubs", placeholder: "e.g. Robotics, 2 hrs/week" },
  { id: "sports", label: "Sports", placeholder: "e.g. Track practice, 8 hrs/week" },
  { id: "extracurriculars", label: "Other extracurriculars", placeholder: "e.g. Church youth group, 3 hrs/week" },
  { id: "job", label: "Job", placeholder: "e.g. Weekends at a grocery store, 12 hrs/week" },
  { id: "familyResponsibilities", label: "Family responsibilities", placeholder: "e.g. Watch my brother after school, 10 hrs/week" },
];

// Barriers that cost real time, versus ones that are about access and don't
// reduce hours (those change *which* tasks we recommend, not how many).
const TIME_COSTLY_BARRIERS = {
  care_siblings: 4,
  transportation: 2,
};

const BASE_FREE_HOURS = 14;

/** Pull "12 hrs", "8 hours/week", or a bare "10" out of a free-text answer. */
export function parseHours(text) {
  if (!text) return 0;
  const str = String(text).toLowerCase();

  const withUnit = str.match(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:hr|hour)/);
  if (withUnit) return Number(withUnit[1]);

  // "3x a week for 2 hours" style answers land on the larger number; a bare
  // number is treated as hours only when it isn't obviously a clock time.
  const bare = str.match(/(?:^|\s)(\d{1,2})(?:\s|$)/);
  if (bare && !/[:apm]/.test(str)) return Number(bare[1]);

  return 0;
}

/**
 * Free hours per week, floored at 2 so a student who is stretched thin still
 * gets a roadmap rather than an empty screen.
 */
export function weeklyFreeHours(profile = {}) {
  const schedule = profile.schedule || {};
  const committed = ["clubs", "sports", "extracurriculars", "job", "familyResponsibilities"]
    .reduce((sum, key) => sum + parseHours(schedule[key]), 0);

  const barrierCost = (profile.barriers || []).reduce(
    (sum, id) => sum + (TIME_COSTLY_BARRIERS[id] || 0),
    0
  );

  return Math.max(2, BASE_FREE_HOURS - committed - barrierCost);
}

/**
 * Tasks to surface per horizon. A student with 2 free hours a week gets a short,
 * achievable list; one with 14 gets the full plan. Capping this is the whole
 * point — an unrealistic roadmap is worse than no roadmap.
 */
export function taskBudget(profile = {}) {
  const hours = weeklyFreeHours(profile);
  if (hours <= 3) return { week: 1, month: 2, semester: 2, year: 3, load: "light" };
  if (hours <= 7) return { week: 2, month: 3, semester: 3, year: 4, load: "moderate" };
  return { week: 3, month: 4, semester: 4, year: 5, load: "full" };
}

export function loadDescription(profile = {}) {
  const hours = weeklyFreeHours(profile);
  const { load } = taskBudget(profile);
  const phrasing = {
    light: "Your schedule is packed, so Compass is keeping this week short and doable.",
    moderate: "Compass sized this plan to the time you actually have each week.",
    full: "You have room to take on more, so this plan is ambitious.",
  };
  return { hours, load, message: phrasing[load] };
}
