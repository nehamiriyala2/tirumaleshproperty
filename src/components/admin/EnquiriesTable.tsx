"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Download, LoaderCircle, Phone, Search, Trash2 } from "lucide-react";
import { deleteEnquiry, updateEnquiry } from "@/actions/content";
import { ENQUIRY_STATUSES, telHref, whatsappHref, type EnquiryStatusKey } from "@/lib/format";
import type { EnquiryRow } from "@/lib/admin-queries";
import { Modal, useConfirm } from "./Confirm";
import { Card, EmptyState, Field, btn, cx, formatDateTime, inputCls } from "./ui";

const STATUS_LABEL: Record<EnquiryStatusKey, string> = { NEW: "New", CONTACTED: "Contacted", CLOSED: "Closed" };
const STATUS_CLS: Record<EnquiryStatusKey, string> = {
  NEW: "bg-gold-soft text-warning-ink ring-brand-gold/40",
  CONTACTED: "bg-info-soft text-info-ink ring-info/25",
  CLOSED: "bg-admin-hover text-admin-ink-2 ring-admin-border-strong",
};

const SOURCE_LABEL: Record<string, string> = { enquiry: "Enquiry", brochure: "Brochure", callback: "Callback" };
const SOURCE_CLS: Record<string, string> = {
  enquiry: "bg-navy-50 text-navy-800",
  brochure: "bg-violet-50 text-violet-800",
  callback: "bg-emerald-50 text-emerald-800",
};
const SOURCES = ["enquiry", "brochure", "callback"] as const;

function SourceBadge({ source }: { source: string }) {
  return (
    <span className={cx("rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", SOURCE_CLS[source] ?? "bg-slate-100 text-slate-700")}>
      {SOURCE_LABEL[source] ?? source}
    </span>
  );
}

const formatDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

type Data = { total: number; page: number; pages: number; rows: EnquiryRow[]; byStatus: Record<EnquiryStatusKey, number> };

