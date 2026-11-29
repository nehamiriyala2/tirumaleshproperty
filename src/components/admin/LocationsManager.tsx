"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ImageOff, LoaderCircle, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { createLocation, deleteLocation, removeLocationImage, reorderLocations, updateLocation } from "@/actions/content";
import { IMAGE_ACCEPT } from "@/lib/upload-client";
import { fieldErrors, locationSchema } from "@/lib/validation";
import type { AdminLocation } from "@/lib/admin-queries";
import { Modal, useConfirm } from "./Confirm";
import { UploadButton } from "./Dropzone";
import { DragHandle, SortableItem, SortableList } from "./Sortable";
import { EmptyState, Field, btn, inputCls } from "./ui";

type Draft = { name: string; description: string; distance: string; mapQuery: string; published: boolean };

export default function LocationsManager({ locations }: { locations: AdminLocation[] }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [items, setItems] = useState(locations);
  const [editing, setEditing] = useState<AdminLocation | "new" | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => setItems(locations), [locations]);

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(r.message ?? "Saved");
      else toast.error(r.error ?? "Something went wrong");
      router.refresh();
    });

  return (
    <div className="space-y-4">
      <button type="button" className={btn.gold} onClick={() => setEditing("new")}>
        <Plus className="size-4" aria-hidden /> Add location
      </button>

      {items.length === 0 ? (
        <EmptyState title="No locations yet">Add areas such as Renigunta or Srikalahasti.</EmptyState>
      ) : (
        <ul className="space-y-2">
          <SortableList
            items={items}
            onReorder={(next) => {
              setItems(next);
              run(() => reorderLocations(next.map((l) => l.id)));
            }}
          >
            {(l) => (
              <SortableItem key={l.id} id={l.id} as="li" label={`Reorder ${l.name}`} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-admin-card">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <DragHandle />
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {l.imageUrl ? (
                        <Image src={l.imageUrl} alt="" fill sizes="64px" className="object-cover" unoptimized />
                      ) : (
                        <ImageOff className="absolute inset-0 m-auto size-5 text-slate-400" aria-hidden />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {l.name}
                        {!l.published && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">Hidden</span>}
                      </p>
                      <p className="line-clamp-1 text-sm text-slate-600">{l.description || "No description"}</p>
                      <p className="text-xs text-slate-500">
                        {l.ventureCount} venture{l.ventureCount === 1 ? "" : "s"}
                        {l.distance ? ` · ${l.distance}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <UploadButton
                      accept={IMAGE_ACCEPT}
                      target={{ kind: "location", locationId: l.id }}
                      onUploaded={() => {
                        toast.success("Image uploaded");
                        router.refresh();
                      }}
                      className={btn.ghost}
                    >
                      <Upload className="size-4" aria-hidden /> {l.imageUrl ? "Replace image" : "Add image"}
                    </UploadButton>
                    {l.imageUrl && (
                      <button
                        type="button"
                        className={btn.ghost}
                        disabled={pending}
                        onClick={async () => {
                          if (await confirm({ title: `Remove the image of ${l.name}?`, confirmLabel: "Remove" })) run(() => removeLocationImage(l.id));
                        }}
                      >
                        <X className="size-4" aria-hidden /> Remove image
                      </button>
                    )}
                    <button type="button" className={btn.icon} aria-label={`Edit ${l.name}`} onClick={() => setEditing(l)}>
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      className={`${btn.icon} text-rose-600 hover:bg-rose-50`}
                      aria-label={`Delete ${l.name}`}
                      disabled={pending}
                      onClick={async () => {
                        if (await confirm({ title: `Delete ${l.name}?`, message: "Ventures are not affected. This cannot be undone." })) {
                          setItems((xs) => xs.filter((x) => x.id !== l.id));
                          run(() => deleteLocation(l.id));
                        }
                      }}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </SortableItem>
            )}
          </SortableList>
        </ul>
      )}

      {editing && (
        <LocationDialog
          loc={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function LocationDialog({ loc, onClose, onSaved }: { loc?: AdminLocation; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Draft>({
    name: loc?.name ?? "",
    description: loc?.description ?? "",
    distance: loc?.distance ?? "",
    mapQuery: loc?.mapQuery ?? "",
    published: loc?.published ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));

  return (
    <Modal title={loc ? `Edit ${loc.name}` : "Add location"} onClose={onClose}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const parsed = locationSchema.safeParse(d);
          if (!parsed.success) return setErrors(fieldErrors(parsed.error));
          start(async () => {
            const r = loc ? await updateLocation(loc.id, d) : await createLocation(d);
            if (r.ok) {
              toast.success(r.message ?? "Saved");
              onSaved();
            } else {
              setErrors(r.fieldErrors ?? {});
              toast.error(r.error);
            }
          });
        }}
      >
        <Field label="Name *" htmlFor="loc-name" error={errors.name} hint="Must match the “Location (area)” of ventures to list them here.">
          <input id="loc-name" className={inputCls} value={d.name} onChange={(e) => set("name", e.target.value)} aria-invalid={errors.name ? true : undefined} data-autofocus />
        </Field>
        <Field label="Description" htmlFor="loc-desc" error={errors.description}>
          <textarea id="loc-desc" rows={4} className={inputCls} value={d.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="Distance / travel time" htmlFor="loc-distance" error={errors.distance} hint="e.g. 15 min from Tirupati">
          <input id="loc-distance" className={inputCls} value={d.distance} onChange={(e) => set("distance", e.target.value)} />
        </Field>
        <Field label="Map search" htmlFor="loc-map" error={errors.mapQuery} hint="Text used for the embedded Google Map, e.g. Renigunta, Tirupati, Andhra Pradesh">
          <input id="loc-map" className={inputCls} value={d.mapQuery} onChange={(e) => set("mapQuery", e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-navy-800" checked={d.published} onChange={(e) => set("published", e.target.checked)} />
          Show on the site
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" className={btn.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btn.gold} disabled={pending}>
            {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />} {loc ? "Save" : "Add location"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
