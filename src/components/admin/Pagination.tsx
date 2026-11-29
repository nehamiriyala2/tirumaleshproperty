import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { btn, cx } from "./ui";

/** Server-rendered previous / next pagination. `href(page)` builds the URL for a page. */
export default function Pagination({ page, pages, total, href }: { page: number; pages: number; total: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-admin-border px-4 py-3 sm:px-5">
      <p className="text-sm text-admin-ink-2">
        Page <b className="tabular-nums text-admin-ink">{page}</b> of <span className="tabular-nums">{pages}</span> ·{" "}
        <span className="tabular-nums">{total}</span> items
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={btn.secondary} rel="prev">
            <ChevronLeft className="size-4" aria-hidden /> Previous
          </Link>
        ) : (
          <span className={cx(btn.secondary, "pointer-events-none opacity-50")} aria-disabled="true">
            <ChevronLeft className="size-4" aria-hidden /> Previous
          </span>
        )}
        {page < pages ? (
          <Link href={href(page + 1)} className={btn.secondary} rel="next">
            Next <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span className={cx(btn.secondary, "pointer-events-none opacity-50")} aria-disabled="true">
            Next <ChevronRight className="size-4" aria-hidden />
          </span>
        )}
      </div>
    </nav>
  );
}
