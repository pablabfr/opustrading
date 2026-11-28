"use client";
import { useState } from "react";
import TVWidget from "./TVWidget";

// Pro-style market data panel, all from free TradingView widgets.
const TABS = [
  { id: "heatmap", label: "Heatmap" },
  { id: "movers", label: "Top movers" },
  { id: "calendar", label: "Economic calendar" },
  { id: "fx", label: "Currencies" },
];

const HEATMAPS = [
  { id: "SPX500", label: "S&P 500" },
  { id: "NASDAQ100", label: "Nasdaq 100" },
  { id: "UK100", label: "FTSE 100" },
];

const MOVERS = [
  { id: "US", label: "US" },
  { id: "LSE", label: "UK" },
];

function widgetFor(tab, theme, heatmap, movers) {
  const common = { colorTheme: theme, isTransparent: true, locale: "en", width: "100%", height: "100%" };
  switch (tab) {
    case "heatmap":
      return {
        type: "stock-heatmap",
        options: {
          ...common, dataSource: heatmap, grouping: "sector", blockSize: "market_cap_basic", blockColor: "change",
          exchanges: [], symbolUrl: "", hasTopBar: false, isDataSetEnabled: false, isZoomEnabled: true, hasSymbolTooltip: true, isMonoSize: false,
        },
      };
    case "movers":
      return {
        type: "hotlists",
        options: { ...common, dateRange: "1D", exchange: movers, showChart: true, largeChartUrl: "", showSymbolLogo: true, showFloatingTooltip: false },
      };
    case "calendar":
      return { type: "events", options: { ...common, importanceFilter: "0,1", countryFilter: "gb,us,eu,jp,cn" } };
    default:
      return { type: "forex-cross-rates", options: { ...common, currencies: ["GBP", "USD", "EUR", "JPY", "CHF", "CAD", "AUD"] } };
  }
}

export default function MarketData({ theme }) {
  const [tab, setTab] = useState("heatmap");
  const [heatmap, setHeatmap] = useState("SPX500");
  const [movers, setMovers] = useState("US");
  if (!theme) return <div className="md-body" />;
  const w = widgetFor(tab, theme, heatmap, movers);

  return (
    <div className="md">
      <div className="md-bar">
        <div className="md-tabs" role="tablist" aria-label="Market data">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "is-active" : ""} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        {tab === "heatmap" && (
          <div className="seg" role="radiogroup" aria-label="Index">
            {HEATMAPS.map((h) => (
              <button key={h.id} type="button" role="radio" aria-checked={heatmap === h.id} className={heatmap === h.id ? "is-active" : ""} onClick={() => setHeatmap(h.id)}>
                {h.label}
              </button>
            ))}
          </div>
        )}
        {tab === "movers" && (
          <div className="seg" role="radiogroup" aria-label="Market">
            {MOVERS.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={movers === m.id} className={movers === m.id ? "is-active" : ""} onClick={() => setMovers(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="md-body">
        <TVWidget key={`${w.type}-${heatmap}-${movers}-${theme}`} type={w.type} options={w.options} />
      </div>
      <p className="md-note">
        {tab === "heatmap" && "Box size shows company value; colour shows today's move. Hover a box for details."}
        {tab === "movers" && "Today's biggest gainers, losers and most traded stocks."}
        {tab === "calendar" && "Upcoming economic releases (interest rates, inflation, jobs) that often move markets."}
        {tab === "fx" && "Live exchange rates between major currencies."}
      </p>
    </div>
  );
}
