import Link from "next/link";
import { ArrowUpRight, ExternalLink, FileText, Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/server";
import { listAllDocuments, ventureOptions, type DocumentListType } from "@/lib/admin-queries";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_LABEL, formatBytes } from "@/lib/format";
import Pagination from "@/components/admin/Pagination";
import { Card, EmptyState, PageHeader, btn, cx, formatDateTime, inputCls, table } from "@/components/admin/ui";

export const metadata = { title: "Documents" };

const TYPE_LABEL: Record<DocumentListType, string> = { LEAD_BROCHURE: "Lead-form brochure", ...DOCUMENT_TYPE_LABEL };
const TYPES: DocumentListType[] = ["LEAD_BROCHURE", ...DOCUMENT_TYPES];

type SP = { q?: string; type?: string; venture?: string; page?: string };

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const type = (TYPES as string[]).includes(sp.type ?? "") ? sp.type! : "";
  const venture = Number(sp.venture) || 0;
  const q = sp.q?.trim() ?? "";
  const [data, ventures] = await Promise.all([
    listAllDocuments({ q, type, venture: venture || undefined, page: Number(sp.page) || 1 }),
    ventureOptions(),
  ]);

  const href = (p: { type?: string; page?: number }) => {
    const u = new URLSearchParams();
    const t = p.type ?? type;
    if (q) u.set("q", q);
    if (t) u.set("type", t);
    if (venture) u.set("venture", String(venture));
    if (p.page && p.page > 1) u.set("page", String(p.page));
    const s = u.toString();
    return `/admin/documents${s ? `?${s}` : ""}`;
  };
  const filtered = !!(q || venture || type);

  return (
    <>
      <PageHeader
        title="Documents"
        description="Brochures, approval letters and layout files of every venture. Upload or remove them in the venture's Documents or Brochure tab."
      />

      <nav aria-label="Filter by type" className="mb-4 flex flex-wrap gap-2">
        {[{ key: "", label: "All", n: data.counts.all }, ...TYPES.map((t) => ({ key: t, label: TYPE_LABEL[t], n: data.counts[t] }))].map((t) => {
          const active = type === t.key;
          return (
            <Link
              key={t.key || "all"}
              href={href({ type: t.key, page: 1 })}
              aria-current={active ? "page" : undefined}
              className={cx(
                "inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold ring-1 ring-inset transition duration-150",
                active ? "bg-brand-navy text-white ring-brand-navy" : "bg-admin-surface text-admin-ink-2 ring-admin-border hover:bg-admin-hover hover:text-admin-ink",
              )}
            >
              {t.label}
              <span className="tabular-nums opacity-80">{t.n}</span>
            </Link>
          );
        })}
      </nav>

      <Card className="overflow-hidden">
        <form action="/admin/documents" className="flex flex-col gap-2 border-b border-admin-border p-4 sm:flex-row sm:items-center sm:p-5">
          {type && <input type="hidden" name="type" value={type} />}
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-admin-muted" aria-hidden />
            <input name="q" type="search" defaultValue={q} placeholder="Search title or venture…" aria-label="Search documents" className={cx(inputCls, "pl-9")} />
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
              <Link href="/admin/documents" className={btn.ghost}>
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
              title={filtered ? "No documents match these filters" : "No documents yet"}
              action={!filtered ? <Link href="/admin/ventures" className={btn.secondary}>Go to ventures</Link> : undefined}
            >
              {filtered ? "Try another search or clear the filters." : "Upload brochures and approval letters from a venture's Documents or Brochure tab."}
            </EmptyState>
          </div>
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead className={table.thead}>
                <tr>
                  <th scope="col" className={table.th}>Title</th>
                  <th scope="col" className={table.th}>Type</th>
                  <th scope="col" className={table.th}>Venture</th>
                  <th scope="col" className={table.th}>Size</th>
                  <th scope="col" className={table.th}>Updated</th>
                  <th scope="col" className={cx(table.th, "text-right")}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((d) => (
                  <tr key={d.key} className={table.tr}>
                    <td className={cx(table.td, "max-w-[20rem]")}>
                      <span className="flex items-center gap-2">
                        <FileText className="size-4 shrink-0 text-admin-muted" aria-hidden />
                        <span className="truncate font-semibold" title={d.title}>
                          {d.title}
                        </span>
                      </span>
                    </td>
                    <td className={table.td}>
                      <span
                        className={cx(
                          "whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          d.type === "LEAD_BROCHURE" ? "bg-gold-soft text-warning-ink" : "bg-admin-hover text-admin-ink-2",
                        )}
                      >
                        {TYPE_LABEL[d.type]}
                      </span>
                    </td>
                    <td className={cx(table.td, "max-w-[14rem] text-admin-ink-2")}>
                      <span className="block truncate">{d.ventureName ?? "—"}</span>
                    </td>
                    <td className={cx(table.td, "whitespace-nowrap tabular-nums text-admin-ink-2")}>{formatBytes(d.bytes) || "—"}</td>
                    <td className={cx(table.td, "whitespace-nowrap text-xs text-admin-ink-2")}>{formatDateTime(d.updatedAt)}</td>
                    <td className={cx(table.td, "text-right")}>
                      <span className="inline-flex gap-0.5">
                        <a href={d.url} target="_blank" rel="noopener noreferrer" className={btn.icon} aria-label={`Open ${d.title} (opens in a new tab)`} title="Open file">
                          <ExternalLink className="size-4" aria-hidden />
                        </a>
                        {d.ventureId && (
                          <Link
                            href={`/admin/ventures/${d.ventureId}?tab=${d.tab}`}
                            className={btn.icon}
                            aria-label={`Manage ${d.title} in ${d.ventureName}`}
                            title={d.tab === "brochure" ? "Brochure tab" : "Documents tab"}
                          >
                            <ArrowUpRight className="size-4" aria-hidden />
                          </Link>
                        )}
                      </span>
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
