# Compass

Every student deserves a roadmap.

Compass turns a student's goals, schedule, and real-world constraints into a
personalized step-by-step plan, plus the opportunities and mentors to go with it.

## Running it

```bash
npm install
npm run dev
```

The app runs at the URL Vite prints. **It works with no configuration** — without
Firebase credentials Compass runs in demo mode, storing accounts and answers in
the browser's `localStorage`. Every screen is fully functional; nothing leaves the
device. A banner on the auth screens says so.

### Connecting Firebase

Demo mode exists so the app is reviewable without credentials. For real accounts:

1. In the [Firebase console](https://console.firebase.google.com/), open your
   project → **Project settings** → **General** → **Your apps** → web app →
   **SDK setup and configuration**.
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Firestore** database.
4. Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

5. Restart the dev server.

`isFirebaseConfigured` in `src/firebase/firebase.js` flips automatically and the
demo backend stops being used. No other code changes.

> The config values are client-side identifiers, not secrets — they ship in the JS
> bundle by design. Protect the project with Firestore Security Rules and API key
> restrictions, not by hiding them.

#### Firestore rules

Students should only ever read and write their own document:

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

## How personalization works

Compass never hand-writes content per career. There are two tagged catalogs and
two ranking functions; everything a student sees is those catalogs filtered
against their profile.

| Piece | File | What it does |
| --- | --- | --- |
| Field taxonomy | `src/lib/careerFields.js` | The shared vocabulary. Maps free-text careers, subjects, hobbies, and scenario answers onto ranked field ids. |
| Capacity model | `src/lib/capacity.js` | Derives free hours per week from the schedule and barriers, then a per-horizon task budget. |
| Roadmap engine | `src/lib/roadmap.js` | Scores `data/roadmapTemplates.js` against grade, fields, and barriers; trims to the budget. |
| Recommendations | `src/lib/recommend.js` | Ranks `data/opportunities.js` and `data/mentors.js`, with a plain-language reason per card. |

Adding an opportunity, mentor, or roadmap step means adding one tagged entry to
the relevant file in `src/data/` — never a new page or a per-career list. An entry
can carry several field tags at once, so one science fair reaches engineering,
environmental science, and chemistry students alike.

The roadmap is **derived, never stored**. It is recomputed from the profile on
every render, so updating a schedule or goal in `/profile` immediately rebuilds
the roadmap, the opportunity feed, and the mentor matches. Only student *answers*
and *progress* are persisted.

### Sizing to real life

`weeklyFreeHours()` parses hours out of the schedule answers and subtracts
time-costly barriers. A student with 2 free hours gets 1 task this week; one with
14 gets 3, plus deeper semester and year goals. Tasks that assume a car are
demoted for students who said transportation is hard, and tasks that cost money
are demoted for students who cited financial concerns.

## Routes

| Route | Access |
| --- | --- |
| `/` | Public landing page |
| `/signup`, `/login`, `/forgot-password` | Public; redirect away if signed in |
| `/onboarding` | Signed in, onboarding not yet complete |
| `/loading` | Roadmap generation handoff |
| `/dashboard` | Signed in + onboarded — the home screen |
| `/roadmap`, `/opportunities`, `/mentors`, `/profile` | Signed in + onboarded |

`ProtectedRoute` enforces the order, so nobody reaches a personalized screen
before Compass has anything to personalize with.

## Mentor profiles

The entries in `src/data/mentors.js` are **illustrative samples for the MVP, not
real people**, and the Mentors page labels them as such. Replace the array with a
Firestore `mentors` collection of the same shape when real mentors are onboarded;
`rankMentors()` needs no changes.

## Scripts

```bash
npm run dev      # dev server
npm run build    # production build
npm run lint     # eslint
npm run preview  # preview the production build
```
