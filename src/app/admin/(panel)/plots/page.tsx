import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import { listAllPlots, ventureOptions } from "@/lib/admin-queries";
import { PLOT_STATUSES, formatNumber } from "@/lib/format";
import { AddPlotsButton } from "@/components/admin/ListControls";
import Pagination from "@/components/admin/Pagination";
import { Card, EmptyState, PLOT_LABEL, PLOT_TONE, PageHeader, StatusChip, btn, cx, inputCls, table } from "@/components/admin/ui";

export const metadata = { title: "Plots" };

type SP = { q?: string; status?: string; venture?: string; page?: string };

export default async function PlotsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = (PLOT_STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status! : "";
  const venture = Number(sp.venture) || 0;
  const q = sp.q?.trim() ?? "";
  const [data, ventures] = await Promise.all([
    listAllPlots({ q, status, venture: venture || undefined, page: Number(sp.page) || 1 }),
    ventureOptions(),
  ]);

  const href = (p: { status?: string; page?: number }) => {
    const u = new URLSearchParams();
    const st = p.status ?? status;
    if (q) u.set("q", q);
    if (st) u.set("status", st);
    if (venture) u.set("venture", String(venture));
    if (p.page && p.page > 1) u.set("page", String(p.page));
    const s = u.toString();
    return `/admin/plots${s ? `?${s}` : ""}`;
  };
  const filtered = !!(q || venture || status);
  const size = (yd: number | null, ft: number | null) =>
    [yd != null ? `${formatNumber(yd)} sq yd` : null, ft != null ? `${formatNumber(ft)} sq ft` : null].filter(Boolean).join(" · ") || "—";

  return (
    <>
      <PageHeader
        title="Plots"
        description="Every plot across all ventures. Open a plot to edit it in its venture."
        actions={<AddPlotsButton ventures={ventures} variant="gold" />}
      />

      {/* Status tabs */}
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        {[{ key: "", label: "All", n: data.byStatus.total }, ...PLOT_STATUSES.map((s) => ({ key: s, label: PLOT_LABEL[s], n: data.byStatus[s] }))].map((t) => {
          const active = status === t.key;
          return (
            <Link
              key={t.key || "all"}
              href={href({ status: t.key, page: 1 })}
              aria-current={active ? "page" : undefined}
              className={cx(
                "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ring-1 ring-inset transition duration-150",
                active
                  ? t.key
                    ? cx(PLOT_TONE[t.key as keyof typeof PLOT_TONE].tile, "ring-current/30")
                    : "bg-brand-navy text-white ring-brand-navy"
                  : "bg-admin-surface text-admin-ink-2 ring-admin-border hover:bg-admin-hover hover:text-admin-ink",
              )}
            >
              {t.key && <span className={cx("size-2 rounded-full", PLOT_TONE[t.key as keyof typeof PLOT_TONE].dot)} aria-hidden />}
              {t.label}
              <span className="tabular-nums opacity-80">{t.n}</span>
            </Link>
          );
        })}
      </nav>

      <Card className="overflow-hidden">
        {/* Filters (plain GET form: works without JavaScript) */}
        <form action="/admin/plots" className="flex flex-col gap-2 border-b border-admin-border p-4 sm:flex-row sm:items-center sm:p-5">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" aria-hidden />
            <input name="q" type="search" defaultValue={q} placeholder="Search plot no., venture, phase, facing…" aria-label="Search plots" className={cx(inputCls, "pl-9")} />
          </div>
          <select name="venture" defaultValue={venture || ""} aria-label="Filter by venture" className={cx(inputCls, "sm:w-64")}>
            <option value="">All ventures</option>
            {ventures.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button type="submit" className={btn.primary}>
              Apply
            </button>
            {filtered && (
              <Link href="/admin/plots" className={btn.ghost}>
                Clear
              </Link>
            )}
          </div>
        </form>

        {data.rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              illustration
              className="border-0"
              title={filtered ? "No plots match these filters" : "No plots yet"}
              action={!filtered ? <AddPlotsButton ventures={ventures} variant="gold" /> : undefined}
            >
              {filtered ? "Try another search or clear the filters." : "Add plots to a venture and they will be listed here."}
            </EmptyState>
          </div>
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead className={table.thead}>
                <tr>
                  <th scope="col" className={table.th}>Venture</th>
                  <th scope="col" className={table.th}>Plot no.</th>
                  <th scope="col" className={table.th}>Phase</th>
                  <th scope="col" className={table.th}>Size</th>
                  <th scope="col" className={table.th}>Facing</th>
                  <th scope="col" className={table.th}>Status</th>
                  <th scope="col" className={cx(table.th, "text-right")}>
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((p) => (
                  <tr key={p.id} className={table.tr}>
                    <td className={cx(table.td, "max-w-[16rem]")}>
                      <span className="block truncate text-admin-ink-2" title={p.ventureName}>
                        {p.ventureName}
                      </span>
                    </td>
                    <td className={table.td}>
                      <Link href={`/admin/ventures/${p.ventureId}?tab=plots`} className="font-semibold text-admin-ink hover:underline">
                        {p.plotNumber}
                      </Link>
                      {p.isCorner && <span className="ml-2 rounded bg-admin-hover px-1.5 py-0.5 text-[10px] font-bold uppercase text-admin-ink-2">Corner</span>}
                    </td>
                    <td className={cx(table.td, "text-admin-ink-2")}>{p.phase ?? "—"}</td>
                    <td className={cx(table.td, "whitespace-nowrap tabular-nums text-admin-ink-2")}>{size(p.sizeSqYd, p.sizeSqFt)}</td>
                    <td className={cx(table.td, "text-admin-ink-2")}>{p.facing || "—"}</td>
                    <td className={table.td}>
                      <StatusChip status={p.status} />
                    </td>
                    <td className={cx(table.td, "text-right")}>
                      <Link
                        href={`/admin/ventures/${p.ventureId}?tab=plots`}
                        className={btn.icon}
                        aria-label={`Edit plot ${p.plotNumber} in ${p.ventureName}`}
                        title="Edit in venture"
                      >
                        <ArrowUpRight className="size-4" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={data.page} pages={data.pages} total={data.total} href={(page) => href({ page })} />
      </Card>
    </>
  );
}
