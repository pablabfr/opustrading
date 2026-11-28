"use client";
import { useCallback, useEffect, useState } from "react";

import { SETTINGS_KEY } from "./settings-boot";

// Settings are saved on this device only (localStorage). Nothing is sent anywhere.
export { SETTINGS_KEY };

export const DEFAULT_SETTINGS = {
  theme: "dark", // system | light | dark
  accent: "violet", // violet | blue | green | amber | pink
  textSize: "md", // sm | md | lg
  density: "comfortable", // comfortable | compact
  reduceMotion: false,
  showSummaries: true,
  showPrices: true,
  showMood: true,
  defaultSection: "",
  hiddenCats: [],
  hiddenSources: [],
  autoRefresh: true,
  refreshSecs: 60,
  instantNew: true,
  notifyWatchlist: false,
  clockZone: "Europe/London",
  hour12: false,
};

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return { ...DEFAULT_SETTINGS, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function resolveTheme(theme) {
  if (theme !== "system") return theme === "light" ? "light" : "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applySettings(s) {
  const r = document.documentElement;
  r.dataset.theme = resolveTheme(s.theme);
  r.dataset.accent = s.accent;
  r.dataset.text = s.textSize;
  r.dataset.density = s.density;
  r.dataset.motion = s.reduceMotion ? "reduce" : "full";
}

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState(null);

  useEffect(() => {
    setSettings(loadSettings());
    setReady(true);
    const onStorage = (e) => {
      if (e.key === SETTINGS_KEY) setSettings(loadSettings());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applySettings(settings);
    setResolvedTheme(resolveTheme(settings.theme));
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => {
      applySettings(settings);
      setResolvedTheme(resolveTheme("system"));
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings, ready]);

  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {}
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  return { settings, update, reset, ready, resolvedTheme };
}
