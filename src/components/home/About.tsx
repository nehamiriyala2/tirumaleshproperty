import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { site } from "@/data/site";
import Reveal from "../Reveal";

const commitments = [
  "Locations chosen for their connectivity to Tirupati, Renigunta and Srikalahasti",
  "Actual approved-layout documents and layout plans shared openly",
  "Plot-level guidance on availability, sizes and site visits",
  "A dedicated team to answer your questions and arrange site visits",
];

export default function About({ teaser = false }: { teaser?: boolean }) {
  const f = site.founder;
  return (
    <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative order-2 lg:order-1">
          <div className="frame-classic relative overflow-hidden rounded-[2rem] shadow-lift">
            <Image
              src={f.image.src}
              width={f.image.width}
              height={f.image.height}
              alt={f.name ? `${f.name}, ${site.name}` : `${site.name} leadership portrait`}
              sizes="(min-width:1024px) 46vw, 92vw"
              className="w-full"
            />
          </div>
          <div className="absolute -bottom-8 right-4 rounded-2xl bg-white p-4 shadow-lift ring-1 ring-line sm:right-8">
            <Image src={site.logo.src} width={site.logo.width} height={site.logo.height} alt={`${site.name} logo`} sizes="160px" className="h-16 w-auto sm:h-20" />
          </div>
          <div className="absolute -left-6 -top-6 -z-10 size-40 rounded-3xl bg-gold-300/40" aria-hidden />
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <p className="eyebrow">About Us</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-navy-950 sm:text-4xl lg:text-[2.75rem]">
              Building Opportunities. <span className="text-gold-600">Creating Futures.</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {site.name} helps families and investors own residential open plots in the fast-growing Tirupati
              region. Our focus is simple: well-located layouts, clear project information and honest guidance — so
              every buyer can choose a plot with confidence.
            </p>
            {!teaser && (
              <p className="mt-4 leading-relaxed text-muted">
                From Renigunta and the airport corridor to R. Mallavaram and the Srikalahasti side, each venture is
                selected for its access to highways, institutions and everyday amenities.
              </p>
            )}
          </Reveal>
          <Reveal delay={180}>
            <ul className="mt-8 space-y-3">
              {commitments.map((c) => (
                <li key={c} className="flex gap-3 text-navy-950">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-gold-400">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </Reveal>
          {f.name && (
            <Reveal delay={240} className="mt-8 border-l-2 border-gold-500 pl-4">
              <p className="font-display text-xl text-navy-950">{f.name}</p>
              {f.title && <p className="text-sm text-muted">{f.title}</p>}
            </Reveal>
          )}
          <Reveal delay={260}>
            <Link href={teaser ? "/about" : "/ventures"} className="btn-navy mt-10 px-6 py-3.5">
              {teaser ? "Read more about us" : "See our ventures"} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
