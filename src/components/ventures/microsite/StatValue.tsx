"use client";

import { useEffect, useRef, useState } from "react";

/** Splits "15.2", "300+", "1800 sft" into a number to animate plus the text around it. */
function parse(value: string): { prefix: string; num: number; decimals: number; suffix: string } | null {
  const m = value.trim().match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const raw = m[2].replace(/,/g, "");
  const num = Number(raw);
  if (!Number.isFinite(num)) return null;
  return { prefix: m[1], num, decimals: raw.includes(".") ? raw.split(".")[1].length : 0, suffix: m[3] };
}

const fmt = new Intl.NumberFormat("en-IN");

/** Counts up to the value when scrolled into view. Non-numeric values are shown as-is. */
export default function StatValue({ value }: { value: string }) {
  const p = parse(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        setShown(p.num * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  if (!p) return <span>{value}</span>;
  const n = shown ?? p.num;
  const text = p.decimals ? n.toFixed(p.decimals) : fmt.format(Math.round(n));
  return (
    <span ref={ref} className="tabular-nums" aria-label={value}>
      <span aria-hidden>
        {p.prefix}
        {text}
        {p.suffix}
      </span>
    </span>
  );
}
