"use client";
import { londonTime } from "@/lib/time";

// A slow, continuous "Latest" headline ticker (inspired by React Bits' "Scroll Velocity").
// It pauses when you hover or focus it, and stays still if you've asked for less motion.
export default function LatestStrip({ articles }) {
  const items = articles.slice(0, 10);
  if (!items.length) return null;

  const row = (dup) =>
    items.map((a) => (
      <a key={(dup ? "d-" : "") + a.id} href={a.link} target="_blank" rel="noopener nofollow" className="ls-item" tabIndex={dup ? -1 : undefined}>
        <span className="ls-time">{londonTime(a.published)}</span>
        {a.title}
      </a>
    ));

  return (
    <div className="latest" role="region" aria-label="Latest headlines">
      <span className="latest-label">
        <span className="live-dot" aria-hidden="true" />
        Latest
      </span>
      <div className="latest-viewport">
        <div className="latest-track" style={{ animationDuration: `${Math.max(40, items.length * 8)}s` }}>
          <div className="latest-set">{row(false)}</div>
          <div className="latest-set" aria-hidden="true">
            {row(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
