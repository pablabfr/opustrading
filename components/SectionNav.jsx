"use client";
import { useEffect, useRef, useState } from "react";

// Section bar with a sliding highlight, in the spirit of React Bits' "Pill Nav".
export default function SectionNav({ items, active, onPick }) {
  const track = useRef(null);
  const [pill, setPill] = useState(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const btn = el.querySelector('[data-active="true"]');
      if (btn) setPill({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active, items]);

  return (
    <nav className="secnav" aria-label="News sections">
      <div className="secnav-track" ref={track}>
        {pill && <span className="secnav-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden="true" />}
        {items.map((it) => (
          <button
            key={it.key || "all"}
            type="button"
            data-active={active === it.key}
            aria-current={active === it.key ? "page" : undefined}
            className="secnav-item"
            onClick={() => onPick(it.key)}
          >
            {it.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
