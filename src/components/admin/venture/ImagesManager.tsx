"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ExternalLink, Info, Replace, Star, Trash2 } from "lucide-react";
import { deleteImage, reorderImages, setCoverImage, updateImage } from "@/actions/media";
import { IMAGE_TYPES, IMAGE_TYPE_LABEL, formatBytes, type ImageTypeKey } from "@/lib/format";
import { IMAGE_ACCEPT } from "@/lib/upload-client";
import type { AdminImage } from "@/lib/admin-queries";
import { useConfirm } from "../Confirm";
import { Dropzone, UploadButton } from "../Dropzone";
import { DragHandle, SortableItem, SortableList } from "../Sortable";
import { Card, EmptyState, Field, btn, cx, inputCls } from "../ui";

export default function ImagesManager({ ventureId, ventureName, images }: { ventureId: number; ventureName: string; images: AdminImage[] }) {
  const router = useRouter();
  const [items, setItems] = useState(images);
  const [uploadType, setUploadType] = useState<ImageTypeKey>("GALLERY");
  const [, start] = useTransition();
  useEffect(() => setItems(images), [images]);

  const reorder = (next: AdminImage[]) => {
    setItems(next);
    start(async () => {
      const r = await reorderImages(ventureId, next.map((i) => i.id));
      if (r.ok) toast.success(r.message ?? "Order saved");
      else toast.error(r.error);
      router.refresh();
    });
  };

  const hasCover = items.some((i) => i.type === "COVER");

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-[220px_1fr]">
          <Field label="Upload as" htmlFor="img-upload-type" hint="You can change the type of each image later.">
            <select id="img-upload-type" className={inputCls} value={uploadType} onChange={(e) => setUploadType(e.target.value as ImageTypeKey)}>
              {IMAGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {IMAGE_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </Field>
          <Dropzone
            accept={IMAGE_ACCEPT}
            target={() => ({ kind: "venture-image", ventureId, imageType: uploadType })}
            onUploaded={(_, file) => {
              toast.success(`${file.name} uploaded`);
              router.refresh();
            }}
            label="Drop images here or click to choose"
            hint="JPG, PNG, WebP or AVIF · max 15 MB each · several at once"
          />
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-sky-50 p-3 text-xs text-sky-900">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Images are stored exactly as uploaded. The site also makes resized WebP copies for fast loading — they are never cropped or edited.
          The full-resolution original is used for zoom and the lightbox.
        </p>
      </Card>

      {!hasCover && items.length > 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">No cover image yet — the first image is used. Use “Set as cover” to choose one.</p>
      )}

      {items.length === 0 ? (
        <EmptyState title="No images yet">Upload a cover image, the layout plan and site photos for {ventureName}.</EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SortableList items={items} onReorder={reorder} grid>
            {(img) => <ImageCard key={img.id} img={img} ventureId={ventureId} onChanged={() => router.refresh()} onRemoved={(id) => setItems((xs) => xs.filter((x) => x.id !== id))} />}
          </SortableList>
        </ul>
      )}
    </div>
  );
}

function ImageCard({ img, ventureId, onChanged, onRemoved }: { img: AdminImage; ventureId: number; onChanged: () => void; onRemoved: (id: number) => void }) {
  const confirm = useConfirm();
  const [alt, setAlt] = useState(img.alt);
  const [caption, setCaption] = useState(img.caption);
  const [pending, start] = useTransition();
  useEffect(() => {
    setAlt(img.alt);
    setCaption(img.caption);
  }, [img.alt, img.caption]);
  const changed = alt !== img.alt || caption !== img.caption;

  const save = (type: ImageTypeKey = img.type) =>
    start(async () => {
      const r = await updateImage(img.id, { alt, caption, type });
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        onChanged();
      } else toast.error(r.error);
    });

  return (
    <SortableItem id={img.id} as="li" label={`Reorder image ${alt || img.id}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-admin-card">
      <div className="relative aspect-[4/3] bg-slate-100">
        <Image src={img.thumb} alt={alt || "Venture image"} fill sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 90vw" className="object-contain" unoptimized />
        <div className="absolute left-2 top-2 flex items-center gap-1 rounded-lg bg-white/90 p-0.5 shadow">
          <DragHandle />
          {img.type === "COVER" && (
            <span className="flex items-center gap-1 px-2 text-xs font-bold text-gold-600">
              <Star className="size-3.5 fill-current" aria-hidden /> Cover
            </span>
          )}
        </div>
        <a
          href={img.url}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow hover:bg-white"
          aria-label="Open original in a new tab"
          title="Open original"
        >
          <ExternalLink className="size-4" />
        </a>
      </div>
      <div className="space-y-3 p-3">
        <p className="text-xs text-slate-500">
          {img.width && img.height ? `${img.width} × ${img.height}px` : "Size unknown"}
          {img.bytes ? ` · ${formatBytes(img.bytes)}` : ""}
        </p>
        <Field label="Type" htmlFor={`img-${img.id}-type`}>
          <select id={`img-${img.id}-type`} className={inputCls} value={img.type} disabled={pending} onChange={(e) => save(e.target.value as ImageTypeKey)}>
            {IMAGE_TYPES.map((t) => (
              <option key={t} value={t}>
                {IMAGE_TYPE_LABEL[t]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Alt text (describe the image)" htmlFor={`img-${img.id}-alt`}>
          <input id={`img-${img.id}-alt`} className={inputCls} value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} onBlur={() => changed && save()} />
        </Field>
        <Field label="Caption (optional)" htmlFor={`img-${img.id}-caption`}>
          <input id={`img-${img.id}-caption`} className={inputCls} value={caption} maxLength={300} onChange={(e) => setCaption(e.target.value)} onBlur={() => changed && save()} />
        </Field>
        <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
          {img.type !== "COVER" && (
            <button
              type="button"
              className={btn.ghost}
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await setCoverImage(img.id);
                  if (r.ok) {
                    toast.success(r.message ?? "Cover set");
                    onChanged();
                  } else toast.error(r.error);
                })
              }
            >
              <Star className="size-4" aria-hidden /> Set as cover
            </button>
          )}
          <UploadButton
            accept={IMAGE_ACCEPT}
            target={{ kind: "venture-image", ventureId, imageType: img.type, replaceId: img.id }}
            onUploaded={() => {
              toast.success("Image replaced");
              onChanged();
            }}
            className={btn.ghost}
          >
            <Replace className="size-4" aria-hidden /> Replace
          </UploadButton>
          <button
            type="button"
            className={cx(btn.dangerGhost, "ml-auto")}
            disabled={pending}
            onClick={async () => {
              if (!(await confirm({ title: "Delete this image?", message: "The image file is deleted from storage. This cannot be undone." }))) return;
              start(async () => {
                const r = await deleteImage(img.id);
                if (r.ok) {
                  toast.success(r.message ?? "Deleted");
                  onRemoved(img.id);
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
