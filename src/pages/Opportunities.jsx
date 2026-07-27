import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import OpportunityCard from "../components/OpportunityCard";
import { rankOpportunities } from "../lib/recommend";
import { CATEGORIES } from "../data/opportunities";
import Icon from "../components/Icon";
import EmptyArt from "../components/art/EmptyArt";
import { stagger } from "../lib/motion";
import "../styles/Feed.css";

const VIEWS = [
  { id: "recommended", label: "Recommended" },
  { id: "saved", label: "Saved" },
  { id: "completed", label: "Completed" },
];

function Opportunities() {
  const { profile, toggleInList } = useAuth();
  const [view, setView] = useState("recommended");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  // Memoized because a fresh `|| []` on every render would invalidate the
  // filtered list below on every keystroke in the search box.
  const saved = useMemo(() => profile?.savedOpportunities || [], [profile]);
  const completed = useMemo(() => profile?.completedOpportunities || [], [profile]);
  const dismissed = useMemo(() => profile?.dismissedOpportunities || [], [profile]);

  // One catalog, ranked against this student's profile. Filters narrow the same
  // ranked list rather than swapping in a different data source.
  const ranked = useMemo(() => rankOpportunities(profile || {}), [profile]);

  const visible = useMemo(() => {
    let list = ranked;

    if (view === "saved") list = list.filter((o) => saved.includes(o.id));
    else if (view === "completed") list = list.filter((o) => completed.includes(o.id));
    else list = list.filter((o) => !dismissed.includes(o.id));

    if (category !== "all") list = list.filter((o) => o.category === category);

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((o) =>
        [o.title, o.org, o.description, ...o.tags].join(" ").toLowerCase().includes(q)
      );
    }

    return list;
  }, [ranked, view, category, query, saved, completed, dismissed]);

  const availableCategories = useMemo(() => {
    const present = new Set(ranked.map((o) => o.category));
    return CATEGORIES.filter((c) => present.has(c.id));
  }, [ranked]);

  return (
    <main className="page feed">
      <header className="page-head">
        <span className="eyebrow">Matched to you</span>
        <h1>Opportunities</h1>
        <p className="lead">
          Filtered from one shared catalog against your grade, interests, schedule, and
          barriers — so what you see here is actually open to you.
        </p>
      </header>

      <div className="feed-controls card">
        <div className="segmented" role="tablist">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              className={`segment ${view === item.id ? "is-active" : ""}`}
              onClick={() => setView(item.id)}
            >
              {item.label}
              {item.id === "saved" && saved.length > 0 && ` (${saved.length})`}
              {item.id === "completed" && completed.length > 0 && ` (${completed.length})`}
            </button>
          ))}
        </div>

        <div className="feed-search">
          <Icon name="Search" size={16} />
          <input
            className="input"
            type="search"
            placeholder="Search opportunities…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search opportunities"
          />
        </div>
      </div>

      <div className="chip-row feed-chips">
        <button
          type="button"
          className={`chip ${category === "all" ? "is-selected" : ""}`}
          onClick={() => setCategory("all")}
        >
          All
        </button>
        {availableCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${category === c.id ? "is-selected" : ""}`}
            onClick={() => setCategory(c.id)}
          >
            <Icon name={c.icon} size={14} /> {c.label}
          </button>
        ))}
      </div>

      <p className="feed-count muted">
        {visible.length} {visible.length === 1 ? "opportunity" : "opportunities"}
      </p>

      {visible.length > 0 ? (
        <div className="feed-grid">
          {visible.map((opp, index) => (
            <div key={opp.id} className="reveal is-visible" style={stagger(index, 45)}>
            <OpportunityCard
              opportunity={opp}
              saved={saved.includes(opp.id)}
              completed={completed.includes(opp.id)}
              onSave={(id) => toggleInList("savedOpportunities", id)}
              onComplete={(id) => toggleInList("completedOpportunities", id)}
              onDismiss={(id) => toggleInList("dismissedOpportunities", id)}
            />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <EmptyArt variant={view === "saved" ? "saved" : "results"} />
          <h3>Nothing here yet</h3>
          <p>
            {view === "saved"
              ? "Save an opportunity from the Recommended tab and it'll show up here."
              : view === "completed"
              ? "Mark something done and it'll move here."
              : "Try clearing the filters, or update your goals so Compass has more to work with."}
          </p>
        </div>
      )}
    </main>
  );
}

export default Opportunities;
