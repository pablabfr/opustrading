"use client";
import { Fragment, useEffect, useState } from "react";
import { ads } from "@/lib/site";
import AdSlot from "./AdSlot";
import StoryCard from "./StoryCard";
import { SectionTitle } from "./FrontPage";
import { IconArrowUp, IconSearch } from "./Icons";

const PAGE = 30;

export default function Feed({ title, articles, freshIds, pendingCount, showPending, now, prefs, theme, search, setSearch, live, onOpenChart, watchSet, onToggleWatch }) {
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [title]);
  const every = ads.showInFeedEvery || 7;
  const checkedAgo = live.lastChecked && now ? Math.max(0, Math.round((now - live.lastChecked) / 1000)) : null;
  const status = !live.enabled
    ? "Auto-update is off in settings"
    : !live.online
      ? "Lost connection, trying again…"
      : checkedAgo == null
        ? "Updating automatically"
        : checkedAgo < 5
          ? "Just checked for new stories"
          : `Checked ${checkedAgo < 60 ? `${checkedAgo}s` : `${Math.round(checkedAgo / 60)}m`} ago`;

  return (
    <section className="feed" id="feed" aria-label={title}>
      <SectionTitle
        aside={
          <span className="feed-status">
            <span className={`live-dot sm ${live.online && live.enabled ? "" : "is-off"}`} aria-hidden="true" />
            {status}
          </span>
        }
      >
        {title}
      </SectionTitle>

      <label className="search">
        <IconSearch width={16} height={16} />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search a company, topic or source" aria-label="Search news" maxLength={80} />
      </label>

      {pendingCount > 0 && (
        <button type="button" className="new-pill" onClick={showPending}>
          <IconArrowUp width={14} height={14} /> {pendingCount} new {pendingCount === 1 ? "story" : "stories"}
        </button>
      )}

      <div className="list">
        {articles.slice(0, shown).map((a, i) => (
          <Fragment key={a.id}>
            <div className="reveal">
              <StoryCard a={a} variant="list" fresh={freshIds.has(a.id)} now={now} prefs={prefs} theme={theme} onOpenChart={onOpenChart} watchSet={watchSet} onToggleWatch={onToggleWatch} />
            </div>
            {(i + 1) % every === 0 && <AdSlot slot="feed" />}
          </Fragment>
        ))}
      </div>

      {articles.length === 0 && <p className="empty">Nothing here yet. Try another section, or clear your search.</p>}
      {articles.length > shown && (
        <button type="button" className="btn btn-ghost full load-more" onClick={() => setShown((s) => s + PAGE)}>
          Show {Math.min(PAGE, articles.length - shown)} more
        </button>
      )}
    </section>
  );
}
