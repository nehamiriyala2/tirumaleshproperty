import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { EnquiryStatusKey, PlotStatusKey } from "@/lib/format";

/* Small, dependency-free building blocks for the admin panel. Colours come from the admin tokens in
   globals.css (admin-*, brand-*, plot-*, success/warning/danger/info) — no hex values here. */

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap";
export const btn = {
  primary: `${base} min-h-10 bg-brand-navy px-4 py-2 text-white shadow-sm hover:bg-brand-navy-hover`,
  gold: `${base} min-h-10 bg-brand-gold px-4 py-2 text-brand-navy shadow-[0_6px_16px_-6px_rgb(245_168_0_/_0.6)] hover:bg-brand-gold-hover`,
  secondary: `${base} min-h-10 border border-admin-border bg-admin-surface px-4 py-2 text-admin-ink shadow-xs hover:border-admin-border-strong hover:bg-admin-hover`,
  danger: `${base} min-h-10 bg-danger px-4 py-2 text-white hover:bg-danger-ink`,
  ghost: `${base} px-3 py-1.5 text-admin-ink-2 hover:bg-admin-hover hover:text-admin-ink`,
  dangerGhost: `${base} px-3 py-1.5 text-danger-ink hover:bg-danger-soft`,
  icon: `${base} size-9 rounded-lg text-admin-ink-2 hover:bg-admin-hover hover:text-admin-ink`,
};

/** 44px controls, gold focus ring. Works for input, select and textarea. */
export const inputCls =
  "w-full min-h-11 rounded-xl border border-admin-border bg-admin-surface px-3.5 py-2.5 text-sm text-admin-ink shadow-xs placeholder:text-admin-muted transition duration-150 hover:border-admin-border-strong focus:border-brand-gold focus:outline-none focus:ring-4 focus:ring-brand-gold/20 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/15 disabled:bg-admin-bg disabled:text-admin-ink-2";

/** Data table tokens: wrap in <Card className="overflow-hidden"><div className={table.wrap}><table className={table.table}>… */
export const table = {
  wrap: "relative overflow-x-auto", // relative: keeps sr-only cells from widening the page
  table: "w-full min-w-[640px] text-left text-sm",
  thead: "border-b border-admin-border bg-admin-bg/70",
  th: "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-admin-ink-2",
  tr: "border-b border-admin-border last:border-0 transition-colors duration-150 hover:bg-admin-hover/60",
  td: "px-4 py-3 align-middle text-admin-ink",
};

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
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-admin-ink">
          {label}
        </label>
        {counter && (
          <span className={cx("text-xs tabular-nums", counter.value > counter.max ? "text-danger-ink" : "text-admin-ink-2")}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-1.5 text-xs font-medium text-danger-ink">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  subtitle,
  actions,
}: {
  title: ReactNode;
  /** Alias: `subtitle`. */
  description?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  const sub = description ?? subtitle;
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
      <div className="min-w-0">
        <h1 className="font-sans text-[26px] font-semibold leading-tight tracking-tight text-admin-ink sm:text-[28px] lg:text-[30px]">{title}</h1>
        {sub && <div className="mt-1.5 text-[15px] text-admin-ink-2">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx("rounded-2xl border border-admin-border bg-admin-surface shadow-admin-card", className)} style={style}>
      {children}
    </div>
  );
}

