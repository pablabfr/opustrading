"use client";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { BASE, tickerTape } from "@/lib/site";
import { CATEGORIES } from "@/lib/categories";
import { useAccount, useLiveNews, useNow } from "@/lib/hooks";
import { useSettings } from "@/lib/settings";
import AdSlot from "./AdSlot";
import AuthModal from "./AuthModal";
import CommandBar from "./CommandBar";
import ChartModal from "./ChartModal";
import Feed from "./Feed";
import Footer from "./Footer";
import FrontPage from "./FrontPage";
import LatestStrip from "./LatestStrip";
import Masthead from "./Masthead";
import Rail from "./Rail";
import Sidebar from "./Sidebar";
import TVWidget from "./TVWidget";

const MOOD_LABEL = { positive: "Good news", negative: "Bad news", mixed: "Mixed news" };

export default function HomeClient({ initialData }) {
  const now = useNow(1000);
  const { settings: prefs, update, ready, resolvedTheme: theme } = useSettings();
  const live = useLiveNews(initialData, { enabled: prefs.autoRefresh, intervalMs: prefs.refreshSecs * 1000, instant: prefs.instantNew });
  const account = useAccount();
  const { data } = live;

  const [filter, setFilter] = useState({});
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chart, setChart] = useState(null);
  const [auth, setAuth] = useState({ open: false, mode: "signin", reason: "" });
  const [toast, setToast] = useState("");
  const [cmdOpen, setCmdOpen] = useState(false);

  // "/" or Ctrl/Cmd+K opens the ticker search from anywhere (except while typing in a box).
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Open on the reader's preferred section (from Settings), once.
  const appliedDefault = useRef(false);
  useEffect(() => {
    if (!ready || appliedDefault.current) return;
    appliedDefault.current = true;
    if (prefs.defaultSection) setFilter({ cat: prefs.defaultSection });
  }, [ready, prefs.defaultSection]);

  const watchSet = useMemo(() => new Set(account.watchlist.map((w) => w.symbol)), [account.watchlist]);

  // Stories the reader has chosen to hide in Settings never appear anywhere.
  const visible = useMemo(() => {
    const hc = new Set(prefs.hiddenCats);
    const hs = new Set(prefs.hiddenSources);
    return data.articles.filter((a) => !hc.has(a.category) && !hs.has(a.source));
  }, [data.articles, prefs.hiddenCats, prefs.hiddenSources]);

  const counts = useMemo(() => {
    const c = { all: visible.length, watch: 0 };
    for (const a of visible) {
      if (a.category) c[a.category] = (c[a.category] || 0) + 1;
      if (a.sentiment) c[a.sentiment] = (c[a.sentiment] || 0) + 1;
      if (a.tickers?.some((t) => watchSet.has(t.symbol))) c.watch++;
    }
    return c;
  }, [visible, watchSet]);

  const q = deferredSearch.trim().toLowerCase();
  const isFront = !filter.cat && !filter.sentiment && !filter.watch && !q;

  const filtered = useMemo(() => {
    return visible.filter((a) => {
      if (filter.cat && a.category !== filter.cat) return false;
      if (filter.sentiment && a.sentiment !== filter.sentiment) return false;
      if (filter.watch && !a.tickers?.some((t) => watchSet.has(t.symbol))) return false;
      if (!q) return true;
      return `${a.title} ${a.tldr || ""} ${a.summary} ${a.source} ${(a.tickers || []).map((t) => `${t.label} ${t.symbol}`).join(" ")}`.toLowerCase().includes(q);
    });
  }, [visible, filter, q, watchSet]);

  // Front page: one lead story, four top stories, then everything else under "Latest".
  const { lead, top, rest } = useMemo(() => {
    const summarised = visible.filter((a) => a.tldr || a.summary);
    const leadStory = summarised.find((a) => a.tickers?.length) || summarised[0] || visible[0] || null;
    const topStories = summarised.filter((a) => a !== leadStory).slice(0, 4);
    const used = new Set([leadStory?.id, ...topStories.map((a) => a.id)]);
    return { lead: leadStory, top: topStories, rest: visible.filter((a) => !used.has(a.id)) };
  }, [visible]);

  const sections = useMemo(() => {
    const items = [{ key: "", label: "Front page" }, ...Object.entries(CATEGORIES).map(([key, label]) => ({ key, label }))];
    if (account.user) items.push({ key: "watch", label: "My stocks" });
    return items;
  }, [account.user]);
  const activeSection = filter.watch ? "watch" : filter.cat || (filter.sentiment ? null : "");
  const pickSection = (key) => {
    setSearch("");
    setFilter(key === "watch" ? { watch: true } : key ? { cat: key } : {});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const feedTitle = q ? `Results for "${deferredSearch.trim()}"` : filter.cat ? CATEGORIES[filter.cat] : filter.sentiment ? MOOD_LABEL[filter.sentiment] : filter.watch ? "News about my stocks" : "Latest";

  const openChart = useCallback((symbol, label) => setChart({ symbol, label }), []);
  const openAuth = useCallback((mode = "signin", reason = "") => setAuth({ open: true, mode, reason }), []);

  const toggleWatch = useCallback(
    (symbol, label) => {
      if (!account.user) {
        setChart(null);
        openAuth("signup", `Create a free account to save ${label} to your watchlist.`);
        return;
      }
      if (watchSet.has(symbol)) account.remove(symbol);
      else account.add(symbol, label);
    },
    [account, watchSet, openAuth]
  );

  // Optional browser notification when a new story mentions a saved stock (Settings → Live updates).
  const notified = useRef(new Set());
  useEffect(() => {
    if (!prefs.notifyWatchlist || !live.freshIds.size || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    for (const a of data.articles) {
      if (!live.freshIds.has(a.id) || notified.current.has(a.id)) continue;
      const hit = a.tickers?.find((t) => watchSet.has(t.symbol));
      if (!hit) continue;
      notified.current.add(a.id);
      try {
        new Notification(`${hit.label} is in the news`, { body: a.title, icon: `${BASE}/icon.svg`, tag: a.id });
      } catch {}
    }
  }, [live.freshIds, data.articles, watchSet, prefs.notifyWatchlist]);

  // Soft spotlight that follows the cursor over story cards (React Bits "Spotlight Card", toned down).
  useEffect(() => {
    const move = (e) => {
      const card = e.target.closest?.(".spot");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    if (account.error) setToast(account.error);
  }, [account.error]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    document.body.classList.toggle("no-scroll", menuOpen);
  }, [menuOpen]);

  const cardProps = { now, prefs, theme, onOpenChart: openChart, watchSet, onToggleWatch: toggleWatch };

  return (
    <>
      <Masthead
        now={now}
        prefs={prefs}
        theme={theme}
        onToggleTheme={() => update({ theme: theme === "light" ? "dark" : "light" })}
        onMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setCmdOpen(true)}
        account={account}
        onSignIn={() => openAuth("signin")}
        live={live}
        sections={sections}
        activeSection={activeSection}
        onPickSection={pickSection}
      />
      <LatestStrip articles={visible} />
      <div className="tape">
        {theme && <TVWidget type="ticker-tape" lazy={false} credit={false} options={{ symbols: tickerTape, showSymbolLogo: true, colorTheme: theme, isTransparent: true, displayMode: "adaptive", locale: "en" }} />}
      </div>

      <main className="wrap page-main">
        {isFront ? (
          <FrontPage data={data} lead={lead} top={top} freshIds={live.freshIds} {...cardProps} />
        ) : (
          <div className="section-banner">
            <span className="muted small">{filtered.length} {filtered.length === 1 ? "story" : "stories"}</span>
            <h1>{feedTitle}</h1>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => pickSection("")}>
              Back to front page
            </button>
          </div>
        )}

        {isFront && <AdSlot slot="top" />}

        <div className="content">
          <Feed
            title={isFront ? "Latest" : "All stories"}
            articles={isFront ? rest : filtered}
            freshIds={live.freshIds}
            pendingCount={live.pendingCount}
            showPending={() => {
              live.showPending();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            search={search}
            setSearch={setSearch}
            live={live}
            {...cardProps}
          />
          <Rail theme={theme} articles={visible} onOpenChart={openChart} />
        </div>
      </main>
      <Footer />

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        filter={filter}
        setFilter={(f) => { setSearch(""); setFilter(f); }}
        counts={counts}
        account={account}
        onOpenChart={openChart}
        onSignIn={() => openAuth("signup")}
      />
      <ChartModal chart={chart} onClose={() => setChart(null)} theme={theme || "dark"} saved={chart ? watchSet.has(chart.symbol) : false} onToggleWatch={toggleWatch} />
      <AuthModal open={auth.open} mode={auth.mode} reason={auth.reason} onClose={() => setAuth((a) => ({ ...a, open: false }))} />
      <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} articles={visible} watchlist={account.watchlist} onOpenChart={openChart} onPickSection={pickSection} />
      <div className={`toast ${toast ? "is-on" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </>
  );
}
