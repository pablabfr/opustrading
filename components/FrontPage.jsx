"use client";
import { useMemo } from "react";
import { heroSymbols, sourceCount } from "@/lib/site";
import { fmtDuration, marketStatuses, timeAgo } from "@/lib/time";
import CountUp from "./CountUp";
import StoryCard from "./StoryCard";
import TVWidget from "./TVWidget";
import MarketData from "./MarketData";
import { SummaryGlyph } from "./Icons";

export function SectionTitle({ children, aside }) {
  return (
    <div className="section-title">
      <h2>{children}</h2>
      {aside}
    </div>
  );
}

function Mood({ articles }) {
  const m = useMemo(() => {
    const c = { positive: 0, negative: 0, other: 0 };
    for (const a of articles) {
      if (a.sentiment === "positive") c.positive++;
      else if (a.sentiment === "negative") c.negative++;
      else if (a.sentiment) c.other++;
    }
    return { ...c, total: c.positive + c.negative + c.other };
  }, [articles]);
  const pct = (n) => (m.total ? Math.round((n / m.total) * 100) : 0);
  return (
    <div className="stat stat-mood">
      <span className="stat-label">Mood today</span>
      {m.total ? (
        <>
          <div className="mood" role="img" aria-label={`${pct(m.positive)}% good news, ${pct(m.negative)}% bad news`}>
            <span className="mood-pos" style={{ flexGrow: m.positive }} />
            <span className="mood-mid" style={{ flexGrow: m.other }} />
            <span className="mood-neg" style={{ flexGrow: m.negative }} />
          </div>
          <div className="mood-legend">
            <span className="pos">{pct(m.positive)}% good</span>
            <span className="neg">{pct(m.negative)}% bad</span>
          </div>
        </>
      ) : (
        <span className="muted small">Waiting for summaries</span>
      )}
    </div>
  );
}

export default function FrontPage({ data, lead, top, now, prefs, theme, onOpenChart, watchSet, onToggleWatch, freshIds }) {
  const last24 = useMemo(() => {
    const cutoff = (data.updated ? new Date(data.updated).getTime() : Date.now()) - 86400000;
    return data.articles.filter((a) => new Date(a.published).getTime() > cutoff);
  }, [data]);
  const exchanges = now ? marketStatuses(now) : null;
  const cardProps = { now, prefs, theme, onOpenChart, watchSet, onToggleWatch };

  return (
    <>
      <section className="front" aria-label="Top story">
        <div className="front-lead reveal">{lead && <StoryCard a={lead} variant="lead" fresh={freshIds.has(lead.id)} {...cardProps} />}</div>
        <aside className="front-side">
          <div className="briefing reveal">
            <div className="briefing-head">
              <span className="briefing-title">The Briefing</span>
              {data.updated && now && <span className="muted small">Updated {timeAgo(data.updated, now)}</span>}
            </div>
            <p className="briefing-text">{data.briefing || "Today's market round-up will appear here once the AI is connected. Live prices and headlines are already running."}</p>
            <p className="ai-note">
              <SummaryGlyph /> Written by AI from today's headlines
            </p>
          </div>

          <div className="exchanges reveal" aria-label="Stock market hours">
            {(exchanges || []).map((ex) => (
              <div key={ex.id} className={`exchange ${ex.open ? "is-open" : ""}`}>
                <span className="exchange-name">
                  <span className="dot" />
                  {ex.name}
                </span>
                <span className="exchange-state">{ex.open ? `Open · closes in ${fmtDuration(ex.minutes)}` : `Opens in ${fmtDuration(ex.minutes)}`}</span>
              </div>
            ))}
            <div className="exchange is-open">
              <span className="exchange-name">
                <span className="dot" />
                Crypto
              </span>
              <span className="exchange-state">Trades 24/7</span>
            </div>
          </div>

          <div className="stats reveal">
            <div className="stat">
              <span className="stat-label">Stories today</span>
              <CountUp to={last24.length} className="stat-value" />
            </div>
            <div className="stat">
              <span className="stat-label">Sources</span>
              <CountUp to={sourceCount} className="stat-value" />
            </div>
            {prefs.showMood && <Mood articles={last24} />}
          </div>
        </aside>
      </section>

      {top.length > 0 && (
        <section className="block">
          <SectionTitle>Top stories</SectionTitle>
          <div className="top-grid">
            {top.map((a) => (
              <div className="reveal" key={a.id}>
                <StoryCard a={a} variant="grid" fresh={freshIds.has(a.id)} {...cardProps} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="block">
        <SectionTitle>Markets</SectionTitle>
        <div className="tiles">
          {heroSymbols.map((s) => (
            <div key={s.symbol} className="tile reveal">
              {theme && (
                <TVWidget
                  type="mini-symbol-overview"
                  credit={false}
                  options={{ symbol: s.symbol, width: "100%", height: "100%", locale: "en", dateRange: "1D", colorTheme: theme, isTransparent: true, autosize: true, noTimeScale: true }}
                />
              )}
              <button type="button" className="tile-hit" onClick={() => onOpenChart(s.symbol, s.label)} aria-label={`Open ${s.label} chart`} />
            </div>
          ))}
        </div>
      </section>

      <section className="block" id="market-data">
        <SectionTitle>Market data</SectionTitle>
        <MarketData theme={theme} />
      </section>
    </>
  );
}
