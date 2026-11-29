"use client";

import { useState } from "react";
import Image from "next/image";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Download, Maximize2 } from "lucide-react";
import type { ImageDTO } from "@/lib/types";
import { useT } from "@/lib/i18n/client";
import { useViewer, ZoomControls } from "./Viewer";
import RotatableImg from "./RotatableImg";

/** Large inline zoom/pan viewer for the original (full-resolution) layout images, with download. */
export default function LayoutExplorer({ layouts, fileBase }: { layouts: ImageDTO[]; fileBase: string }) {
  const [i, setI] = useState(0);
  const [rot, setRot] = useState(0);
  const open = useViewer();
  const { t } = useT();
  const img = layouts[i];
  const tall = img.height > img.width;
  const ext = img.src.split("?")[0].split(".").pop()?.slice(0, 5) || "jpg";

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <TransformWrapper
        key={`${img.id}-${i}`}
        minScale={1}
        maxScale={10}
        centerOnInit
        wheel={{ step: 0.15, activationKeys: ["Control", "Meta"] }}
        doubleClick={{ step: 1.2 }}
      >
        {(api) => (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate font-semibold text-navy-950">{img.caption ?? t("venture.layout")}</p>
                <p className="text-xs text-muted">{t("venture.layoutHint")}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ZoomControls api={api} dark={false} onRotate={() => setRot((r) => (r + 1) % 4)} />
                <button type="button" onClick={() => open(layouts, i)} className="btn-outline px-4 py-2.5" aria-label={t("cta.fullScreen")}>
                  <Maximize2 className="size-4" /> <span className="hidden sm:inline">{t("cta.fullScreen")}</span>
                </button>
                <a href={img.src} download={`${fileBase}-layout-${i + 1}.${ext}`} className="btn-navy px-4 py-2.5">
                  <Download className="size-4" /> <span className="hidden sm:inline">{t("venture.downloadLayout")}</span>
                  <span className="sr-only sm:hidden">{t("venture.downloadLayout")}</span>
                </a>
              </div>
            </div>
            <div className={`relative bg-[#f4f2ec] ${tall ? "h-[70vh] max-h-[820px]" : "h-[56vh] max-h-[640px]"} min-h-[340px]`}>
              <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%" }}>
                {/* Original file, so plot numbers stay sharp when zoomed. */}
                <RotatableImg image={img} rotation={rot} pad={12} />
              </TransformComponent>
            </div>
          </>
        )}
      </TransformWrapper>

      {layouts.length > 1 && (
        <div className="flex gap-3 overflow-x-auto border-t border-line p-3 sm:p-4">
          {layouts.map((l, n) => (
            <button
              key={`${l.id}-${n}`}
              type="button"
              onClick={() => {
                setI(n);
                setRot(0);
              }}
              aria-current={n === i}
              className={`flex shrink-0 items-center gap-3 rounded-xl border p-2 pr-4 text-left text-sm transition ${
                n === i ? "border-gold-500 bg-gold-300/15" : "border-line hover:border-navy-200"
              }`}
            >
              <span className="relative size-12 overflow-hidden rounded-lg bg-[#f4f2ec]">
                <Image src={l.thumb} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="font-medium text-navy-950">{l.caption ?? `${t("venture.layout")} ${n + 1}`}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
