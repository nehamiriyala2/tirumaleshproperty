"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageDTO } from "@/lib/types";

/**
 * Shows the ORIGINAL image file, fitted inside its container, optionally rotated in 90° steps.
 * Rotation is a CSS transform for viewing only — the uploaded file is never modified.
 * At 90°/270° the element's width/height are swapped so a sideways photo still fits the viewport.
 */
export default function RotatableImg({ image, rotation, pad = 12 }: { image: ImageDTO; rotation: number; pad?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const quarter = ((rotation % 4) + 4) % 4;
  const sideways = quarter % 2 === 1;
  const w = Math.max(0, (sideways ? size.h : size.w) - pad * 2);
  const h = Math.max(0, (sideways ? size.w : size.h) - pad * 2);

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        draggable={false}
        className="absolute left-1/2 top-1/2 max-w-none select-none object-contain transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: size.w ? w : `calc(100% - ${pad * 2}px)`,
          height: size.h ? h : `calc(100% - ${pad * 2}px)`,
          transform: `translate(-50%, -50%) rotate(${quarter * 90}deg)`,
        }}
      />
    </div>
  );
}
