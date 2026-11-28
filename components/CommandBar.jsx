"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { IconChart, IconSearch } from "./Icons";

// Terminal-style quick search: type any ticker and press Enter to open its chart.
export default function CommandBar({ open, onClose, articles, watchlist, onOpenChart, onPickSection }) {
  const ref = useRef(null);
  const input = useRef(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setQ("");
      setActive(0);
      d.showModal();
      setTimeout(() => input.current?.focus(), 0);
    } else if (!open && d.open) d.close();
  }, [open]);

  // Every stock named in the news, plus the reader's watchlist.
  const known = useMemo(() => {
    const map = new Map();
    for (const w of watchlist) map.set(w.symbol, { symbol: w.symbol, label: w.label, note: "In your watchlist" });
    for (const a of articles) for (const t of a.tickers || []) if (!map.has(t.symbol)) map.set(t.symbol, { symbol: t.symbol, label: t.label, note: "In today's news" });
    return [...map.values()];
  }, [articles, watchlist]);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = [];
    const raw = q.trim().toUpperCase().replace(/[^A-Z0-9_.:!-]/g, "");
    if (raw) list.push({ kind: "chart", symbol: raw, label: raw, note: "Open live chart" });
    const stocks = known.filter((k) => !term || k.label.toLowerCase().includes(term) || k.symbol.toLowerCase().includes(term));
    for (const s of stocks.slice(0, 6)) if (s.symbol !== raw) list.push({ kind: "chart", ...s });
    for (const [key, label] of Object.entries(CATEGORIES)) if (term && label.toLowerCase().includes(term)) list.push({ kind: "section", key, label, note: "Go to section" });
    return list.slice(0, 9);
  }, [q, known]);

  useEffect(() => setActive(0), [q]);

  const choose = (it) => {
    if (!it) return;
    onClose();
    if (it.kind === "section") onPickSection(it.key);
    else onOpenChart(it.symbol, it.label);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(items[active]);
    }
  };

  return (
    <dialog ref={ref} className="modal cmd" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="Search tickers">
      <div className="cmd-input">
        <IconSearch width={18} height={18} />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder="Type a ticker or company, e.g. AAPL, BARC, Tesla, BTCUSD"
          aria-label="Ticker or company"
          maxLength={40}
          autoComplete="off"
          spellCheck={false}
        />
        <kbd>Esc</kbd>
      </div>
      <ul className="cmd-list" role="listbox">
        {items.length === 0 && <li className="cmd-empty">Start typing a ticker. Stocks from today's news will appear here.</li>}
        {items.map((it, i) => (
          <li key={`${it.kind}-${it.symbol || it.key}`} role="option" aria-selected={i === active}>
            <button type="button" className={i === active ? "is-active" : ""} onMouseEnter={() => setActive(i)} onClick={() => choose(it)}>
              <IconChart width={15} height={15} />
              <span className="cmd-label">{it.label}</span>
              {it.symbol && it.symbol !== it.label && <span className="cmd-sym">{it.symbol}</span>}
              <span className="cmd-note">{it.note}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="cmd-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>Enter</kbd> open</span>
        <span><kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> anywhere</span>
      </div>
    </dialog>
  );
}
