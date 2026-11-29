import type { ReactNode } from "react";
import { PLOT_STATUS_STYLE, type PlotStatusKey } from "@/lib/format";

/* Small, dependency-free building blocks for the admin panel. */

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const base =
  "inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
export const btn = {
  primary: `${base} bg-navy-900 px-3.5 py-2 text-white hover:bg-navy-800`,
  gold: `${base} bg-gold-500 px-3.5 py-2 text-navy-950 hover:bg-gold-400`,
  secondary: `${base} border border-slate-300 bg-white px-3.5 py-2 text-slate-800 hover:bg-slate-50`,
  danger: `${base} bg-rose-600 px-3.5 py-2 text-white hover:bg-rose-700`,
  ghost: `${base} px-2.5 py-1.5 text-slate-700 hover:bg-slate-100`,
  dangerGhost: `${base} px-2.5 py-1.5 text-rose-700 hover:bg-rose-50`,
  icon: `${base} size-9 text-slate-600 hover:bg-slate-100`,
};

export const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-600 focus:outline-none focus:ring-2 focus:ring-navy-100 aria-[invalid=true]:border-rose-500 aria-[invalid=true]:ring-rose-100 disabled:bg-slate-50";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
  counter,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  counter?: { value: number; max: number };
}) {
  return (
    <div className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
        {counter && (
          <span className={cx("text-xs tabular-nums", counter.value > counter.max ? "text-rose-600" : "text-slate-500")}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-1 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-sans text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <div className="mt-1 text-sm text-slate-600">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-xl border border-slate-200 bg-white shadow-sm", className)}>{children}</div>;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <p className="font-semibold text-slate-800">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-sm text-slate-600">{children}</div>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: "DRAFT" | "PUBLISHED" }) {
  return status === "PUBLISHED" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-600/25">
      <span className="size-1.5 rounded-full bg-emerald-500" /> Published
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-400/30">
      <span className="size-1.5 rounded-full bg-slate-400" /> Draft
    </span>
  );
}

export const PLOT_LABEL: Record<PlotStatusKey, string> = { AVAILABLE: "Available", BOOKED: "Booked", SOLD: "Sold", HOLD: "Hold" };

export function PlotChip({ status, count }: { status: PlotStatusKey; count?: number }) {
  const st = PLOT_STATUS_STYLE[status];
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ring-1", st.chip)}>
      <span className={cx("size-1.5 rounded-full", st.dot)} />
      {PLOT_LABEL[status]}
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </span>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
      <div className="h-full rounded-full bg-navy-700 transition-[width] duration-200" style={{ width: `${value}%` }} />
    </div>
  );
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export function UpdatedLine({ at, by }: { at: string | null | undefined; by: string | null | undefined }) {
  if (!at) return null;
  return (
    <span className="text-xs text-slate-500">
      Last updated {formatDateTime(at)}
      {by ? ` by ${by}` : ""}
    </span>
  );
}
