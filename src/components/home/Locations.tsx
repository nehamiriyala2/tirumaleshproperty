"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Landmark, MapPin, Navigation, Route } from "lucide-react";
import type { Venture } from "@/data/ventures";
import { mapsDirectionsUrl, mapsEmbedUrl, mapsPinUrl } from "@/lib/maps";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";

/** Landmarks and highways named in the supplied layout plans and brochures. */
const landmarks = [
  "Tirupati International Airport",
  "Renigunta Railway Junction",
  "IIT Tirupati",
  "IISER Tirupati",
  "Indian Culinary Institute",
  "Srikalahasti Temple",
];
const highways = [
  "NH-71 (Tirupati – Srikalahasti)",
  "NH-565",
  "NH-716 (Chennai – Hyderabad)",
  "Urandur – Srikalahasti master plan road",
];

export default function Locations({ ventures, heading = true }: { ventures: Venture[]; heading?: boolean }) {
  const groups = useMemo(() => {
    const m = new Map<string, { query: string; ventures: Venture[] }>();
    for (const v of ventures) {
      const g = m.get(v.area) ?? { query: v.areaMapQuery, ventures: [] };
      g.ventures.push(v);
      m.set(v.area, g);
    }
    return Array.from(m, ([area, g]) => ({ area, ...g }));
  }, [ventures]);
  const [active, setActive] = useState(groups[0]?.area);
  const current = groups.find((g) => g.area === active) ?? groups[0];

  return (
    <section id="locations" className="bg-paper py-20 sm:py-24">
      <div className="container-x">
        {heading && (
          <SectionHeading eyebrow="Locations & Connectivity" title={<>Around Tirupati, <span className="text-gold-600">well connected</span></>}>
            Our ventures sit along the region&apos;s main growth corridors. Maps show the general area of each venture;
            exact site pins are shared when you book a site visit.
          </SectionHeading>
        )}

        <div className={`${heading ? "mt-14" : ""} grid gap-6 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-4">
            <ul className="space-y-3" role="tablist" aria-label="Venture areas">
              {groups.map((g) => {
                const on = g.area === current.area;
                return (
                  <li key={g.area}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setActive(g.area)}
                      className={`w-full rounded-2xl border p-5 text-left transition ${
                        on ? "border-navy-900 bg-navy-900 text-white shadow-lift" : "border-line bg-white hover:border-navy-200"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 font-display text-xl font-semibold">
                          <MapPin className={`size-5 ${on ? "text-gold-400" : "text-gold-600"}`} /> {g.area}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${on ? "bg-gold-500 text-navy-950" : "bg-navy-50 text-navy-800"}`}>
                          {g.ventures.length}
                        </span>
                      </span>
                      <span className={`mt-2 block text-sm ${on ? "text-navy-100/80" : "text-muted"}`}>
                        {g.ventures.map((v) => v.name).join(" · ")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={100}>
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
              <div className="relative aspect-[4/3] sm:aspect-[16/10]">
                <iframe
                  key={current.query}
                  title={`Map of ${current.area}`}
                  src={mapsEmbedUrl(current.query)}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Area shown</p>
                  <p className="font-semibold text-navy-950">{current.area}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.ventures.map((v) => {
                    const pin = mapsPinUrl(v.pin);
                    return pin ? (
                      <a key={v.slug} href={pin} target="_blank" rel="noopener noreferrer" className="btn-outline px-4 py-2">
                        <MapPin className="size-4" /> {v.name}
                      </a>
                    ) : (
                      <Link key={v.slug} href={`/ventures/${v.slug}`} className="btn-outline px-4 py-2">
                        {v.name} <ArrowUpRight className="size-4" />
                      </Link>
                    );
                  })}
                  <a href={mapsDirectionsUrl(current.query)} target="_blank" rel="noopener noreferrer" className="btn-gold px-4 py-2">
                    <Navigation className="size-4" /> Directions to area
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Reveal className="rounded-3xl border border-line bg-white p-6 shadow-card">
            <h3 className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.16em] text-navy-800">
              <Landmark className="size-4 text-gold-600" /> Nearby landmarks
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {landmarks.map((l) => (
                <li key={l} className="rounded-full bg-paper px-3.5 py-1.5 text-sm font-medium text-navy-950 ring-1 ring-line">{l}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="rounded-3xl border border-line bg-white p-6 shadow-card" delay={80}>
            <h3 className="flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.16em] text-navy-800">
              <Route className="size-4 text-gold-600" /> Highway connectivity
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {highways.map((l) => (
                <li key={l} className="rounded-full bg-navy-900 px-3.5 py-1.5 text-sm font-medium text-white">{l}</li>
              ))}
            </ul>
          </Reveal>
        </div>
        <p className="mt-4 text-center text-xs text-muted">
          Landmarks and roads are as named in the project layout plans and brochures. Ask us for distances to a specific venture.
        </p>
      </div>
    </section>
  );
}
