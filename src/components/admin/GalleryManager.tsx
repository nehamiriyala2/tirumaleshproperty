"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ExternalLink, Trash2 } from "lucide-react";
import { deleteGalleryItem, reorderGallery, updateGalleryItem } from "@/actions/content";
import { GALLERY_TYPES, type GalleryTypeKey } from "@/lib/format";
import { IMAGE_ACCEPT } from "@/lib/upload-client";
import type { AdminGalleryItem } from "@/lib/admin-queries";
import { useConfirm } from "./Confirm";
import { Dropzone } from "./Dropzone";
import { DragHandle, SortableItem, SortableList } from "./Sortable";
import { Card, EmptyState, Field, btn, cx, inputCls } from "./ui";

const TYPE_LABEL: Record<GalleryTypeKey, string> = { SITE_PHOTO: "Site photo", LAYOUT: "Layout", DOCUMENT: "Document / brochure" };
type VentureOpt = { id: number; name: string; status: "DRAFT" | "PUBLISHED" };

export default function GalleryManager({ items: initial, ventures }: { items: AdminGalleryItem[]; ventures: VentureOpt[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [type, setType] = useState<GalleryTypeKey>("SITE_PHOTO");
  const [ventureId, setVentureId] = useState<string>("");
  const [, start] = useTransition();
  useEffect(() => setItems(initial), [initial]);

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_2fr]">
          <Field label="Type" htmlFor="g-type">
            <select id="g-type" className={inputCls} value={type} onChange={(e) => setType(e.target.value as GalleryTypeKey)}>
              {GALLERY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Venture (optional)" htmlFor="g-venture">
            <VentureSelect id="g-venture" ventures={ventures} value={ventureId} onChange={setVentureId} />
          </Field>
          <Dropzone
            accept={IMAGE_ACCEPT}
            compact
            target={(f) => ({
              kind: "gallery",
              galleryType: type,
              ventureId: ventureId ? Number(ventureId) : null,
              title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            })}
            onUploaded={(_, f) => {
              toast.success(`${f.name} added to the gallery`);
              router.refresh();
            }}
            label="Drop images here or click to choose"
          />
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No extra gallery items">Upload images above. Venture images already appear in the public gallery.</EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SortableList
            grid
            items={items}
            onReorder={(next) => {
              setItems(next);
              start(async () => {
                const r = await reorderGallery(next.map((i) => i.id));
                if (r.ok) toast.success(r.message ?? "Order saved");
                else toast.error(r.error);
                router.refresh();
              });
            }}
          >
            {(item) => (
              <GalleryCard
                key={item.id}
                item={item}
                ventures={ventures}
                onChanged={() => router.refresh()}
                onRemoved={(id) => setItems((xs) => xs.filter((x) => x.id !== id))}
              />
            )}
          </SortableList>
        </ul>
      )}
    </div>
  );
}

function VentureSelect({ id, ventures, value, onChange, disabled }: { id: string; ventures: VentureOpt[]; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <select id={id} className={inputCls} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      <option value="">— None —</option>
      {ventures.map((v) => (
        <option key={v.id} value={v.id}>
          {v.name}
          {v.status === "DRAFT" ? " (draft)" : ""}
        </option>
      ))}
    </select>
  );
}

function GalleryCard({
  item,
  ventures,
  onChanged,
  onRemoved,
}: {
  item: AdminGalleryItem;
  ventures: VentureOpt[];
  onChanged: () => void;
  onRemoved: (id: number) => void;
}) {
  const confirm = useConfirm();
  const [title, setTitle] = useState(item.title);
  const [alt, setAlt] = useState(item.alt);
  // Shown immediately when ticked; reverts if the save fails.
  const [published, setPublished] = useState(item.published);
  const [pending, start] = useTransition();
  useEffect(() => {
    setTitle(item.title);
    setAlt(item.alt);
    setPublished(item.published);
  }, [item.title, item.alt, item.published]);

  const save = (patch: Partial<{ type: GalleryTypeKey; ventureId: number | null; published: boolean }> = {}) =>
    start(async () => {
      const r = await updateGalleryItem(item.id, {
        title,
        alt,
        type: patch.type ?? item.type,
        ventureId: patch.ventureId !== undefined ? patch.ventureId : item.ventureId,
        published: patch.published ?? item.published,
      });
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        onChanged();
      } else {
        setPublished(item.published);
        toast.error(r.error);
      }
    });
  const textChanged = title !== item.title || alt !== item.alt;

  return (
    <SortableItem id={item.id} as="li" label={`Reorder ${item.title}`} className={cx("overflow-hidden rounded-2xl border bg-white shadow-admin-card", published ? "border-slate-200" : "border-dashed border-slate-300")}>
      <div className="relative aspect-[4/3] bg-slate-100">
        <Image src={item.thumb} alt={alt || item.title || "Gallery image"} fill sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 90vw" className={cx("object-contain", !published && "opacity-50")} unoptimized />
        <div className="absolute left-2 top-2 rounded-lg bg-white/90 p-0.5 shadow">
          <DragHandle />
        </div>
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow" aria-label="Open original">
          <ExternalLink className="size-4" />
        </a>
        {!published && <span className="absolute bottom-2 left-2 rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold text-white">Hidden</span>}
      </div>
      <div className="space-y-3 p-3">
        <Field label="Title" htmlFor={`g-${item.id}-title`}>
          <input id={`g-${item.id}-title`} className={inputCls} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} onBlur={() => textChanged && save()} />
        </Field>
        <Field label="Alt text" htmlFor={`g-${item.id}-alt`}>
          <input id={`g-${item.id}-alt`} className={inputCls} value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} onBlur={() => textChanged && save()} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Type" htmlFor={`g-${item.id}-type`}>
            <select id={`g-${item.id}-type`} className={inputCls} value={item.type} disabled={pending} onChange={(e) => save({ type: e.target.value as GalleryTypeKey })}>
              {GALLERY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Venture" htmlFor={`g-${item.id}-venture`}>
            <VentureSelect id={`g-${item.id}-venture`} ventures={ventures} value={item.ventureId ? String(item.ventureId) : ""} disabled={pending} onChange={(v) => save({ ventureId: v ? Number(v) : null })} />
          </Field>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-4 accent-navy-800"
              checked={published}
              disabled={pending}
              onChange={(e) => {
                setPublished(e.target.checked);
                save({ published: e.target.checked });
              }}
            />
            Show on site
          </label>
          <button
            type="button"
            className={btn.dangerGhost}
            disabled={pending}
            onClick={async () => {
              if (!(await confirm({ title: "Delete this gallery item?", message: "The file is deleted from storage. This cannot be undone." }))) return;
              start(async () => {
                const r = await deleteGalleryItem(item.id);
                if (r.ok) {
                  toast.success(r.message ?? "Deleted");
                  onRemoved(item.id);
                  onChanged();
                } else toast.error(r.error);
              });
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Delete
          </button>
        </div>
      </div>
    </SortableItem>
  );
}