/** Card heading row: 18px title, optional helper text and right-aligned action. */
export function CardHeader({ title, description, action, id }: { title: ReactNode; description?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
      <div className="min-w-0">
        <h2 id={id} className="font-sans text-lg font-semibold text-admin-ink">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-sm text-admin-ink-2">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Friendly inline illustration for empty states (no external assets). */
export function EmptyIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" className={cx("h-20 w-auto", className)} aria-hidden fill="none">
      <rect x="14" y="22" width="92" height="62" rx="12" className="fill-admin-bg stroke-admin-border" strokeWidth="2" />
      <path d="M14 46h26l6 10h28l6-10h26" className="stroke-admin-border-strong" strokeWidth="2" strokeLinejoin="round" />
      <rect x="34" y="8" width="52" height="34" rx="8" className="fill-admin-surface stroke-admin-border-strong" strokeWidth="2" />
      <path d="M44 20h32M44 29h20" className="stroke-admin-muted" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="98" cy="16" r="7" className="fill-gold-soft stroke-brand-gold" strokeWidth="2" />
      <path d="M98 12.5v4l2.5 2" className="stroke-brand-gold" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyState({
  title,
  children,
  action,
  illustration = false,
  className,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  illustration?: boolean;
  className?: string;
}) {
  return (
    <div className={cx("rounded-2xl border border-dashed border-admin-border-strong bg-admin-surface px-6 py-12 text-center", className)}>
      {illustration && <EmptyIllustration className="mx-auto mb-4" />}
      <p className="font-semibold text-admin-ink">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-sm text-admin-ink-2">{children}</div>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- status chips */

export const PLOT_LABEL: Record<PlotStatusKey, string> = { AVAILABLE: "Available", BOOKED: "Booked", SOLD: "Sold", HOLD: "Hold" };

/** Soft-tint chip classes per plot status (tokens follow the Site Settings colours). */
export const PLOT_TONE: Record<PlotStatusKey, { chip: string; dot: string; tile: string; bar: string; stroke: string }> = {
  AVAILABLE: { chip: "bg-plot-available-soft text-plot-available-ink ring-plot-available/25", dot: "bg-plot-available", tile: "bg-plot-available-soft text-plot-available-ink", bar: "bg-plot-available", stroke: "stroke-plot-available" },
  BOOKED: { chip: "bg-plot-booked-soft text-plot-booked-ink ring-plot-booked/25", dot: "bg-plot-booked", tile: "bg-plot-booked-soft text-plot-booked-ink", bar: "bg-plot-booked", stroke: "stroke-plot-booked" },
  SOLD: { chip: "bg-plot-sold-soft text-plot-sold-ink ring-plot-sold/25", dot: "bg-plot-sold", tile: "bg-plot-sold-soft text-plot-sold-ink", bar: "bg-plot-sold", stroke: "stroke-plot-sold" },
  HOLD: { chip: "bg-plot-hold-soft text-plot-hold-ink ring-plot-hold/25", dot: "bg-plot-hold", tile: "bg-plot-hold-soft text-plot-hold-ink", bar: "bg-plot-hold", stroke: "stroke-plot-hold" },
};

export const ENQUIRY_LABEL: Record<EnquiryStatusKey, string> = { NEW: "New", CONTACTED: "Contacted", CLOSED: "Closed" };
const ENQUIRY_TONE: Record<EnquiryStatusKey, { chip: string; dot: string }> = {
  NEW: { chip: "bg-gold-soft text-warning-ink ring-brand-gold/40", dot: "bg-brand-gold" },
  CONTACTED: { chip: "bg-info-soft text-info-ink ring-info/25", dot: "bg-info" },
  CLOSED: { chip: "bg-admin-hover text-admin-ink-2 ring-admin-border-strong", dot: "bg-admin-muted" },
};

const VENTURE_TONE = {
  PUBLISHED: { label: "Published", chip: "bg-success-soft text-success-ink ring-success/25", dot: "bg-success" },
  DRAFT: { label: "Draft", chip: "bg-admin-hover text-admin-ink-2 ring-admin-border-strong", dot: "bg-admin-muted" },
} as const;

const chipBase = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

export type StatusChipValue = PlotStatusKey | EnquiryStatusKey | "DRAFT" | "PUBLISHED";

/** One chip for every status in the admin: plots, enquiries and venture publish state. */
export function StatusChip({ status, count, className }: { status: StatusChipValue; count?: number; className?: string }) {
  const t =
    status in PLOT_TONE
      ? { label: PLOT_LABEL[status as PlotStatusKey], ...PLOT_TONE[status as PlotStatusKey] }
      : status in ENQUIRY_TONE
        ? { label: ENQUIRY_LABEL[status as EnquiryStatusKey], ...ENQUIRY_TONE[status as EnquiryStatusKey] }
        : VENTURE_TONE[status as "DRAFT" | "PUBLISHED"];
  return (
    <span className={cx(chipBase, t.chip, className)}>
      <span className={cx("size-1.5 shrink-0 rounded-full", t.dot)} aria-hidden />
      {t.label}
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </span>
  );
}

export function StatusBadge({ status }: { status: "DRAFT" | "PUBLISHED" }) {
  return <StatusChip status={status} />;
}

export function PlotChip({ status, count }: { status: PlotStatusKey; count?: number }) {
  return <StatusChip status={status} count={count} />;
}

/* ---------------------------------------------------------------- stat card */

export type Tone = "navy" | "gold" | "orange" | "blue" | "red" | "grey" | "green" | "info";
export const TONE_TILE: Record<Tone, string> = {
  navy: "bg-navy-50 text-brand-navy",
  gold: "bg-gold-soft text-warning-ink",
  orange: PLOT_TONE.AVAILABLE.tile,
  blue: PLOT_TONE.BOOKED.tile,
  red: PLOT_TONE.SOLD.tile,
  grey: PLOT_TONE.HOLD.tile,
  green: "bg-success-soft text-success-ink",
  info: "bg-info-soft text-info-ink",
};

export function StatCard({
  href,
  label,
  value,
  helper,
  Icon,
  tone = "navy",
  delay = 0,
}: {
  href?: string;
  label: string;
  value: ReactNode;
  helper?: ReactNode;
  Icon: LucideIcon;
  tone?: Tone;
  delay?: number;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-admin-ink-2">{label}</span>
        <span className={cx("flex size-11 shrink-0 items-center justify-center rounded-xl", TONE_TILE[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      <p className="mt-1 text-[32px] font-bold leading-none tabular-nums tracking-tight text-admin-ink sm:text-[36px]">{value}</p>
      {helper && <p className="mt-2 text-sm text-admin-ink-2">{helper}</p>}
    </>
  );
  const cls =
    "admin-fade-up block rounded-2xl border border-admin-border bg-admin-surface p-5 shadow-admin-card transition duration-200 sm:p-6";
  const style = { "--d": `${delay}ms` } as CSSProperties;
  return href ? (
    <Link href={href} className={cx(cls, "hover:-translate-y-0.5 hover:border-admin-border-strong hover:shadow-admin-lift motion-reduce:hover:translate-y-0")} style={style}>
      {body}
    </Link>
  ) : (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-lg bg-admin-hover motion-reduce:animate-none", className)} />;
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-1.5 w-full overflow-hidden rounded-full bg-admin-border">
      <div className="h-full rounded-full bg-brand-gold transition-[width] duration-200" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Fixed save bar for long forms; follows the sidebar width (expanded / collapsed). */
export const saveBarCls =
  "fixed inset-x-0 bottom-0 z-20 border-t border-admin-border bg-admin-surface/95 shadow-[0_-8px_24px_rgb(16_24_40_/_0.06)] backdrop-blur lg:left-[var(--admin-sidebar-w,264px)]";
export const saveBarInnerCls = "mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8";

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
