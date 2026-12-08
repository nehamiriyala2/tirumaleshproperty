"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { EnquireButton } from "./modals";

export type NavItem = { id: string; label: string };

/**
 * Sticky sub-navigation under the site header. Highlights the section in view and scrolls
 * smoothly to anchors. On phones it is a horizontally scrollable pill bar.
 */
export default function SectionNav({ items }: { items: NavItem[] }) {
  const { t } = useT();
  const [active, setActive] = useState(items[0]?.id);
  const [top, setTop] = useState(72);
  const bar = useRef<HTMLDivElement>(null);

  // Sit directly under the (sticky) site header, whatever its height.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("body header");
    if (!header) return;
    const update = () => setTop(header.getBoundingClientRect().height);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        // The first section (in page order) that is currently in the reading band wins.
        const hit = items.find((i) => (visible.get(i.id) ?? 0) > 0);
        if (hit) setActive(hit.id);
      },
      { rootMargin: `-${top + 60}px 0px -55% 0px`, threshold: [0, 0.01, 0.25] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items, top]);

  // Keep the active pill visible in the scrollable bar. Only the bar is scrolled (sideways):
  // element.scrollIntoView() would also cancel the page's smooth scroll mid-way.
  useEffect(() => {
    const wrap = bar.current;
    const el = wrap?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!wrap || !el) return;
    const left = el.offsetLeft - wrap.offsetLeft;
    if (left < wrap.scrollLeft || left + el.offsetWidth > wrap.scrollLeft + wrap.clientWidth) {
      wrap.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
    }
  }, [active]);

  const go = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - top - 56);
    window.scrollTo({ top: target(), behavior: reduce ? "auto" : "smooth" });
    // Images loading above can move the section while scrolling: re-aim once the scroll ends.
    const settle = () => {
      if (Math.abs(target() - window.scrollY) > 4) window.scrollTo({ top: target(), behavior: "auto" });
    };
    if ("onscrollend" in window) window.addEventListener("scrollend", settle, { once: true });
    else window.setTimeout(settle, 900);
    history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  if (items.length < 2) return null;

  return (
    <nav
      aria-label={t("micro.nav.label")}
      className="sticky z-40 border-b border-line bg-white shadow-[0_8px_20px_-16px_rgb(6_22_58_/_0.5)]"
      style={{ top }}
    >
      <div className="container-x flex items-center gap-3">
        <div ref={bar} className="no-scrollbar -mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 py-2.5">
          {items.map((i) => {
            const on = i.id === active;
            return (
              <a
                key={i.id}
                data-id={i.id}
                href={`#${i.id}`}
                onClick={go(i.id)}
                aria-current={on ? "true" : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  on ? "bg-navy-900 text-white shadow-sm" : "text-navy-800 hover:bg-navy-50"
                }`}
              >
                {i.label}
              </a>
            );
          })}
        </div>
        <EnquireButton className="btn-gold hidden shrink-0 px-5 py-2 md:inline-flex">{t("cta.enquire")}</EnquireButton>
      </div>
    </nav>
  );
}
