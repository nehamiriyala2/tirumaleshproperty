"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { toast } from "sonner";
import {
  Copy,
  Hand,
  Hash,
  Keyboard,
  LoaderCircle,
  MousePointer2,
  Pentagon,
  RotateCcw,
  Save,
  Square,
  Stamp,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { saveHotspots } from "@/actions/microsite";
import { PLOT_STATUSES, PLOT_STATUS_STYLE, type PlotStatusKey } from "@/lib/format";
import type { AdminHotspot, AdminPhase } from "@/lib/admin-queries";
import type { HotspotInput } from "@/lib/validation";
import { useUnsavedWarning } from "../dirty";
import { Card, PLOT_LABEL, PlotChip, btn, cx, inputCls } from "../ui";

/* ------------------------------------------------------------------ geometry (all in % of image) */

type RectC = { x: number; y: number; w: number; h: number };
type PolyC = { points: [number, number][] };
type Shape =
  | { uid: string; plotNumber: string; shape: "RECT"; coords: RectC }
  | { uid: string; plotNumber: string; shape: "POLYGON"; coords: PolyC };
type Pt = [number, number];
type Tool = "select" | "rect" | "polygon" | "stamp" | "pan";

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const r3 = (v: number) => Math.round(v * 1000) / 1000;
let uidSeq = 0;
const newUid = () => `s${Date.now().toString(36)}${(uidSeq++).toString(36)}`;

function bbox(s: Shape): RectC {
  if (s.shape === "RECT") return s.coords;
  const xs = s.coords.points.map((p) => p[0]);
  const ys = s.coords.points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
function center(s: Shape): Pt {
  const b = bbox(s);
  return [b.x + b.w / 2, b.y + b.h / 2];
}
/** Moves a shape by (dx, dy), keeping it inside the image. */
function translate(s: Shape, dx: number, dy: number): Shape {
  const b = bbox(s);
  const ddx = clamp(dx, -b.x, 100 - (b.x + b.w));
  const ddy = clamp(dy, -b.y, 100 - (b.y + b.h));
  if (s.shape === "RECT") return { ...s, coords: { ...s.coords, x: s.coords.x + ddx, y: s.coords.y + ddy } };
  return { ...s, coords: { points: s.coords.points.map(([x, y]) => [x + ddx, y + ddy] as Pt) } };
}
function rounded(s: Shape): AdminHotspot {
  if (s.shape === "RECT") {
    const { x, y, w, h } = s.coords;
    return { plotNumber: s.plotNumber.trim(), shape: "RECT", coords: { x: r3(clamp(x)), y: r3(clamp(y)), w: r3(clamp(w, 0.05)), h: r3(clamp(h, 0.05)) } };
  }
  return { plotNumber: s.plotNumber.trim(), shape: "POLYGON", coords: { points: s.coords.points.map(([x, y]) => [r3(clamp(x)), r3(clamp(y))] as Pt) } };
}
/** "12" → "13", "A-9" → "A-10"; non-numeric numbers give "". */
function nextNumber(n: string): string {
  const m = n.trim().match(/^(.*?)(\d+)$/);
  return m ? `${m[1]}${Number(m[2]) + 1}` : "";
}
/** Reading order: rows top-to-bottom (grouped by centre height), then left-to-right. */
function readingOrder(shapes: Shape[]): Shape[] {
  if (shapes.length < 2) return shapes;
  const hs = shapes.map((s) => bbox(s).h).sort((a, b) => a - b);
  const tol = Math.max(0.5, hs[Math.floor(hs.length / 2)] * 0.6);
  const byY = [...shapes].sort((a, b) => center(a)[1] - center(b)[1]);
  const rows: Shape[][] = [];
  let rowY = -Infinity;
  for (const s of byY) {
    const cy = center(s)[1];
    if (cy - rowY > tol) {
      rows.push([s]);
      rowY = cy;
    } else rows[rows.length - 1].push(s);
  }
  return rows.flatMap((r) => r.sort((a, b) => center(a)[0] - center(b)[0]));
}

const fromAdmin = (h: AdminHotspot): Shape =>
  h.shape === "RECT"
    ? { uid: newUid(), plotNumber: h.plotNumber, shape: "RECT", coords: { ...(h.coords as RectC) } }
    : { uid: newUid(), plotNumber: h.plotNumber, shape: "POLYGON", coords: { points: (h.coords as PolyC).points.map((p) => [p[0], p[1]] as Pt) } };

const serial = (shapes: Shape[]) => JSON.stringify(shapes.map(rounded));

/* ------------------------------------------------------------------ component */

type DragState =
  | { kind: "draw"; start: Pt }
  | { kind: "move"; start: Pt; orig: Map<string, Shape>; pushed: boolean }
  | { kind: "resize"; uid: string; corner: "nw" | "ne" | "sw" | "se"; orig: RectC; pushed: boolean }
  | { kind: "vertex"; uid: string; index: number; pushed: boolean };

export default function HotspotEditor({
  phase,
  plots,
}: {
  phase: AdminPhase & { image: NonNullable<AdminPhase["image"]> };
  plots: { plotNumber: string; status: PlotStatusKey }[];
}) {
  const router = useRouter();
  const [shapes, setShapes] = useState<Shape[]>(() => phase.hotspots.map(fromAdmin));
  const [savedSerial, setSavedSerial] = useState(() => serial(phase.hotspots.map(fromAdmin)));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [tool, setTool] = useState<Tool>("rect");
  const [draftRect, setDraftRect] = useState<RectC | null>(null);
  const [draftPoly, setDraftPoly] = useState<Pt[]>([]);
  const [cursor, setCursor] = useState<Pt | null>(null);
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState<Shape[][]>([]);
  const [prefix, setPrefix] = useState("");
  const [start, setStart] = useState("1");
  const [pending, startTransition] = useTransition();

  const shapesRef = useRef(shapes);
  shapesRef.current = shapes;
  const drag = useRef<DragState | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const zoomApi = useRef<ReactZoomPanPinchRef>(null);
  const template = useRef<Shape | null>(null);

  const dirty = serial(shapes) !== savedSerial;
  useUnsavedWarning(dirty);

  /* ---- display size: fit the image inside the available box ---- */
  const [box, setBox] = useState({ w: 900, h: 640 });
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: Math.min(window.innerHeight * 0.75, 1000) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const iw = phase.image.width;
  const ih = phase.image.height;
  const fit = Math.min(box.w / iw, box.h / ih);
  const dispW = Math.max(100, Math.floor(iw * fit));
  const dispH = Math.max(100, Math.floor(ih * fit));

  /* ---- plot lookup ---- */
  const plotByNumber = useMemo(() => new Map(plots.map((p) => [p.plotNumber, p])), [plots]);
  const numberCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of shapes) if (s.plotNumber.trim()) m.set(s.plotNumber.trim(), (m.get(s.plotNumber.trim()) ?? 0) + 1);
    return m;
  }, [shapes]);
  const missing = shapes.filter((s) => !s.plotNumber.trim());
  const duplicates = [...numberCounts].filter(([, c]) => c > 1).map(([n]) => n);
  const newNumbers = [...numberCounts.keys()].filter((n) => !plotByNumber.has(n));
  const unmapped = plots.filter((p) => !numberCounts.has(p.plotNumber));

  /* ---- history ---- */
  const pushHistory = useCallback(() => {
    setHistory((h) => [...h.slice(-49), shapesRef.current]);
  }, []);
  const commit = useCallback(
    (next: Shape[] | ((s: Shape[]) => Shape[])) => {
      pushHistory();
      setShapes(next);
    },
    [pushHistory],
  );
  const undo = useCallback(() => {
    setHistory((h) => {
      if (!h.length) return h;
      setShapes(h[h.length - 1]);
      setSelected(new Set());
      return h.slice(0, -1);
    });
  }, []);

  /* ---- coordinates ---- */
  const toPct = (e: { clientX: number; clientY: number }): Pt => {
    const r = svgRef.current!.getBoundingClientRect();
    return [clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100)];
  };
  /** Screen-pixel distance between two % points. */
  const pxDist = (a: Pt, b: Pt) => Math.hypot(((a[0] - b[0]) / 100) * dispW * zoom, ((a[1] - b[1]) / 100) * dispH * zoom);

  /* ---- actions ---- */
  const addShape = (s: Shape) => {
    commit((xs) => [...xs, s]);
    setSelected(new Set([s.uid]));
    template.current = s;
  };

  const closePolygon = useCallback(() => {
    setDraftPoly((pts) => {
      if (pts.length >= 3) {
        const s: Shape = { uid: newUid(), plotNumber: "", shape: "POLYGON", coords: { points: pts } };
        pushHistory();
        setShapes((xs) => [...xs, s]);
        setSelected(new Set([s.uid]));
        template.current = s;
      }
      return [];
    });
  }, [pushHistory]);

  const deleteSelected = useCallback(() => {
    if (!selected.size) return;
    commit((xs) => xs.filter((s) => !selected.has(s.uid)));
    setSelected(new Set());
  }, [selected, commit]);

  const duplicateSelected = useCallback(() => {
    const src = shapesRef.current.filter((s) => selected.has(s.uid));
    if (!src.length) return;
    const copies = src.map((s) => ({ ...translate(s, 2, 2), uid: newUid(), plotNumber: nextNumber(s.plotNumber) }) as Shape);
    commit((xs) => [...xs, ...copies]);
    setSelected(new Set(copies.map((c) => c.uid)));
    template.current = copies[copies.length - 1];
  }, [selected, commit]);

  const stampAt = (p: Pt) => {
    const t = template.current ?? shapesRef.current[shapesRef.current.length - 1];
    if (!t) {
      toast.info("Draw a shape first — Stamp places copies of the last shape.");
      return;
    }
    const [cx0, cy0] = center(t);
    const copy = { ...translate(t, p[0] - cx0, p[1] - cy0), uid: newUid(), plotNumber: nextNumber(t.plotNumber) } as Shape;
    addShape(copy);
  };

  const autoNumber = () => {
    const base = Number(start);
    if (!Number.isInteger(base) || base < 0) return toast.error("Start number must be a whole number.");
    const targets = selected.size ? shapes.filter((s) => selected.has(s.uid)) : shapes.filter((s) => !s.plotNumber.trim());
    if (!targets.length) return toast.info("Nothing to number — select shapes, or draw shapes without a number.");
    const order = readingOrder(targets);
    const assign = new Map(order.map((s, i) => [s.uid, `${prefix}${base + i}`]));
    commit((xs) => xs.map((s) => (assign.has(s.uid) ? { ...s, plotNumber: assign.get(s.uid)! } : s)));
    setStart(String(base + order.length));
    toast.success(`Numbered ${order.length} shape${order.length === 1 ? "" : "s"} (${prefix}${base} – ${prefix}${base + order.length - 1}).`);
  };

  const setNumber = (uid: string, plotNumber: string) => setShapes((xs) => xs.map((s) => (s.uid === uid ? { ...s, plotNumber } : s)));

  const save = () => {
    if (missing.length) {
      setSelected(new Set(missing.map((s) => s.uid)));
      setTool("select");
      return toast.error(`${missing.length} shape${missing.length === 1 ? " has" : "s have"} no plot number (now selected).`);
    }
    const payload = shapes.map(rounded) as HotspotInput[];
    startTransition(async () => {
      const r = await saveHotspots(phase.id, payload);
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        setSavedSerial(serial(shapes));
        setHistory([]);
        router.refresh();
      } else toast.error(r.error);
    });
  };

  /* ---- keyboard ---- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selected.size) {
          e.preventDefault();
          deleteSelected();
        }
      } else if (e.key === "Escape") {
        setDraftPoly([]);
        setDraftRect(null);
        setSelected(new Set());
      } else if (e.key === "Enter" && tool === "polygon") {
        closePolygon();
      } else if (!mod && !e.altKey) {
        const map: Record<string, Tool> = { v: "select", r: "rect", p: "polygon", s: "stamp", h: "pan" };
        const k = map[e.key.toLowerCase()];
        if (k) {
          setTool(k);
          setDraftPoly([]);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, duplicateSelected, deleteSelected, closePolygon, selected, tool]);

  /* ---- pointer handling on the overlay ---- */
  function onPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (tool === "pan" || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const p = toPct(e);
    const target = e.target as SVGElement;

    if (tool === "rect") {
      svgRef.current!.setPointerCapture(e.pointerId);
      drag.current = { kind: "draw", start: p };
      setDraftRect({ x: p[0], y: p[1], w: 0, h: 0 });
      return;
    }
    if (tool === "polygon") {
      if (draftPoly.length >= 3 && pxDist(p, draftPoly[0]) < 10) return closePolygon();
      setDraftPoly((pts) => [...pts, p]);
      return;
    }
    if (tool === "stamp") return stampAt(p);

    // select tool
    const handle = target.dataset.handle;
    const uid = target.dataset.uid;
    if (handle && uid) {
      const s = shapesRef.current.find((x) => x.uid === uid);
      if (!s) return;
      svgRef.current!.setPointerCapture(e.pointerId);
      if (s.shape === "RECT" && handle.startsWith("c:")) {
        drag.current = { kind: "resize", uid, corner: handle.slice(2) as "nw", orig: { ...s.coords }, pushed: false };
      } else if (handle.startsWith("v:")) {
        drag.current = { kind: "vertex", uid, index: Number(handle.slice(2)), pushed: false };
      }
      return;
    }
    if (uid) {
      let sel = selected;
      if (e.shiftKey) {
        sel = new Set(selected);
        if (sel.has(uid)) sel.delete(uid);
        else sel.add(uid);
      } else if (!selected.has(uid)) sel = new Set([uid]);
      setSelected(sel);
      const s = shapesRef.current.find((x) => x.uid === uid);
      if (s) template.current = s;
      svgRef.current!.setPointerCapture(e.pointerId);
      drag.current = {
        kind: "move",
        start: p,
        orig: new Map(shapesRef.current.filter((x) => sel.has(x.uid)).map((x) => [x.uid, x])),
        pushed: false,
      };
      return;
    }
    if (!e.shiftKey) setSelected(new Set());
  }

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (tool === "pan") return;
    const p = toPct(e);
    if (tool === "polygon") setCursor(p);
    const d = drag.current;
    if (!d) return;
    if (d.kind === "draw") {
      setDraftRect({ x: Math.min(d.start[0], p[0]), y: Math.min(d.start[1], p[1]), w: Math.abs(p[0] - d.start[0]), h: Math.abs(p[1] - d.start[1]) });
      return;
    }
    if ("pushed" in d && !d.pushed) {
      pushHistory();
      d.pushed = true;
    }
    if (d.kind === "move") {
      const dx = p[0] - d.start[0];
      const dy = p[1] - d.start[1];
      setShapes((xs) => xs.map((s) => (d.orig.has(s.uid) ? translate(d.orig.get(s.uid)!, dx, dy) : s)));
    } else if (d.kind === "resize") {
      const o = d.orig;
      let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
      if (d.corner.includes("w")) x1 = p[0];
      if (d.corner.includes("e")) x2 = p[0];
      if (d.corner.includes("n")) y1 = p[1];
      if (d.corner.includes("s")) y2 = p[1];
      const rect = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(0.1, Math.abs(x2 - x1)), h: Math.max(0.1, Math.abs(y2 - y1)) };
      setShapes((xs) => xs.map((s) => (s.uid === d.uid && s.shape === "RECT" ? { ...s, coords: rect } : s)));
    } else if (d.kind === "vertex") {
      setShapes((xs) =>
        xs.map((s) =>
          s.uid === d.uid && s.shape === "POLYGON"
            ? { ...s, coords: { points: s.coords.points.map((pt, i) => (i === d.index ? p : pt)) } }
            : s,
        ),
      );
    }
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (d?.kind === "draw" && draftRect) {
      const minW = (6 / (dispW * zoom)) * 100;
      const minH = (6 / (dispH * zoom)) * 100;
      if (draftRect.w > minW && draftRect.h > minH) {
        addShape({ uid: newUid(), plotNumber: "", shape: "RECT", coords: draftRect });
      }
      setDraftRect(null);
    }
  }

  /* ---- rendering helpers ---- */
  const hx = (5 / (dispW * zoom)) * 100;
  const hy = (5 / (dispH * zoom)) * 100;
  const styleFor = (s: Shape) => {
    const n = s.plotNumber.trim();
    const plot = n ? plotByNumber.get(n) : undefined;
    if (!n) return { fill: "rgb(225 29 72 / 0.25)", stroke: "#e11d48", dash: "4 3" };
    if (!plot) return { fill: "rgb(148 163 184 / 0.45)", stroke: "#475569", dash: "4 3" };
    return { fill: PLOT_STATUS_STYLE[plot.status].fill, stroke: "#0f172a", dash: undefined };
  };
  const single = selected.size === 1 ? shapes.find((s) => selected.has(s.uid)) : undefined;
  const singlePlot = single?.plotNumber.trim() ? plotByNumber.get(single.plotNumber.trim()) : undefined;

  const tools: { key: Tool; label: string; key2: string; Icon: typeof Square }[] = [
    { key: "rect", label: "Rectangle", key2: "R", Icon: Square },
    { key: "polygon", label: "Polygon", key2: "P", Icon: Pentagon },
    { key: "select", label: "Select / move", key2: "V", Icon: MousePointer2 },
    { key: "stamp", label: "Stamp copy", key2: "S", Icon: Stamp },
    { key: "pan", label: "Pan / pinch", key2: "H", Icon: Hand },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
      {/* ------------------------------------------------ canvas */}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 p-2" role="toolbar" aria-label="Hotspot tools">
          {tools.map(({ key, label, key2, Icon }) => (
            <button
              key={key}
              type="button"
              aria-pressed={tool === key}
              title={`${label} (${key2})`}
              onClick={() => {
                setTool(key);
                setDraftPoly([]);
              }}
              className={cx(btn.ghost, "border", tool === key ? "border-navy-700 bg-navy-900 text-white hover:bg-navy-800" : "border-transparent")}
            >
              <Icon className="size-4" aria-hidden /> <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden />
          <button type="button" className={btn.ghost} onClick={duplicateSelected} disabled={!selected.size} title="Copy selected (Ctrl+D)">
            <Copy className="size-4" aria-hidden /> <span className="hidden sm:inline">Copy</span>
          </button>
          <button type="button" className={btn.dangerGhost} onClick={deleteSelected} disabled={!selected.size} title="Delete selected (Del)">
            <Trash2 className="size-4" aria-hidden /> <span className="hidden sm:inline">Delete</span>
          </button>
          <button type="button" className={btn.ghost} onClick={undo} disabled={!history.length} title="Undo (Ctrl+Z)">
            <Undo2 className="size-4" aria-hidden /> <span className="hidden sm:inline">Undo</span>
          </button>
          <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden />
          <button type="button" className={btn.icon} aria-label="Zoom in" onClick={() => zoomApi.current?.zoomIn()}>
            <ZoomIn className="size-4" />
          </button>
          <button type="button" className={btn.icon} aria-label="Zoom out" onClick={() => zoomApi.current?.zoomOut()}>
            <ZoomOut className="size-4" />
          </button>
          <button type="button" className={btn.icon} aria-label="Reset zoom" onClick={() => zoomApi.current?.resetTransform()}>
            <RotateCcw className="size-4" />
          </button>
          <span className="ml-auto text-xs tabular-nums text-slate-500">{Math.round(zoom * 100)}%</span>
        </div>
        <p className="border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-xs text-slate-600" aria-live="polite">
          {tool === "rect" && "Click and drag over a plot to draw a rectangle."}
          {tool === "polygon" &&
            (draftPoly.length
              ? `${draftPoly.length} point${draftPoly.length === 1 ? "" : "s"} — click the first point, double-click or press Enter to finish; Esc cancels.`
              : "Click each corner of the plot. Finish by clicking the first point, double-clicking or pressing Enter.")}
          {tool === "select" && "Click a shape to select (Shift = add to selection). Drag to move; drag corners or points to reshape."}
          {tool === "stamp" && "Click to place a copy of the selected/last shape. Plot numbers count up automatically."}
          {tool === "pan" && "Drag to move around the layout. Mouse wheel or pinch zooms."}
        </p>
        <div ref={boxRef} className="relative bg-slate-100">
          <TransformWrapper
            ref={zoomApi}
            minScale={1}
            maxScale={10}
            centerOnInit
            limitToBounds
            panning={{ disabled: tool !== "pan" }}
            doubleClick={{ disabled: true }}
            wheel={{ step: 0.12 }}
            onTransformed={(_, s) => setZoom(s.scale)}
          >
            <TransformComponent wrapperStyle={{ width: "100%", height: dispH }} contentStyle={{ width: dispW, height: dispH }}>
              <div className="relative" style={{ width: dispW, height: dispH }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={phase.image.display}
                  alt={`${phase.name} layout`}
                  width={dispW}
                  height={dispH}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full select-none"
                />
                <svg
                  ref={svgRef}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  style={{
                    touchAction: tool === "pan" ? "auto" : "none",
                    cursor: tool === "pan" ? "grab" : tool === "select" ? "default" : tool === "stamp" ? "copy" : "crosshair",
                    pointerEvents: tool === "pan" ? "none" : "auto",
                  }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onPointerLeave={() => setCursor(null)}
                  onDoubleClick={() => tool === "polygon" && closePolygon()}
                >
                  {shapes.map((s) => {
                    const st = styleFor(s);
                    const sel = selected.has(s.uid);
                    const common = {
                      "data-uid": s.uid,
                      fill: st.fill,
                      fillOpacity: s.plotNumber.trim() && plotByNumber.has(s.plotNumber.trim()) ? 0.5 : 1,
                      stroke: sel ? "#f5ae0e" : st.stroke,
                      strokeWidth: sel ? 2.5 : 1.2,
                      strokeDasharray: sel ? undefined : st.dash,
                      vectorEffect: "non-scaling-stroke" as const,
                      style: { cursor: tool === "select" ? "move" : undefined },
                    };
                    return s.shape === "RECT" ? (
                      <rect key={s.uid} x={s.coords.x} y={s.coords.y} width={s.coords.w} height={s.coords.h} {...common} />
                    ) : (
                      <polygon key={s.uid} points={s.coords.points.map((p) => p.join(",")).join(" ")} {...common} />
                    );
                  })}

                  {/* resize / vertex handles */}
                  {tool === "select" &&
                    single &&
                    (single.shape === "RECT"
                      ? (
                          [
                            ["nw", single.coords.x, single.coords.y],
                            ["ne", single.coords.x + single.coords.w, single.coords.y],
                            ["sw", single.coords.x, single.coords.y + single.coords.h],
                            ["se", single.coords.x + single.coords.w, single.coords.y + single.coords.h],
                          ] as const
                        ).map(([c, x, y]) => (
                          <ellipse key={c} data-uid={single.uid} data-handle={`c:${c}`} cx={x} cy={y} rx={hx} ry={hy} fill="#fff" stroke="#0b2560" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: c === "nw" || c === "se" ? "nwse-resize" : "nesw-resize" }} />
                        ))
                      : single.coords.points.map(([x, y], i) => (
                          <ellipse key={i} data-uid={single.uid} data-handle={`v:${i}`} cx={x} cy={y} rx={hx} ry={hy} fill="#fff" stroke="#0b2560" strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ cursor: "move" }} />
                        )))}

                  {/* drafts */}
                  {draftRect && (
                    <rect x={draftRect.x} y={draftRect.y} width={draftRect.w} height={draftRect.h} fill="rgb(245 174 14 / 0.25)" stroke="#d9950a" strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
                  )}
                  {draftPoly.length > 0 && (
                    <>
                      <polyline
                        points={[...draftPoly, ...(cursor ? [cursor] : [])].map((p) => p.join(",")).join(" ")}
                        fill="rgb(245 174 14 / 0.2)"
                        stroke="#d9950a"
                        strokeWidth={1.5}
                        vectorEffect="non-scaling-stroke"
                      />
                      {draftPoly.map(([x, y], i) => (
                        <ellipse key={i} cx={x} cy={y} rx={i === 0 ? hx * 1.6 : hx} ry={i === 0 ? hy * 1.6 : hy} fill={i === 0 ? "#f5ae0e" : "#fff"} stroke="#0b2560" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
                      ))}
                    </>
                  )}
                </svg>
                {/* plot number labels (HTML so text is not stretched) */}
                {shapes.map((s) => {
                  const [cx0, cy0] = center(s);
                  return (
                    <span
                      key={s.uid}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded bg-white/85 px-0.5 font-bold leading-none text-navy-950"
                      style={{ left: `${cx0}%`, top: `${cy0}%`, fontSize: `${Math.max(6, 11 / zoom)}px` }}
                    >
                      {s.plotNumber.trim() || "?"}
                    </span>
                  );
                })}
              </div>
            </TransformComponent>
          </TransformWrapper>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-3 py-2 text-xs text-slate-600">
          Legend:
          {PLOT_STATUSES.map((s) => (
            <PlotChip key={s} status={s} />
          ))}
          <span className="inline-flex items-center gap-1">
            <span className="size-3 rounded-sm border border-dashed border-slate-600 bg-slate-400/50" /> New plot number
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-3 rounded-sm border border-dashed border-rose-600 bg-rose-500/25" /> No number
          </span>
        </div>
      </Card>

      {/* ------------------------------------------------ side panel */}
      <div className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">
              {shapes.length} shape{shapes.length === 1 ? "" : "s"}
            </p>
            <span className={cx("text-xs", dirty ? "font-semibold text-amber-700" : "text-slate-500")} aria-live="polite">
              {dirty ? "Unsaved changes" : "Saved"}
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" className={cx(btn.gold, "flex-1")} disabled={pending || !dirty} onClick={save}>
              {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />} Save hotspots
            </button>
            {dirty && (
              <button
                type="button"
                className={btn.secondary}
                disabled={pending}
                onClick={() => {
                  commit(phase.hotspots.map(fromAdmin));
                  setSelected(new Set());
                }}
              >
                Discard
              </button>
            )}
          </div>
          <ul className="mt-3 space-y-1 text-xs">
            {missing.length > 0 && (
              <li className="text-rose-700">
                {missing.length} without a plot number —{" "}
                <button type="button" className="font-semibold underline" onClick={() => { setTool("select"); setSelected(new Set(missing.map((s) => s.uid))); }}>
                  select them
                </button>
              </li>
            )}
            {duplicates.length > 0 && <li className="text-amber-700">Used more than once: {duplicates.join(", ")}</li>}
            {newNumbers.length > 0 && <li className="text-slate-600">New plots created on save (Available): {newNumbers.slice(0, 20).join(", ")}{newNumbers.length > 20 ? "…" : ""}</li>}
            {unmapped.length > 0 && <li className="text-slate-500">{unmapped.length} existing plot{unmapped.length === 1 ? "" : "s"} without a shape yet.</li>}
          </ul>
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold text-slate-900">Selected shape</p>
          {!selected.size ? (
            <p className="mt-1 text-sm text-slate-500">Select a shape (V) to set its plot number.</p>
          ) : single ? (
            <div className="mt-2 space-y-2">
              <label htmlFor="hs-number" className="block text-xs font-semibold text-slate-700">
                Plot number
              </label>
              <input
                id="hs-number"
                className={inputCls}
                list="hs-plot-numbers"
                value={single.plotNumber}
                maxLength={32}
                autoComplete="off"
                onFocus={pushHistory}
                onChange={(e) => setNumber(single.uid, e.target.value)}
                aria-describedby="hs-number-hint"
              />
              <p id="hs-number-hint" className="text-xs text-slate-500">
                {single.plotNumber.trim()
                  ? singlePlot
                    ? <>Existing plot · <PlotChip status={singlePlot.status} /></>
                    : "New number — the plot is created as Available when you save."
                  : "Type a number or pick an existing plot."}
              </p>
              <p className="text-xs text-slate-500">{single.shape === "RECT" ? "Rectangle" : `Polygon · ${single.coords.points.length} points`}</p>
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-600">{selected.size} shapes selected — move, copy, delete or auto-number them together.</p>
          )}
          <datalist id="hs-plot-numbers">
            {plots.map((p) => (
              <option key={p.plotNumber} value={p.plotNumber}>
                {PLOT_LABEL[p.status]}
              </option>
            ))}
          </datalist>
        </Card>

        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <Hash className="size-4" aria-hidden /> Auto-number
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Numbers the <strong>selected</strong> shapes — or, if none are selected, all shapes <strong>without a number</strong> — row by row, top to bottom, left to right.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="hs-prefix" className="mb-1 block text-xs font-semibold text-slate-700">
                Prefix
              </label>
              <input id="hs-prefix" className={inputCls} value={prefix} maxLength={10} placeholder="e.g. A-" onChange={(e) => setPrefix(e.target.value)} />
            </div>
            <div>
              <label htmlFor="hs-start" className="mb-1 block text-xs font-semibold text-slate-700">
                Start at
              </label>
              <input id="hs-start" className={inputCls} inputMode="numeric" value={start} onChange={(e) => setStart(e.target.value.replace(/\D/g, ""))} />
            </div>
          </div>
          <button type="button" className={cx(btn.secondary, "mt-2 w-full")} onClick={autoNumber}>
            Number {selected.size ? `${selected.size} selected` : `${missing.length} unnumbered`}
          </button>
        </Card>

        <details className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-admin-card">
          <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-slate-900">
            <Keyboard className="size-4" aria-hidden /> Shortcuts
          </summary>
          <ul className="mt-2 space-y-1">
            <li><kbd>R</kbd> rectangle · <kbd>P</kbd> polygon · <kbd>V</kbd> select · <kbd>S</kbd> stamp · <kbd>H</kbd> pan</li>
            <li><kbd>Del</kbd> delete · <kbd>Ctrl</kbd>+<kbd>D</kbd> copy · <kbd>Ctrl</kbd>+<kbd>Z</kbd> undo</li>
            <li><kbd>Enter</kbd> finish polygon · <kbd>Esc</kbd> cancel / deselect</li>
            <li>Mouse wheel or pinch to zoom; use Pan (H) to move around when zoomed.</li>
            <li>Shapes are saved as percentages of the image, so they fit every screen size.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
