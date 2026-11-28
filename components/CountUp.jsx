"use client";
import { useEffect, useRef, useState } from "react";

// A lightweight take on React Bits' "Count Up": counts to the number once it scrolls into view,
// and glides between values when the number changes later.
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export default function CountUp({ to, duration = 900, className = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  const from = useRef(0);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = document.documentElement.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(to);
      from.current = to;
      return;
    }
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const a = from.current;
      const step = (t) => {
        const p = Math.min(1, (t - start) / duration);
        setValue(Math.round(a + (to - a) * easeOut(p)));
        if (p < 1) raf = requestAnimationFrame(step);
        else from.current = to;
      };
      raf = requestAnimationFrame(step);
    };
    if (seen.current) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    setValue(0);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        seen.current = true;
        io.disconnect();
        run();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={className}>
      {value.toLocaleString("en-GB")}
    </span>
  );
}
