"use client";
import { useEffect, useRef, useState } from "react";
import { BASE, site } from "@/lib/site";
import { ZONE_LABEL, clockTime, dateline, fmtDuration, marketStatuses } from "@/lib/time";
import SectionNav from "./SectionNav";
import { IconMenu, IconMoon, IconSearch, IconSettings, IconSun, IconUser, Logo, Wordmark } from "./Icons";

export function AccountMenu({ account, onDeleted }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const email = account.user?.email || "";

  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="menu" ref={ref}>
      <button type="button" className="avatar" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} aria-label="Account menu">
        {email.slice(0, 1).toUpperCase() || <IconUser />}
      </button>
      <div className={`menu-pop ${open ? "is-open" : ""}`} role="menu">
        <div className="menu-head">
          <span className="muted small">Signed in as</span>
          <strong className="truncate">{email}</strong>
        </div>
        <div className="menu-item static">
          {account.watchlist.length} saved {account.watchlist.length === 1 ? "stock" : "stocks"}
        </div>
        <a role="menuitem" className="menu-item" href={`${BASE}/settings/#account`}>
          Account settings
        </a>
        <button type="button" role="menuitem" className="menu-item" onClick={() => { setOpen(false); account.signOut(); }}>
          Sign out
        </button>
      </div>
    </div>
  );
}

function MarketLine({ now }) {
  if (!now) return <span>&nbsp;</span>;
  const [lse, nyse] = marketStatuses(now);
  const fmt = (ex) => `${ex.name} ${ex.open ? `open, closes in ${fmtDuration(ex.minutes)}` : `closed, opens in ${fmtDuration(ex.minutes)}`}`;
  return (
    <span className="dateline-markets">
      <span className={`dot ${lse.open ? "on" : ""}`} />
      {fmt(lse)}
      <span className="sep">·</span>
      <span className={`dot ${nyse.open ? "on" : ""}`} />
      {fmt(nyse)}
    </span>
  );
}

export default function Masthead({ now, prefs, theme, onToggleTheme, onMenu, onOpenSearch, account, onSignIn, live, sections, activeSection, onPickSection }) {
  return (
    <>
      <div className="dateline">
        <div className="wrap dateline-row">
          <span className="dateline-date">{now ? dateline(now) : " "}</span>
          <MarketLine now={now} />
        </div>
      </div>
      <header className="site-header">
        <div className="wrap topbar-row">
          <button type="button" className="menu-btn" onClick={onMenu} aria-label="Open menu">
            <IconMenu />
            <span>Menu</span>
          </button>
          <a className="brand" href={`${BASE}/`} aria-label={`${site.name} home`}>
            <Logo />
            <Wordmark />
          </a>
          <button type="button" className="cmd-trigger" onClick={onOpenSearch} aria-label="Search tickers (press / or Ctrl+K)">
            <IconSearch width={16} height={16} />
            <span className="cmd-trigger-text">Search tickers</span>
            <kbd>/</kbd>
          </button>
          <div className="topbar-actions">
            <span className={`live-badge ${live.online ? "" : "is-off"}`} title={live.online ? "Updating automatically" : "Connection lost, retrying"}>
              <span className="live-dot" aria-hidden="true" />
              {live.online ? "Live" : "Offline"}
            </span>
            <span className="clock" aria-label="Current time">
              {now ? `${ZONE_LABEL[prefs.clockZone] || ""} ${clockTime(now, prefs.clockZone, prefs.hour12)}` : ""}
            </span>
            <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}>
              {theme === "light" ? <IconMoon /> : <IconSun />}
            </button>
            <a className="icon-btn" href={`${BASE}/settings/`} aria-label="Settings">
              <IconSettings />
            </a>
            {account.user ? (
              <AccountMenu account={account} />
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={onSignIn}>
                Sign in
              </button>
            )}
          </div>
        </div>
        <div className="wrap">
          <SectionNav items={sections} active={activeSection} onPick={onPickSection} />
        </div>
      </header>
    </>
  );
}