export default function EnquiriesTable({
  data,
  status,
  source = "",
  q,
  openId,
}: {
  data: Data;
  status: string;
  source?: string;
  q: string;
  openId: number | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState<EnquiryRow | null>(() => data.rows.find((r) => r.id === openId) ?? null);
  const all = data.byStatus.NEW + data.byStatus.CONTACTED + data.byStatus.CLOSED;

  const href = (p: { status?: string; source?: string; q?: string; page?: number }) => {
    const sp = new URLSearchParams();
    const st = p.status ?? status;
    const so = p.source ?? source;
    const qq = p.q ?? q;
    if (st) sp.set("status", st);
    if (so) sp.set("source", so);
    if (qq) sp.set("q", qq);
    if (p.page && p.page > 1) sp.set("page", String(p.page));
    const s = sp.toString();
    return `/admin/enquiries${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
          {[{ key: "", label: "All", n: all }, ...ENQUIRY_STATUSES.map((s) => ({ key: s, label: STATUS_LABEL[s], n: data.byStatus[s] }))].map((t) => (
            <Link
              key={t.key || "all"}
              href={href({ status: t.key, page: 1 })}
              aria-current={status === t.key ? "page" : undefined}
              className={cx(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ring-1 ring-inset transition duration-150",
                status === t.key ? "bg-brand-navy text-white ring-brand-navy" : "bg-admin-surface text-admin-ink-2 ring-admin-border hover:bg-admin-hover hover:text-admin-ink",
              )}
            >
              {t.label} <span className="tabular-nums opacity-70">{t.n}</span>
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by source"
            className={`${inputCls} w-40`}
            value={source}
            onChange={(e) => router.push(href({ source: e.target.value, page: 1 }))}
          >
            <option value="">All sources</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABEL[s]}
              </option>
            ))}
          </select>
          <form
            role="search"
            className="relative"
            onSubmit={(e) => {
              e.preventDefault();
              const v = String(new FormData(e.currentTarget).get("q") ?? "");
              router.push(href({ q: v, page: 1 }));
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input name="q" type="search" defaultValue={q} placeholder="Search name, phone, venture…" aria-label="Search enquiries" className={`${inputCls} w-64 pl-9`} />
          </form>
          <a href={`/api/admin/enquiries/export${status ? `?status=${status}` : ""}`} className={btn.secondary}>
            <Download className="size-4" aria-hidden /> Export CSV
          </a>
        </div>
      </div>

      {data.rows.length === 0 ? (
        <EmptyState illustration title={q || status || source ? "No enquiries match these filters." : "No enquiries yet"}>
          {!q && !status && !source && "Enquiries from the website forms will appear here."}
        </EmptyState>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-admin-border bg-admin-bg/70 text-xs uppercase tracking-wide text-admin-ink-2">
              <tr>
                <th className="px-3 py-2.5">Received</th>
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5">Phone</th>
                <th className="px-3 py-2.5">Venture / plot</th>
                <th className="px-3 py-2.5">Visit date</th>
                <th className="px-3 py-2.5">Message</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.rows.map((e) => (
                <tr key={e.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setOpen(e)}>
                  <td className="whitespace-nowrap px-3 py-2.5 text-xs text-slate-500">{formatDateTime(e.createdAt)}</td>
                  <td className="px-3 py-2.5">
                    <button type="button" className="text-left font-semibold text-slate-900 hover:underline" onClick={(ev) => { ev.stopPropagation(); setOpen(e); }}>
                      {e.name}
                    </button>
                    <span className="ml-1.5">
                      <SourceBadge source={e.kind === "callback" ? "callback" : e.source} />
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <a href={telHref(e.phone) ?? "#"} className="text-navy-700 hover:underline" onClick={(ev) => ev.stopPropagation()}>
                      {e.phone}
                    </a>
                  </td>
                  <td className="px-3 py-2.5 text-slate-700">
                    {e.ventureName ?? <span className="text-slate-400">—</span>}
                    {e.plotInterested && <span className="block text-xs text-slate-500">Plot {e.plotInterested}</span>}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">{formatDate(e.visitDate) || <span className="text-slate-400">—</span>}</td>
                  <td className="max-w-xs truncate px-3 py-2.5 text-slate-600" title={e.message ?? ""}>
                    {e.message}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={cx("rounded-full px-2 py-0.5 text-xs font-semibold ring-1", STATUS_CLS[e.status])}>{STATUS_LABEL[e.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {data.pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            Page {data.page} of {data.pages} · {data.total} enquiries
          </span>
          <div className="flex gap-2">
            {data.page > 1 ? (
              <Link href={href({ page: data.page - 1 })} className={btn.secondary}>
                <ChevronLeft className="size-4" aria-hidden /> Previous
              </Link>
            ) : null}
            {data.page < data.pages ? (
              <Link href={href({ page: data.page + 1 })} className={btn.secondary}>
                Next <ChevronRight className="size-4" aria-hidden />
              </Link>
            ) : null}
          </div>
        </nav>
      )}

      {open && <EnquiryDialog e={open} onClose={() => setOpen(null)} onChanged={() => router.refresh()} />}
    </div>
  );
}

function EnquiryDialog({ e, onClose, onChanged }: { e: EnquiryRow; onClose: () => void; onChanged: () => void }) {
  const confirm = useConfirm();
  const [status, setStatus] = useState<EnquiryStatusKey>(e.status);
  const [notes, setNotes] = useState(e.notes ?? "");
  const [pending, start] = useTransition();
  const wa = whatsappHref(e.phone.replace(/^(?:\+?91)?(\d{10})$/, "91$1"), `Hello ${e.name}, thank you for your enquiry${e.ventureName ? ` about ${e.ventureName}` : ""}.`);

  return (
    <Modal title={`Enquiry from ${e.name}`} onClose={onClose}>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <Item label="Received">{formatDateTime(e.createdAt)}</Item>
        <Item label="Phone">
          <span className="flex flex-wrap gap-2">
            <a href={telHref(e.phone) ?? "#"} className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:underline">
              <Phone className="size-3.5" aria-hidden /> {e.phone}
            </a>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 hover:underline">
                WhatsApp
              </a>
            )}
          </span>
        </Item>
        <Item label="Venture">{e.ventureName ?? "—"}</Item>
        <Item label="Plot interested">{e.plotInterested ?? "—"}</Item>
        <Item label="Source">
          <SourceBadge source={e.kind === "callback" ? "callback" : e.source} />
        </Item>
        <Item label="Site visit date">{formatDate(e.visitDate) || "—"}</Item>
        <Item label="Page">{e.sourcePath ?? "—"}</Item>
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Message</dt>
          <dd className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-800">{e.message || "—"}</dd>
        </div>
      </dl>
      <form
        className="mt-5 space-y-4 border-t border-slate-100 pt-5"
        onSubmit={(ev) => {
          ev.preventDefault();
          start(async () => {
            const r = await updateEnquiry(e.id, { status, notes });
            if (r.ok) {
              toast.success(r.message ?? "Saved");
              onChanged();
              onClose();
            } else toast.error(r.error);
          });
        }}
      >
        <Field label="Status" htmlFor="enq-status">
          <select id="enq-status" className={inputCls} value={status} onChange={(ev) => setStatus(ev.target.value as EnquiryStatusKey)} data-autofocus>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Notes (internal)" htmlFor="enq-notes" hint={e.updatedBy ? `Last updated ${formatDateTime(e.updatedAt)} by ${e.updatedBy}` : undefined}>
          <textarea id="enq-notes" rows={4} className={inputCls} value={notes} onChange={(ev) => setNotes(ev.target.value)} placeholder="Called on…, site visit fixed for…" />
        </Field>
        <div className="flex flex-wrap justify-between gap-2">
          <button
            type="button"
            className={btn.dangerGhost}
            disabled={pending}
            onClick={async () => {
              if (!(await confirm({ title: "Delete this enquiry?", message: "This cannot be undone." }))) return;
              start(async () => {
                const r = await deleteEnquiry(e.id);
                if (r.ok) {
                  toast.success(r.message ?? "Deleted");
                  onChanged();
                  onClose();
                } else toast.error(r.error);
              });
            }}
          >
            <Trash2 className="size-4" aria-hidden /> Delete
          </button>
          <div className="flex gap-2">
            <button type="button" className={btn.secondary} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={btn.gold} disabled={pending}>
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />} Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{children}</dd>
    </div>
  );
}
