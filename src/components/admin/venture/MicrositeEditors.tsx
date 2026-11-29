"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, FileText, LoaderCircle, Plus, Save, Trash2, X } from "lucide-react";
import { removeBrochure, saveNearby, saveVentureStats, saveWhyCards } from "@/actions/microsite";
import { WHY_ICONS, WhyIcon } from "@/lib/why-icons";
import { IMAGE_ACCEPT, PDF_ACCEPT } from "@/lib/upload-client";
import { WHY_ICON_KEYS, fieldErrors, nearbySchema, statsSchema, whyCardsSchema, type ActionResult } from "@/lib/validation";
import { useUnsavedWarning } from "../dirty";
import { useConfirm } from "../Confirm";
import { Dropzone } from "../Dropzone";
import { Card, EmptyState, Field, btn, cx, inputCls } from "../ui";
import SelectOrOther from "../SelectOrOther";

/* ---------------------------------------------------------------- shared row-list editor */

type RowsEditorProps<T> = {
  title: string;
  description?: ReactNode;
  initial: T[];
  blank: () => T;
  max: number;
  addLabel: string;
  emptyTitle: string;
  /** zod check on the client; the server validates again. */
  validate: (rows: T[]) => Record<string, string> | null;
  save: (rows: T[]) => Promise<ActionResult>;
  renderRow: (row: T, set: (patch: Partial<T>) => void, i: number, errors: Record<string, string>) => ReactNode;
  footer?: ReactNode;
};

