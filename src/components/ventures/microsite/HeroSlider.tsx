"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { ImageDTO } from "@/lib/types";
import { fill } from "@/lib/i18n/dictionary";
import { useT } from "@/lib/i18n/client";
import { useViewer } from "@/components/viewer/Viewer";

const AUTOPLAY_MS = 5500;

/**
 * Full-width hero slider: arrows, swipe, dots, autoplay (paused on hover/focus, off for
 * reduced motion). Images are shown whole (object-contain) and open full-resolution in the lightbox.
 */
export default function HeroSlider({ images, name }: { images: ImageDTO[]; name: string }) {
  const { t } = useT();
  const open = useViewer();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(true);
  const start = useRef<{ x: number; y: number } | null>(null);
  const many = images.length > 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const go = useCallback((d: number) => setI((x) => (x + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!many || paused || reduce) return;
    const id = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [many, paused, reduce, go]);

  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (many && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) open(images, i);
  };

  return (
    <div
      className="relative h-full w-full select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={name}
    >
      <div
        className="absolute inset-0 touch-pan-y cursor-zoom-in"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (start.current = null)}
      >
        {images.map((img, n) => (
          <div
            key={img.id}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
            aria-hidden={n !== i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${n + 1} / ${images.length}`}
          >
            {/* Load only the visible slide and its neighbours. */}
            {(Math.abs(n - i) <= 1 || n === 0 || n === images.length - 1) && (
              <Image
                src={img.display}
                alt={img.alt}
                fill
                priority={n === 0}
                sizes="100vw"
                quality={90}
                draggable={false}
                className="object-contain lg:object-[72%_50%]"
              />
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => open(images, i)}
        className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-navy-950/70 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-navy-950"
      >
        <Expand className="size-4" aria-hidden /> {t("micro.viewFull")}
      </button>

      {many && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={t("micro.prev")}
            className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-navy-950/60 text-white backdrop-blur transition hover:bg-navy-950 lg:left-auto lg:right-20"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={t("micro.next")}
            className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-navy-950/60 text-white backdrop-blur transition hover:bg-navy-950 lg:right-6"
          >
            <ChevronRight className="size-6" aria-hidden />
          </button>
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5 lg:bottom-5 lg:left-auto lg:right-8 lg:justify-end">
            {images.map((img, n) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setI(n)}
                aria-label={fill(t("micro.slide"), { a: n + 1 })}
                aria-current={n === i}
                className="flex size-6 items-center justify-center"
              >
                <span className={`block h-2 rounded-full transition-all ${n === i ? "w-6 bg-gold-400" : "w-2 bg-white/60 hover:bg-white"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
