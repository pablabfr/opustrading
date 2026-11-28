"use client";
import { useMemo } from "react";
import { brokers } from "@/lib/site";
import AdSlot from "./AdSlot";
import TVWidget from "./TVWidget";
import { IconExternal } from "./Icons";

/** BBC "Most read"-style list of the stocks that appear most in the news. */
function MostMentioned({ articles, onOpenChart }) {
  const top = useMemo(() => {
    const map = new Map();
    for (const a of articles) {
      for (const t of a.tickers || []) {
        const e = map.get(t.symbol) || { ...t, count: 0 };
        e.count++;
        map.set(t.symbol, e);
      }
    }
    return [...map.values()].sort((x, y) => y.count - x.count).slice(0, 6);
  }, [articles]);

  return (
    <div className="panel">
      <h3 className="panel-title">Most mentioned stocks</h3>
      {top.length === 0 ? (
        <p className="muted small">Stocks named in today's stories will show up here.</p>
      ) : (
        <ol className="ranked">
          {top.map((t, i) => (
            <li key={t.symbol}>
              <button type="button" onClick={() => onOpenChart(t.symbol, t.label)}>
                <span className="rank">{i + 1}</span>
                <span className="ranked-body">
                  <strong>{t.label}</strong>
                  <span className="muted small">
                    {t.symbol.split(":")[1] || t.symbol} · {t.count} {t.count === 1 ? "story" : "stories"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function Rail({ theme, articles, onOpenChart }) {
  return (
    <aside className="rail" aria-label="Markets and stocks">
      <MostMentioned articles={articles} onOpenChart={onOpenChart} />
      <div className="panel">
        <h3 className="panel-title">Markets right now</h3>
        {theme && (
          <TVWidget
            type="market-overview"
            className="rail-tv"
            options={{
              colorTheme: theme, dateRange: "1D", showChart: true, locale: "en", width: "100%", height: "100%", isTransparent: true, showSymbolLogo: true,
              tabs: [
                { title: "Indices", symbols: [{ s: "FOREXCOM:UKXGBP", d: "FTSE 100" }, { s: "FOREXCOM:SPXUSD", d: "S&P 500" }, { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" }, { s: "FOREXCOM:DJI", d: "Dow 30" }] },
                { title: "FX", symbols: [{ s: "FX_IDC:GBPUSD", d: "GBP/USD" }, { s: "FX_IDC:GBPEUR", d: "GBP/EUR" }, { s: "FX_IDC:EURUSD", d: "EUR/USD" }] },
                { title: "Crypto", symbols: [{ s: "BITSTAMP:BTCUSD", d: "Bitcoin" }, { s: "BITSTAMP:ETHUSD", d: "Ethereum" }] },
              ],
            }}
          />
        )}
      </div>
      <AdSlot slot="rail" />
      <div className="panel">
        <h3 className="panel-title">Start investing</h3>
        <div className="broker-list">
          {brokers.map((b) => (
            <a key={b.name} className="broker" href={b.url} target="_blank" rel="sponsored noopener">
              <span>
                <strong>{b.name}</strong>
                <span className="muted small block">{b.note}</span>
              </span>
              <IconExternal />
            </a>
          ))}
        </div>
        <p className="risk">Capital at risk. Investments can fall as well as rise. Some links are affiliate links.</p>
      </div>
    </aside>
  );
}