function RowsEditor<T>({ title, description, initial, blank, max, addLabel, emptyTitle, validate, save, renderRow, footer }: RowsEditorProps<T>) {
  const router = useRouter();
  const [rows, setRows] = useState<T[]>(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const dirty = useMemo(() => JSON.stringify(rows) !== saved, [rows, saved]);
  useUnsavedWarning(dirty);

  const update = (i: number, patch: Partial<T>) => setRows((rs) => rs.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  const moveRow = (from: number, to: number) =>
    setRows((rs) => {
      const a = [...rs];
      const [x] = a.splice(from, 1);
      a.splice(to, 0, x);
      return a;
    });

  function submit() {
    const fe = validate(rows);
    if (fe) {
      setErrors(fe);
      toast.error("Please fix the highlighted rows.");
      return;
    }
    start(async () => {
      const r = await save(rows);
      if (r.ok) {
        toast.success(r.message ?? "Saved");
        setSaved(JSON.stringify(rows));
        setErrors({});
        router.refresh();
      } else {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.error);
      }
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button type="button" className={btn.secondary} disabled={pending} onClick={() => { setRows(JSON.parse(saved)); setErrors({}); }}>
              Discard
            </button>
          )}
          <button type="button" className={btn.gold} disabled={pending || !dirty} onClick={submit}>
            {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Save className="size-4" aria-hidden />} Save
          </button>
        </div>
      </div>
      <p className={cx("mt-1 text-xs", dirty ? "font-semibold text-amber-700" : "text-slate-500")} aria-live="polite">
        {dirty ? "Unsaved changes" : "All changes saved"}
      </p>

      <div className="mt-4">
        {rows.length === 0 ? (
          <EmptyState title={emptyTitle} />
        ) : (
          <ol className="space-y-3">
            {rows.map((row, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <span className="mt-2 w-5 shrink-0 text-right text-xs font-bold tabular-nums text-slate-400">{i + 1}</span>
                <div className="min-w-0 flex-1">{renderRow(row, (p) => update(i, p), i, errors)}</div>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button type="button" className={btn.icon} aria-label={`Move row ${i + 1} up`} disabled={i === 0} onClick={() => moveRow(i, i - 1)}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" className={btn.icon} aria-label={`Move row ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => moveRow(i, i + 1)}>
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    className={`${btn.icon} text-rose-600 hover:bg-rose-50`}
                    aria-label={`Remove row ${i + 1}`}
                    onClick={() => setRows((rs) => rs.filter((_, n) => n !== i))}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className={btn.secondary} disabled={rows.length >= max} onClick={() => setRows((rs) => [...rs, blank()])}>
            <Plus className="size-4" aria-hidden /> {addLabel}
          </button>
          <span className="text-xs text-slate-500">
            {rows.length}/{max}
          </span>
          {footer}
        </div>
      </div>
    </Card>
  );
}

const err = (errors: Record<string, string>, key: string) =>
  errors[key] ? <p className="mt-1 text-xs font-medium text-rose-600">{errors[key]}</p> : null;

/* ---------------------------------------------------------------- why invest */

type WhyRow = { title: string; text: string; icon: string };

export function WhyCardsEditor({ ventureId, initial }: { ventureId: number; initial: WhyRow[] }) {
  return (
    <RowsEditor<WhyRow>
      title="Why invest — cards"
      description="Up to 6 cards (3 look best). Each has an icon, a title and a short text."
      initial={initial}
      blank={() => ({ title: "", text: "", icon: "sparkles" })}
      max={6}
      addLabel="Add card"
      emptyTitle="No cards — the section is hidden on the site."
      validate={(rows) => {
        const r = whyCardsSchema.safeParse(rows);
        return r.success ? null : fieldErrors(r.error);
      }}
      save={(rows) => saveWhyCards(ventureId, rows.map((r) => ({ ...r, icon: r.icon as (typeof WHY_ICON_KEYS)[number] })))}
      renderRow={(row, set, i, errors) => (
        <div className="grid gap-3 md:grid-cols-[auto_1fr]">
          <fieldset>
            <legend className="mb-1 text-xs font-semibold text-slate-700">Icon</legend>
            <div className="grid grid-cols-6 gap-1 md:grid-cols-4">
              {WHY_ICON_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  title={WHY_ICONS[k].label}
                  aria-label={`Icon: ${WHY_ICONS[k].label}`}
                  aria-pressed={row.icon === k}
                  onClick={() => set({ icon: k })}
                  className={cx(
                    "flex size-9 items-center justify-center rounded-lg border transition",
                    row.icon === k ? "border-navy-700 bg-navy-900 text-gold-400" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400",
                  )}
                >
                  <WhyIcon iconKey={k} className="size-4" />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`why-title-${i}`}>
                Title
              </label>
              <input id={`why-title-${i}`} className={inputCls} value={row.title} maxLength={120} onChange={(e) => set({ title: e.target.value })} aria-invalid={errors[`${i}.title`] ? true : undefined} />
              {err(errors, `${i}.title`)}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`why-text-${i}`}>
                Text
              </label>
              <textarea id={`why-text-${i}`} className={inputCls} rows={2} value={row.text} maxLength={1000} onChange={(e) => set({ text: e.target.value })} />
              {err(errors, `${i}.text`)}
            </div>
          </div>
        </div>
      )}
    />
  );
}

/* ---------------------------------------------------------------- project stats */

type StatRow = { label: string; value: string };
const STAT_SUGGESTIONS = ["Acres", "Plots", "Plot size (sft)", "Plot size (sq yd)", "Parks", "Trees", "Total Blocks"];

export function StatsEditor({ ventureId, initial }: { ventureId: number; initial: StatRow[] }) {
  return (
    <RowsEditor<StatRow>
      title="About project — stat tiles"
      description='A number and a label per tile, e.g. "20" + "Acres" or "300+" + "Plots". Rows with an empty value are hidden and removed on save.'
      initial={initial}
      blank={() => ({ label: "", value: "" })}
      max={12}
      addLabel="Add stat"
      emptyTitle="No stats — the strip is hidden on the site."
      validate={(rows) => {
        const r = statsSchema.safeParse(rows);
        return r.success ? null : fieldErrors(r.error);
      }}
      save={(rows) => saveVentureStats(ventureId, rows)}
      renderRow={(row, set, i, errors) => (
        <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`stat-value-${i}`}>
              Value
            </label>
            <input id={`stat-value-${i}`} className={inputCls} value={row.value} maxLength={40} placeholder="e.g. 20" onChange={(e) => set({ value: e.target.value })} />
            {err(errors, `${i}.value`)}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`stat-label-${i}`}>
              Label
            </label>
            <SelectOrOther
              id={`stat-label-${i}`}
              value={row.label}
              onChange={(label) => set({ label })}
              options={STAT_SUGGESTIONS}
              placeholder="Choose a label"
              otherLabel="Custom label…"
              otherPlaceholder="e.g. Villas"
              maxLength={80}
              invalid={!!errors[`${i}.label`]}
            />
            {err(errors, `${i}.label`)}
          </div>
        </div>
      )}
    />
  );
}

/* ---------------------------------------------------------------- near by */

type NearRow = { label: string; distanceText: string };
const DISTANCE_SUGGESTIONS = ["2 min", "5 min", "10 min", "15 min", "20 min", "30 min", "1 km", "2 km", "5 km", "10 km", "15 km", "20 km"];

export function NearbyEditor({ ventureId, initial }: { ventureId: number; initial: NearRow[] }) {
  return (
    <RowsEditor<NearRow>
      title="Near by"
      description='Places near the venture with an optional distance, e.g. "IIT Tirupati" + "15 min".'
      initial={initial}
      blank={() => ({ label: "", distanceText: "" })}
      max={40}
      addLabel="Add place"
      emptyTitle="No near-by places yet."
      validate={(rows) => {
        const r = nearbySchema.safeParse(rows);
        return r.success ? null : fieldErrors(r.error);
      }}
      save={(rows) => saveNearby(ventureId, rows)}
      renderRow={(row, set, i, errors) => (
        <div className="grid gap-2 sm:grid-cols-[1fr_12rem]">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`near-label-${i}`}>
              Place
            </label>
            <input id={`near-label-${i}`} className={inputCls} value={row.label} maxLength={200} onChange={(e) => set({ label: e.target.value })} aria-invalid={errors[`${i}.label`] ? true : undefined} />
            {err(errors, `${i}.label`)}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor={`near-dist-${i}`}>
              Distance
            </label>
            <SelectOrOther
              id={`near-dist-${i}`}
              value={row.distanceText}
              onChange={(distanceText) => set({ distanceText })}
              options={DISTANCE_SUGGESTIONS}
              placeholder="No distance"
              otherLabel="Other…"
              otherPlaceholder="e.g. 12 km"
              maxLength={60}
            />
            {err(errors, `${i}.distanceText`)}
          </div>
        </div>
      )}
    />
  );
}

/* ---------------------------------------------------------------- brochure */

type Brochure = { url: string; mime: string | null; preview: string | null; isPdf: boolean } | null;

export function BrochureManager({ ventureId, brochure }: { ventureId: number; brochure: Brochure }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, start] = useTransition();

  const remove = async () => {
    const ok = await confirm({ title: "Remove the brochure?", message: "The file is deleted and the Download Brochure buttons are hidden on the site." });
    if (!ok) return;
    start(async () => {
      const r = await removeBrochure(ventureId);
      if (r.ok) toast.success(r.message ?? "Removed");
      else toast.error(r.error);
      router.refresh();
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-5 sm:p-6">
        <h2 className="font-sans text-lg font-semibold text-slate-900">Current brochure</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Visitors enter their name and phone number before the download starts; each download is saved as a lead in Enquiries (source: Brochure).
        </p>
        <div className="mt-4">
          {!brochure ? (
            <EmptyState title="No brochure uploaded">The brochure section and download buttons are hidden until you upload one.</EmptyState>
          ) : brochure.isPdf ? (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-4">
              <span className="flex size-12 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                <FileText className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">PDF brochure</p>
                <a href={brochure.url} target="_blank" rel="noopener noreferrer" className="text-sm text-navy-700 underline">
                  Open PDF
                </a>
              </div>
            </div>
          ) : (
            <a href={brochure.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brochure.preview ?? brochure.url} alt="Brochure preview" className="mx-auto max-h-96 w-auto object-contain" />
            </a>
          )}
        </div>
        {brochure && (
          <button type="button" className={`${btn.dangerGhost} mt-4`} disabled={pending} onClick={remove}>
            <Trash2 className="size-4" aria-hidden /> Remove brochure
          </button>
        )}
      </Card>
      <Card className="p-5 sm:p-6">
        <h2 className="font-sans text-lg font-semibold text-slate-900">{brochure ? "Replace brochure" : "Upload brochure"}</h2>
        <p className="mb-4 mt-0.5 text-sm text-slate-500">A PDF or an image (JPG, PNG, WebP). It is stored exactly as uploaded.</p>
        <Field label="Brochure file">
          <Dropzone
            accept={`${PDF_ACCEPT},${IMAGE_ACCEPT}`}
            multiple={false}
            target={() => ({ kind: "brochure", ventureId })}
            onUploaded={() => {
              toast.success("Brochure uploaded.");
              router.refresh();
            }}
            label="Drop the brochure here or click to choose"
          />
        </Field>
      </Card>
    </div>
  );
}
