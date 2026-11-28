"use client";
import { useEffect, useRef } from "react";
import { brokers } from "@/lib/site";
import TVWidget from "./TVWidget";
import { IconClose, IconStar } from "./Icons";

export default function ChartModal({ chart, onClose, theme, saved, onToggleWatch }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (chart && !d.open) d.showModal();
    if (!chart && d.open) d.close();
  }, [chart]);

  return (
    <dialog ref={ref} className="modal modal-chart" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="chart-title">
      {chart && (
        <>
          <div className="modal-head">
            <div>
              <h2 id="chart-title">{chart.label}</h2>
              <span className="muted small">{chart.symbol}</span>
            </div>
            <div className="modal-actions">
              <button type="button" className={`btn btn-ghost btn-sm ${saved ? "is-saved" : ""}`} onClick={() => onToggleWatch(chart.symbol, chart.label)} aria-pressed={saved}>
                <IconStar filled={saved} width={15} height={15} /> {saved ? "Saved" : "Save"}
              </button>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close chart">
                <IconClose />
              </button>
            </div>
          </div>
          <TVWidget
            key={chart.symbol + theme}
            type="advanced-chart"
            lazy={false}
            className="chart-box"
            options={{ autosize: true, symbol: chart.symbol, interval: "D", timezone: "Europe/London", theme, style: "1", locale: "en", allow_symbol_change: true, hide_side_toolbar: true, calendar: false, support_host: "https://www.tradingview.com" }}
          />
          <div className="modal-foot">
            <span className="muted small">Trade {chart.label} with:</span>
            <div className="broker-row">
              {brokers.map((b) => (
                <a key={b.name} className="btn btn-primary btn-sm" href={b.url} target="_blank" rel="sponsored noopener">
                  {b.name}
                </a>
              ))}
            </div>
            <p className="risk">Capital at risk. This is not a recommendation to buy or sell. Some links are affiliate links.</p>
          </div>
        </>
      )}
    </dialog>
  );
}
