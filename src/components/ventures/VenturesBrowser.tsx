"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import type { VentureCardDTO } from "@/lib/types";
import { SALE_STATUSES, type SaleStatusKey } from "@/lib/format";
import { useT } from "@/lib/i18n/client";
import VentureCard from "./VentureCard";

/** All published ventures with shareable (?location=…&status=…) filters. */
export default function VenturesBrowser({
  ventures,
  whatsapp,
  companyName,
}: {
  ventures: VentureCardDTO[];
  whatsapp: string | null;
  companyName: string;
}) {
  const { t } = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const location = params.get("location") ?? "";
  const status = (params.get("status") ?? "") as SaleStatusKey | "";

  const locations = useMemo(
    () => Array.from(new Set(ventures.map((v) => v.location).filter((l): l is string => !!l))),
    [ventures],
  );
  const statuses = SALE_STATUSES.filter((s) => ventures.some((v) => v.saleStatus === s));

  const shown = ventures.filter(
    (v) => (!location || v.location?.toLowerCase() === location.toLowerCase()) && (!status || v.saleStatus === status),
  );

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ring-1 ${
      active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-line hover:ring-navy-200"
    }`;

  if (!ventures.length) {
    return <p className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">{t("ventures.none")}</p>;
  }

  return (
    <div>
      <div className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        {locations.length > 1 && (
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("ventures.filter.location")}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" aria-pressed={!location} className={chip(!location)} onClick={() => setParam("location", "")}>
                {t("ventures.filter.all")}
              </button>
              {locations.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={location.toLowerCase() === l.toLowerCase()}
                  className={chip(location.toLowerCase() === l.toLowerCase())}
                  onClick={() => setParam("location", l)}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {statuses.length > 1 && (
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("ventures.filter.status")}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" aria-pressed={!status} className={chip(!status)} onClick={() => setParam("status", "")}>
                {t("ventures.filter.all")}
              </button>
              {statuses.map((s) => (
                <button key={s} type="button" aria-pressed={status === s} className={chip(status === s)} onClick={() => setParam("status", s)}>
                  {t(`sale.${s}`)}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <p className="text-sm text-muted" aria-live="polite">
          {shown.length} / {ventures.length} {t("ventures.count")}
        </p>
      </div>

      {shown.length ? (
        <ul className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((v, i) => (
            <li key={v.id}>
              <VentureCard venture={v} whatsapp={whatsapp} companyName={companyName} priority={i < 2} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white p-10 text-center">
          <SearchX className="size-10 text-gold-600" aria-hidden />
          <p className="mt-3 text-muted">{t("ventures.empty")}</p>
          <button type="button" className="btn-outline mt-5 px-5 py-2.5" onClick={() => router.replace(pathname, { scroll: false })}>
            {t("ventures.filter.all")}
          </button>
        </div>
      )}
    </div>
  );
}
