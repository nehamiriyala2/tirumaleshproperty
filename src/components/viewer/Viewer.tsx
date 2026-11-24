"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchContentRef } from "react-zoom-pan-pinch";
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Img } from "@/data/ventures";

type ViewerState = { images: Img[]; index: number } | null;
const Ctx = createContext<(images: Img[], index?: number) => void>(() => {});

export const useViewer = () => useContext(Ctx);

/** Provides a full-screen, zoomable lightbox to everything below it. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ViewerState>(null);
  const open = useCallback((images: Img[], index = 0) => {
    if (images.length) setState({ images, index });
  }, []);
  return (
    <Ctx.Provider value={open}>
      {children}
      {state && <ViewerModal {...state} onClose={() => setState(null)} />}
    </Ctx.Provider>
  );
}

/** Button that opens the viewer. Children render inside the button. */
export function ViewerTrigger({
  images,
  index = 0,
  className,
  label,
  children,
}: {
  images: Img[];
  index?: number;
  className?: string;
  label: string;
  children: ReactNode;
}) {
  const open = useViewer();
  return (
    <button type="button" onClick={() => open(images, index)} aria-label={label} className={className}>
      {children}
    </button>
  );
}

export function ZoomControls({
  api,
  dark = true,
}: {
  api: Pick<ReactZoomPanPinchContentRef, "zoomIn" | "zoomOut" | "resetTransform">;
  dark?: boolean;
}) {
  const b = `flex size-10 items-center justify-center rounded-full transition ${
    dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white text-navy-900 shadow-card hover:bg-navy-50"
  }`;
  return (
    <div className="flex gap-2">
      <button type="button" className={b} onClick={() => api.zoomIn()} aria-label="Zoom in">
        <ZoomIn className="size-5" />
      </button>
      <button type="button" className={b} onClick={() => api.zoomOut()} aria-label="Zoom out">
        <ZoomOut className="size-5" />
      </button>
      <button type="button" className={b} onClick={() => api.resetTransform()} aria-label="Reset zoom">
        <RotateCcw className="size-5" />
      </button>
    </div>
  );
}

function ViewerModal({ images, index: start, onClose }: { images: Img[]; index: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const dialog = useRef<HTMLDivElement>(null);
  const many = images.length > 1;
  const img = images[i];

  const go = useCallback((d: number) => setI((x) => (x + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && many) go(1);
      if (e.key === "ArrowLeft" && many) go(-1);
      if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [onClose, go, many]);

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={img.caption ?? img.alt}
      tabIndex={-1}
      className="fixed inset-0 z-[100] flex flex-col bg-navy-950/97 outline-none backdrop-blur-sm"
    >
      <TransformWrapper key={img.src} minScale={1} maxScale={8} centerOnInit wheel={{ step: 0.15 }} doubleClick={{ step: 1.2 }}>
        {(api) => (
          <>
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <div className="min-w-0 text-white">
                <p className="truncate font-medium">{img.caption ?? img.alt}</p>
                <p className="text-xs text-white/50">
                  {many && `${i + 1} / ${images.length} · `}Scroll, pinch or double-tap to zoom · drag to pan
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden sm:block">
                  <ZoomControls api={api} />
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close viewer"
                  className="flex size-10 items-center justify-center rounded-full bg-gold-500 text-navy-950 transition hover:bg-gold-400"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="relative min-h-0 flex-1">
              <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%" }}>
                {/* Full-resolution original so plot numbers stay sharp when zoomed. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  className="h-full w-full select-none object-contain p-2 sm:p-6"
                  draggable={false}
                />
              </TransformComponent>

              {many && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/25"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:hidden">
                <ZoomControls api={api} />
              </div>
            </div>

            {many && (
              <div className="flex justify-center gap-2 overflow-x-auto px-4 py-3">
                {images.map((t, n) => (
                  <button
                    key={t.src}
                    type="button"
                    onClick={() => setI(n)}
                    aria-label={`Show ${t.caption ?? t.alt}`}
                    aria-current={n === i}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white transition ${
                      n === i ? "border-gold-400" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.src} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
