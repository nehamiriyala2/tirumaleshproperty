import type { PlotDTO } from "@/lib/types";
import { formatINR, formatNumber, type PlotStatusKey } from "@/lib/format";

export const plotSize = (p: PlotDTO) =>
  [p.sizeSqYd != null && `${formatNumber(p.sizeSqYd)} sq yd`, p.sizeSqFt != null && `${formatNumber(p.sizeSqFt)} sq ft`]
    .filter(Boolean)
    .join(" · ");

export const plotPrice = (p: PlotDTO) => p.priceText || (p.priceValue != null ? formatINR(p.priceValue) : "");

/** Area in sq ft for sorting (sq yd × 9 when only sq yd is known). */
export const plotArea = (p: PlotDTO) => p.sizeSqFt ?? (p.sizeSqYd != null ? p.sizeSqYd * 9 : null);

export const STATUS_ORDER: Record<PlotStatusKey, number> = { AVAILABLE: 0, BOOKED: 1, HOLD: 2, SOLD: 3 };

export const byPlotNumber = (a: PlotDTO, b: PlotDTO) =>
  a.plotNumber.localeCompare(b.plotNumber, undefined, { numeric: true, sensitivity: "base" });

export type PlotCountsMap = Record<PlotStatusKey, number> & { total: number };

export function countPlots(plots: PlotDTO[]): PlotCountsMap {
  const c: PlotCountsMap = { AVAILABLE: 0, BOOKED: 0, SOLD: 0, HOLD: 0, total: plots.length };
  for (const p of plots) c[p.status]++;
  return c;
}
