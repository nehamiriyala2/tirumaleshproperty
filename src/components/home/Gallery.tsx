"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import type { GalleryItem } from "@/data/ventures";
import { useViewer } from "../viewer/Viewer";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

const TABS = ["All", "Site Photos", "Layouts", "Brochures", "Documents"] as const;

export default function Gallery({ items, heading = true }: { items: GalleryItem[]; heading?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const open = useViewer();
  const list = useMemo(() => {
    if (tab !== "All") return items.filter((i) => i.group === tab);
    // "All": show each image once (a layout can also be a document).
    const seen = new Set<string>();
    return items.filter((i) => (seen.has(i.src) ? false : (seen.add(i.src), true)));
  }, [items, tab]);
  const tabs = TABS.filter((t) => t === "All" || items.some((i) => i.group === t));

  return (
    <section id="gallery" className="bg-white py-20 sm:py-24">
      <div className="container-x">
        {heading && (
          <SectionHeading eyebrow="Gallery" title={<>See the <span className="text-gold-600">real projects</span></>}>
            Site photographs, layout plans, brochures and approval documents, exactly as supplied. Tap any image to
            view it full screen and zoom in.
          </SectionHeading>
        )}

        <Reveal className={`${heading ? "mt-10" : ""} flex flex-wrap justify-center gap-2`} delay={80}>
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                tab === t ? "border-gold-500 bg-gold-500 text-navy-950" : "border-line bg-white text-navy-900 hover:border-navy-900"
              }`}
            >
              {t}
            </button>
          ))}
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {list.map((item, n) => {
            const photo = item.group === "Site Photos";
            return (
              <button
                key={`${item.group}-${item.src}`}
                type="button"
                onClick={() => open(list, n)}
                className={`group relative overflow-hidden rounded-2xl bg-[#f4f2ec] text-left ring-1 ring-line transition hover:shadow-lift ${
                  photo && n === 0 && tab !== "Layouts" ? "col-span-2 row-span-2" : ""
                }`}
                aria-label={`Open ${item.caption ?? item.alt}`}
              >
                <div className={`relative ${photo && n === 0 ? "aspect-square" : "aspect-[4/3.6]"}`}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={photo && n === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"}
                    className={`transition duration-700 group-hover:scale-[1.04] ${photo ? "object-cover" : "object-contain p-2"}`}
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent p-3 pt-10 text-white">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{item.caption ?? item.alt}</span>
                    {item.venture && <span className="block truncate text-xs text-gold-300">{item.venture}</span>}
                  </span>
                  <Expand className="size-4 shrink-0 opacity-70 transition group-hover:opacity-100" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
