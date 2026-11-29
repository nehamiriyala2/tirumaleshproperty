"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ImageOff, LoaderCircle, MapPinned, Plus, Trash2, Upload } from "lucide-react";
import { createPhase, deletePhase, removePhaseImage, renamePhase, reorderPhases } from "@/actions/microsite";
import { IMAGE_ACCEPT } from "@/lib/upload-client";
import type { AdminPhase } from "@/lib/admin-queries";
import { GuardedLink } from "../dirty";
import { useConfirm } from "../Confirm";
import { UploadButton } from "../Dropzone";
import { DragHandle, SortableItem, SortableList } from "../Sortable";
import { Card, EmptyState, btn, inputCls } from "../ui";

export default function PhasesManager({ ventureId, phases }: { ventureId: number; phases: AdminPhase[] }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [items, setItems] = useState(phases);
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => setItems(phases), [phases]);

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>) =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(r.message ?? "Saved");
      else toast.error(r.error ?? "Something went wrong");
      router.refresh();
    });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim() || `Phase ${items.length + 1}`;
    run(async () => {
      const r = await createPhase(ventureId, n);
      if (r.ok) setName("");
      return r;
    });
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5">
        <h2 className="font-sans text-lg font-semibold text-slate-900">Phases / blocks</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Each phase has its own layout image with clickable plot hotspots. The site shows phase tabs only when there is more than one.
          Deleting a phase keeps its plots.
        </p>
        <form onSubmit={add} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="phase-name" className="sr-only">
            New phase name
          </label>
          <input id="phase-name" className={inputCls} placeholder={`Phase ${items.length + 1}`} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          <button type="submit" className={btn.gold} disabled={pending}>
            {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Plus className="size-4" aria-hidden />} Add phase
          </button>
        </form>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="No phases yet">Add a phase, upload its layout image, then draw the plot hotspots.</EmptyState>
      ) : (
        <ul className="space-y-3">
          <SortableList
            items={items}
            onReorder={(next) => {
              setItems(next);
              run(() => reorderPhases(ventureId, next.map((p) => p.id)));
            }}
          >
            {(p) => (
              <SortableItem key={p.id} id={p.id} as="li" label={`Reorder ${p.name}`} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-admin-card">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <DragHandle />
                    <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image.display} alt={`${p.name} layout`} className="h-full w-full object-contain" />
                      ) : (
                        <ImageOff className="size-6 text-slate-400" aria-label="No layout image" />
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <label htmlFor={`phase-${p.id}`} className="sr-only">
                      Phase name
                    </label>
                    <input
                      id={`phase-${p.id}`}
                      className={inputCls}
                      defaultValue={p.name}
                      maxLength={80}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v && v !== p.name) run(() => renamePhase(p.id, v));
                      }}
                      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                    />
                    <p className="text-xs text-slate-500">
                      {p.hotspots.length} hotspot{p.hotspots.length === 1 ? "" : "s"} · {p.plotCount} plot{p.plotCount === 1 ? "" : "s"} in this phase
                      {p.image ? ` · ${p.image.width}×${p.image.height}px` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    {p.image ? (
                      <GuardedLink href={`/admin/ventures/${ventureId}?tab=phases&phase=${p.id}`} className={btn.primary}>
                        <MapPinned className="size-4" aria-hidden /> Edit hotspots
                      </GuardedLink>
                    ) : null}
                    <UploadButton
                      accept={IMAGE_ACCEPT}
                      target={{ kind: "phase-layout", phaseId: p.id }}
                      onUploaded={() => {
                        toast.success("Layout image uploaded.");
                        router.refresh();
                      }}
                      className={btn.secondary}
                    >
                      <Upload className="size-4" aria-hidden /> {p.image ? "Replace image" : "Upload layout image"}
                    </UploadButton>
                    {p.image && (
                      <button
                        type="button"
                        className={btn.ghost}
                        disabled={pending}
                        onClick={async () => {
                          if (await confirm({ title: "Remove the layout image?", message: "Hotspots stay saved but are not shown until a new image is uploaded." }))
                            run(() => removePhaseImage(p.id));
                        }}
                      >
                        Remove image
                      </button>
                    )}
                    <button
                      type="button"
                      className={`${btn.icon} text-rose-600 hover:bg-rose-50`}
                      aria-label={`Delete ${p.name}`}
                      disabled={pending}
                      onClick={async () => {
                        if (await confirm({ title: `Delete ${p.name}?`, message: "Its layout image and hotspots are deleted. The plots are kept.", confirmLabel: "Delete phase" }))
                          run(() => deletePhase(p.id));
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
    </div>
  );
}
