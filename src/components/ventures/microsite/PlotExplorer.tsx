"use client";

import { useCallback, useMemo, useState } from "react";
import { MessageSquareText } from "lucide-react";
import type { ImageDTO, PhaseDTO, PlotDTO } from "@/lib/types";
import { PLOT_STATUSES, PLOT_STATUS_STYLE, whatsappHref, type PlotStatusKey } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionary";
import { useT } from "@/lib/i18n/client";
import { WhatsAppIcon } from "@/components/BrandIcons";
import LayoutExplorer from "@/components/viewer/LayoutExplorer";
import Dialog from "./Dialog";
import HotspotMap from "./HotspotMap";
import PlotTable, { StatusChip } from "./PlotTable";
import { countPlots, plotPrice, plotSize } from "./plot-utils";
import { openEnquiry } from "./modals";

const OTHER = -1;

function SectionHead({ eyebrow, title, id }: { eyebrow: string; title: string; id?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl font-semibold leading-tight text-navy-950 sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}

function Legend({ counts }: { counts: Record<PlotStatusKey, number> }) {
  const { t } = useT();
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("micro.legend")}</p>
      <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
        {PLOT_STATUSES.map((s) => (
          <li key={s} className="flex items-center gap-2.5 text-sm font-semibold text-navy-950">
            <span className={`size-4 shrink-0 rounded ring-1 ring-black/10 ${PLOT_STATUS_STYLE[s].dot}`} aria-hidden />
            {t(`plot.${s}` as const)}
            <span className="ml-auto text-muted">{counts[s]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Sections 7 & 8 of the venture page: availability summary cards and plot details
 * (phase tabs, interactive hotspot layout map, legend, plot table, plot detail sheet).
 */
export default function PlotExplorer({
  ventureName,
  phases,
  plots,
  layouts,
  companyName,
  whatsapp,
}: {
  ventureName: string;
  phases: PhaseDTO[];
  plots: PlotDTO[];
  /** LAYOUT-type images, used when no phase has a layout image. */
  layouts: ImageDTO[];
  companyName: string;
  whatsapp: string | null;
}) {
  const { t } = useT();
  const counts = useMemo(() => countPlots(plots), [plots]);
  const plotsById = useMemo(() => new Map(plots.map((p) => [p.id, p])), [plots]);
  const phaseName = useMemo(() => new Map(phases.map((p) => [p.id, p.name])), [phases]);

  // Tabs: phases that have a layout image or plots, plus "Other plots" for plots without a phase.
  const tabs = useMemo(() => {
    const list = phases.filter((p) => p.image || plots.some((x) => x.phaseId === p.id)).map((p) => ({ id: p.id, name: p.name }));
    const known = new Set(list.map((p) => p.id));
    if (list.length && plots.some((p) => p.phaseId == null || !known.has(p.phaseId))) list.push({ id: OTHER, name: t("micro.otherPlots") });
    return list;
  }, [phases, plots, t]);
  const showTabs = tabs.length > 1;

  const [tab, setTab] = useState<number | null>(tabs[0]?.id ?? null);
  const [status, setStatus] = useState<PlotStatusKey | "">(counts.AVAILABLE > 0 ? "AVAILABLE" : "");
  const [selected, setSelected] = useState<number | null>(null);
  const [panel, setPanel] = useState<number | null>(null);

  const tabPlots = useMemo(() => {
    if (!showTabs) return plots;
    if (tab === OTHER) {
      const ids = new Set(tabs.map((x) => x.id));
      return plots.filter((p) => p.phaseId == null || !ids.has(p.phaseId));
    }
    return plots.filter((p) => p.phaseId === tab);
  }, [plots, showTabs, tab, tabs]);

  const mapPhase = useMemo(() => {
    const withImage = phases.filter((p) => p.image);
    const current = showTabs ? withImage.find((p) => p.id === tab) : withImage[0];
    return current?.image ? (current as PhaseDTO & { image: NonNullable<PhaseDTO["image"]> }) : null;
  }, [phases, showTabs, tab]);
  const anyPhaseImage = phases.some((p) => p.image);

  const select = (id: number) => {
    setSelected(id);
    const p = plotsById.get(id);
    if (showTabs && p && p.phaseId && p.phaseId !== tab && tabs.some((x) => x.id === p.phaseId)) setTab(p.phaseId);
  };
  const openPanel = (id: number) => {
    select(id);
    setPanel(id);
  };
  const enquire = (plotNumber: string) => {
    setPanel(null);
    openEnquiry(plotNumber);
  };
  const filterTo = (s: PlotStatusKey | "") => {
    setStatus(s);
    document.getElementById("plots")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const closePanel = useCallback(() => setPanel(null), []);
  const panelPlot = panel != null ? plotsById.get(panel) : undefined;
  const cards: { key: PlotStatusKey | ""; label: string; value: number }[] = [
    { key: "", label: t("micro.total"), value: counts.total },
    ...PLOT_STATUSES.map((s) => ({ key: s, label: t(`plot.${s}` as const), value: counts[s] })),
  ];

  return (
    <>
      {/* 7. Availability summary */}
      {plots.length > 0 && (
        <section aria-labelledby="summary-title" className="bg-white py-16 sm:py-20">
          <div className="container-x">
            <SectionHead eyebrow={t("micro.summaryEyebrow")} title={t("micro.summaryTitle")} id="summary-title" />
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {cards.map((c) => {
                const active = status === c.key;
                const style = c.key ? PLOT_STATUS_STYLE[c.key] : null;
                return (
                  <li key={c.key || "total"} className={c.key === "" ? "col-span-2 sm:col-span-1" : ""}>
                    <button
                      type="button"
                      onClick={() => filterTo(c.key)}
                      aria-pressed={active}
                      className={`flex h-full w-full flex-col items-start rounded-2xl p-5 text-left shadow-card ring-1 ring-inset transition hover:-translate-y-0.5 ${
                        style ? style.chip : "bg-navy-950 text-white ring-navy-950"
                      } ${active ? "outline outline-[3px] outline-offset-2 outline-gold-500" : ""}`}
                    >
                      <span className="font-display text-4xl font-semibold tabular-nums">{c.value}</span>
                      <span className="mt-1 text-sm font-bold">{c.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* 8. Plot details */}
      <section id="plots" aria-labelledby="plots-title" className="scroll-mt-36 bg-ivory py-16 sm:py-20">
        <div className="container-x">
          <SectionHead eyebrow={t("micro.plotsEyebrow")} title={t("micro.plotsTitle")} id="plots-title" />

          {showTabs && (
            <div role="tablist" aria-label={t("micro.plotsTitle")} className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
              {tabs.map((x) => (
                <button
                  key={x.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === x.id}
                  onClick={() => setTab(x.id)}
                  className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 transition ${
                    tab === x.id ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-line hover:ring-navy-200"
                  }`}
                >
                  {x.name}
                </button>
              ))}
            </div>
          )}

          {(mapPhase || layouts.length > 0 || plots.length > 0) && (
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-9">
              {mapPhase ? (
                <HotspotMap
                  key={mapPhase.id}
                  phase={mapPhase}
                  ventureName={ventureName}
                  plotsById={plotsById}
                  filter={status}
                  selectedId={selected}
                  onSelect={openPanel}
                />
              ) : !anyPhaseImage && layouts.length > 0 ? (
                <LayoutExplorer layouts={layouts} fileBase={ventureName.toLowerCase().replace(/[^a-z0-9]+/g, "-")} />
              ) : (
                <p className="rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">{t("micro.noLayout")}</p>
              )}
            </div>
            <aside className="lg:col-span-3">
              <Legend counts={counts} />
            </aside>
          </div>
          )}

          <div className="mt-8">
            {plots.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-white p-8 text-center">
                <p className="font-semibold text-navy-950">{t("micro.plotsOnEnquiry")}</p>
                <button type="button" onClick={() => openEnquiry()} className="btn-gold mt-5 px-6 py-3">
                  {t("cta.enquire")}
                </button>
              </div>
            ) : (
              <PlotTable
                plots={tabPlots}
                status={status}
                onStatus={setStatus}
                selectedId={selected}
                onSelect={select}
                onDetails={openPanel}
                onEnquire={enquire}
              />
            )}
          </div>
        </div>
      </section>

      <Dialog
        open={!!panelPlot}
        onClose={closePanel}
        variant="side"
        title={panelPlot ? `${t("plots.number")} ${panelPlot.plotNumber}` : t("micro.plotDetails")}
        description={ventureName}
      >
        {panelPlot && (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip status={panelPlot.status} />
              {panelPlot.isCorner && (
                <span className="rounded-full bg-gold-300/40 px-2.5 py-1 text-xs font-bold uppercase text-bronze">{t("plots.corner")}</span>
              )}
            </div>
            <dl className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {[
                panelPlot.phaseId && phaseName.get(panelPlot.phaseId) ? [t("micro.phase"), phaseName.get(panelPlot.phaseId)!] : null,
                plotSize(panelPlot) ? [t("plots.size"), plotSize(panelPlot)] : null,
                panelPlot.facing ? [t("plots.facing"), panelPlot.facing] : null,
                panelPlot.dimensions ? [t("plots.dimensions"), panelPlot.dimensions] : null,
                [t("plots.price"), plotPrice(panelPlot) || t("venture.priceOnRequest")],
              ]
                .filter((x): x is string[] => !!x)
                .map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-3 text-sm">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right font-semibold text-navy-950">{v}</dd>
                  </div>
                ))}
            </dl>
            <div className="mt-6 grid gap-2">
              {panelPlot.status !== "SOLD" && (
                <button type="button" onClick={() => enquire(panelPlot.plotNumber)} className="btn-gold py-3.5">
                  <MessageSquareText className="size-4" aria-hidden /> {t("micro.enquirePlot")}
                </button>
              )}
              {(() => {
                const wa = whatsappHref(
                  whatsapp,
                  fill(t("micro.plotWhatsapp"), { company: companyName, plot: panelPlot.plotNumber, venture: ventureName }),
                );
                return wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp py-3.5">
                    <WhatsAppIcon className="size-4" /> {t("cta.whatsapp")}
                  </a>
                ) : null;
              })()}
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
