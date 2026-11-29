"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Download, FileUp, LoaderCircle, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { createPlot, deletePlots, setPlotStatus, updatePlot } from "@/actions/plots";
import { PLOT_STATUSES, PLOT_STATUS_STYLE, formatINR, formatNumber, type PlotStatusKey } from "@/lib/format";
import { fieldErrors, plotSchema } from "@/lib/validation";
import type { AdminPlot } from "@/lib/admin-queries";
import { Modal, useConfirm } from "../Confirm";
import { Card, EmptyState, Field, PLOT_LABEL, PlotChip, btn, cx, inputCls } from "../ui";
import SelectOrOther from "../SelectOrOther";

type Draft = {
  plotNumber: string;
  sizeSqYd: string;
  sizeSqFt: string;
  facing: string;
  dimensions: string;
  priceText: string;
  priceValue: string;
  status: PlotStatusKey;
  isCorner: boolean;
  notes: string;
  phaseId: string;
};

type PhaseOption = { id: number; name: string };

const toDraft = (p?: AdminPlot): Draft => ({
  plotNumber: p?.plotNumber ?? "",
  sizeSqYd: p?.sizeSqYd == null ? "" : String(p.sizeSqYd),
  sizeSqFt: p?.sizeSqFt == null ? "" : String(p.sizeSqFt),
  facing: p?.facing ?? "",
  dimensions: p?.dimensions ?? "",
  priceText: p?.priceText ?? "",
  priceValue: p?.priceValue == null ? "" : String(p.priceValue),
  status: p?.status ?? "AVAILABLE",
  isCorner: p?.isCorner ?? false,
  notes: p?.notes ?? "",
  phaseId: p?.phaseId == null ? "" : String(p.phaseId),
});

const FACINGS = ["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"];

