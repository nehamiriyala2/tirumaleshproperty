"use client";

import { useState } from "react";
import Image from "next/image";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Maximize2 } from "lucide-react";
import type { Img } from "@/data/ventures";
import { useViewer, ZoomControls } from "./Viewer";

/** Large inline zoom/pan viewer for the actual uploaded layout images. */
export default function LayoutExplorer({ layouts }: { layouts: Img[] }) {
  const [i, setI] = useState(0);
  const open = useViewer();
  const img = layouts[i];
  const tall = img.height > img.width;

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <TransformWrapper key={img.src} minScale={1} maxScale={8} centerOnInit wheel={{ step: 0.15, activationKeys: ["Control", "Meta"] }} doubleClick={{ step: 1.2 }}>
        {(api) => (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
              <div>
                <p className="font-semibold text-navy-950">{img.caption ?? "Layout"}</p>
                <p className="text-xs text-muted">Drag to pan · pinch, Ctrl + scroll or double-tap to zoom</p>
              </div>
              <div className="flex items-center gap-2">
                <ZoomControls api={api} dark={false} />
                <button
                  type="button"
                  onClick={() => open(layouts, i)}
                  className="btn-navy px-4 py-2.5"
                  aria-label="Open layout full screen"
                >
                  <Maximize2 className="size-4" /> <span className="hidden sm:inline">Full screen</span>
                </button>
              </div>
            </div>
            <div className={`relative bg-[#f4f2ec] ${tall ? "h-[70vh] max-h-[820px]" : "h-[56vh] max-h-[640px]"} min-h-[360px]`}>
              <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} width={img.width} height={img.height} className="h-full w-full select-none object-contain p-3" draggable={false} />
              </TransformComponent>
            </div>
          </>
        )}
      </TransformWrapper>

      {layouts.length > 1 && (
        <div className="flex gap-3 overflow-x-auto border-t border-line p-3 sm:p-4">
          {layouts.map((l, n) => (
            <button
              key={l.src}
              type="button"
              onClick={() => setI(n)}
              aria-current={n === i}
              className={`flex shrink-0 items-center gap-3 rounded-xl border p-2 pr-4 text-left text-sm transition ${
                n === i ? "border-gold-500 bg-gold-300/15" : "border-line hover:border-navy-200"
              }`}
            >
              <span className="relative size-12 overflow-hidden rounded-lg bg-[#f4f2ec]">
                <Image src={l.src} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="font-medium text-navy-950">{l.caption ?? `Layout ${n + 1}`}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
