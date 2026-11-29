"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Info, MessageSquareText, Search, X } from "lucide-react";
import type { PlotDTO } from "@/lib/types";
import { PLOT_STATUSES, PLOT_STATUS_STYLE, type PlotStatusKey } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionary";
import { useT } from "@/lib/i18n/client";
import { STATUS_ORDER, byPlotNumber, countPlots, plotArea, plotPrice, plotSize } from "./plot-utils";

export function StatusChip({ status }: { status: PlotStatusKey }) {
  const { t } = useT();
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${PLOT_STATUS_STYLE[status].chip}`}>
      {t(`plot.${status}` as const)}
    </span>
  );
}

type SortKey = "number" | "size" | "price" | "status";

/** Searchable, filterable, sortable plot list — table on md+, cards on phones. */
export default function PlotTable({
  plots,
  status,
  onStatus,
  selectedId,
  onSelect,
  onDetails,
  onEnquire,
}: {
  plots: PlotDTO[];
  status: PlotStatusKey | "";
  onStatus: (s: PlotStatusKey | "") => void;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onDetails: (id: number) => void;
  onEnquire: (plotNumber: string) => void;
}) {
  const { t } = useT();
  const [q, setQ] = useState("");
  const [facing, setFacing] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "number", dir: 1 });

  const counts = useMemo(() => countPlots(plots), [plots]);
  const facings = useMemo(() => Array.from(new Set(plots.map((p) => p.facing).filter((f): f is string => !!f))).sort(), [plots]);
  const hasSize = plots.some((p) => plotSize(p));
  const hasDims = plots.some((p) => p.dimensions);
  const hasPrice = plots.some((p) => plotPrice(p));

  const needle = q.trim().toLowerCase();
  const shown = useMemo(() => {
    const list = plots.filter(
      (p) =>
        (!status || p.status === status) &&
        (!facing || p.facing === facing) &&
        (!needle || [p.plotNumber, p.facing, p.dimensions, plotSize(p), plotPrice(p)].some((x) => x && x.toLowerCase().includes(needle))),
    );
    const cmp = (a: PlotDTO, b: PlotDTO): number => {
      switch (sort.key) {
        case "size":
          return (plotArea(a) ?? Infinity) - (plotArea(b) ?? Infinity) || byPlotNumber(a, b);
        case "price":
          return (a.priceValue ?? Infinity) - (b.priceValue ?? Infinity) || byPlotNumber(a, b);
        case "status":
          return STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || byPlotNumber(a, b);
        default:
          return byPlotNumber(a, b);
      }
    };
    return list.sort((a, b) => cmp(a, b) * sort.dir);
  }, [plots, status, facing, needle, sort]);

  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  const sortHead = (k: SortKey, label: string) => {
    const on = sort.key === k;
    const Icon = on ? (sort.dir === 1 ? ArrowUp : ArrowDown) : ArrowUpDown;
    return (
      <th key={k} scope="col" aria-sort={on ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className="px-4 py-3 font-bold">
        <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-navy-950">
          {label} <Icon className={`size-3.5 ${on ? "text-gold-600" : "opacity-50"}`} aria-hidden />
        </button>
      </th>
    );
  };

  const chip = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition ${
      active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-line hover:ring-navy-200"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{t("plots.search")}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("plots.search")} className="field pl-11" />
          </label>
          {facings.length > 0 && (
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
          <label className="md:hidden">
            <span className="sr-only">{t("micro.sortBy")}</span>
            <select
              className="field"
              value={`${sort.key}:${sort.dir}`}
              onChange={(e) => {
                const [key, dir] = e.target.value.split(":");
                setSort({ key: key as SortKey, dir: Number(dir) as 1 | -1 });
              }}
            >
              <option value="number:1">{t("micro.sortBy")}: {t("plots.number")} ↑</option>
              <option value="number:-1">{t("micro.sortBy")}: {t("plots.number")} ↓</option>
              {hasSize && <option value="size:1">{t("micro.sortBy")}: {t("plots.size")} ↑</option>}
              {hasSize && <option value="size:-1">{t("micro.sortBy")}: {t("plots.size")} ↓</option>}
              {hasPrice && <option value="price:1">{t("micro.sortBy")}: {t("plots.price")} ↑</option>}
              <option value="status:1">{t("micro.sortBy")}: {t("plots.status")}</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("plots.status")}>
          <button type="button" aria-pressed={!status} className={chip(!status)} onClick={() => onStatus("")}>
            {t("plots.all")} <span className="opacity-70">{plots.length}</span>
          </button>
          {PLOT_STATUSES.filter((s) => counts[s] > 0).map((s) => (
            <button key={s} type="button" aria-pressed={status === s} className={chip(status === s)} onClick={() => onStatus(s)}>
              <span className={`size-2.5 rounded-full ring-1 ring-black/10 ${PLOT_STATUS_STYLE[s].dot}`} aria-hidden />
              {t(`plot.${s}` as const)} <span className="opacity-70">{counts[s]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted" aria-live="polite">
          <span>{fill(t("plots.showing"), { a: shown.length, b: plots.length })}</span>
          {status && (
            <button type="button" onClick={() => onStatus("")} className="inline-flex items-center gap-1 font-semibold text-navy-900 underline-offset-2 hover:underline">
              <X className="size-3.5" aria-hidden /> {t("micro.showAll")}
            </button>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-5 rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">{t("plots.noMatch")}</p>
      ) : (
        <>
          <div className="mt-5 hidden overflow-x-auto rounded-3xl border border-line bg-white shadow-card md:block">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-paper text-xs text-muted">
                <tr>
                  {sortHead("number", t("plots.number"))}
                  {hasSize && sortHead("size", t("plots.size"))}
                  {facings.length > 0 && <th scope="col" className="px-4 py-3 font-bold uppercase tracking-wider">{t("plots.facing")}</th>}
                  {hasDims && <th scope="col" className="px-4 py-3 font-bold uppercase tracking-wider">{t("plots.dimensions")}</th>}
                  {hasPrice && sortHead("price", t("plots.price"))}
                  {sortHead("status", t("plots.status"))}
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">{t("plots.enquire")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => onSelect(p.id)}
                    className={`cursor-pointer transition ${selectedId === p.id ? "bg-gold-300/25" : "hover:bg-paper/70"}`}
                  >
                    <th scope="row" className="px-4 py-3 font-display text-lg font-semibold text-navy-950">
                      {p.plotNumber}
                      {p.isCorner && (
                        <span className="ml-2 rounded bg-gold-300/40 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold uppercase text-bronze">
                          {t("plots.corner")}
                        </span>
                      )}
                    </th>
                    {hasSize && <td className="px-4 py-3 text-navy-950">{plotSize(p) || "—"}</td>}
                    {facings.length > 0 && <td className="px-4 py-3">{p.facing || "—"}</td>}
                    {hasDims && <td className="px-4 py-3">{p.dimensions || "—"}</td>}
                    {hasPrice && <td className="px-4 py-3 font-semibold text-navy-950">{plotPrice(p) || "—"}</td>}
                    <td className="px-4 py-3">
                      <StatusChip status={p.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDetails(p.id);
                        }}
                        className="mr-1 inline-flex size-9 items-center justify-center rounded-full text-navy-900 transition hover:bg-navy-50"
                        aria-label={`${t("micro.plotDetails")} ${p.plotNumber}`}
                      >
                        <Info className="size-4" aria-hidden />
                      </button>
                      {p.status !== "SOLD" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEnquire(p.plotNumber);
                          }}
                          className="btn-outline px-3.5 py-1.5 text-xs"
                        >
                          <MessageSquareText className="size-3.5" aria-hidden /> {t("plots.enquire")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-5 grid gap-3 md:hidden">
            {shown.map((p) => (
              <li
                key={p.id}
                className={`rounded-2xl border bg-white p-4 shadow-card ${selectedId === p.id ? "border-gold-500 ring-2 ring-gold-400/50" : "border-line"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button type="button" onClick={() => onDetails(p.id)} className="text-left font-display text-xl font-semibold text-navy-950">
                    {t("plots.number")} {p.plotNumber}
                    {p.isCorner && (
                      <span className="ml-2 rounded bg-gold-300/40 px-1.5 py-0.5 align-middle font-sans text-[11px] font-bold uppercase text-bronze">
                        {t("plots.corner")}
                      </span>
                    )}
                  </button>
                  <StatusChip status={p.status} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {plotSize(p) && (
                    <>
                      <dt className="text-muted">{t("plots.size")}</dt>
                      <dd className="text-navy-950">{plotSize(p)}</dd>
                    </>
                  )}
                  {p.facing && (
                    <>
                      <dt className="text-muted">{t("plots.facing")}</dt>
                      <dd className="text-navy-950">{p.facing}</dd>
                    </>
                  )}
                  {p.dimensions && (
                    <>
                      <dt className="text-muted">{t("plots.dimensions")}</dt>
                      <dd className="text-navy-950">{p.dimensions}</dd>
                    </>
                  )}
                  {plotPrice(p) && (
                    <>
                      <dt className="text-muted">{t("plots.price")}</dt>
                      <dd className="font-semibold text-navy-950">{plotPrice(p)}</dd>
                    </>
                  )}
                </dl>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => onDetails(p.id)} className="btn-outline py-2.5">
                    <Info className="size-4" aria-hidden /> {t("micro.plotDetails")}
                  </button>
                  {p.status !== "SOLD" && (
                    <button type="button" onClick={() => onEnquire(p.plotNumber)} className="btn-gold py-2.5">
                      <MessageSquareText className="size-4" aria-hidden /> {t("plots.enquire")}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
