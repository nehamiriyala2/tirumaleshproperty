"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Venture } from "@/data/ventures";
import SectionHeading from "../SectionHeading";
import Reveal from "../Reveal";
import VentureCard from "./VentureCard";

export default function VenturesSection({
  ventures,
  preview = false,
}: {
  ventures: Venture[];
  /** Home-page preview: heading, first 3 ventures and a "view all" link; no filters. */
  preview?: boolean;
}) {
  const [area, setArea] = useState<string>("All");
  const areas = useMemo(() => Array.from(new Set(ventures.map((v) => v.area))), [ventures]);
  const list = useMemo(() => {
    if (preview) return ventures.slice(0, 3);
    return area === "All" ? ventures : ventures.filter((v) => v.area === area);
  }, [area, ventures, preview]);

  return (
    <section className="relative py-20 sm:py-24">
      <div className="container-x">
        {preview && (
          <SectionHeading eyebrow="Our Ventures" title={<>Plots in locations <em className="text-gold-600">that matter</em></>}>
            A few of our residential open-plot ventures across the Tirupati region.
          </SectionHeading>
        )}

        {!preview && (
          <Reveal className="flex flex-wrap justify-center gap-2">
            {["All", ...areas].map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setArea(a)}
                aria-pressed={area === a}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  area === a ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-navy-900 hover:border-navy-900"
                }`}
              >
                {a}
              </button>
            ))}
          </Reveal>
        )}

        <div className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {list.map((v, n) => (
            <Reveal key={v.slug} delay={(n % 3) * 90} className="h-full">
              <VentureCard venture={v} priority={n < 2} />
            </Reveal>
          ))}
        </div>

        {preview ? (
          <Reveal className="mt-12 text-center">
            <Link href="/ventures" className="btn-navy px-7 py-3.5">
              View all {ventures.length} ventures <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        ) : (
          <p className="mt-10 text-center text-sm text-muted">
            Pricing is shared on enquiry. Plot availability changes quickly — please confirm with our team before visiting.
          </p>
        )}
      </div>
    </section>
  );
}
