"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { ImageDTO } from "@/lib/types";
import { useT } from "@/lib/i18n/client";
import { useViewer } from "../viewer/Viewer";
import { VenturePlaceholder } from "./VentureBits";

/** Cover + carousel of venture photos; tapping opens the full-resolution zoomable lightbox. */
export default function VentureGallery({ images, name }: { images: ImageDTO[]; name: string }) {
  const { t } = useT();
  const open = useViewer();
  const [i, setI] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const img = images[i];

  if (!img) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-navy-950">
        <VenturePlaceholder name={name} />
        <p className="absolute inset-x-0 bottom-4 text-center text-sm text-navy-100/80">{t("venture.noPhotos")}</p>
      </div>
    );
  }

  const go = (d: number) => {
    const n = (i + d + images.length) % images.length;
    setI(n);
    strip.current?.children[n]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  const tall = img.height > img.width * 1.1;

  return (
    <div>
      <div className="group relative overflow-hidden rounded-[1.75rem] bg-navy-950 shadow-lift">
        <button
          type="button"
          onClick={() => open(images, i)}
          className="relative block aspect-[4/3] w-full sm:aspect-[16/10]"
          aria-label={`${t("cta.fullScreen")}: ${img.caption ?? img.alt}`}
        >
          <Image
            key={img.id}
            src={img.display}
            alt={img.alt}
            fill
            priority={i === 0}
            sizes="(min-width:1024px) 60vw, 100vw"
            quality={90}
            className={tall ? "object-contain" : "object-cover"}
          />
          <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            <Expand className="size-3.5" aria-hidden /> {i + 1} / {images.length}
          </span>
        </button>
        {img.caption && (
          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/85 to-transparent p-4 pt-10 text-sm font-medium text-white">
            {img.caption}
          </p>
        )}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-navy-950 shadow transition hover:bg-white"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-navy-950 shadow transition hover:bg-white"
            >
              <ChevronRight className="size-6" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <ul ref={strip} className="mt-3 flex snap-x gap-2 overflow-x-auto pb-1" aria-label={t("venture.viewPhotos")}>
          {images.map((m, n) => (
            <li key={`${m.id}-${n}`} className="snap-start">
              <button
                type="button"
                onClick={() => setI(n)}
                aria-current={n === i}
                aria-label={m.caption ?? m.alt}
                className={`relative block h-16 w-24 overflow-hidden rounded-xl border-2 bg-[#f4f2ec] transition sm:h-20 sm:w-28 ${
                  n === i ? "border-gold-500" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={m.thumb} alt="" fill sizes="112px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
