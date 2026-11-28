"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BASE } from "./site";
import { AUTH_NEEDED, accountsEnabled, hasAuthState, loadSupabase } from "./supabase";

/** Current time, ticking every `ms`. Null until the page has loaded (avoids server/browser mismatch). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/**
 * Keeps the news live: re-checks news.json every `intervalMs` while the tab is visible.
 * New stories slide in at the top. If the reader has scrolled down (or prefers it),
 * they wait behind a "new stories" button instead so the page doesn't jump while reading.
 */
export function useLiveNews(initial, { enabled = true, intervalMs = 60000, instant = true } = {}) {
  const [data, setData] = useState(initial);
  const [pending, setPending] = useState(null);
  const [freshIds, setFreshIds] = useState(() => new Set());
  const [lastChecked, setLastChecked] = useState(null);
  const [online, setOnline] = useState(true);
  const current = useRef(initial);

  const apply = useCallback((next, ids) => {
    current.current = next;
    setData(next);
    setPending(null);
    if (ids.length) setFreshIds(new Set(ids));
  }, []);

  const check = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/data/news.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const next = await res.json();
      setLastChecked(Date.now());
      setOnline(true);
      if (!next || !Array.isArray(next.articles)) return;
      const known = new Set(current.current.articles.map((a) => a.id));
      const ids = next.articles.filter((a) => !known.has(a.id)).map((a) => a.id);
      if (!ids.length) {
        if (next.updated !== current.current.updated) apply(next, []);
        return;
      }
      if (instantRef.current && window.scrollY < 500) apply(next, ids);
      else setPending({ next, ids });
    } catch {
      setOnline(false);
    }
  }, [apply]);

  const instantRef = useRef(instant);
  instantRef.current = instant;

  useEffect(() => {
    setLastChecked(Date.now());
    if (!enabled) return;
    const tick = () => {
      if (!document.hidden) check();
    };
    const t = setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [check, intervalMs, enabled]);

  const showPending = useCallback(() => {
    if (pending) apply(pending.next, pending.ids);
  }, [pending, apply]);

  return { data, freshIds, pendingCount: pending ? pending.ids.length : 0, showPending, lastChecked, online, enabled, refresh: check };
}

/** Signed-in user (if any) and their saved watchlist. */
export function useAccount() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!accountsEnabled) {
      setReady(true);
      return;
    }
    let started = false;
    let cancelled = false;
    let unsubscribe = null;
    const start = () => {
      if (started) return;
      started = true;
      loadSupabase().then((sb) => {
        if (cancelled || !sb) return;
        sb.auth.getSession().then(({ data }) => {
          if (cancelled) return;
          setSession(data.session);
          setReady(true);
        });
        const { data: sub } = sb.auth.onAuthStateChange((_event, s) => setSession(s));
        unsubscribe = () => sub.subscription.unsubscribe();
      });
    };
    if (hasAuthState()) start();
    else setReady(true);
    window.addEventListener(AUTH_NEEDED, start);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_NEEDED, start);
      unsubscribe?.();
    };
  }, []);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) {
      setWatchlist([]);
      return;
    }
    let cancelled = false;
    loadSupabase().then((sb) =>
      sb
        ?.from("watchlist")
        .select("symbol,label")
        .order("created_at")
        .then(({ data, error: err }) => {
          if (!cancelled && !err) setWatchlist(data || []);
        })
    );
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const add = useCallback(async (symbol, label) => {
    const sb = await loadSupabase();
    if (!sb) return;
    setError("");
    setWatchlist((w) => (w.some((x) => x.symbol === symbol) ? w : [...w, { symbol, label }]));
    const { error: err } = await sb.from("watchlist").insert({ symbol, label: label.slice(0, 60) });
    if (err && err.code !== "23505") {
      setWatchlist((w) => w.filter((x) => x.symbol !== symbol));
      setError("Couldn't save that. You can save up to 50 stocks.");
    }
  }, []);

  const remove = useCallback(async (symbol) => {
    const sb = await loadSupabase();
    if (!sb) return;
    setWatchlist((w) => w.filter((x) => x.symbol !== symbol));
    await sb.from("watchlist").delete().eq("symbol", symbol);
  }, []);

  const signOut = useCallback(async () => {
    const sb = await loadSupabase();
    if (sb) await sb.auth.signOut();
  }, []);

  const deleteAccount = useCallback(async () => {
    const sb = await loadSupabase();
    if (!sb) return false;
    const { error: err } = await sb.rpc("delete_my_account");
    if (err) return false;
    await sb.auth.signOut();
    return true;
  }, []);

  const changePassword = useCallback(async (password) => {
    const sb = await loadSupabase();
    if (!sb) return false;
    const { error: err } = await sb.auth.updateUser({ password });
    return !err;
  }, []);

  return { session, user: session?.user ?? null, ready, watchlist, error, add, remove, signOut, deleteAccount, changePassword };
}
