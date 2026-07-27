import { useState } from "react";
import Icon from "../components/Icon";
import ChoiceCard from "../components/ChoiceCard";
import ProgressBar from "../components/ProgressBar";
import ProgressRing from "../components/ProgressRing";
import TaskItem from "../components/TaskItem";
import CompassRose from "../components/art/CompassRose";
import HorizonGlyph from "../components/art/HorizonGlyph";
import EmptyArt from "../components/art/EmptyArt";
import { CAREER_FIELDS } from "../lib/careerFields";
import { CATEGORIES } from "../data/opportunities";
import "../styles/StyleGuide.css";

// Dev-only reference page. Rendering every token, icon, and component state in
// one place is what keeps the system consistent as the app grows — drift is what
// makes an interface look assembled rather than designed.

const RAMP = [
  ["--ink", "Ink"], ["--ink-2", "Ink 2"], ["--ink-3", "Ink 3"], ["--ink-4", "Ink 4"],
  ["--line", "Line"], ["--sunk", "Sunk"], ["--paper", "Paper"], ["--raised", "Raised"],
  ["--umber", "Umber"], ["--clay", "Clay"], ["--clay-deep", "Clay deep"],
  ["--moss", "Moss"], ["--gold", "Gold"], ["--rust", "Rust"],
];

const TYPE = [
  ["display-1", "Display 1", "Every student deserves a roadmap."],
  ["h1", "Heading 1", "Every student deserves a roadmap."],
  ["h2", "Heading 2", "Ambition isn't what students are missing."],
  ["h3", "Heading 3", "This Semester"],
  ["lead", "Lead", "Compass turns your goals, your schedule, and your real constraints into a plan."],
  ["body", "Body", "Concrete steps for this week, this month, this semester, and this year."],
  ["small", "Small", "Regional fairs run January through March."],
  ["eyebrow", "Eyebrow", "Four horizons"],
];

const UI_ICONS = [
  "ArrowRight", "ArrowUpRight", "Check", "CheckCircle2", "Bookmark", "BookmarkCheck",
  "EyeOff", "ExternalLink", "MapPin", "Clock", "CalendarDays", "Wallet", "Users",
  "Sparkles", "Info", "AlertCircle", "LogOut", "Pencil", "Search", "Menu", "X",
  "SlidersHorizontal", "Target", "Route", "Flag", "Quote", "Languages", "School",
];

const DEMO_TASK = {
  id: "demo",
  title: "Email three professors at a nearby college",
  detail: "Short, specific, and about their actual research. Two will not answer.",
  hours: 2,
  field: "science",
};

function Swatch({ token, label }) {
  return (
    <div className="sg-swatch">
      <span className="sg-chip" style={{ background: `var(${token})` }} />
      <code>{token}</code>
      <span className="muted">{label}</span>
    </div>
  );
}

function Row({ title, children, note }) {
  return (
    <section className="sg-row">
      <header>
        <h2>{title}</h2>
        {note && <p className="muted">{note}</p>}
      </header>
      <div className="sg-row-body">{children}</div>
    </section>
  );
}

