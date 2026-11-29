"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { GalleryDTO } from "@/lib/types";
import { GALLERY_TYPES, type GalleryTypeKey } from "@/lib/format";
import { useT } from "@/lib/i18n/client";
import GalleryGrid from "./GalleryGrid";

/** Gallery with shareable ?type=…&venture=… filters. */
export default function GalleryBrowser({ items }: { items: GalleryDTO[] }) {
  const { t } = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const type = (params.get("type") ?? "") as GalleryTypeKey | "";
  const venture = params.get("venture") ?? "";

  const ventures = Array.from(
    new Map(items.filter((g) => g.ventureSlug).map((g) => [g.ventureSlug!, g.ventureName ?? g.ventureSlug!])),
  );
  const types = GALLERY_TYPES.filter((ty) => items.some((g) => g.type === ty));
  const shown = items.filter((g) => (!type || g.type === type) && (!venture || g.ventureSlug === venture));

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
      active ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-line hover:ring-navy-200"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("gallery.filterType")}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" aria-pressed={!type} className={chip(!type)} onClick={() => setParam("type", "")}>
              {t("gallery.type.all")}
            </button>
            {types.map((ty) => (
              <button key={ty} type="button" aria-pressed={type === ty} className={chip(type === ty)} onClick={() => setParam("type", ty)}>
                {t(`gallery.type.${ty}` as const)}
              </button>
            ))}
          </div>
        </fieldset>
        {ventures.length > 0 && (
          <label className="block sm:w-72">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("gallery.venture")}</span>
            <select className="field mt-3" value={venture} onChange={(e) => setParam("venture", e.target.value)}>
              <option value="">{t("gallery.allVentures")}</option>
              {ventures.map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-8">
        {shown.length ? (
          <GalleryGrid items={shown} />
        ) : (
          <p className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">{t("gallery.empty")}</p>
        )}
      </div>
    </div>
  );
}
