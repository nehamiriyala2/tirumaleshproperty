"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thin gold progress bar shown from the moment an internal link is clicked until the new
 * page has rendered — so a slow page never looks like "nothing happened" (and doesn't
 * invite a second click). Also scrolls new pages to the top: Next.js skips its own
 * scroll-to-top when a page starts with a sticky element.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [active, setActive] = useState(false);
  const [width, setWidth] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const first = useRef(true);

  // Navigation finished: complete the bar and move to the top of the new page.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setWidth(100);
    const t = setTimeout(() => {
      setActive(false);
      setWidth(0);
    }, 250);
    if (timer.current) clearInterval(timer.current);
    return () => clearTimeout(t);
  }, [pathname, search]);

  // Start the bar on clicks of same-site links that change the page.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto|tel|sms|javascript):/i.test(href)) return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setActive(true);
      setWidth(12);
      if (timer.current) clearInterval(timer.current);
      timer.current = setInterval(() => setWidth((w) => (w < 85 ? w + (90 - w) * 0.08 : w)), 180);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[300] h-[3px] transition-opacity duration-200"
      style={{ opacity: active ? 1 : 0 }}
    >
      <div className="h-full bg-gold-500 shadow-[0_0_8px_rgb(245_174_14_/_0.7)] transition-[width] duration-200 ease-out" style={{ width: `${width}%` }} />
    </div>
  );
}
