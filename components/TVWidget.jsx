"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Embeds a free TradingView widget. Lazy by default: it only loads when it scrolls
 * near the screen, which keeps the first page load fast.
 */
export default function TVWidget({ type, options, className = "", lazy = true, credit = true }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(!lazy);
  const [loaded, setLoaded] = useState(false);
  const optionsKey = JSON.stringify(options);

  useEffect(() => {
    if (visible || !ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    const host = ref.current?.querySelector(".tv-host");
    if (!visible || !host || !options) return;
    setLoaded(false);
    host.innerHTML = "";
    const box = document.createElement("div");
    box.className = "tradingview-widget-container";
    const inner = document.createElement("div");
    inner.className = "tradingview-widget-container__widget";
    box.appendChild(inner);
    const script = document.createElement("script");
    script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${type}.js`;
    script.async = true;
    script.textContent = optionsKey;
    box.appendChild(script);
    host.appendChild(box);

    // Fade the widget in once TradingView's frame has drawn.
    const obs = new MutationObserver(() => {
      const frame = host.querySelector("iframe");
      if (frame) {
        frame.addEventListener("load", () => setLoaded(true), { once: true });
        setTimeout(() => setLoaded(true), 2500);
        obs.disconnect();
      }
    });
    obs.observe(host, { childList: true, subtree: true });
    return () => {
      obs.disconnect();
      host.innerHTML = "";
    };
  }, [visible, type, optionsKey]);

  return (
    <div ref={ref} className={`tv ${loaded ? "is-loaded" : ""} ${className}`}>
      <div className="tv-skeleton" aria-hidden="true" />
      <div className="tv-host" />
      {credit && (
        <a className="tv-credit" href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow">
          Data by TradingView
        </a>
      )}
    </div>
  );
}
