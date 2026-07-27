# Compass front-end redesign — build map

Direction: **editorial warmth + depth** · **full cinematic motion** · **Lucide + bespoke art** · **all surfaces**

---

## 0. What we're fixing

| Symptom | Root cause |
| --- | --- |
| Reads as AI-generated | 79 emoji across 12 files doing the job of an icon system |
| Type looks generic | CSS declares Inter/Poppins, never loads them — silently falls back to system-ui |
| Forgettable | Default navy-SaaS palette, uniform white-card-on-gray, no depth variation |
| Flat hero | The "illustration" is a CSS mockup of the product |
| Static | One animation (`fade-up`) doing all the work |

---

## 1. Foundation

### Dependencies (3 adds, all self-hosted — no CDN, no runtime fetch)

```
lucide-react                      icon system
@fontsource-variable/fraunces     display face
@fontsource-variable/inter        body/UI face
```

### Palette — `src/styles/tokens.css`

Warm neutrals carry the page; clay is the single action colour; moss means done.

```
ink        #1A1614   warm near-black, display text
ink-2      #4A423C   body
ink-3      #7A706A   secondary
ink-4      #A2988F   tertiary / meta
paper      #FAF7F2   canvas
raised     #FFFDFA   card surface (lighter than canvas, not white)
sunk       #F2EDE4   wells, inputs, inset areas
line       #E7DFD4   hairlines
umber      #221D19   inverted sections
clay       #C25E3A   primary action
clay-deep  #9E4526   hover/pressed
moss       #3F5E4A   completion, progress
gold       #C9973F   highlight, saved
```

Depth comes from **three surface planes** (sunk / paper / raised) plus warm-tinted
shadows — `rgba(58, 42, 32, …)` rather than neutral black, so shadows read as
light through paper rather than grey haze.

### Typography

- **Fraunces Variable** — display. Optical-size, `SOFT` and `WONK` axes let
  headlines get genuinely characterful rather than "a serif."
- **Inter Variable** — body and UI.

Modular scale, 1.25 at text sizes, a deliberate break at display so headlines feel
like a different register rather than just bigger body text. Optical alignment and
tightened tracking on large sizes.

### Motion primitives

`src/lib/motion.js` — one shared `useReveal`, `useCountUp`, `useParallax`,
and a capability gate. No animation library.

---

## 2. Icons — retiring all 79 emoji

| Set | Count | Source |
| --- | --- | --- |
| Career fields | 12 | Lucide, mapped in `careerFields.js` |
| Opportunity categories | 9 | Lucide, mapped in `opportunities.js` |
| Barriers | 6 | Lucide |
| Time horizons | 4 | **bespoke** — a sequence of arc/marker glyphs that read as one system |
| UI affordances | ~15 | Lucide |
| Brand mark | 1 | **bespoke** compass rose, replaces 🧭 |
| Mentor avatars | — | generated geometric monograms |

Data files change from `icon: "⚙️"` to `icon: "Cog"` (a Lucide export name), so the
content layer stays declarative and free of JSX.

### Bespoke SVG

1. **Compass rose** — brand mark, at three sizes.
2. **Hero constellation** — animated canvas (below).
3. **Four horizon glyphs** — week / month / semester / year as a visual progression.
4. **Three empty states** — no saved opportunities, all tasks done, no results.

---

## 3. Cinematic layer

| # | Effect | Where | Notes |
| --- | --- | --- | --- |
| 1 | **Constellation canvas** — drifting stars linked by hairlines, cursor attracts nearby nodes, slow compass-rose formation | Landing hero | On-metaphor: navigation, wayfinding. ~6kb, rAF |
| 2 | Multi-layer parallax | Landing | transform-only, compositor-friendly |
| 3 | Cursor-reactive warm light | Landing, auth aside | radial gradient tracking pointer |
| 4 | Scroll-driven narrative | Landing problem section | IntersectionObserver, staged reveals |
| 5 | Count-up statistics | Landing, dashboard | on enter-view |
| 6 | Staggered card entrance | All grids | 60ms cascade |
| 7 | Route transitions | Global | 240ms crossfade + lift |
| 8 | Animated progress ring | Dashboard, roadmap | SVG `stroke-dashoffset`, replaces the flat bar |
| 9 | Card hover depth + subtle tilt | All cards | |
| 10 | Task check-off | Roadmap | stroke-draw checkmark + settle |

### Guardrails (this is the part that keeps it from being irresponsible)

Compass's own audience includes students on old phones and metered data. The
canvas is **progressive enhancement**, disabled when any of these hold:

```
prefers-reduced-motion: reduce
navigator.connection.saveData === true
navigator.hardwareConcurrency < 4
hero is off-screen  (IntersectionObserver pauses rAF)
document.hidden     (visibilitychange pauses rAF)
```

Static SVG fallback in every disabled case — the page is never worse, just calmer.

---

## 4. Screen-by-screen

| Screen | Work |
| --- | --- |
| **Landing** | Constellation hero, cursor light, parallax, scroll narrative, count-up stats, bespoke section art, inverted umber CTA band |
| **Auth** (3) | Editorial split, cursor-reactive aside, real field styling, compass-rose mark |
| **Onboarding** | Full-bleed steps, redesigned progress with step names, Lucide choice cards, animated step transitions, exploration cards get real presence |
| **Dashboard** | Animated progress ring, horizon rail with bespoke glyphs, restructured hierarchy, staggered reveals |
| **Roadmap** | Four horizons as a visual timeline rather than four equal cards; stroke-draw check-off; per-horizon progress |
| **Opportunities** | Editorial cards, category icons, refined filter bar, empty-state art |
| **Mentors** | Generated monogram avatars, pull-quote treatment for stories, shared-experience chips |
| **Profile** | Sectioned editorial form, live capacity readout that animates as the schedule changes |

Plus `/styleguide` — a dev-only route rendering every token, type size, icon, and
component state on one page. This is what keeps the system consistent instead of
drifting back toward vibe-coded.

---

## 5. Constraints held

- Zero visual regressions in behaviour — all logic, routing, and data flow untouched.
- `npm run lint` and `npm run build` clean.
- Responsive to 375px, no horizontal overflow.
- Full `prefers-reduced-motion` support.
- Focus-visible states on every interactive element; icons get `aria-hidden` with
  real accessible names on their controls.
- Fonts self-hosted and subset — no third-party requests at runtime.

## 6. Honest cost

Bundle goes from 884kb → roughly 930–960kb before code-splitting. Firebase is
~700kb of that and is the real problem; splitting it out is the higher-leverage
win and is listed separately in the gap list. Fonts add ~90kb (woff2, subset,
`font-display: swap`). Canvas adds ~6kb.
