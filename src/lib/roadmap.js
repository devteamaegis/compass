import { ROADMAP_TASKS } from "../data/roadmapTemplates";
import { resolveFields, fieldLabel, primaryGoal } from "./careerFields";
import { taskBudget, loadDescription } from "./capacity";

export const HORIZONS = [
  { id: "week", label: "This Week", blurb: "Small enough to actually finish in the next seven days." },
  { id: "month", label: "This Month", blurb: "Things that need a few sittings." },
  { id: "semester", label: "This Semester", blurb: "Bigger moves that need lead time." },
  { id: "year", label: "This School Year", blurb: "The milestones this year is really about." },
];

export const HORIZON_LABELS = Object.fromEntries(HORIZONS.map((h) => [h.id, h.label]));

function parseGrade(grade) {
  const n = parseInt(String(grade).replace(/\D/g, ""), 10);
  return Number.isFinite(n) && n >= 6 && n <= 12 ? n : 9;
}

/**
 * Score one template against one student. Returns null when the task does not
 * apply at all, otherwise the score plus the field that actually matched — a
 * task tagged ["architecture", "engineering"] should show "Engineering" to a
 * student who chose engineering, not whichever tag happens to be first.
 */
function scoreTask(task, { grade, fields, barriers }) {
  if (!task.grades.includes(grade)) return null;

  const isUniversal = task.fields.length === 0;
  const matchIndex = task.fields.findIndex((f) => fields.includes(f));

  // A field-specific task only applies if the student actually has that field.
  // Exploratory tasks are the exception: they exist precisely for students who
  // have not landed on a field yet.
  if (!isUniversal && matchIndex === -1) return null;
  if (task.exploratory && fields.length > 2) return null;

  let score = task.priority;

  if (!isUniversal) {
    // Rank by how central the field is to this student, not just whether it matched.
    const studentRank = fields.indexOf(task.fields[matchIndex]);
    score += Math.max(0, 6 - studentRank * 2);
  }

  const helpfulFor = task.barrierBoost.filter((b) => barriers.includes(b)).length;
  score += helpfulFor * 3;

  // Students who told us transportation is a problem should not open their
  // roadmap to a list of things that require getting across town.
  if (task.needsTravel && barriers.includes("transportation")) score -= 5;
  if (task.costs && barriers.includes("financial")) score -= 4;

  return { score, matchedField: isUniversal ? null : task.fields[matchIndex] };
}

/**
 * Build the student's roadmap from the shared template pool.
 *
 * Deterministic: the same profile always produces the same roadmap, so completion
 * state stored against task ids stays meaningful across sessions.
 */
export function generateRoadmap(profile = {}) {
  const grade = parseGrade(profile.grade);
  const fields = resolveFields(profile);
  const barriers = profile.barriers || [];
  const budget = taskBudget(profile);

  const scored = ROADMAP_TASKS.map((task) => ({
    task,
    result: scoreTask(task, { grade, fields, barriers }),
  })).filter((entry) => entry.result !== null);

  const horizons = HORIZONS.map((horizon) => {
    const tasks = scored
      .filter((entry) => entry.task.horizon === horizon.id)
      .sort((a, b) => b.result.score - a.result.score || a.task.id.localeCompare(b.task.id))
      .slice(0, budget[horizon.id])
      .map(({ task, result }) => ({
        id: task.id,
        title: task.title,
        detail: task.detail,
        hours: task.hours,
        horizon: horizon.id,
        field: result.matchedField,
      }));

    return { ...horizon, tasks };
  });

  return {
    goal: primaryGoal(profile),
    fields,
    fieldLabels: fields.slice(0, 3).map(fieldLabel),
    grade,
    horizons,
    capacity: loadDescription(profile),
    totalTasks: horizons.reduce((sum, h) => sum + h.tasks.length, 0),
  };
}

/** Percent of the generated roadmap the student has checked off. */
export function roadmapProgress(roadmap, completedIds = []) {
  const done = new Set(completedIds);
  const all = roadmap.horizons.flatMap((h) => h.tasks);
  const completed = all.filter((t) => done.has(t.id)).length;
  return {
    completed,
    total: all.length,
    percent: all.length ? Math.round((completed / all.length) * 100) : 0,
  };
}

/** Today's short list — the week's tasks the student hasn't finished. */
export function todaysTasks(roadmap, completedIds = [], limit = 3) {
  const done = new Set(completedIds);
  const week = roadmap.horizons.find((h) => h.id === "week")?.tasks || [];
  const rest = roadmap.horizons
    .filter((h) => h.id !== "week")
    .flatMap((h) => h.tasks);

  return [...week, ...rest].filter((t) => !done.has(t.id)).slice(0, limit);
}
