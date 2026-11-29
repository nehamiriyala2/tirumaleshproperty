"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import type { LocationDTO } from "@/lib/types";
import { mapsDirectionsUrl, mapsEmbedUrl } from "@/lib/format";
import { useT } from "@/lib/i18n/client";

export type LocationWithVentures = LocationDTO & { ventures: { slug: string; name: string }[] };

/** Location list (tabs) with an embedded map, description and the ventures in that area. */
export default function LocationsBrowser({ locations }: { locations: LocationWithVentures[] }) {
  const { t } = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = locations.find((l) => l.slug === params.get("l")) ?? locations[0];
  if (!current) return <p className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">{t("locations.none")}</p>;

  const query = current.mapQuery || `${current.name}, Andhra Pradesh`;
  const embed = mapsEmbedUrl({ query });
  const directions = mapsDirectionsUrl({ query });

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <ul className="space-y-3 lg:col-span-4" role="tablist" aria-label={t("locations.title")} aria-orientation="vertical">
        {locations.map((l) => {
          const on = l.slug === current.slug;
          return (
            <li key={l.id} role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="location-panel"
                onClick={() => router.replace(`${pathname}?l=${l.slug}`, { scroll: false })}
                className={`w-full rounded-2xl border p-5 text-left transition ${
                  on ? "border-navy-900 bg-navy-900 text-white shadow-lift" : "border-line bg-white hover:border-navy-200"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-display text-xl font-semibold">
                    <MapPin className={`size-5 ${on ? "text-gold-400" : "text-gold-600"}`} aria-hidden /> {l.name}
                  </span>
                  {l.ventures.length > 0 && (
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${on ? "bg-gold-500 text-navy-950" : "bg-navy-50 text-navy-800"}`}>
                      {l.ventures.length}
                    </span>
                  )}
                </span>
                {l.distance && <span className={`mt-2 block text-sm ${on ? "text-navy-100/85" : "text-muted"}`}>{l.distance}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div id="location-panel" role="tabpanel" className="lg:col-span-8">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          {embed && (
            <div className="relative aspect-[4/3] sm:aspect-[16/9]">
              <iframe
                key={current.slug}
                title={`Map of ${current.name}`}
                src={embed}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          )}
          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-950">{current.name}</h2>
              {current.description && <p className="mt-2 leading-relaxed text-muted">{current.description}</p>}
              {current.ventures.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t("locations.ventures")}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {current.ventures.map((v) => (
                      <Link key={v.slug} href={`/ventures/${v.slug}`} className="btn-outline px-4 py-2">
                        {v.name} <ArrowUpRight className="size-4" aria-hidden />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {directions && (
                <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6 px-5 py-2.5">
                  <Navigation className="size-4" aria-hidden /> {t("cta.directions")}
                </a>
              )}
            </div>
            {current.image && (
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#f4f2ec] sm:w-56">
                <Image src={current.image.src} alt={current.name} fill sizes="(min-width:640px) 224px, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
