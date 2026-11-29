"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";

type HandleProps = ReturnType<typeof useSortable>["listeners"] & ReturnType<typeof useSortable>["attributes"];
const HandleCtx = createContext<{ props: HandleProps | null; label: string }>({ props: null, label: "Drag to reorder" });

/**
 * Drag-and-drop list (mouse, touch and keyboard: focus the handle, Space to lift, arrows to move, Space to drop).
 * `onReorder` receives the new order of ids.
 */
export function SortableList<T extends { id: number }>({
  items,
  onReorder,
  children,
  grid = false,
  disabled = false,
}: {
  items: T[];
  onReorder: (items: T[]) => void;
  children: (item: T, index: number) => ReactNode;
  grid?: boolean;
  disabled?: boolean;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  // Stable id so dnd-kit's aria-describedby matches between server and client (no hydration warning).
  const dndId = useId();
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.id === e.active.id);
    const to = items.findIndex((i) => i.id === e.over!.id);
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(items, from, to));
  };
  return (
    <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy} disabled={disabled}>
        {items.map((item, i) => children(item, i))}
      </SortableContext>
    </DndContext>
  );
}

/** Wraps one sortable item. Put a <DragHandle/> somewhere inside. */
export function SortableItem({
  id,
  children,
  className,
  as: Tag = "div",
  label,
}: {
  id: number;
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "tr";
  label?: string;
}) {
  const { setNodeRef, transform, transition, isDragging, listeners, attributes } = useSortable({ id });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
    position: "relative",
    opacity: isDragging ? 0.85 : undefined,
  };
  return (
    <HandleCtx.Provider value={{ props: { ...listeners, ...attributes } as HandleProps, label: label ?? "Drag to reorder" }}>
      <Tag ref={setNodeRef as never} style={style} className={`${className ?? ""} ${isDragging ? "shadow-lg ring-2 ring-gold-400" : ""}`}>
        {children}
      </Tag>
    </HandleCtx.Provider>
  );
}

export function DragHandle({ className = "" }: { className?: string }) {
  const { props, label } = useContext(HandleCtx);
  return (
    <button
      type="button"
      {...(props ?? {})}
      aria-label={label}
      title="Drag to reorder (or focus and use Space + arrow keys)"
      className={`flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-gold-500 active:cursor-grabbing ${className}`}
    >
      <GripVertical className="size-4" />
    </button>
  );
}
