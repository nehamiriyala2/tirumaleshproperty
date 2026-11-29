"use client";

import { useMemo, useState } from "react";
import { MessageSquareText, Search } from "lucide-react";
import type { PlotDTO } from "@/lib/types";
import { PLOT_STATUSES, PLOT_STATUS_STYLE, formatINR, formatNumber, type PlotStatusKey } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionary";
import { useT } from "@/lib/i18n/client";
import { ENQUIRE_PLOT_EVENT } from "../enquiry/EnquiryForm";

function StatusChip({ status }: { status: PlotStatusKey }) {
  const { t } = useT();
  const s = PLOT_STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${s.chip}`}>
      <span className={`size-2 rounded-full ${s.dot}`} aria-hidden />
      {t(`plot.${status}` as const)}
    </span>
  );
}

const size = (p: PlotDTO) =>
  [p.sizeSqYd != null && `${formatNumber(p.sizeSqYd)} sq yd`, p.sizeSqFt != null && `${formatNumber(p.sizeSqFt)} sq ft`]
    .filter(Boolean)
    .join(" · ");
const price = (p: PlotDTO) => p.priceText || (p.priceValue != null ? formatINR(p.priceValue) : "");

/** Searchable, filterable plot list — table on desktop, cards on phones. */
export default function PlotAvailability({ plots }: { plots: PlotDTO[] }) {
  const { t } = useT();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<PlotStatusKey | "">("");
  const [facing, setFacing] = useState("");

  const counts = useMemo(() => {
    const c = { AVAILABLE: 0, BOOKED: 0, SOLD: 0, HOLD: 0 } as Record<PlotStatusKey, number>;
    for (const p of plots) c[p.status]++;
    return c;
  }, [plots]);
  const facings = useMemo(() => Array.from(new Set(plots.map((p) => p.facing).filter((f): f is string => !!f))).sort(), [plots]);
  const hasSize = plots.some((p) => p.sizeSqFt != null || p.sizeSqYd != null);
  const hasDims = plots.some((p) => p.dimensions);
  const hasPrice = plots.some((p) => price(p));
  const hasFacing = facings.length > 0;

  const needle = q.trim().toLowerCase();
  const shown = plots.filter(
    (p) =>
      (!status || p.status === status) &&
      (!facing || p.facing === facing) &&
      (!needle ||
        [p.plotNumber, p.facing, p.dimensions, size(p), price(p)].some((x) => x && x.toLowerCase().includes(needle))),
  );

  const enquire = (plot: string) => {
    window.dispatchEvent(new CustomEvent(ENQUIRE_PLOT_EVENT, { detail: plot }));
    document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth" });
  };

  const chip = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition ${
      active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-line hover:ring-navy-200"
    }`;

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PLOT_STATUSES.map((s) => (
          <li key={s} className={`rounded-2xl p-4 ring-1 ring-inset ${PLOT_STATUS_STYLE[s].chip}`}>
            <p className="font-display text-3xl font-semibold">{counts[s]}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
              <span className={`size-2 rounded-full ${PLOT_STATUS_STYLE[s].dot}`} aria-hidden /> {t(`plot.${s}` as const)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{t("plots.search")}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("plots.search")} className="field pl-11" />
          </label>
          {hasFacing && (
            <label className="md:w-52">
              <span className="sr-only">{t("plots.facing")}</span>
              <select value={facing} onChange={(e) => setFacing(e.target.value)} className="field">
                <option value="">
                  {t("plots.facing")}: {t("plots.all")}
                </option>
                {facings.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("plots.status")}>
          <button type="button" aria-pressed={!status} className={chip(!status)} onClick={() => setStatus("")}>
            {t("plots.all")} <span className="opacity-70">{plots.length}</span>
          </button>
          {PLOT_STATUSES.filter((s) => counts[s] > 0).map((s) => (
            <button key={s} type="button" aria-pressed={status === s} className={chip(status === s)} onClick={() => setStatus(s)}>
              <span className={`size-2 rounded-full ${PLOT_STATUS_STYLE[s].dot}`} aria-hidden />
              {t(`plot.${s}` as const)} <span className="opacity-70">{counts[s]}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {fill(t("plots.showing"), { a: shown.length, b: plots.length })}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">{t("plots.noMatch")}</p>
      ) : (
        <>
          {/* Desktop / tablet table */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-line bg-white shadow-card md:block">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.number")}</th>
                  {hasSize && <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.size")}</th>}
                  {hasFacing && <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.facing")}</th>}
                  {hasDims && <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.dimensions")}</th>}
                  {hasPrice && <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.price")}</th>}
                  <th scope="col" className="px-5 py-3.5 font-bold">{t("plots.status")}</th>
                  <th scope="col" className="px-5 py-3.5"><span className="sr-only">{t("plots.enquire")}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((p) => (
                  <tr key={p.id} className="transition hover:bg-paper/70">
                    <th scope="row" className="px-5 py-3.5 font-display text-lg font-semibold text-navy-950">
                      {p.plotNumber}
                      {p.isCorner && <span className="ml-2 rounded bg-gold-300/40 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold uppercase text-bronze">{t("plots.corner")}</span>}
                    </th>
                    {hasSize && <td className="px-5 py-3.5 text-navy-950">{size(p) || "—"}</td>}
                    {hasFacing && <td className="px-5 py-3.5">{p.facing || "—"}</td>}
                    {hasDims && <td className="px-5 py-3.5">{p.dimensions || "—"}</td>}
                    {hasPrice && <td className="px-5 py-3.5 font-semibold text-navy-950">{price(p) || "—"}</td>}
                    <td className="px-5 py-3.5"><StatusChip status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right">
                      {p.status !== "SOLD" && (
                        <button type="button" onClick={() => enquire(p.plotNumber)} className="btn-outline px-3.5 py-1.5 text-xs">
                          <MessageSquareText className="size-3.5" aria-hidden /> {t("plots.enquire")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone cards */}
          <ul className="mt-6 grid gap-3 md:hidden">
            {shown.map((p) => (
              <li key={p.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display text-xl font-semibold text-navy-950">
                    {t("plots.number")} {p.plotNumber}
                    {p.isCorner && <span className="ml-2 rounded bg-gold-300/40 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold uppercase text-bronze">{t("plots.corner")}</span>}
                  </p>
                  <StatusChip status={p.status} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {size(p) && (<><dt className="text-muted">{t("plots.size")}</dt><dd className="text-navy-950">{size(p)}</dd></>)}
                  {p.facing && (<><dt className="text-muted">{t("plots.facing")}</dt><dd className="text-navy-950">{p.facing}</dd></>)}
                  {p.dimensions && (<><dt className="text-muted">{t("plots.dimensions")}</dt><dd className="text-navy-950">{p.dimensions}</dd></>)}
                  {price(p) && (<><dt className="text-muted">{t("plots.price")}</dt><dd className="font-semibold text-navy-950">{price(p)}</dd></>)}
                </dl>
                {p.status !== "SOLD" && (
                  <button type="button" onClick={() => enquire(p.plotNumber)} className="btn-outline mt-4 w-full py-2.5">
                    <MessageSquareText className="size-4" aria-hidden /> {t("plots.enquire")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
