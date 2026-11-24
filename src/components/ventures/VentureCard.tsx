import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, Map as MapIcon, Layers, Tag } from "lucide-react";
import type { Venture } from "@/data/ventures";
import { ventureWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import { mapsPinUrl } from "@/lib/maps";
import { WhatsAppIcon } from "../BrandIcons";
import { ViewerTrigger } from "../viewer/Viewer";
import { StatusPill, VentureCover } from "./VentureBits";

export default function VentureCard({ venture: v, priority }: { venture: Venture; priority?: boolean }) {
  const href = `/ventures/${v.slug}`;
  const wa = whatsappLink(ventureWhatsappMessage(v.name));
  const pin = mapsPinUrl(v.pin);
  const preview = v.layouts[0];
  const plots = v.availablePlots?.numbers ?? [];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-[#f4f2ec]" aria-label={`${v.name} — view details`}>
        <VentureCover venture={v} sizes="(min-width:1280px) 400px, (min-width:768px) 50vw, 100vw" priority={priority} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy-950/45 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-navy-950/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-gold-300 backdrop-blur">
          {v.badge}
        </span>
        <StatusPill status={v.status} label={v.statusLabel} className="absolute right-4 top-4" />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-semibold text-navy-950">
          <Link href={href} className="hover:text-navy-700">
            {v.name}
          </Link>
        </h3>
        <p className="mt-2 flex items-start gap-2 text-[15px] text-muted">
          <MapPin className="mt-0.5 size-4 shrink-0 text-gold-600" />
          {v.location}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-paper p-3">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Tag className="size-3.5" /> Pricing
            </dt>
            <dd className="mt-1 font-semibold text-navy-950">On request</dd>
          </div>
          <div className="rounded-2xl bg-paper p-3">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Layers className="size-3.5" /> Availability
            </dt>
            <dd className="mt-1 font-semibold text-navy-950">
              {plots.length ? `Plots ${plots.join(", ")}` : v.status === "coming-soon" ? "Coming soon" : "Ask our team"}
            </dd>
          </div>
        </dl>

        {preview && (
          <ViewerTrigger
            images={v.layouts}
            label={`Preview ${v.name} layout`}
            className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-navy-200 p-2.5 text-left text-sm transition hover:border-gold-500 hover:bg-gold-300/10"
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#f4f2ec]">
              <Image src={preview.src} alt="" fill sizes="48px" className="object-cover" />
            </span>
            <span>
              <span className="block font-semibold text-navy-950">Layout preview</span>
              <span className="text-muted">Tap to zoom the actual layout</span>
            </span>
          </ViewerTrigger>
        )}

        <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-muted">{v.summary}</p>

        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link href={href} className="btn-navy flex-1 px-4 py-2.5">
            View Details <ArrowRight className="size-4" />
          </Link>
          <a
            href={wa ?? `${href}#enquire`}
            {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="btn-whatsapp flex-1 px-4 py-2.5"
          >
            <WhatsAppIcon className="size-4" /> WhatsApp Enquiry
          </a>
          {pin && (
            <a href={pin} target="_blank" rel="noopener noreferrer" className="btn-outline w-full px-4 py-2.5">
              <MapIcon className="size-4" /> Google Maps location
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
