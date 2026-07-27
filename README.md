# Compass

Every student deserves a roadmap.

Compass turns a student's goals, schedule, and real-world constraints into a
personalized step-by-step plan, plus the opportunities and mentors to go with it.

---

## Running it

```bash
npm install
npm run dev
```

**It works with no configuration.** Without Firebase credentials Compass runs in
demo mode, storing accounts and answers in the browser's `localStorage`. Every
screen is fully functional; nothing leaves the device. A banner on the auth
screens says so.

```bash
npm run dev      # dev server
npm run build    # production build
npm run lint     # eslint
npm run preview  # preview the production build
```

### Connecting Firebase

1. In the [Firebase console](https://console.firebase.google.com/), open your
   project → **Project settings** → **General** → **Your apps** → web app →
   **SDK setup and configuration**.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Firestore** database.
4. `cp .env.example .env` and fill in the values.
5. Restart the dev server.

`isFirebaseConfigured` in `src/firebase/firebase.js` flips automatically and the
demo backend stops being used. No other code changes.

> The config values are client-side identifiers, not secrets — they ship in the JS
> bundle by design. Protect the project with Firestore Security Rules and API key
> restrictions, not by hiding them.

#### Firestore rules

Students must only ever read and write their own document:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /students/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

# Architecture

## The core idea

**Everything personalized is derived from one student profile.**

The roadmap, opportunity ranking, mentor matches, and dashboard are all pure
functions of that single document. None of them is stored. They are recomputed on
every render, which means the four features can never drift out of sync with each
other or go stale relative to what the student has told us.

Only two things persist: the student's **answers** and their **progress**.

```mermaid
flowchart TD
    A[Onboarding answers] --> P[(Student profile<br/>Firestore or localStorage)]
    E[Profile edits] --> P
    G[Task checkboxes<br/>Saved opportunities] --> P
    P --> C[AuthProvider<br/>single source of truth]
    C --> R[generateRoadmap]
    C --> O[rankOpportunities]
    C --> M[rankMentors]
    R --> D[Dashboard]
    R --> RM[Roadmap page]
    O --> OP[Opportunity feed]
    M --> MP[Mentors page]
    O --> D
    M --> D
```

The practical consequence: editing a schedule field in `/profile` and hitting save
rebuilds the roadmap, re-ranks all 38 opportunities, and re-sorts the mentors —
with no invalidation logic, no refresh, and no chance of a stale cache, because
there is no cache.

## Layers

```
src/
├── firebase/firebase.js      Config + isFirebaseConfigured flag
├── services/                 Backend boundary — the ONLY place Firebase is touched
│   ├── studentService.js       One API the whole app calls
│   └── demoBackend.js          localStorage stand-in when unconfigured
├── context/                  Auth + profile state
│   ├── AuthProvider.jsx        Owns user, profile, derived roadmap
│   └── AuthContext.jsx         Context + useAuth hook
├── lib/                      Pure logic — no React, no I/O, trivially testable
│   ├── careerFields.js         Shared taxonomy; free text → ranked field ids
│   ├── capacity.js             Schedule + barriers → free hours → task budget
│   ├── roadmap.js              Template scoring → four time horizons
│   ├── recommend.js            Opportunity + mentor ranking
│   └── authErrors.js           Firebase error codes → plain language
├── data/                     Tagged catalogs — the content layer
│   ├── opportunities.js        38 real programs
│   ├── roadmapTemplates.js     ~70 task templates
│   └── mentors.js              Mentor profiles (MVP samples)
├── components/               Presentational, mostly stateless
├── pages/                    One per route
└── styles/                   index.css = design tokens; rest compose them
```

Two rules keep this honest:

- **No page imports `firebase/*`.** Everything goes through `services/studentService.js`.
  That single boundary is what lets demo mode be a drop-in substitute.
- **Nothing in `lib/` imports React.** These are pure functions over a profile
  object, which is why they can be tested without a renderer or a browser.

## How personalization actually works

There are no per-career pages. There are two tagged catalogs and two ranking
functions, and everything a student sees is those catalogs filtered against their
profile.

### 1. Field taxonomy — `lib/careerFields.js`

The shared vocabulary that ties onboarding answers to content. `resolveFields()`
turns a profile into a **ranked** list of field ids, weighting explicit choices
above inferred ones:

| Signal | Weight |
| --- | --- |
| Selected career field | 10 |
| Dream job (keyword-matched from free text) | 8 |
| Interests | 5 |
| Scenario card answers | 4 |
| Favorite subjects | 3 |
| Hobbies | 2 |

A student who names a career *and* answers the exploration questions gets a
roadmap weighted toward the career without discarding the rest. A student who
only says "undecided" still comes out with concrete fields to work from — which
is the whole point of the exploration step.

### 2. Capacity — `lib/capacity.js`

The part most college advice skips. `weeklyFreeHours()` parses hour counts out of
the free-text schedule answers ("Grocery store, 14 hrs/week") and subtracts
time-costly barriers, floored at 2 so nobody gets an empty plan:

```
14 baseline − committed hours − barrier cost  →  free hours
```

That number becomes a per-horizon task budget:

| Free hours | Load | Week | Month | Semester | Year |
| --- | --- | --- | --- | --- | --- |
| ≤ 3 | light | 1 | 2 | 2 | 3 |
| ≤ 7 | moderate | 2 | 3 | 3 | 4 |
| > 7 | full | 3 | 4 | 4 | 5 |

Measured effect: an 11th grader with a 14 hr/week job and 10 hrs of caregiving
gets **8 steps** and *"your schedule is packed."* Remove those commitments and the
same student gets **14 steps** and *"you have room to take on more."*

### 3. Roadmap — `lib/roadmap.js` + `data/roadmapTemplates.js`

Every template is tagged with `grades`, `fields`, `horizon`, `priority`, and the
barriers it helps with. Scoring:

```
score = priority
      + centrality of the matched field to this student   (0–6)
      + 3 per barrier this task specifically helps with
      − 5 if it needs travel and transportation is hard
      − 4 if it costs money and finances are a concern
```

Tasks with no `fields` are universal (FAFSA, SAT prep, recommendation letters).
Tasks marked `exploratory` are suppressed once a student has more than two clear
fields — they exist for students who haven't landed anywhere yet.

Sorting is deterministic with an id tiebreak, so the same profile always produces
the same roadmap. That matters because completion state is stored against task
ids; a non-deterministic roadmap would orphan a student's progress.

### 4. Opportunities and mentors — `lib/recommend.js`

`rankOpportunities()` scores the whole catalog and returns it with a
human-readable reason attached to each entry, because *"why am I seeing this?"* is
the difference between a feed that feels personalized and one that feels random.

Notable weights:

- **Field overlap breadth** — an opportunity matching two of a student's fields
  outranks one clipping a single tag. Without this, an architecture event
  outranked a science fair for an environmental engineering student.
- **Near-miss grades are demoted, not hidden**, so a 10th grader can see what's
  coming in 11th.
- **Summer programs are exempt from the weekly-hours check** — they run 40 hrs/week
  but only when school is out.
- Free/paid programs and virtual formats are boosted for students citing
  financial or transportation barriers.

`rankMentors()` weights **shared lived experience as heavily as career overlap**.
The barrier ids collected during onboarding intentionally line up with mentor
`experiences` ids, so the join is direct. That's the premise of the feature, not a
tiebreaker.

## Adding content

This is the part designed to scale without engineering. One tagged entry, never a
new page:

<details>
<summary>Add an opportunity — <code>src/data/opportunities.js</code></summary>

```js
{
  id: "unique-slug",
  title: "Program Name",
  category: "scholarship",        // see CATEGORIES
  org: "Who runs it",
  grades: [10, 11, 12],
  fields: ["engineering", "science"],   // ids from careerFields.js; [] = everyone
  location: "Virtual",
  cost: "Free",                  // "free"/"paid"/"waiver" boosts for financial barriers
  weeklyHours: 4,
  deadline: "Applications close in February",
  url: "https://…",
  description: "One or two sentences a student would actually read.",
  tags: ["free", "virtual"],
  barrierFit: ["financial", "transportation"],
}
```

An entry can carry several field tags at once, so one science fair reaches
engineering, environmental science, and chemistry students alike. That is why the
catalog stays small while coverage stays broad.
</details>

<details>
<summary>Add a roadmap step — <code>src/data/roadmapTemplates.js</code></summary>

```js
t({
  id: "unique-slug",
  title: "What to do",
  detail: "Why, and how to actually start.",
  horizon: "month",              // week | month | semester | year
  grades: [9, 10],
  fields: ["healthcare"],        // omit for a universal task
  priority: 8,                   // higher wins when the budget forces a cut
  hours: 2,
  needsTravel: false,
  barrierBoost: ["first_gen"],
})
```
</details>

<details>
<summary>Add a mentor — <code>src/data/mentors.js</code></summary>

Match the existing shape. `experiences` must use ids from `SHARED_EXPERIENCES`,
which mirror the onboarding barrier ids — that alignment is what makes matching
work.

These entries are **illustrative MVP samples, not real people**, and the Mentors
page labels them as such. To go live, replace the array with a Firestore
`mentors` collection of the same shape; `rankMentors()` needs no changes.
</details>

## Profile schema

The single document at `students/{uid}`:

```js
{
  uid, email, firstName, lastName,
  grade, school, state, specialPrograms: [],

  // Goals
  careerGoals: [],        // field ids
  dreamJob: "",           // free text, keyword-matched
  collegeGoal: "",
  undecided: false,

  // Exploration (only when undecided)
  favoriteSubjects: [], hobbies: [], scenarios: [],

  // Schedule — free text, hours parsed out
  schedule: { schoolHours, clubs, sports, extracurriculars, job, familyResponsibilities },

  // Private, drives both content and pacing
  barriers: [], otherBarrier: "",

  // Progress
  onboardingComplete: false,
  completedTasks: [],            // roadmap template ids
  savedOpportunities: [],
  completedOpportunities: [],
  dismissedOpportunities: [],
  mentorRequests: [],

  createdAt, updatedAt,
}
```

All writes go through `updateProfile()` or `toggleInList()` on the auth context,
which merge-write and update local state in the same step.

## Routing and flow

`ProtectedRoute` enforces the intended progression, so nobody reaches a
personalized screen before Compass has anything to personalize with.

```mermaid
flowchart LR
    L["/"] --> S["/signup"]
    S --> ON["/onboarding"]
    ON --> LO["/loading"]
    LO --> D["/dashboard"]
    D --> RM["/roadmap"]
    D --> OP["/opportunities"]
    D --> MN["/mentors"]
    D --> PR["/profile"]
    PR -.->|rebuilds| D
```

| Route | Access |
| --- | --- |
| `/` | Public |
| `/signup`, `/login`, `/forgot-password` | Public; redirect away if signed in |
| `/onboarding` | Signed in, onboarding incomplete |
| `/loading` | Roadmap generation handoff |
| `/dashboard` | Signed in + onboarded — the home screen |
| `/roadmap`, `/opportunities`, `/mentors`, `/profile` | Signed in + onboarded |

Two ordering hazards are handled explicitly, both found by walking the flow in a
browser:

- **Account creation seeds the profile into context directly** rather than waiting
  for the auth listener. The listener can fire before the profile write lands, and
  a signed-in user with a null profile would slip past the onboarding gate.
- **`toggleInList` reads from a ref, not state.** Two quick clicks would otherwise
  both read the same stale profile and the second would overwrite the first.

## Design system

Run the dev server and open **`/styleguide`** — every token, icon, and component
state renders on one page. If something in the app doesn't appear there, it's
drift: fold it in or take it out. The route is dev-only and never ships.

### Direction

Editorial warmth. Warm neutrals carry the page, **clay is the only action
colour**, and **moss means done** — so a student can tell at a glance what is
actionable and what is finished, without reading a word.

Two details do most of the work:

- **Three surface planes** (`--sunk` / `--paper` / `--raised`). Cards are
  *lighter* than the canvas, never white-on-grey. That inversion is what stops
  the app reading as a dashboard.
- **Warm-tinted shadows** — `rgba(58, 42, 32, …)` rather than neutral black, so
  shadows read as light falling through paper instead of grey haze over it.

`src/index.css` holds the tokens and the shared primitives (`.btn`, `.card`,
`.input`, `.tag`, `.alert`, `.page`, `.eyebrow`). Page stylesheets compose these
and never redefine colour, type, or spacing.

### Type

Self-hosted variable fonts via Fontsource — no third-party request at runtime.

- **Fraunces Variable** — display. Its `SOFT` and `WONK` axes are set per size so
  headlines have character without tipping into novelty.
- **Inter Variable** — body and UI.

Display sizes break register deliberately: a headline should read as a different
voice, not as larger body text.

### Icons and art

No emoji. UI affordances come from **Lucide**, registered explicitly in
`components/Icon.jsx` so the set tree-shakes; data files reference icons by name
(`icon: "Cog"`), keeping the content layer free of JSX.

Four things are drawn specifically for Compass, in `components/art/`:

| Piece | Where |
| --- | --- |
| `CompassRose` | Brand mark, at every size |
| `HorizonGlyph` | Week / month / semester / year, drawn as one widening arc so the four read as a progression |
| `EmptyArt` | Nothing saved, all done, no results |
| `Constellation` | The animated hero field |

### Motion

`lib/motion.js` provides `useReveal`, `useCountUp`, `useParallax`,
`usePointerLight`, and `stagger` — IntersectionObserver and rAF only, no
animation library.

The hero constellation is **progressive enhancement, not a baseline**. Compass's
audience includes students on old phones and metered data, so `canAnimateRichly()`
disables the canvas entirely when any of these hold:

```
prefers-reduced-motion: reduce
navigator.connection.saveData
effectiveType is 2g / slow-2g
hardwareConcurrency < 4
deviceMemory < 4
```

It also pauses via IntersectionObserver when the hero scrolls away and via
`visibilitychange` when the tab is backgrounded — while still painting one static
frame, so a tab loaded in the background is never blank. A static SVG field
renders whenever the canvas is off. The page is never worse, just calmer.

Every `.reveal` element starts visible under reduced motion, so content can never
be permanently hidden by a missed observer.

### Constraints held

Responsive to 375px with no horizontal overflow. Focus-visible on every
interactive element. Icons are `aria-hidden` with accessible names on their
controls.

> The original Vite starter pinned `#root` to a fixed `1126px` with side borders.
> That was the cause of the narrow, caged layout — removed.
