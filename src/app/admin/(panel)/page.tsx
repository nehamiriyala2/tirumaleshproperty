import Image from "next/image";
import Link from "next/link";
import { Suspense, cache, type CSSProperties } from "react";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CircleCheck,
  CircleDashed,
  ExternalLink,
  ImageOff,
  Inbox,
  LandPlot,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Settings,
  TrendingUp,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import {
  getDashboardStats,
  getEnquiryTrend,
  getLatestEnquiries,
  getSetupChecklist,
  listVentures,
  ventureOptions,
  type PlotSummary,
} from "@/lib/admin-queries";
import { PLOT_STATUSES, telHref, whatsappHref } from "@/lib/format";
import { timeAgo } from "@/components/admin/nav";
import { Card, CardHeader, EmptyState, PLOT_LABEL, PLOT_TONE, Skeleton, StatCard, StatusChip, btn, cx } from "@/components/admin/ui";
import { AddPlotsButton } from "@/components/admin/ListControls";
import { CountUp, Greeting, MarkContacted, PublishToggle, Today } from "@/components/admin/dashboard/widgets";

export const metadata = { title: "Dashboard" };

/** Shared by the stat cards and the plots card within one request. */
const getStats = cache(getDashboardStats);

const fade = (d: number) => ({ "--d": `${d}ms` }) as CSSProperties;

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const ventures = await ventureOptions();
  const name = admin.name || "Administrator";

  return (
    <div className="space-y-6">
      {/* A. Greeting + quick actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-sans text-[26px] font-semibold leading-tight tracking-tight text-admin-ink sm:text-[30px]">
            <Greeting name={name} />
          </h1>
          <p className="mt-1.5 text-[15px] text-admin-ink-2">
            Here&apos;s what&apos;s happening with your ventures today. <span className="text-admin-muted">·</span> <Today />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/ventures/new" className={btn.gold}>
            <Plus className="size-4" aria-hidden /> Add venture
          </Link>
          <AddPlotsButton ventures={ventures} />
          <Link href="/admin/enquiries" className={btn.secondary}>
            <Inbox className="size-4" aria-hidden /> View enquiries
          </Link>
          <Link href="/admin/settings" className={btn.secondary}>
            <Settings className="size-4" aria-hidden /> Settings
          </Link>
        </div>
      </div>

      {/* B. Stat cards */}
      <Suspense fallback={<StatsSkeleton />}>
        <StatsRow />
      </Suspense>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <Suspense fallback={<CardSkeleton rows={5} />}>
            <VenturesOverview />
          </Suspense>
          <Suspense fallback={<CardSkeleton rows={5} />}>
            <LatestEnquiries />
          </Suspense>
        </div>
        <div className="min-w-0 space-y-6">
          <Suspense fallback={<CardSkeleton rows={3} />}>
            <PlotsByStatus />
          </Suspense>
          <Suspense fallback={<CardSkeleton rows={4} />}>
            <SetupChecklist />
          </Suspense>
          <Suspense fallback={<CardSkeleton rows={2} />}>
            <EnquiryTrend />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- B. stats */

async function StatsRow() {
  const d = await getStats();
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        href="/admin/ventures"
        label="Published ventures"
        value={<CountUp value={d.ventures.published} />}
        helper={plural(d.ventures.drafts, "draft")}
        Icon={Building2}
        tone="gold"
        delay={0}
      />
      <StatCard
        href="/admin/plots"
        label="Total plots"
        value={<CountUp value={d.plots.total} />}
        helper={`${d.plots.AVAILABLE} available`}
        Icon={LandPlot}
        tone="orange"
        delay={50}
      />
      <StatCard
        href="/admin/enquiries?status=NEW"
        label="New enquiries"
        value={<CountUp value={d.enquiries.new} />}
        helper={`${d.enquiries.total} in total`}
        Icon={Inbox}
        tone="blue"
        delay={100}
      />
      {d.visits ? (
        <StatCard
          href="/admin/enquiries"
          label="Site visit requests this week"
          value={<CountUp value={d.visits.thisWeek} />}
          helper={`${plural(d.visits.upcoming, "visit")} upcoming`}
          Icon={CalendarCheck}
          tone="green"
          delay={150}
        />
      ) : (
        <StatCard
          href="/admin/enquiries"
          label="Total enquiries this month"
          value={<CountUp value={d.enquiries.thisMonth} />}
          helper={new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          Icon={CalendarCheck}
          tone="green"
          delay={150}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- C. plots by status */

async function PlotsByStatus() {
  const { plots } = await getStats();
  return (
    <Card className="admin-fade-up" style={fade(100)}>
      <CardHeader
        title="Plots by status"
        description={plots.total ? `${plots.total} plots across all ventures` : undefined}
        action={
          <Link href="/admin/plots" className="text-sm font-semibold text-brand-navy hover:underline">
            View plots
          </Link>
        }
      />
      <div className="p-5 sm:p-6">
        {plots.total === 0 ? (
          <EmptyState title="No plots yet" className="py-8" action={<AddPlotsButton ventures={await ventureOptions()} />}>
            Add plots to a venture to see availability here.
          </EmptyState>
        ) : (
          <PlotStatusChart plots={plots} />
        )}
      </div>
    </Card>
  );
}

function PlotStatusChart({ plots }: { plots: PlotSummary }) {
  const pct = (n: number) => (plots.total ? (n / plots.total) * 100 : 0);
  let offset = 0;
  const segments = PLOT_STATUSES.map((s) => {
    const seg = { s, p: pct(plots[s]), offset };
    offset += seg.p;
    return seg;
  });
  const summary = PLOT_STATUSES.map((s) => `${PLOT_LABEL[s]} ${plots[s]}`).join(", ");
  return (
    <div className="flex items-center gap-6">
      {/* Donut (wide screens) */}
      <svg viewBox="0 0 42 42" className="hidden size-28 shrink-0 -rotate-90 sm:block xl:hidden 2xl:block" role="img" aria-label={`Plots by status: ${summary}`}>
        <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="6" className="stroke-admin-hover" />
        {segments
          .filter((g) => g.p > 0)
          .map((g) => (
            <circle
              key={g.s}
              cx="21"
              cy="21"
              r="15.915"
              fill="none"
              strokeWidth="6"
              className={PLOT_TONE[g.s].stroke}
              strokeDasharray={`${g.p} ${100 - g.p}`}
              strokeDashoffset={-g.offset}
            />
          ))}
      </svg>
      <div className="min-w-0 flex-1">
        {/* Stacked bar */}
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-admin-hover" role="img" aria-label={`Plots by status: ${summary}`}>
          {segments
            .filter((g) => g.p > 0)
            .map((g) => (
              <span key={g.s} className={cx("h-full first:rounded-l-full last:rounded-r-full", PLOT_TONE[g.s].bar)} style={{ width: `${g.p}%` }} />
            ))}
        </div>
        {/* Legend */}
        <ul className="mt-4 grid gap-1.5">
          {PLOT_STATUSES.map((s) => (
            <li key={s}>
              <Link
                href={`/admin/plots?status=${s}`}
                className={cx("flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition duration-150 hover:brightness-95", PLOT_TONE[s].tile)}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <span className={cx("size-2 rounded-full", PLOT_TONE[s].dot)} aria-hidden />
                  {PLOT_LABEL[s]}
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  <b>{plots[s]}</b> <span className="text-xs opacity-80">· {Math.round(pct(plots[s]))}%</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- D. ventures overview */

async function VenturesOverview() {
  const all = await listVentures();
  const top = all.slice(0, 5);
  return (
    <Card className="admin-fade-up" style={fade(50)}>
      <CardHeader
        title="Ventures overview"
        description={all.length ? `Showing ${top.length} of ${all.length}` : undefined}
        action={
          all.length > 0 && (
            <Link href="/admin/ventures" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:underline">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          )
        }
      />
      {top.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState
            illustration
            title="No ventures yet"
            action={
              <Link href="/admin/ventures/new" className={btn.gold}>
                <Plus className="size-4" aria-hidden /> Add your first venture
              </Link>
            }
          >
            Add a venture, upload its images and plots, then publish it.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-admin-border border-t border-admin-border">
          {top.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 transition-colors duration-150 hover:bg-admin-hover/60 sm:px-6">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-admin-hover">
                {v.thumb ? (
                  <Image src={v.thumb} alt="" fill sizes="48px" className="object-cover" unoptimized />
                ) : (
                  <ImageOff className="absolute inset-0 m-auto size-5 text-admin-muted" aria-hidden />
                )}
              </span>
              <div className="min-w-0 flex-1 basis-40">
                <Link href={`/admin/ventures/${v.id}`} className="block truncate font-semibold text-admin-ink hover:underline">
                  {v.name}
                </Link>
                <p className="truncate text-sm text-admin-ink-2">{v.location || "No location"}</p>
              </div>
              <StatusChip status={v.status} />
              <span className="w-24 text-sm text-admin-ink-2">
                <b className="font-semibold tabular-nums text-admin-ink">{v.plots.AVAILABLE}</b> available
              </span>
              <span className="hidden w-24 text-xs text-admin-muted lg:block" title={new Date(v.updatedAt).toLocaleString("en-IN")}>
                {timeAgo(v.updatedAt)}
              </span>
              <div className="flex items-center gap-0.5">
                <Link href={`/admin/ventures/${v.id}`} className={btn.icon} aria-label={`Edit ${v.name}`} title="Edit">
                  <Pencil className="size-4" aria-hidden />
                </Link>
                {v.status === "PUBLISHED" ? (
                  <a href={`/ventures/${v.slug}`} target="_blank" rel="noopener noreferrer" className={btn.icon} aria-label={`View ${v.name} on site (opens in a new tab)`} title="View on site">
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                ) : (
                  <span className="size-9" aria-hidden />
                )}
                <PublishToggle id={v.id} name={v.name} status={v.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ---------------------------------------------------------------- E. latest enquiries */

const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d;
};

async function LatestEnquiries() {
  const rows = await getLatestEnquiries(5);
  return (
    <Card className="admin-fade-up" style={fade(100)}>
      <CardHeader
        title="Latest enquiries"
        action={
          rows.length > 0 && (
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:underline">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          )
        }
      />
      {rows.length === 0 ? (
        <div className="p-5 sm:p-6">
          <EmptyState illustration title="No enquiries yet" className="border-0 py-8">
            Enquiries from the website forms will appear here.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-admin-border border-t border-admin-border">
          {rows.map((e) => {
            const tel = telHref(e.phone);
            const wa = whatsappHref(waNumber(e.phone), `Hello ${e.name}, thank you for your enquiry${e.ventureName ? ` about ${e.ventureName}` : ""}.`);
            return (
              <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 transition-colors duration-150 hover:bg-admin-hover/60 sm:px-6">
                <div className="min-w-0 flex-1 basis-48">
                  <Link href={`/admin/enquiries?open=${e.id}`} className="font-semibold text-admin-ink hover:underline">
                    {e.name}
                  </Link>
                  <span className="text-sm text-admin-ink-2"> · {e.phone}</span>
                  <p className="truncate text-sm text-admin-ink-2">
                    {e.ventureName ?? "General enquiry"}
                    {e.plotInterested ? ` · Plot ${e.plotInterested}` : ""}
                  </p>
                </div>
                <span className="w-24 text-xs text-admin-muted" title={new Date(e.createdAt).toLocaleString("en-IN")}>
                  {timeAgo(e.createdAt)}
                </span>
                <StatusChip status={e.status} />
                <div className="flex items-center gap-0.5">
                  {tel && (
                    <a href={tel} className={btn.icon} aria-label={`Call ${e.name}`} title="Call">
                      <Phone className="size-4" aria-hidden />
                    </a>
                  )}
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className={cx(btn.icon, "text-success-ink hover:bg-success-soft")} aria-label={`WhatsApp ${e.name} (opens in a new tab)`} title="WhatsApp">
                      <MessageCircle className="size-4" aria-hidden />
                    </a>
                  )}
                  {e.status === "NEW" ? <MarkContacted id={e.id} name={e.name} notes={e.notes} /> : <span className="size-9" aria-hidden />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/* ---------------------------------------------------------------- F. setup checklist */

async function SetupChecklist() {
  const items = await getSetupChecklist();
  const done = items.filter((i) => i.done).length;
  if (done === items.length) return null;
  return (
    <Card className="admin-fade-up" style={fade(150)}>
      <CardHeader title="Setup checklist" description={`${done} of ${items.length} done`} />
      <div className="px-5 pt-3 sm:px-6">
        <div className="h-1.5 overflow-hidden rounded-full bg-admin-hover" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} aria-label="Setup progress">
          <div className="h-full rounded-full bg-success" style={{ width: `${(done / items.length) * 100}%` }} />
        </div>
      </div>
      <ul className="space-y-1 p-3 sm:p-4">
        {items.map((it) => (
          <li key={it.key} className="flex items-start gap-3 rounded-xl px-2 py-2">
            {it.done ? (
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-label="Done" />
            ) : (
              <CircleDashed className="mt-0.5 size-5 shrink-0 text-admin-muted" aria-label="To do" />
            )}
            <div className="min-w-0 flex-1">
              <p className={cx("text-sm font-medium", it.done ? "text-admin-ink-2 line-through decoration-admin-muted" : "text-admin-ink")}>{it.label}</p>
              {it.detail && <p className="mt-0.5 text-xs text-admin-ink-2">{it.detail}</p>}
              {!it.done && it.action && (
                <Link href={it.action.href} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:underline">
                  {it.action.label} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------------------------------------------------------------- G. 30-day sparkline */

async function EnquiryTrend() {
  const days = await getEnquiryTrend(30);
  const total = days.reduce((a, d) => a + d.count, 0);
  if (total === 0) return null;
  const max = Math.max(1, ...days.map((d) => d.count));
  const W = 300;
  const H = 64;
  const pts = days.map((d, i) => [(i / (days.length - 1)) * W, H - 4 - (d.count / max) * (H - 8)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <Card className="admin-fade-up" style={fade(200)}>
      <CardHeader
        title="Enquiries, last 30 days"
        action={<TrendingUp className="size-5 text-info" aria-hidden />}
      />
      <div className="p-5 pt-2 sm:p-6 sm:pt-2">
        <p className="text-[32px] font-bold leading-none tabular-nums text-admin-ink">{total}</p>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-4 h-16 w-full" role="img" aria-label={`${total} enquiries in the last 30 days, at most ${max} a day`}>
          <polygon points={`0,${H} ${line} ${W},${H}`} className="fill-info-soft" />
          <polyline points={line} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" className="stroke-info" />
        </svg>
        <div className="mt-1 flex justify-between text-xs text-admin-muted">
          <span>30 days ago</span>
          <span>Today</span>
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- skeletons */

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <Card key={i} className="p-5 sm:p-6">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="size-11 rounded-xl" />
          </div>
          <Skeleton className="mt-1 h-9 w-16" />
          <Skeleton className="mt-3 h-4 w-24" />
        </Card>
      ))}
    </div>
  );
}

function CardSkeleton({ rows }: { rows: number }) {
  return (
    <div aria-hidden>
      <Card className="p-5 sm:p-6">
        <Skeleton className="h-5 w-40" />
        <div className="mt-5 space-y-3">
          {Array.from({ length: rows }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </Card>
    </div>
  );
}
