"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, ExternalLink, Eye, EyeOff, ImageOff, Pencil, Search, Trash2 } from "lucide-react";
import { deleteVenture, duplicateVenture, reorderVentures, setVentureStatus } from "@/actions/ventures";
import type { VentureListRow } from "@/lib/admin-queries";
import { useConfirm } from "./Confirm";
import { DragHandle, SortableItem, SortableList } from "./Sortable";
import { EmptyState, PlotChip, StatusBadge, btn, formatDateTime, inputCls } from "./ui";

export default function VenturesList({ initial }: { initial: VentureListRow[] }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => setItems(initial), [initial]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((v) => `${v.name} ${v.location ?? ""} ${v.slug}`.toLowerCase().includes(s)) : items;
  }, [items, q]);

  const run = (fn: () => Promise<{ ok: boolean; message?: string; error?: string }>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (r.message) toast.success(r.message);
        after?.();
        router.refresh();
      } else toast.error(r.error ?? "Something went wrong");
    });

  const reorder = (next: VentureListRow[]) => {
    setItems(next);
    run(() => reorderVentures(next.map((v) => v.id)));
  };

  if (!items.length) {
    return (
      <EmptyState title="No ventures yet" action={<Link href="/admin/ventures/new" className={btn.gold}>Add your first venture</Link>}>
        Add a venture, upload its images and plots, then publish it.
      </EmptyState>
    );
  }

  return (
    <div>
      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search ventures…"
          aria-label="Search ventures"
          className={`${inputCls} pl-9`}
        />
      </div>
      {q && <p className="mb-2 text-xs text-slate-500">Clear the search to drag and reorder.</p>}

      <ul className="space-y-2" aria-busy={pending}>
        <SortableList items={filtered} onReorder={reorder} disabled={!!q}>
          {(v) => (
            <SortableItem key={v.id} id={v.id} as="li" label={`Reorder ${v.name}`} className="rounded-2xl border border-slate-200 bg-white shadow-admin-card">
              <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {!q && <DragHandle />}
                  <span className="w-6 shrink-0 text-center text-xs font-bold tabular-nums text-slate-400">{items.indexOf(v) + 1}</span>
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {v.thumb ? (
                      <Image src={v.thumb} alt="" fill sizes="56px" className="object-cover" unoptimized />
                    ) : (
                      <ImageOff className="absolute inset-0 m-auto size-5 text-slate-400" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/ventures/${v.id}`} className="truncate font-semibold text-slate-900 hover:underline">
                        {v.name}
                      </Link>
                      <StatusBadge status={v.status} />
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {v.location || "No location"} · /{v.slug}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {v.plots.total === 0 ? (
                        <span className="text-xs text-slate-500">No plots</span>
                      ) : (
                        (["AVAILABLE", "BOOKED", "SOLD", "HOLD"] as const)
                          .filter((s) => v.plots[s] > 0)
                          .map((s) => <PlotChip key={s} status={s} count={v.plots[s]} />)
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1 sm:justify-end">
                  <span className="mr-2 hidden text-right text-xs text-slate-500 xl:block">
                    {formatDateTime(v.updatedAt)}
                    {v.updatedBy && <span className="block">{v.updatedBy}</span>}
                  </span>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => setVentureStatus(v.id, v.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"))}
                    className={v.status === "PUBLISHED" ? btn.secondary : btn.primary}
                  >
                    {v.status === "PUBLISHED" ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                    {v.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>
                  <Link href={`/admin/ventures/${v.id}`} className={btn.icon} aria-label={`Edit ${v.name}`} title="Edit">
                    <Pencil className="size-4" />
                  </Link>
                  {v.status === "PUBLISHED" && (
                    <a href={`/ventures/${v.slug}`} target="_blank" rel="noopener noreferrer" className={btn.icon} aria-label={`View ${v.name} on site`} title="View on site">
                      <ExternalLink className="size-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    className={btn.icon}
                    aria-label={`Duplicate ${v.name}`}
                    title="Duplicate"
                    onClick={() =>
                      start(async () => {
                        const r = await duplicateVenture(v.id);
                        if (r.ok && r.data) {
                          toast.success(r.message ?? "Copied");
                          router.push(`/admin/ventures/${r.data.id}`);
                        } else if (!r.ok) toast.error(r.error);
                      })
                    }
                  >
                    <Copy className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    className={`${btn.icon} text-rose-600 hover:bg-rose-50`}
                    aria-label={`Delete ${v.name}`}
                    title="Delete"
                    onClick={async () => {
                      const ok = await confirm({
                        title: `Delete ${v.name}?`,
                        message: "This permanently deletes the venture with all its images, plots and documents. Enquiries are kept. This cannot be undone.",
                      });
                      if (ok) run(() => deleteVenture(v.id), () => setItems((xs) => xs.filter((x) => x.id !== v.id)));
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
      {q && filtered.length === 0 && <p className="mt-4 text-sm text-slate-600">No ventures match “{q}”.</p>}
    </div>
  );
}
