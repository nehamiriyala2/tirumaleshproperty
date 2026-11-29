"use client";

import Image from "next/image";
import { ZoomIn } from "lucide-react";
import type { GalleryDTO } from "@/lib/types";
import { useViewer } from "../viewer/Viewer";

/** Thumbnail grid; each tile opens the full-resolution lightbox. */
export default function GalleryGrid({ items, compact = false }: { items: GalleryDTO[]; compact?: boolean }) {
  const open = useViewer();
  const images = items.map((g) => g.image);
  return (
    <ul className={`grid gap-4 ${compact ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"}`}>
      {items.map((g, i) => (
        <li key={g.key}>
          <button
            type="button"
            onClick={() => open(images, i)}
            className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f4f2ec] ring-1 ring-line"
            aria-label={`Open ${g.image.caption ?? g.image.alt}`}
          >
            <Image
              src={g.image.thumb}
              alt={g.image.alt}
              fill
              sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
              className={`transition duration-700 group-hover:scale-105 ${g.type === "SITE_PHOTO" ? "object-cover" : "object-contain p-2"}`}
            />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-navy-950/85 to-transparent p-3 pt-10 text-left text-white">
              <span className="min-w-0">
                <span className="line-clamp-1 block text-sm font-semibold">{g.image.caption ?? g.image.alt}</span>
                {g.ventureName && <span className="block truncate text-xs text-gold-300">{g.ventureName}</span>}
              </span>
              <ZoomIn className="size-4 shrink-0 opacity-80" aria-hidden />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