function StyleGuide() {
  const [selected, setSelected] = useState(["engineering"]);
  const [done, setDone] = useState(false);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <main className="page styleguide">
      <header className="page-head">
        <span className="eyebrow">Reference</span>
        <h1>Design system</h1>
        <p className="lead">
          Every token, icon, and component state Compass uses. If something on a page
          doesn't appear here, it's drift — fold it in or take it out.
        </p>
      </header>

      <Row title="Colour" note="Warm neutrals carry the page. Clay is the only action colour; moss means done.">
        <div className="sg-swatches">
          {RAMP.map(([token, label]) => (
            <Swatch key={token} token={token} label={label} />
          ))}
        </div>
      </Row>

      <Row title="Type" note="Fraunces for display, Inter for body and UI. Display breaks register deliberately.">
        <div className="sg-type">
          {TYPE.map(([kind, label, sample]) => (
            <div className="sg-type-row" key={kind}>
              <span className="sg-type-label">{label}</span>
              {kind === "display-1" && <p className="display-1">{sample}</p>}
              {kind === "h1" && <h1>{sample}</h1>}
              {kind === "h2" && <h2>{sample}</h2>}
              {kind === "h3" && <h3>{sample}</h3>}
              {kind === "lead" && <p className="lead">{sample}</p>}
              {kind === "body" && <p>{sample}</p>}
              {kind === "small" && <p style={{ fontSize: "var(--t-sm)" }}>{sample}</p>}
              {kind === "eyebrow" && <span className="eyebrow">{sample}</span>}
            </div>
          ))}
        </div>
      </Row>

      <Row title="Bespoke art" note="Drawn for Compass rather than borrowed — brand mark, horizon glyphs, empty states.">
        <div className="sg-art">
          <div>
            <CompassRose size={56} style={{ color: "var(--clay)" }} />
            <code>CompassRose</code>
          </div>
          {["week", "month", "semester", "year"].map((h) => (
            <div key={h}>
              <span style={{ color: "var(--clay)" }}><HorizonGlyph horizon={h} size={44} /></span>
              <code>{h}</code>
            </div>
          ))}
        </div>

        <div className="sg-art sg-art-empty">
          {["saved", "done", "results"].map((v) => (
            <div key={v}>
              <EmptyArt variant={v} size={124} />
              <code>{v}</code>
            </div>
          ))}
        </div>
      </Row>

      <Row title="Icons" note="Lucide, one stroke weight, referenced by name from the data layer.">
        <div className="sg-icons">
          {CAREER_FIELDS.map((f) => (
            <div key={f.id} title={f.label}><Icon name={f.icon} size={20} /><span>{f.icon}</span></div>
          ))}
          {CATEGORIES.map((c) => (
            <div key={c.id} title={c.label}><Icon name={c.icon} size={20} /><span>{c.icon}</span></div>
          ))}
          {UI_ICONS.map((name) => (
            <div key={name} title={name}><Icon name={name} size={20} /><span>{name}</span></div>
          ))}
        </div>
      </Row>

      <Row title="Buttons">
        <div className="sg-stack">
          <button className="btn btn-primary">Primary</button>
          <button className="btn btn-secondary">Secondary</button>
          <button className="btn btn-ghost">Ghost</button>
          <button className="btn btn-primary" disabled>Disabled</button>
          <button className="btn btn-primary btn-lg">Large <Icon name="ArrowRight" size={18} /></button>
          <button className="btn btn-secondary btn-sm">Small</button>
        </div>
      </Row>

      <Row title="Form fields">
        <div className="sg-grid-2">
          <div className="field">
            <label htmlFor="sg-a">Label</label>
            <input id="sg-a" className="input" placeholder="Placeholder" />
            <p className="hint">Helper text sits under the field.</p>
          </div>
          <div className="field">
            <label htmlFor="sg-b">With error</label>
            <input id="sg-b" className="input" defaultValue="nope" aria-invalid="true" />
            <p className="hint hint-error">Passwords do not match.</p>
          </div>
        </div>

        <div className="chip-row">
          <button className="chip is-selected">Selected</button>
          <button className="chip">Default</button>
          <button className="chip"><Icon name="Trophy" size={14} /> With icon</button>
        </div>
      </Row>

      <Row title="Choice cards">
        <div className="choice-grid">
          {CAREER_FIELDS.slice(0, 4).map((f) => (
            <ChoiceCard
              key={f.id}
              icon={f.icon}
              label={f.label}
              selected={selected.includes(f.id)}
              onClick={() => toggle(f.id)}
              size="sm"
            />
          ))}
        </div>
      </Row>

      <Row title="Progress" note="The ring sweeps from zero on mount; the bar transitions on change.">
        <div className="sg-progress">
          <ProgressRing percent={62} label="complete" />
          <div style={{ flex: 1, minWidth: 240, display: "grid", gap: "20px" }}>
            <ProgressBar percent={62} label="8 of 13 steps done" size="lg" />
            <ProgressBar percent={30} label="Moss tone" tone="moss" />
          </div>
        </div>
      </Row>

      <Row title="Tasks" note="Click the box — the tick draws itself rather than popping in.">
        <ul className="task-list">
          <TaskItem task={DEMO_TASK} done={done} onToggle={() => setDone((v) => !v)} />
        </ul>
      </Row>

      <Row title="Tags and alerts">
        <div className="tag-list">
          <span className="tag">Default</span>
          <span className="tag tag-clay">Clay</span>
          <span className="tag tag-moss">Moss</span>
          <span className="tag tag-gold">Gold</span>
          <span className="tag tag-outline">Outline</span>
        </div>

        <div className="sg-alerts">
          <p className="alert alert-info"><Icon name="Info" size={16} /><span>Informational message.</span></p>
          <p className="alert alert-success"><Icon name="CheckCircle2" size={16} /><span>Saved successfully.</span></p>
          <p className="alert alert-warn"><Icon name="AlertCircle" size={16} /><span>Demo mode is active.</span></p>
          <p className="alert alert-error"><Icon name="AlertCircle" size={16} /><span>Incorrect email or password.</span></p>
        </div>
      </Row>

      <Row title="Surfaces" note="Three planes: sunk, paper, raised. Cards are lighter than the canvas, never white on grey.">
        <div className="sg-grid-3">
          <div className="card"><h4>Raised</h4><p className="muted">Default card surface.</p></div>
          <div className="card card-sunk"><h4>Sunk</h4><p className="muted">Wells and secondary panels.</p></div>
          <div className="card inverse" style={{ background: "var(--umber)", borderColor: "transparent" }}>
            <h4>Inverse</h4><p className="muted">Umber sections invert the ramp.</p>
          </div>
        </div>
      </Row>
    </main>
  );
}

export default StyleGuide;
