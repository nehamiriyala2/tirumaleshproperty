"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, IndianRupee, Layers, MapPin } from "lucide-react";
import type { VentureCardDTO } from "@/lib/types";
import { whatsappHref } from "@/lib/format";
import { fill } from "@/lib/i18n/dictionary";
import { useT } from "@/lib/i18n/client";
import { WhatsAppIcon } from "../BrandIcons";
import { SaleStatusPill, VenturePlaceholder } from "./VentureBits";

export function availabilityText(v: VentureCardDTO, t: ReturnType<typeof useT>["t"]) {
  const c = v.plotCounts;
  if (c.total > 0) return fill(t("venture.availableOf"), { a: c.AVAILABLE, b: v.totalPlots && v.totalPlots >= c.total ? v.totalPlots : c.total });
  return t(`sale.${v.saleStatus}`);
}

export default function VentureCard({
  venture: v,
  whatsapp,
  companyName,
  priority,
}: {
  venture: VentureCardDTO;
  whatsapp: string | null;
  companyName: string;
  priority?: boolean;
}) {
  const { t } = useT();
  const href = `/ventures/${v.slug}`;
  const wa = whatsappHref(whatsapp, `Hello ${companyName}, I am interested in ${v.name}. Please share details and availability.`);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-[#f4f2ec]" aria-label={`${v.name} — ${t("cta.viewDetails")}`}>
        {v.cover ? (
          <Image
            src={v.cover.thumb}
            alt={v.cover.alt}
            fill
            priority={priority}
            sizes="(min-width:1280px) 400px, (min-width:768px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <VenturePlaceholder name={v.name} />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy-950/50 to-transparent" />
        {v.isTuda && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-navy-950/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-gold-300 backdrop-blur">
            <BadgeCheck className="size-3.5" aria-hidden /> {t("venture.tuda")}
          </span>
        )}
        <SaleStatusPill status={v.saleStatus} className="absolute right-4 top-4" />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-semibold text-navy-950">
          <Link href={href} className="hover:text-navy-700">
            {v.name}
          </Link>
        </h3>
        {v.location && (
          <p className="mt-2 flex items-start gap-2 text-[15px] text-muted">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden />
            {v.location}
          </p>
        )}

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-paper p-3">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <IndianRupee className="size-3.5" aria-hidden /> {t("venture.price")}
            </dt>
            <dd className="mt-1 font-semibold text-navy-950">{v.priceText ?? t("venture.priceOnRequest")}</dd>
          </div>
          <div className="rounded-2xl bg-paper p-3">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Layers className="size-3.5" aria-hidden /> {t("venture.availablePlots")}
            </dt>
            <dd className="mt-1 font-semibold text-navy-950">{availabilityText(v, t)}</dd>
          </div>
        </dl>

        {v.shortDescription && <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-muted">{v.shortDescription}</p>}

        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link href={href} className="btn-navy flex-1 px-4 py-2.5">
            {t("cta.viewDetails")} <ArrowRight className="size-4" aria-hidden />
          </Link>
          <a
            href={wa ?? `${href}#enquire`}
            {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="btn-whatsapp flex-1 px-4 py-2.5"
          >
            <WhatsAppIcon className="size-4" /> {t("cta.whatsappEnquiry")}
          </a>
        </div>
      </div>
    </article>
  );
}
