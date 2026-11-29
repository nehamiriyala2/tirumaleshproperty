"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Maximize2 } from "lucide-react";
import type { HotspotCoords, HotspotDTO, ImageDTO, PhaseDTO, PlotDTO } from "@/lib/types";
import { PLOT_STATUS_STYLE, PLOT_STATUS_VAR, type PlotStatusKey } from "@/lib/format";
import { useT } from "@/lib/i18n/client";
import { useViewer, ZoomControls } from "@/components/viewer/Viewer";
import { plotPrice, plotSize } from "./plot-utils";

type Box = { x: number; y: number; w: number; h: number };

function bbox(c: HotspotCoords): Box {
  if ("points" in c) {
    const xs = c.points.map((p) => p[0]);
    const ys = c.points.map((p) => p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  return c;
}

function centre(c: HotspotCoords): [number, number] {
  if ("points" in c) {
    const n = c.points.length;
    return [c.points.reduce((s, p) => s + p[0], 0) / n, c.points.reduce((s, p) => s + p[1], 0) / n];
  }
  return [c.x + c.w / 2, c.y + c.h / 2];
}

/**
 * The phase layout image with clickable plot shapes on top. Shape coordinates are percentages
 * of the image, drawn in an SVG (viewBox 0 0 100 100) that zooms and pans together with the image.
 */
export default function HotspotMap({
  phase,
  ventureName,
  plotsById,
  filter,
  selectedId,
  onSelect,
}: {
  phase: PhaseDTO & { image: NonNullable<PhaseDTO["image"]> };
  ventureName: string;
  plotsById: Map<number, PlotDTO>;
  filter: PlotStatusKey | "";
  selectedId: number | null;
  onSelect: (plotId: number) => void;
}) {
  const { t } = useT();
  const openViewer = useViewer();
  const img = phase.image;
  const ratio = img.width / img.height;
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ w: 0, h: 0 });
  const [scale, setScale] = useState(1);
  const [tip, setTip] = useState<{ plot: PlotDTO; x: number; y: number } | null>(null);

  // Fit the image (contain) inside the frame; shapes use the same box.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      setFit(cw / ch > ratio ? { w: ch * ratio, h: ch } : { w: cw, h: cw / ratio });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);

  const spots = useMemo(
    () =>
      phase.hotspots
        .map((h) => ({ h, plot: plotsById.get(h.plotId) }))
        .filter((x): x is { h: HotspotDTO; plot: PlotDTO } => !!x.plot),
    [phase.hotspots, plotsById],
  );

  const showTip = (plot: PlotDTO, target: Element) => {
    const f = frame.current?.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    if (!f) return;
    setTip({ plot, x: r.left + r.width / 2 - f.left, y: r.top - f.top });
  };

  const fullImage: ImageDTO = {
    id: phase.id,
    type: "LAYOUT",
    src: img.src,
    display: img.display,
    thumb: img.display,
    width: img.width,
    height: img.height,
    alt: `${ventureName} — ${phase.name}`,
    caption: `${ventureName} — ${phase.name}`,
  };

  const frameStyle = ratio >= 1 ? { aspectRatio: `${ratio}`, maxHeight: "75vh" } : { height: "clamp(420px, 78vh, 860px)" };

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <TransformWrapper
        minScale={1}
        maxScale={8}
        centerOnInit
        wheel={{ step: 0.2, activationKeys: ["Control", "Meta"] }}
        doubleClick={{ step: 1 }}
        panning={{ disabled: scale <= 1.01, velocityDisabled: true }}
        onTransformed={(_, s) => {
          setScale(s.scale);
          setTip(null);
        }}
      >
        {(api) => (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <p className="text-xs text-muted">
                <span className="sm:hidden">{t("micro.mapHint")}</span>
                <span className="hidden sm:inline">{t("micro.mapHintDesktop")}</span>
              </p>
              <div className="flex items-center gap-2">
                <ZoomControls api={api} dark={false} />
                <button type="button" onClick={() => openViewer([fullImage], 0)} className="btn-navy px-4 py-2.5" aria-label={t("cta.fullScreen")}>
                  <Maximize2 className="size-4" aria-hidden /> <span className="hidden sm:inline">{t("cta.fullScreen")}</span>
                </button>
              </div>
            </div>

            <div ref={frame} className="relative w-full bg-[#f4f2ec]" style={frameStyle} onMouseLeave={() => setTip(null)}>
              <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%" }}>
                <div className="flex h-full w-full items-center justify-center">
                  <div className="relative" style={{ width: fit.w || "100%", height: fit.h || "100%" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.display}
                      alt={fullImage.alt}
                      width={img.width}
                      height={img.height}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="absolute inset-0 h-full w-full select-none"
                    />
                    {spots.length > 0 && (
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="group" aria-label={t("micro.plotsTitle")}>
                        {spots.map(({ h, plot }) => {
                          const sel = plot.id === selectedId;
                          const dim = !!filter && plot.status !== filter;
                          const label = `${t("plots.number")} ${plot.plotNumber} — ${t(`plot.${plot.status}` as const)}`;
                          const common = {
                            className: "hotspot",
                            "data-selected": sel,
                            tabIndex: 0,
                            role: "button",
                            "aria-label": label,
                            "aria-pressed": sel,
                            fill: `var(${PLOT_STATUS_VAR[plot.status]})`,
                            fillOpacity: dim ? 0.18 : 0.6,
                            stroke: sel ? "#f5ae0e" : `var(${PLOT_STATUS_VAR[plot.status]})`,
                            strokeWidth: sel ? 3 : 1.25,
                            vectorEffect: "non-scaling-stroke" as const,
                            onClick: () => onSelect(plot.id),
                            onKeyDown: (e: React.KeyboardEvent) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelect(plot.id);
                              }
                            },
                            onMouseEnter: (e: React.MouseEvent) => showTip(plot, e.currentTarget),
                            onFocus: (e: React.FocusEvent) => showTip(plot, e.currentTarget),
                            onBlur: () => setTip(null),
                          };
                          return "points" in h.coords ? (
                            <polygon key={h.id} points={h.coords.points.map((p) => p.join(",")).join(" ")} {...common} />
                          ) : (
                            <rect key={h.id} x={h.coords.x} y={h.coords.y} width={h.coords.w} height={h.coords.h} {...common} />
                          );
                        })}
                      </svg>
                    )}
                    {/* Plot numbers, shown once a shape is big enough on screen to read them */}
                    {spots.map(({ h, plot }) => {
                      const b = bbox(h.coords);
                      const px = Math.min((b.w / 100) * fit.w, (b.h / 100) * fit.h) * scale;
                      if (px < 18) return null;
                      const [cx, cy] = centre(h.coords);
                      return (
                        <span
                          key={`l${h.id}`}
                          aria-hidden
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold leading-none"
                          style={{ left: `${cx}%`, top: `${cy}%`, color: `var(${PLOT_STATUS_VAR[plot.status]}-fg)` }}
                        >
                          {plot.plotNumber}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </TransformComponent>

              {tip && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute z-10 w-56 -translate-x-1/2 -translate-y-full rounded-xl bg-navy-950 p-3 text-xs text-white shadow-lift"
                  style={{
                    left: Math.min(Math.max(tip.x, 116), (frame.current?.clientWidth ?? 0) - 116),
                    top: Math.max(tip.y - 8, 96),
                  }}
                >
                  <p className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold">
                      {t("plots.number")} {tip.plot.plotNumber}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${PLOT_STATUS_STYLE[tip.plot.status].chip}`}>
                      {t(`plot.${tip.plot.status}` as const)}
                    </span>
                  </p>
                  <dl className="mt-2 space-y-0.5 text-navy-100">
                    {plotSize(tip.plot) && <div>{plotSize(tip.plot)}</div>}
                    {tip.plot.facing && (
                      <div>
                        {t("plots.facing")}: {tip.plot.facing}
                      </div>
                    )}
                    {tip.plot.dimensions && <div>{tip.plot.dimensions}</div>}
                    {plotPrice(tip.plot) && <div className="font-semibold text-gold-300">{plotPrice(tip.plot)}</div>}
                  </dl>
                </div>
              )}
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
