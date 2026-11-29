"use client";

import type { SaleStatusKey } from "@/lib/format";
import { useT } from "@/lib/i18n/client";

const SALE_STYLE: Record<SaleStatusKey, string> = {
  AVAILABLE: "bg-emerald-600 text-white",
  ENQUIRE: "bg-white text-navy-950",
  UPCOMING: "bg-gold-500 text-navy-950",
  SOLD_OUT: "bg-rose-700 text-white",
};

export function SaleStatusPill({ status, className = "" }: { status: SaleStatusKey; className?: string }) {
  const { t } = useT();
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm ${SALE_STYLE[status]} ${className}`}>
      {t(`sale.${status}`)}
    </span>
  );
}

/** Branded stand-in when a venture has no images yet. */
export function VenturePlaceholder({ name }: { name: string }) {
  return (
    <span className="bg-blueprint absolute inset-0 flex flex-col items-center justify-center gap-3 bg-navy-950 p-6 text-center">
      <span className="size-3 rotate-45 bg-gold-500" aria-hidden />
      <span className="font-display text-2xl font-semibold text-white">{name}</span>
      <span className="h-px w-16 bg-gold-500/70" aria-hidden />
    </span>
  );
}
