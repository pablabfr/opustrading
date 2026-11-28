"use client";
import { useEffect, useState } from "react";
import { BASE, brokers } from "@/lib/site";
import { ASSET_CATS, CATEGORIES, MARKET_CATS } from "@/lib/categories";
import { IconBriefcase, IconChevron, IconClose, IconExternal, IconGlobe, IconLayers, IconPulse, IconSettings, IconStar, Logo, Wordmark } from "./Icons";

function Dropdown({ title, icon, defaultOpen = true, children, badge }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`dd ${open ? "is-open" : ""}`}>
      <button type="button" className="dd-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="dd-icon">{icon}</span>
        <span className="dd-title">{title}</span>
        {badge != null && <span className="dd-badge">{badge}</span>}
        <IconChevron className="dd-chev" width={16} height={16} />
      </button>
      <div className="dd-body">
        <div className="dd-inner">{children}</div>
      </div>
    </div>
  );
}

function NavItem({ active, onClick, label, count, dot }) {
  return (
    <button type="button" className={`nav-item ${active ? "is-active" : ""}`} onClick={onClick} aria-pressed={active}>
      {dot && <span className={`nav-dot ${dot}`} />}
      <span className="nav-label">{label}</span>
      {count != null && <span className="nav-count">{count}</span>}
    </button>
  );
}

export default function Sidebar({ open, onClose, filter, setFilter, counts, account, onOpenChart, onSignIn }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);

  const pick = (next) => {
    setFilter(next);
    onClose();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const isCat = (c) => filter.cat === c;

  return (
    <>
      <div className={`scrim ${open ? "is-open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside className={`drawer ${open ? "is-open" : ""}`} aria-label="Menu" aria-hidden={!open} inert={!open ? true : undefined}>
        <div className="drawer-head">
          <span className="brand small-brand">
            <Logo size={26} />
            <Wordmark />
          </span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <IconClose />
          </button>
        </div>

        <NavItem active={!filter.cat && !filter.sentiment && !filter.watch} onClick={() => pick({})} label="Front page" count={counts.all} />

        <Dropdown title="Markets" icon={<IconGlobe width={16} height={16} />}>
          {MARKET_CATS.map((c) => (
            <NavItem key={c} active={isCat(c)} onClick={() => pick({ cat: c })} label={CATEGORIES[c]} count={counts[c] || 0} />
          ))}
        </Dropdown>

        <Dropdown title="Assets" icon={<IconLayers width={16} height={16} />}>
          {ASSET_CATS.map((c) => (
            <NavItem key={c} active={isCat(c)} onClick={() => pick({ cat: c })} label={CATEGORIES[c]} count={counts[c] || 0} />
          ))}
        </Dropdown>

        <Dropdown title="Market mood" icon={<IconPulse width={16} height={16} />} defaultOpen={false}>
          <NavItem dot="pos" active={filter.sentiment === "positive"} onClick={() => pick({ sentiment: "positive" })} label="Good news" count={counts.positive || 0} />
          <NavItem dot="neg" active={filter.sentiment === "negative"} onClick={() => pick({ sentiment: "negative" })} label="Bad news" count={counts.negative || 0} />
          <NavItem dot="mix" active={filter.sentiment === "mixed"} onClick={() => pick({ sentiment: "mixed" })} label="Mixed" count={counts.mixed || 0} />
        </Dropdown>

        <Dropdown title="My watchlist" icon={<IconStar width={16} height={16} />} badge={account.user ? account.watchlist.length : null}>
          {account.user ? (
            <>
              <NavItem active={filter.watch} onClick={() => pick({ watch: true })} label="News about my stocks" count={counts.watch || 0} />
              {account.watchlist.length === 0 && <p className="dd-note">Tap the star next to any stock to save it here.</p>}
              {account.watchlist.map((w) => (
                <div key={w.symbol} className="watch-row">
                  <button type="button" className="watch-name" onClick={() => { onClose(); onOpenChart(w.symbol, w.label); }}>
                    {w.label}
                    <span className="muted small">{w.symbol.split(":")[1] || w.symbol}</span>
                  </button>
                  <button type="button" className="watch-remove" onClick={() => account.remove(w.symbol)} aria-label={`Remove ${w.label}`}>
                    <IconClose width={14} height={14} />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <div className="dd-note">
              Keep the companies you follow in one place, with their news and prices.
              <button type="button" className="btn btn-ghost btn-sm full" onClick={() => { onClose(); onSignIn(); }}>
                Create a free account
              </button>
            </div>
          )}
        </Dropdown>

        <Dropdown title="Start investing" icon={<IconBriefcase width={16} height={16} />} defaultOpen={false}>
          {brokers.map((b) => (
            <a key={b.name} className="nav-item" href={b.url} target="_blank" rel="sponsored noopener">
              <span className="nav-label">
                {b.name}
                <span className="muted small block">{b.note}</span>
              </span>
              <IconExternal />
            </a>
          ))}
          <p className="dd-note small">Capital at risk. Affiliate links.</p>
        </Dropdown>

        <div className="drawer-foot">
          <a className="nav-item" href={`${BASE}/settings/`}>
            <IconSettings width={16} height={16} />
            <span className="nav-label">Settings</span>
          </a>
          <a className="nav-item" href={`${BASE}/about/`}>
            <span className="nav-label">About</span>
          </a>
          <a className="nav-item" href={`${BASE}/privacy/`}>
            <span className="nav-label">Privacy &amp; cookies</span>
          </a>
        </div>
      </aside>
    </>
  );
}
