"use client";
import { memo, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { londonDay, storyTime, timeAgo } from "@/lib/time";
import TVWidget from "./TVWidget";
import { IconChart, IconStar, SummaryGlyph } from "./Icons";

const MOOD = { positive: "Good news", negative: "Bad news", mixed: "Mixed", neutral: "Neutral" };
const EFFECT = { positive: "good news", negative: "bad news", mixed: "mixed", neutral: "neutral" };

/** One-line AI summary, styled like phone notification summaries. */
export function AiSummary({ text, source, pending }) {
  if (pending && !text) {
    return (
      <p className="ai-sum is-pending">
        <SummaryGlyph className="ai-glyph" />
        <span>Summary on its way</span>
      </p>
    );
  }
  if (!text) return null;
  return (
    <p className="ai-sum" title={`Summarised by AI from ${source}. Check the original article for full details.`}>
      <SummaryGlyph className="ai-glyph" />
      <span>{text}</span>
    </p>
  );
}

/** Live prices for the stocks in a story (one small TradingView widget, loaded when scrolled into view). */
function StockPrices({ tickers, theme }) {
  if (!theme) return <div className="prices" />;
  return (
    <TVWidget
      type="tickers"
      className="prices"
      credit={false}
      options={{ symbols: tickers.map((t) => ({ proName: t.symbol, title: t.label })), colorTheme: theme, isTransparent: true, showSymbolLogo: true, locale: "en" }}
    />
  );
}

function StockRow({ tickers, sentiment, onOpenChart, watchSet, onToggleWatch, showPrices, theme }) {
  if (!tickers?.length) return null;
  return (
    <div className="stocks">
      <ul className="stock-list" aria-label="Stocks in this story">
        {tickers.map((t) => {
          const effect = t.effect || sentiment || "neutral";
          const saved = watchSet.has(t.symbol);
          return (
            <li key={t.symbol} className={`stock e-${effect}`}>
              <button type="button" className="stock-main" onClick={() => onOpenChart(t.symbol, t.label)} title={`Open ${t.label} chart`}>
                <span className="stock-dot" aria-hidden="true" />
                <span className="stock-name">{t.label}</span>
                <span className="stock-sym">{t.symbol.split(":")[1] || t.symbol}</span>
                <span className="stock-effect">{EFFECT[effect]}</span>
                <IconChart width={14} height={14} className="stock-chart-icon" />
              </button>
              <button
                type="button"
                className={`stock-star ${saved ? "is-saved" : ""}`}
                onClick={() => onToggleWatch(t.symbol, t.label)}
                aria-label={saved ? `Remove ${t.label} from your watchlist` : `Save ${t.label} to your watchlist`}
                aria-pressed={saved}
              >
                <IconStar filled={saved} width={14} height={14} />
              </button>
            </li>
          );
        })}
      </ul>
      {showPrices && <StockPrices tickers={tickers} theme={theme} />}
    </div>
  );
}

function StoryCard({ a, variant = "list", fresh = false, now, prefs, theme, onOpenChart, watchSet, onToggleWatch }) {
  const [open, setOpen] = useState(false);
  const Heading = variant === "lead" ? "h2" : "h3";
  const oneLiner = a.tldr || a.summary;
  const detail = a.tldr ? a.summary : "";
  const hasDetail = Boolean(detail || a.why_it_matters);
  const showDetail = prefs.showSummaries && hasDetail && (variant === "lead" || open);

  return (
    <article className={`story story-${variant} spot ${fresh ? "is-fresh" : ""}`}>
      {variant === "list" && (
        <div className="story-time">
          <span className="t-clock">{storyTime(a.published, prefs.clockZone, prefs.hour12)}</span>
          <span className="t-ago">{now ? timeAgo(a.published, now) : londonDay(a.published)}</span>
        </div>
      )}
      <div className="story-body">
        <div className="kicker-row">
          {a.category && <span className="kicker">{CATEGORIES[a.category] || a.category}</span>}
          <span className="source">{a.source}</span>
          {variant !== "list" && now && <span className="ago">{timeAgo(a.published, now)}</span>}
          {prefs.showMood && a.sentiment && <span className={`mood-tag m-${a.sentiment}`}>{MOOD[a.sentiment]}</span>}
          {fresh && <span className="new-tag">New</span>}
        </div>

        <Heading className="headline">
          <a href={a.link} target="_blank" rel="noopener nofollow">
            {a.title}
          </a>
        </Heading>

        {prefs.showSummaries && <AiSummary text={oneLiner} source={a.source} pending={a.pending} />}

        {showDetail && (
          <div className="details">
            {detail && <p>{detail}</p>}
            {a.why_it_matters && (
              <p className="why">
                <strong>Why it matters</strong> {a.why_it_matters}
              </p>
            )}
          </div>
        )}

        <StockRow
          tickers={a.tickers}
          sentiment={a.sentiment}
          onOpenChart={onOpenChart}
          watchSet={watchSet}
          onToggleWatch={onToggleWatch}
          showPrices={prefs.showPrices}
          theme={theme}
        />

        {variant !== "lead" && prefs.showSummaries && hasDetail && (
          <button type="button" className="more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "Less" : "Why it matters"}
          </button>
        )}
      </div>
    </article>
  );
}

export default memo(StoryCard);
