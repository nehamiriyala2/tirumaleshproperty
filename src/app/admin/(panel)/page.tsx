import Link from "next/link";
import { Building, Inbox, LandPlot, Plus, Settings } from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import { getDashboard } from "@/lib/admin-queries";
import { PLOT_STATUSES } from "@/lib/format";
import { Card, EmptyState, PageHeader, PlotChip, btn, formatDateTime } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const d = await getDashboard();

  const stats = [
    { label: "Published ventures", value: d.ventures.published, sub: `${d.ventures.drafts} draft${d.ventures.drafts === 1 ? "" : "s"}`, Icon: Building, href: "/admin/ventures" },
    { label: "Plots listed", value: d.plots.total, sub: `${d.plots.AVAILABLE} available`, Icon: LandPlot, href: "/admin/ventures" },
    { label: "New enquiries", value: d.enquiries.new, sub: `${d.enquiries.total} in total`, Icon: Inbox, href: "/admin/enquiries?status=NEW" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${admin.name ?? admin.email}.`}
        actions={
          <>
            <Link href="/admin/ventures/new" className={btn.gold}>
              <Plus className="size-4" aria-hidden /> Add venture
            </Link>
            <Link href="/admin/enquiries" className={btn.secondary}>
              <Inbox className="size-4" aria-hidden /> Enquiries
            </Link>
            <Link href="/admin/settings" className={btn.secondary}>
              <Settings className="size-4" aria-hidden /> Settings
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, sub, Icon, href }) => (
          <Link key={label} href={href} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-navy-200 hover:shadow">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">{label}</span>
              <Icon className="size-5 text-gold-600" aria-hidden />
            </div>
            <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{sub}</p>
          </Link>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="font-sans text-sm font-bold uppercase tracking-wide text-slate-600">Plots by status</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PLOT_STATUSES.map((s) => (
            <PlotChip key={s} status={s} count={d.plots[s]} />
          ))}
        </div>
      </Card>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-sans text-lg font-bold">Latest enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold text-navy-700 hover:underline">
            View all
          </Link>
        </div>
        {d.latest.length === 0 ? (
          <EmptyState title="No enquiries yet">Enquiries from the website forms will appear here.</EmptyState>
        ) : (
          <Card className="divide-y divide-slate-100">
            {d.latest.map((e) => (
              <Link key={e.id} href={`/admin/enquiries?open=${e.id}`} className="flex flex-col gap-1 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:gap-4">
                <span className="w-40 shrink-0 text-xs text-slate-500">{formatDateTime(e.createdAt)}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-semibold text-slate-900">{e.name}</span>{" "}
                  <span className="text-sm text-slate-600">· {e.phone}</span>
                  {e.ventureName && <span className="block truncate text-sm text-slate-600">{e.ventureName}{e.plotInterested ? ` · plot ${e.plotInterested}` : ""}</span>}
                </span>
                <span
                  className={`w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${
                    e.status === "NEW" ? "bg-gold-300/40 text-navy-950" : e.status === "CONTACTED" ? "bg-sky-50 text-sky-800" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {e.status.toLowerCase()}
                </span>
              </Link>
            ))}
          </Card>
        )}
      </section>
    </>
  );
}