export default function PlotsManager({
  ventureId,
  plots,
  phases = [],
  autoAdd = false,
}: {
  ventureId: number;
  plots: AdminPlot[];
  phases?: PhaseOption[];
  /** Open the "Add plot" dialog on arrival (?tab=plots&add=1, e.g. from the dashboard "Add plots" action). */
  autoAdd?: boolean;
}) {
  const [phase, setPhase] = useState<string>("");
  const phaseName = (id: number | null) => phases.find((p) => p.id === id)?.name ?? "";
  const router = useRouter();
  const confirm = useConfirm();
  const [items, setItems] = useState(plots);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<PlotStatusKey | "">("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<AdminPlot | "new" | null>(autoAdd ? "new" : null);
  // Drop ?add=1 from the address bar so a reload does not reopen the dialog.
  useEffect(() => {
    if (!autoAdd) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("add");
    window.history.replaceState(window.history.state, "", url);
  }, [autoAdd]);
  const [importing, setImporting] = useState(false);
  const [pending, start] = useTransition();
  useEffect(() => {
    setItems(plots);
    setSelected((s) => new Set([...s].filter((id) => plots.some((p) => p.id === id))));
  }, [plots]);

  const counts = useMemo(() => {
    const c: Record<PlotStatusKey, number> = { AVAILABLE: 0, BOOKED: 0, SOLD: 0, HOLD: 0 };
    for (const p of items) c[p.status]++;
    return c;
  }, [items]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(
      (p) =>
        (!status || p.status === status) &&
        (!phase || (phase === "none" ? p.phaseId == null : String(p.phaseId) === phase)) &&
        (!s || [p.plotNumber, p.facing, p.dimensions, p.priceText, p.notes, p.sizeSqYd, p.sizeSqFt].some((x) => x != null && String(x).toLowerCase().includes(s))),
    );
  }, [items, q, status, phase]);

  const allShownSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));
  const toggleAll = () =>
    setSelected((s) => {
      const n = new Set(s);
      if (allShownSelected) filtered.forEach((p) => n.delete(p.id));
      else filtered.forEach((p) => n.add(p.id));
      return n;
    });
  const toggle = (id: number) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const changeStatus = (ids: number[], st: PlotStatusKey) => {
    setItems((xs) => xs.map((p) => (ids.includes(p.id) ? { ...p, status: st } : p)));
    start(async () => {
      const r = await setPlotStatus(ids, st);
      if (r.ok) {
        toast.success(r.message ?? "Updated");
        setSelected(new Set());
      } else toast.error(r.error);
      router.refresh();
    });
  };

  const remove = async (ids: number[]) => {
    const ok = await confirm({ title: `Delete ${ids.length} plot${ids.length === 1 ? "" : "s"}?`, message: "This cannot be undone." });
    if (!ok) return;
    start(async () => {
      const r = await deletePlots(ids);
      if (r.ok) {
        toast.success(r.message ?? "Deleted");
        setItems((xs) => xs.filter((p) => !ids.includes(p.id)));
        setSelected(new Set());
      } else toast.error(r.error);
      router.refresh();
    });
  };

  const sel = [...selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-slate-700">{items.length} plots:</span>
        {PLOT_STATUSES.map((s) => (
          <PlotChip key={s} status={s} count={counts[s]} />
        ))}
      </div>

      <Card className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search plot no., facing, size…" aria-label="Search plots" className={`${inputCls} pl-9`} />
        </div>
        {phases.length > 0 && (
          <select aria-label="Filter by phase" className={`${inputCls} lg:w-44`} value={phase} onChange={(e) => setPhase(e.target.value)}>
            <option value="">All phases</option>
            {phases.map((ph) => (
              <option key={ph.id} value={String(ph.id)}>
                {ph.name}
              </option>
            ))}
            <option value="none">No phase</option>
          </select>
        )}
        <select aria-label="Filter by status" className={`${inputCls} lg:w-44`} value={status} onChange={(e) => setStatus(e.target.value as PlotStatusKey | "")}>
          <option value="">All statuses</option>
          {PLOT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PLOT_LABEL[s]} ({counts[s]})
            </option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.gold} onClick={() => setEditing("new")}>
            <Plus className="size-4" aria-hidden /> Add plot
          </button>
          <button type="button" className={btn.secondary} onClick={() => setImporting(true)}>
            <FileUp className="size-4" aria-hidden /> Import CSV
          </button>
          <a className={btn.secondary} href={`/api/admin/plots/export?ventureId=${ventureId}`}>
            <Download className="size-4" aria-hidden /> Export
          </a>
          <a className={btn.ghost} href="/api/admin/plots/template">
            Template
          </a>
        </div>
      </Card>

      {sel.length > 0 && (
        <div className="sticky top-[72px] z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-navy-200 bg-navy-50 p-3 shadow-admin-card" role="region" aria-label="Bulk actions">
          <span className="text-sm font-semibold text-navy-950">{sel.length} selected</span>
          {PLOT_STATUSES.map((s) => (
            <button key={s} type="button" className={btn.secondary} disabled={pending} onClick={() => changeStatus(sel, s)}>
              Mark {PLOT_LABEL[s]}
            </button>
          ))}
          <button type="button" className={btn.danger} disabled={pending} onClick={() => remove(sel)}>
            <Trash2 className="size-4" aria-hidden /> Delete
          </button>
          <button type="button" className={btn.ghost} onClick={() => setSelected(new Set())}>
            Clear
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="No plots yet — add one or import a CSV"
          action={
            <div className="flex gap-2">
              <button type="button" className={btn.gold} onClick={() => setEditing("new")}>
                Add plot
              </button>
              <button type="button" className={btn.secondary} onClick={() => setImporting(true)}>
                Import CSV
              </button>
            </div>
          }
        >
          Download the template, fill it in Excel or Google Sheets, and import it.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState title="No plots match your search." />
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="w-10 px-3 py-2.5">
                    <input type="checkbox" className="size-4 accent-navy-800" checked={allShownSelected} onChange={toggleAll} aria-label="Select all shown plots" />
                  </th>
                  <th className="px-3 py-2.5">Plot</th>
                  {phases.length > 0 && <th className="px-3 py-2.5">Phase</th>}
                  <th className="px-3 py-2.5">Size</th>
                  <th className="px-3 py-2.5">Facing</th>
                  <th className="px-3 py-2.5">Dimensions</th>
                  <th className="px-3 py-2.5">Price</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className={cx("hover:bg-slate-50", selected.has(p.id) && "bg-navy-50/60")}>
                    <td className="px-3 py-2">
                      <input type="checkbox" className="size-4 accent-navy-800" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Select plot ${p.plotNumber}`} />
                    </td>
                    <td className="px-3 py-2 font-semibold text-slate-900">
                      {p.plotNumber}
                      {p.isCorner && <span className="ml-1.5 rounded bg-gold-300/40 px-1.5 py-0.5 text-[10px] font-bold uppercase text-navy-950">Corner</span>}
                    </td>
                    {phases.length > 0 && <td className="px-3 py-2 text-slate-700">{phaseName(p.phaseId)}</td>}
                    <td className="px-3 py-2 text-slate-700">{sizeText(p)}</td>
                    <td className="px-3 py-2 text-slate-700">{p.facing}</td>
                    <td className="px-3 py-2 text-slate-700">{p.dimensions}</td>
                    <td className="px-3 py-2 text-slate-700">{p.priceText || formatINR(p.priceValue)}</td>
                    <td className="px-3 py-2">
                      <StatusSelect value={p.status} onChange={(s) => changeStatus([p.id], s)} label={`Status of plot ${p.plotNumber}`} disabled={pending} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button type="button" className={btn.icon} onClick={() => setEditing(p)} aria-label={`Edit plot ${p.plotNumber}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" className={`${btn.icon} text-rose-600 hover:bg-rose-50`} onClick={() => remove([p.id])} aria-label={`Delete plot ${p.plotNumber}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Mobile cards */}
          <ul className="space-y-2 md:hidden">
            <li className="flex items-center gap-2 px-1 text-sm">
              <input type="checkbox" id="plots-all-m" className="size-4 accent-navy-800" checked={allShownSelected} onChange={toggleAll} />
              <label htmlFor="plots-all-m">Select all shown</label>
            </li>
            {filtered.map((p) => (
              <li key={p.id} className={cx("rounded-2xl border bg-white p-3 shadow-admin-card", selected.has(p.id) ? "border-navy-600" : "border-slate-200")}>
                <div className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 accent-navy-800" checked={selected.has(p.id)} onChange={() => toggle(p.id)} aria-label={`Select plot ${p.plotNumber}`} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">
                      Plot {p.plotNumber}
                      {p.isCorner && <span className="ml-1.5 text-xs font-bold text-gold-600">Corner</span>}
                    </p>
                    <p className="text-sm text-slate-600">{[phaseName(p.phaseId), sizeText(p), p.facing, p.dimensions, p.priceText || formatINR(p.priceValue)].filter(Boolean).join(" · ") || "No details"}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusSelect value={p.status} onChange={(s) => changeStatus([p.id], s)} label={`Status of plot ${p.plotNumber}`} disabled={pending} />
                      <button type="button" className={btn.icon} onClick={() => setEditing(p)} aria-label={`Edit plot ${p.plotNumber}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" className={`${btn.icon} text-rose-600`} onClick={() => remove([p.id])} aria-label={`Delete plot ${p.plotNumber}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && (
        <PlotDialog
          ventureId={ventureId}
          phases={phases}
          plot={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
      {importing && (
        <ImportDialog
          ventureId={ventureId}
          hasPlots={items.length > 0}
          onClose={() => setImporting(false)}
          onDone={() => {
            setImporting(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function sizeText(p: AdminPlot) {
  return [p.sizeSqYd != null ? `${formatNumber(p.sizeSqYd)} sq yd` : "", p.sizeSqFt != null ? `${formatNumber(p.sizeSqFt)} sq ft` : ""].filter(Boolean).join(" / ");
}

function StatusSelect({ value, onChange, label, disabled }: { value: PlotStatusKey; onChange: (s: PlotStatusKey) => void; label: string; disabled?: boolean }) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as PlotStatusKey)}
      className={cx("rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-semibold ring-1 focus:ring-2 focus:ring-gold-400", PLOT_STATUS_STYLE[value].chip)}
    >
      {PLOT_STATUSES.map((s) => (
        <option key={s} value={s}>
          {PLOT_LABEL[s]}
        </option>
      ))}
    </select>
  );
}

function PlotDialog({
  ventureId,
  plot,
  phases,
  onClose,
  onSaved,
}: {
  ventureId: number;
  plot?: AdminPlot;
  phases: PhaseOption[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [d, setD] = useState<Draft>(() => toDraft(plot));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));
  const inp = (k: keyof Draft, extra: Record<string, unknown> = {}) => ({
    id: `plot-${k}`,
    className: inputCls,
    value: d[k] as string,
    onChange: (e: { target: { value: string } }) => set(k, e.target.value as never),
    "aria-invalid": errors[k] ? true : undefined,
    ...extra,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = { ...d, phaseId: d.phaseId ? Number(d.phaseId) : null };
    const parsed = plotSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    start(async () => {
      const r = plot ? await updatePlot(plot.id, input) : await createPlot(ventureId, input);
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        onSaved();
      } else {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.error);
      }
    });
  }

  return (
    <Modal title={plot ? `Edit plot ${plot.plotNumber}` : "Add plot"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Plot number *" htmlFor="plot-plotNumber" error={errors.plotNumber}>
          <input {...inp("plotNumber", { "data-autofocus": true })} />
        </Field>
        {phases.length > 0 && (
          <Field label="Phase / block" htmlFor="plot-phaseId" error={errors.phaseId} className="sm:col-span-2">
            <select id="plot-phaseId" className={inputCls} value={d.phaseId} onChange={(e) => set("phaseId", e.target.value)}>
              <option value="">No phase</option>
              {phases.map((ph) => (
                <option key={ph.id} value={String(ph.id)}>
                  {ph.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Status" htmlFor="plot-status">
          <select id="plot-status" className={inputCls} value={d.status} onChange={(e) => set("status", e.target.value as PlotStatusKey)}>
            {PLOT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PLOT_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Size (sq yd)" htmlFor="plot-sizeSqYd" error={errors.sizeSqYd}>
          <input {...inp("sizeSqYd", { inputMode: "decimal" })} />
        </Field>
        <Field label="Size (sq ft)" htmlFor="plot-sizeSqFt" error={errors.sizeSqFt}>
          <input {...inp("sizeSqFt", { inputMode: "decimal" })} />
        </Field>
        <Field label="Facing" htmlFor="plot-facing" error={errors.facing}>
          <SelectOrOther
            id="plot-facing"
            value={d.facing}
            onChange={(val) => set("facing", val)}
            options={FACINGS}
            placeholder="Not specified"
            otherLabel="Other facing…"
            otherPlaceholder="e.g. East & North (corner)"
            maxLength={40}
            invalid={!!errors.facing}
          />
        </Field>
        <Field label="Dimensions" htmlFor="plot-dimensions" error={errors.dimensions} hint="e.g. 30 x 60 ft">
          <input {...inp("dimensions")} />
        </Field>
        <Field label="Price text" htmlFor="plot-priceText" error={errors.priceText} hint="Shown as typed, e.g. ₹65,000 per ankanam">
          <input {...inp("priceText")} />
        </Field>
        <Field label="Price value (₹)" htmlFor="plot-priceValue" error={errors.priceValue}>
          <input {...inp("priceValue", { inputMode: "decimal" })} />
        </Field>
        <Field label="Notes (internal)" htmlFor="plot-notes" error={errors.notes} className="sm:col-span-2">
          <input {...inp("notes")} />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
          <input type="checkbox" className="size-4 accent-navy-800" checked={d.isCorner} onChange={(e) => set("isCorner", e.target.checked)} />
          Corner plot
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className={btn.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btn.gold} disabled={pending}>
            {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            {plot ? "Save plot" : "Add plot"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ImportDialog({ ventureId, hasPlots, onClose, onDone }: { ventureId: number; hasPlots: boolean; onClose: () => void; onDone: () => void }) {
  const confirm = useConfirm();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"upsert" | "replace">("upsert");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return toast.error("Choose a CSV file first.");
    if (mode === "replace" && hasPlots) {
      const ok = await confirm({ title: "Replace all plots?", message: "Every existing plot of this venture is deleted before the CSV is imported.", confirmLabel: "Replace" });
      if (!ok) return;
    }
    setBusy(true);
    setErrors([]);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("ventureId", String(ventureId));
    fd.append("mode", mode);
    try {
      const res = await fetch("/api/admin/plots/import", { method: "POST", body: fd });
      const r = (await res.json()) as { ok: boolean; message?: string; error?: string; errors?: string[] };
      if (r.ok) {
        toast.success(r.message ?? "Imported");
        onDone();
      } else {
        toast.error(r.error ?? "Import failed");
        setErrors(r.errors ?? []);
      }
    } catch {
      toast.error("Network error during import.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Import plots from CSV" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-600">
          Columns: plot_number, phase (name — new names create a phase; leave empty to keep the current phase), size_sq_yd, size_sq_ft, facing, dimensions, price_text, price_value, status (AVAILABLE / BOOKED / SOLD / HOLD),
          is_corner (yes/no), notes.{" "}
          <a href="/api/admin/plots/template" className="font-semibold text-navy-700 underline">
            Download the template
          </a>
          .
        </p>
        <Field label="CSV file" htmlFor="csv-file">
          <input id="csv-file" type="file" accept=".csv,text/csv" className={inputCls} onChange={(e) => setFile(e.target.files?.[0] ?? null)} data-autofocus />
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-800">Import mode</legend>
          <label className="flex items-start gap-2 text-sm">
            <input type="radio" name="mode" className="mt-0.5 accent-navy-800" checked={mode === "upsert"} onChange={() => setMode("upsert")} />
            <span>
              <strong>Add & update</strong> — new plot numbers are added, existing ones are updated.
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="radio" name="mode" className="mt-0.5 accent-navy-800" checked={mode === "replace"} onChange={() => setMode("replace")} />
            <span>
              <strong>Replace all</strong> — delete every existing plot first.
            </span>
          </label>
        </fieldset>
        {errors.length > 0 && (
          <div role="alert" className="max-h-48 overflow-y-auto rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
            <p className="mb-1 font-semibold">Nothing was imported. Fix these rows and try again:</p>
            <ul className="list-disc space-y-0.5 pl-4">
              {errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className={btn.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={btn.gold} disabled={busy || !file}>
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />} Import
          </button>
        </div>
      </form>
    </Modal>
  );
}
